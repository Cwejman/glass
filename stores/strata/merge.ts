// Merging two histories of a store, as when two sessions each committed to it on branches
// of their own. In git a store is its blobs and its head: blobs are named by their bytes,
// so both sides' blobs lie side by side without conflict, and only the head, one line,
// conflicts. Taking either side's head would leave the other's commits unreachable, their
// work gone without a word; this merges instead.
//
// Their commits since the commit both histories share are laid again, in their order,
// over ours: each the same act, its commit naming ours as the one before it and numbered
// after it. Nothing is rewritten: an act keeps what it said and the heads its maker had
// read (at), so history still tells what each had seen. Where their act writes a holon
// ours also changed, the holon is merged with both: what changed between the version their
// act's maker read and theirs is laid over ours, key by key, a list taking the items they
// added and letting go those they removed, placed after the item before them. Their act
// then holds the merged holon, so its part and its content hash are new, the same in every
// store the act touches. Where both changed one value differently, or one removed a holon
// the other changed, nothing is written and the merge says which holon and where.
//
// The index is not merged: it is removed, and rebuilt from the history on the first read.
//
// After a git merge or rebase stops on heads in conflict, run with no arguments; every
// store whose head is in conflict is merged, ours (:2) taking theirs (:3), and added:
//
//   bun stores/strata/merge.ts
//
// Or for given stores, each by its folder and the two heads:
//
//   bun stores/strata/merge.ts <folder> <our head> <their head> …

import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { canonical } from "../canonical.ts";
import { contentOf, hashOf, partOf } from "../act.ts";
import { linesOf } from "../listed.ts";
import type { Holon } from "../store.ts";
import { commitAt, commitBytes, type Commit } from "./head.ts";
import { folderStorage } from "./storage/folder.ts";
import type { Storage } from "./storage/storage.ts";

const decoder = new TextDecoder();
const same = (a: unknown, b: unknown) =>
  a === b || (a !== undefined && b !== undefined && canonical(a) === canonical(b));

// Two sides changed the same value, each its own way.
export class Conflict extends Error {}

type Json = unknown;
const isRecord = (value: Json): value is Record<string, Json> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Theirs laid over ours, from the base both changed: a value only one side changed takes
// that side's; records merge key by key, lists by the items added and removed.
export function merged(base: Json, ours: Json, theirs: Json, where: string): Json {
  if (same(ours, theirs)) return ours;
  if (same(base, ours)) return theirs;
  if (same(base, theirs)) return ours;

  if (isRecord(ours) && isRecord(theirs) && (base === undefined || isRecord(base))) {
    const result: Record<string, Json> = {};
    for (const key of new Set([...Object.keys(ours), ...Object.keys(theirs)])) {
      const value = merged(base?.[key], ours[key], theirs[key], `${where}.${key}`);
      if (value !== undefined) result[key] = value;
    }
    return result;
  }

  if (Array.isArray(ours) && Array.isArray(theirs) && Array.isArray(base)) return mergedList(base, ours, theirs, where);

  throw new Conflict(`${where}: both sides changed it`);
}

// A list: the items theirs removed from the base let go of ours, and the items it added
// placed after the item before them in theirs, or first. Items are told apart by their
// canonical text, so a list holding one twice, or one theirs moved, cannot be merged so.
function mergedList(base: Json[], ours: Json[], theirs: Json[], where: string): Json[] {
  const texts = (list: Json[]) => list.map((item) => canonical(item));
  const [b, o, t] = [texts(base), texts(ours), texts(theirs)];
  for (const list of [b, o, t])
    if (new Set(list).size !== list.length) throw new Conflict(`${where}: a list holding an item twice`);

  const inBase = new Set(b);
  const inTheirs = new Set(t);
  const kept = t.filter((item) => inBase.has(item));
  if (canonical(kept) !== canonical(b.filter((item) => inTheirs.has(item))))
    throw new Conflict(`${where}: their side moved items in a list`);

  const items = new Map([...o.map((text, i) => [text, ours[i]] as const), ...t.map((text, i) => [text, theirs[i]] as const)]);
  const result = o.filter((item) => !inBase.has(item) || inTheirs.has(item));
  for (const [i, item] of t.entries()) {
    if (inBase.has(item) || result.includes(item)) continue;
    let after = -1;
    for (let j = i - 1; j >= 0 && after < 0; j--) after = result.indexOf(t[j]!);
    result.splice(after + 1, 0, item);
  }
  return result.map((text) => items.get(text));
}

