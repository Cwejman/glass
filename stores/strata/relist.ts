// Writing every store's history again with its parts listed: run once, as the stores move
// from parts named by the hash of their bytes to parts named by the list of their holons'
// hashes (../listed.ts). Every commit is written again in its order, the same in all it
// says, its holons the same bytes, but its parts named anew, the heads its maker had read
// named by the commits as written anew, and each commit following the one written anew
// before it. A commit's heads may name another store's, so the stores are written
// together, a commit waiting until the commits its heads name are written.
//
// Each store's new history is written beside its folder, then put in its place, and its
// index removed, to be rebuilt from the history on the first read.
//
//   bun stores/strata/relist.ts <folder of a store> …

import { existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { contentOf, hashOf, partOf } from "../act.ts";
import type { Head, Holon } from "../store.ts";
import { linesOf } from "../listed.ts";
import { commitAt, commitBytes, latestCommit, type Commit } from "./head.ts";
import { folderStorage } from "./storage/folder.ts";

const decoder = new TextDecoder();

type Store = { folder: string; root: string; chain: { name: string; commit: Commit }[] };

async function chainOf(folder: string) {
  const history = folderStorage(folder);
  const chain: Store["chain"] = [];
  for (let name = await latestCommit(history); name; ) {
    const commit = await commitAt(history, name);
    if (commit.predecessors.length > 1) throw new Error(`${folder}: a commit of many predecessors`);
    chain.push({ name, commit });
    name = commit.predecessors[0] ?? null;
  }
  return chain.reverse();
}

export async function relist(folders: string[]) {
  const stores = new Map<string, Store>();
  for (const folder of folders) {
    const chain = await chainOf(folder);
    stores.set(chain.at(-1)!.commit.own, { folder, root: chain.at(-1)!.commit.own, chain });
  }

  const beside = (folder: string) => `${folder}.relisted`;
  for (const { folder } of stores.values()) rmSync(beside(folder), { recursive: true, force: true });

  // A store's part of an old commit, by its old name, and its new name; the new blob
  // written into the store's new history.
  const parts = new Map<string, string>();
  async function partAnew(root: string, old: string) {
    const key = `${root} ${old}`;
    if (parts.has(key)) return parts.get(key)!;

    const store = stores.get(root);
    if (!store) throw new Error(`a part of ${root}, a store not given`);
    const text = decoder.decode(await folderStorage(store.folder).read(old));
    const holons = text.split("\n").map((line) => JSON.parse(line) as Holon);
    const part = (await partOf(holons))!;

    // The holons must be the same bytes, in the same order.
    const lines = linesOf(part.bytes).map((line) => decoder.decode(line));
    if (lines.join("\n") !== text)
      throw new Error(`${store.folder}: the part ${old} is not written as parts are`);

    await folderStorage(beside(store.folder)).put(part.bytes);
    parts.set(key, part.hash);
    return part.hash;
  }

  // The head each old commit stands for, written anew, by store and old name.
  const heads = new Map<string, Head>();
  const headKey = (root: string, name: string) => `${root} ${name}`;

  const next = new Map([...stores.keys()].map((root) => [root, 0]));
  for (let moved = true; moved; ) {
    moved = false;
    for (const store of stores.values()) {
      const history = folderStorage(beside(store.folder));

      for (let i = next.get(store.root)!; i < store.chain.length; i++) {
        const { name, commit } = store.chain[i]!;
        const { when, says, by, gone } = commit.act;
        if (commit.act.at.some(([root, head]) => !heads.has(headKey(root, head.commit)))) break;

        const at = commit.act.at.map(([root, head]) => [root, heads.get(headKey(root, head.commit))!] as [string, Head]);
        const partsAnew = await Promise.all(
          commit.act.parts.map(async ([root, part]) => [root, part && (await partAnew(root, part))] as [string, string | null]),
        );
        const act = by === undefined
          ? { when, says, at, gone, parts: partsAnew }
          : { when, says, by, at, gone, parts: partsAnew };

        const before = i === 0 ? [] : [heads.get(headKey(store.root, store.chain[i - 1]!.name))!.commit];
        const written = await history.put(commitBytes({ act, own: commit.own, predecessors: before, number: commit.number }));
        heads.set(headKey(store.root, name), { act: await hashOf(contentOf(act)), commit: written });

        next.set(store.root, i + 1);
        moved = true;
      }
    }
  }

  for (const store of stores.values())
    if (next.get(store.root)! < store.chain.length)
      throw new Error(`${store.folder}: its commits name heads never written`);

  // Each store's new history put in its place, its head the last commit written anew.
  for (const store of stores.values()) {
    const latest = heads.get(headKey(store.root, store.chain.at(-1)!.name))!;
    const history = folderStorage(beside(store.folder));
    if (!(await history.moveHead(null, latest.commit))) throw new Error(`${store.folder}: its new head did not move`);

    rmSync(join(store.folder, "index"), { recursive: true, force: true });
    rmSync(join(store.folder, "blobs"), { recursive: true, force: true });
    renameSync(join(beside(store.folder), "blobs"), join(store.folder, "blobs"));
    renameSync(join(beside(store.folder), "head"), join(store.folder, "head"));
    rmSync(beside(store.folder), { recursive: true, force: true });
    console.log(`${store.folder}: ${store.chain.length} commits written anew, head ${latest.commit}`);
  }
}

if (import.meta.main) {
  const folders = process.argv.slice(2);
  if (!folders.length || folders.some((folder) => !existsSync(join(folder, "head"))))
    throw new Error("give the folder of every store, each holding a head");
  await relist(folders);
}