// ---- Reading a history

type Store = { folder: string; history: Storage; commits: Map<string, Commit>; parts: Map<string, Map<string, Holon>> };

function opened(folder: string): Store {
  return { folder, history: folderStorage(folder), commits: new Map(), parts: new Map() };
}

async function commitOf(store: Store, name: string) {
  if (!store.commits.has(name)) store.commits.set(name, await commitAt(store.history, name));
  return store.commits.get(name)!;
}

// The holons a commit's part holds here, by id.
async function partOfCommit(store: Store, commit: Commit) {
  const part = commit.act.parts.find(([root]) => root === commit.own)?.[1];
  if (!part) return new Map<string, Holon>();
  if (!store.parts.has(part)) {
    const lines = linesOf(await store.history.read(part)).map((line) => JSON.parse(decoder.decode(line)) as Holon);
    store.parts.set(part, new Map(lines.map((holon) => [holon.id, holon])));
  }
  return store.parts.get(part)!;
}

// A holon as it stood at a commit: the version the latest commit to write or remove it
// left, or undefined where none ever did.
async function holonAt(store: Store, name: string | null, id: string): Promise<Holon | null | undefined> {
  for (let at = name; at; ) {
    const commit = await commitOf(store, at);
    if (commit.act.gone.includes(id)) return null;
    const holon = (await partOfCommit(store, commit)).get(id);
    if (holon) return holon;
    at = commit.predecessors[0] ?? null;
  }
  return undefined;
}

// The latest commit both heads stand on, and their commits since it, oldest first.
async function divergence(store: Store, ours: string, theirs: string) {
  const ourChain = new Set<string>();
  for (let at: string | null = ours; at; at = (await commitOf(store, at)).predecessors[0] ?? null) ourChain.add(at);

  const since: string[] = [];
  let shared: string | null = theirs;
  while (shared && !ourChain.has(shared)) {
    since.unshift(shared);
    shared = (await commitOf(store, shared)).predecessors[0] ?? null;
  }
  return { shared, since };
}

// ---- Merging

export type Merging = { folder: string; ours: string; theirs: string };

// Merges each store's histories, theirs laid over ours, and gives each store's new head.
// The stores are merged together, since one act may touch several.
export async function merge(merging: Merging[]): Promise<Map<string, string>> {
  const heads = new Map<string, string>();
  const replays: { store: Store; ours: string; since: string[]; parts: Map<string, Holon[] | null> }[] = [];

  // First every holon merged, store by store, before anything is written, so a conflict
  // anywhere leaves every store as it was.
  for (const { folder, ours, theirs } of merging) {
    const store = opened(folder);
    const { since } = await divergence(store, ours, theirs);
    if (!since.length) {
      heads.set(folder, ours);
      continue;
    }

    // What the commits laid so far wrote, over ours.
    const laid = new Map<string, Holon | null>();
    const now = async (id: string) => (laid.has(id) ? laid.get(id) : holonAt(store, ours, id));
    // The holons each of their commits holds once merged, by the commit's name, where any changed.
    const parts = new Map<string, Holon[] | null>();

    for (const name of since) {
      const commit = await commitOf(store, name);
      const before = commit.predecessors[0] ?? null;
      let changed = false;
      const holons: Holon[] = [];

      for (const theirs of (await partOfCommit(store, commit)).values()) {
        const [read, current] = [await holonAt(store, before, theirs.id), await now(theirs.id)];
        let holon = theirs;
        if (!same(read, current) && !same(current, theirs)) {
          if (current === null) throw new Conflict(`${folder}: ${theirs.id} removed on our side, written on theirs`);
          holon = merged(read ?? undefined, current, theirs, `${folder}: ${theirs.id}`) as Holon;
          changed = true;
        }
        holons.push(holon);
        laid.set(holon.id, holon);
      }

      for (const id of commit.act.gone) {
        const [read, current] = [await holonAt(store, before, id), await now(id)];
        if (current !== null && current !== undefined && !same(read, current))
          throw new Conflict(`${folder}: ${id} changed on our side, removed on theirs`);
        laid.set(id, null);
      }

      if (changed) parts.set(name, holons);
    }
    replays.push({ store, ours, since, parts });
  }

  // Each act whose part changed in some store, by its content hash: its parts anew.
  const anew = new Map<string, Map<string, string>>();
  const toPut: [Store, Uint8Array][] = [];
  for (const { store, since, parts } of replays)
    for (const name of since) {
      const holons = parts.get(name);
      if (!holons) continue;
      const commit = await commitOf(store, name);
      const part = (await partOf(holons))!;
      toPut.push([store, part.bytes]);
      const key = await hashOf(contentOf(commit.act));
      if (!anew.has(key)) anew.set(key, new Map());
      anew.get(key)!.set(commit.own, part.hash);
    }

  // An act whose part changed must be laid again in every store it touches, or they would
  // hold it differently.
  const laidIn = new Map<string, Set<string>>();
  for (const { store, since } of replays)
    for (const name of since) {
      const commit = await commitOf(store, name);
      const key = await hashOf(contentOf(commit.act));
      if (!laidIn.has(key)) laidIn.set(key, new Set());
      laidIn.get(key)!.add(commit.own);
    }
  for (const { store, since } of replays)
    for (const name of since) {
      const commit = await commitOf(store, name);
      const key = await hashOf(contentOf(commit.act));
      if (!anew.has(key)) continue;
      for (const [root, part] of commit.act.parts)
        if (part && !laidIn.get(key)!.has(root))
          throw new Conflict(`${store.folder}: an act merged here also writes the store ${root}, which is not being merged`);
    }

  for (const [store, bytes] of toPut) await store.history.put(bytes);

  // Then their commits laid over ours, each act with its parts anew where any changed.
  for (const { store, ours, since } of replays) {
    let latest = ours;
    let number = (await commitOf(store, ours)).number;
    for (const name of since) {
      const commit = await commitOf(store, name);
      const changed = anew.get(await hashOf(contentOf(commit.act)));
      const act = changed
        ? { ...commit.act, parts: commit.act.parts.map(([root, part]) => [root, changed.get(root) ?? part] as [string, string | null]) }
        : commit.act;
      latest = await store.history.put(commitBytes({ act, own: commit.own, predecessors: [latest], number: ++number }));
    }
    writeFileSync(join(store.folder, "head"), latest);
    rmSync(join(store.folder, "index"), { recursive: true, force: true });
    heads.set(store.folder, latest);
  }

  return heads;
}

// ---- Run after git stops on heads in conflict

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" });

if (import.meta.main) {
  const args = process.argv.slice(2);
  let merging: Merging[];
  if (args.length) {
    if (args.length % 3) throw new Error("give each store as its folder, our head and their head");
    merging = [];
    for (let i = 0; i < args.length; i += 3) merging.push({ folder: args[i]!, ours: args[i + 1]!, theirs: args[i + 2]! });
  } else {
    const root = git("rev-parse", "--show-toplevel").trim();
    const conflicted = git("diff", "--name-only", "--diff-filter=U", "-z").split("\0").filter((path) => /(^|\/)\.glass\/head$/.test(path));
    merging = conflicted.map((path) => ({
      folder: join(root, path.slice(0, -"/head".length)),
      ours: git("show", `:2:${path}`).trim(),
      theirs: git("show", `:3:${path}`).trim(),
    }));
    if (!merging.length) console.log("no store's head is in conflict");
  }

  try {
    const heads = await merge(merging);
    for (const [folder, head] of heads) {
      if (!args.length) git("add", "--", folder);
      console.log(`${folder}: head ${head}`);
    }
  } catch (error) {
    if (!(error instanceof Conflict)) throw error;
    console.error(`not merged, nothing written: ${error.message}`);
    process.exit(1);
  }
}
