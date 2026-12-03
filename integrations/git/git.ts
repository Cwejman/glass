// Git: an integration projecting a git repository into the field, read only. What it is
// it ships in its own store, the .glass beside it: its root, standing on glass; the types
// commit, branch, directory, file, head and changes; and the holons it projects into,
// whose bodies the repository gives as it runs:
//
//   head      the commit HEAD is at, and the branch checked out, if one is;
//   branches  every local branch, by its name, pointing at its commit;
//   commits   every commit reachable from a branch or from HEAD, by its sha: its message,
//             author and moment, the commits it follows, and the files it changed; a
//             file no longer in HEAD's tree is still answered by its path, as git keeps
//             it, though nameless, as a name belongs to the tree that holds a thing;
//   tree      the tree HEAD's commit records, all the way down, directories holding their
//             entries by name, a file with its blob, its size and, where its bytes are
//             text, its content;
//   changes   how the working tree differs from HEAD, each path as it stands in the index
//             and on disk, named by the hash of its content there.
//
// Running, it serves that same store, the same holons under the same ids and addresses;
// not running, strata serves it as kept, where each says it is not read. A holon git
// projects has an id derived from what names it in git (stores/ids.ts): a commit from its
// sha; a file or directory from its path, so it is one holon through every version, as
// its name belongs to the tree that holds it; a branch from its name. One git integration
// runs over its store at a time, as one location does.
//
// The repository stays git's: nothing is copied out of it, and every read asks git. The
// store's heads name the state it read, HEAD's commit, the branches and the changes, each
// by content, and every head it has had is answered as it was, since git keeps each
// commit and its tree. Of the working tree it projects only the changes, which a head
// keeps in its name. It is never written through: every change offered is refused, saying
// so.

import { watch, type FSWatcher } from "node:fs";
import { canonical } from "../../stores/canonical.ts";
import { hashOf, lineOf } from "../../stores/act.ts";
import { present, shipped } from "../../stores/buffer/buffer.ts";
import { derivedId, isDerived } from "../../stores/ids.ts";
import { refusals } from "../../stores/strata/refusals.ts";
import { heldBy } from "../../stores/strata/entries.ts";
import type { Act, Head, Holon, Question, Reply, Store } from "../../stores/store.ts";
import { contentsOf, entriesOf, git, historyOf, stateOf, topOf, treeAt, type State } from "./repository.ts";

// The wholes it projects into, by their names under its root.
const wholes = ["head", "branches", "commits", "tree", "changes"] as const;

// What its holons say under, so a question by any other key never asks the repository.
const keys = new Set([
  "$holds",
  "name",
  "instance",
  "says",
  "path",
  "content",
  "blob",
  "size",
  "message",
  "author",
  "when",
  "files",
  "tree",
  "parents",
  "commit",
  "branch",
  "entries",
  "holds",
]);

const held = (id: string) => ({ $ref: id, $holds: true });
const pointed = (id: string) => ({ $ref: id });

const sha256 = (text: string) => new Bun.CryptoHasher("sha256").update(text).digest("hex");
export const commitId = (sha: string) => derivedId(sha);
export const pathId = (path: string) => derivedId(sha256(`path ${path}`));
export const branchId = (name: string) => derivedId(sha256(`branch ${name}`));
// A tree git keeps at a path, by its hash and the path, since a name inside it is a path's.
export const treeId = (path: string, sha: string) => derivedId(sha256(`tree ${path} ${sha}`));

// Git over a repository, started from its own store and the folder the repository lies in.
export async function gitStore(own: Store, folder: string): Promise<Store> {
  const top = await topOf(folder);
  let kept = new Map((await shipped(own)).map((holon) => [holon.id, holon]));
  const root = [...kept.values()].find(
    (holon) => holon.name === "git" && ![...kept.values()].some((other) => heldBy(other).includes(holon.id)),
  );
  if (!root) throw new Error("git's own store holds no root called git");
  const rootId = root.id;
  const named = (whole: Holon, name: string) => {
    const found = heldBy(whole).find((id) => kept.get(id)?.name === name);
    if (!found) throw new Error(`git's own store holds no ${name}`);
    return kept.get(found)!;
  };
  const ids = Object.fromEntries(wholes.map((name) => [name, named(root, name).id])) as Record<
    (typeof wholes)[number],
    string
  >;
  const typesHolon = named(root, "types");
  const type = (name: string) => named(typesHolon, name).id;
  const types = {
    commit: type("commit"),
    branch: type("branch"),
    directory: type("directory"),
    file: type("file"),
    tree: type("tree"),
  };
  const live = new Set<string>([root.id, ...Object.values(ids)]);
  const ofGit = new Set<string>([...heldBy(typesHolon), ...live]);

  // Every state it has read by the name of its head's act, and the holons of the latest
  // few, worked out when first asked.
  const states = new Map<string, { head: Head; state: State }>();
  const projections = new Map<string, Projection>();
  const listeners = new Set<(head: Head | null) => void>();
  let head: Head | null = null;

  // Every tree git keeps that the store has met, by its holon's id: a commit's, or one
  // inside a tree read. A tree named by its hash never changes, so each is read once and
  // kept through every move of the store.
  const trees = new Map<string, { path: string; sha: string }>();
  const treeHolons = new Map<string, Holon>();
  // Each file's changes, newest first: the commit and the blob it left, or none.
  const changesOf = new Map<string, { commit: string; blob: string | null; path: string }[]>();

  // The repository read again; the store moves where it stands otherwise than before.
  let checking: Promise<unknown> = Promise.resolve();
  const check = () => (checking = checking.then(read));
  async function read() {
    const state = await stateOf(top);
    const act = await hashOf(canonical({ state, own: ownHead }));
    if (act === head?.act) return;
    head = { act, commit: await hashOf(canonical({ act, before: head?.commit ?? null })) };
    states.set(act, { head, state });
    for (const listener of listeners) listener(head);
  }

  // The holons of a state, the latest few kept, in two parts worked out when first
  // asked: what HEAD's tree and the branches give, and the history, which costs most.
  type Projection = { holons: Map<string, Holon>; tree: Promise<unknown>; history?: Promise<unknown> };
  function projected(act: string): Projection {
    if (!projections.has(act)) {
      const holons = new Map(kept);
      projections.set(act, { holons, tree: projectTree(states.get(act)!.state, holons) });
      while (projections.size > 3) projections.delete(projections.keys().next().value!);
    }
    return projections.get(act)!;
  }

  async function projectHistory(holons: Map<string, Holon>) {
    const history = await historyOf(top);
    holons.set(ids.commits, {
      ...kept.get(ids.commits)!,
      body: { holds: history.map(({ sha }) => held(commitId(sha))) },
    });
    changesOf.clear();
    for (const { sha, parents, tree, author, when, message, changed } of history) {
      const paths = changed.map(({ path }) => path);
      trees.set(treeId("", tree), { path: "", sha: tree });
      for (const { path, blob } of changed) {
        if (!changesOf.has(pathId(path))) changesOf.set(pathId(path), []);
        changesOf.get(pathId(path))!.push({ commit: sha, blob, path });
      }
      holons.set(commitId(sha), {
        id: commitId(sha),
        instance: [types.commit],
        name: sha,
        body: {
          message,
          author,
          when,
          parents: parents.map((each) => pointed(commitId(each))),
          tree: pointed(treeId("", tree)),
          files: paths.map((path) => pointed(pathId(path))),
        },
      });
      for (const path of paths)
        if (!holons.has(pathId(path)))
          holons.set(pathId(path), {
            id: pathId(path),
            instance: [types.file],
            body: {
              path,
              says: "Not in HEAD's tree: changed by a commit, and gone since or never on this line.",
            },
          });
    }
  }

  async function projectTree(state: State, holons: Map<string, Holon>) {
    const as = (id: string, body: Holon["body"]) => holons.set(id, { ...kept.get(id)!, body });
    const set = (holon: Holon) => holons.set(holon.id, holon);
    const entries = state.head.commit ? await treeAt(top, state.head.commit) : [];

    as(ids.head, {
      commit: state.head.commit ? pointed(commitId(state.head.commit)) : null,
      branch: state.head.branch ? pointed(branchId(state.head.branch)) : null,
    });

    as(ids.branches, { holds: state.branches.map(({ name }) => held(branchId(name))) });
    for (const { name, commit } of state.branches)
      set({
        id: branchId(name),
        instance: [types.branch],
        name,
        body: { commit: pointed(commitId(commit)) },
      });

    // The tree: each entry held by the directory above it, the top ones by the tree.
    const inside = new Map<string, string[]>([["", []]]);
    for (const { path } of entries) {
      const above = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
      if (!inside.has(above)) inside.set(above, []);
      inside.get(above)!.push(path);
    }
    as(ids.tree, { path: "", entries: inside.get("")!.map((path) => held(pathId(path))) });
    for (const { path, kind, object, size } of entries) {
      const name = path.slice(path.lastIndexOf("/") + 1);
      if (kind === "directory")
        set({
          id: pathId(path),
          instance: [types.directory],
          name,
          body: { path, entries: (inside.get(path) ?? []).map((each) => held(pathId(each))) },
        });
      else
        set({
          id: pathId(path),
          instance: [types.file],
          name,
          body:
            kind === "file"
              ? { path, blob: object, size }
              : { path, says: `A submodule, at commit ${object}, kept in a repository of its own.` },
        });
    }

    as(ids.changes, {
      entries: state.changes.map(({ path, index, tree, blob }) => ({
        path,
        index,
        tree,
        blob,
        ...(entries.some((entry) => entry.path === path) && { file: pointed(pathId(path)) }),
      })),
    });
  }

  // A file's content, read from git once asked: its text where its bytes are text, or
  // a word saying they are not.
  const decoder = new TextDecoder("utf-8", { fatal: true });
  async function filled(holons: Map<string, Holon>, among: Iterable<Holon>) {
    const wanting = [...among].filter(
      (holon) =>
        holon.instance.includes(types.file) &&
        typeof holon.body.blob === "string" &&
        !("content" in holon.body) &&
        !("says" in holon.body),
    );
    const contents = await contentsOf(top, [...new Set(wanting.map((holon) => holon.body.blob as string))]);
    for (const holon of wanting) {
      const bytes = contents.get(holon.body.blob as string);
      let content: string | null = null;
      try {
        content = bytes ? decoder.decode(bytes) : null;
      } catch {}
      holons.set(holon.id, {
        ...holon,
        body: {
          ...holon.body,
          ...(content !== null
            ? { content }
            : { says: bytes ? "Its bytes are not text." : "Git does not hold its blob." }),
        },
      });
    }
  }

  // Whether a question reaches what the repository gives, or only what git is.
  const reaches = (id: unknown) => typeof id === "string" && (isDerived(id) || live.has(id));
  function asksTheRepository(question: Question) {
    if ("holon" in question) return reaches(question.holon);
    if ("holons" in question) return question.holons.some(reaches);
    if ("address" in question) return reaches(question.address[0]);
    if ("whole" in question) return reaches(question.whole.id);
    if ("versions" in question) return reaches(question.versions);
    if ("said" in question) return keys.has(question.said.a);
    if ("facts" in question) {
      const { e, a, v } = question.facts;
      if (e !== undefined) return reaches(e);
      if (a !== undefined && !keys.has(a)) return false;
      if (v && typeof v === "object") return reaches(v.$ref) || ofGit.has(v.$ref);
      return true;
    }
    return false;
  }

  // The trees among the ids asked, read from git where not read before: each its path and
  // its entries by name, a directory pointing at its tree, a file at the file of its path
  // with the blob this tree holds there.
  async function readTrees(holons: Map<string, Holon>, asked: readonly string[]) {
    await Promise.all(
      asked.map(async (id) => {
        const tree = trees.get(id);
        if (!tree) return;
        if (!treeHolons.has(id)) {
          const within = (name: string) => (tree.path ? `${tree.path}/${name}` : name);
          const entries = (await entriesOf(top, tree.sha)).map(({ name, kind, object, size }) => {
            if (kind === "directory") {
              const sub = treeId(within(name), object);
              trees.set(sub, { path: within(name), sha: object });
              return { name, tree: pointed(sub) };
            }
            return kind === "file"
              ? { name, file: pointed(pathId(within(name))), blob: object, size }
              : { name, says: `A submodule, at commit ${object}, kept in a repository of its own.` };
          });
          treeHolons.set(id, { id, instance: [types.tree], body: { path: tree.path, entries } });
        }
        holons.set(id, treeHolons.get(id)!);
      }),
    );
  }

  // A file's versions, newest first: the file as each commit that changed it left it, its
  // blob and content, or let go there.
  async function versionsOf(id: string): Promise<Holon[]> {
    const changes = changesOf.get(id) ?? [];
    const contents = await contentsOf(top, [...new Set(changes.flatMap(({ blob }) => (blob ? [blob] : [])))]);
    return changes.map(({ commit, blob, path }) => {
      const bytes = blob ? contents.get(blob) : undefined;
      let content: string | null = null;
      try {
        content = bytes ? decoder.decode(bytes) : null;
      } catch {}
      return {
        id,
        instance: [types.file],
        body: {
          path,
          commit: pointed(commitId(commit)),
          ...(blob === null
            ? { says: "Let go by this commit." }
            : {
                blob,
                size: bytes?.length ?? null,
                ...(content !== null ? { content } : { says: "Its bytes are not text." }),
              }),
        },
      };
    });
  }

  // Whether a question reaches the history, beyond what the tree and the branches give.
  const ofHistory = new Set(["message", "author", "when", "files", "parents", "path"]);
  function asksTheHistory(question: Question, holons: ReadonlyMap<string, Holon>) {
    const beyond = (id: unknown) =>
      id === ids.commits ||
      id === rootId ||
      id === types.commit ||
      (typeof id === "string" && isDerived(id) && !holons.has(id));
    if ("holon" in question) return beyond(question.holon);
    if ("holons" in question) return question.holons.some(beyond);
    if ("address" in question) return beyond(question.address[0]);
    if ("whole" in question) return beyond(question.whole.id);
    if ("versions" in question) return true;
    if ("said" in question) return question.said.a === "name" || ofHistory.has(question.said.a);
    if ("facts" in question) {
      const { e, a, v } = question.facts;
      if (e !== undefined) return beyond(e);
      if (a !== undefined && ofHistory.has(a)) return true;
      if (v === undefined) return true;
      return typeof v === "object" ? beyond(v.$ref) : typeof v === "string" && /^[0-9a-f]{40}$/.test(v);
    }
    return true;
  }

  async function answer(asked: Head, question: Question) {
    await checking;
    const had = states.get(asked.act);
    if (had?.head.commit !== asked.commit) throw new Error(`a head git's store never had: ${asked.commit}`);

    if ("act" in question) return lines(states.has(question.act) ? [{ act: question.act }] : []);
    if ("acts" in question) return lines([]);
    if (!asksTheRepository(question)) return present(kept, question);

    const projection = projected(asked.act);
    const { holons } = projection;
    await projection.tree;
    if (asksTheHistory(question, holons)) await (projection.history ??= projectHistory(holons));
    await readTrees(holons, askedIds(question));
    if ("versions" in question)
      return changesOf.has(question.versions)
        ? encoder.encode((await versionsOf(question.versions)).map((holon) => `${lineOf(holon)}\n`).join(""))
        : present(holons, question);
    if (
      ("facts" in question &&
        question.facts.e === undefined &&
        [undefined, "content"].includes(question.facts.a)) ||
      ("said" in question && question.said.a === "content")
    )
      await filled(holons, holons.values());
    else if ("facts" in question)
      await filled(
        holons,
        [holons.get(question.facts.e!)].filter((each): each is Holon => !!each),
      );
    if ("facts" in question || "said" in question) return present(holons, question);

    const first = decoded(present(holons, question)) as Holon[];
    await filled(holons, first);
    return encoder.encode(first.map((holon) => `${lineOf(holons.get(holon.id)!)}\n`).join(""));
  }

  // The ids a question names, as trees may be among them.
  function askedIds(question: Question): string[] {
    if ("holon" in question) return [question.holon];
    if ("holons" in question) return question.holons;
    if ("whole" in question) return [question.whole.id];
    if ("address" in question) return [question.address[0]];
    if ("facts" in question && question.facts.e !== undefined) return [question.facts.e];
    return [];
  }

  async function offer(act: Act): Promise<Reply> {
    const refused = await refusals(act);
    return {
      refused: [
        ...refused,
        {
          rule: "git",
          says: "git is read here and not yet written through the field: committing, branching and editing wait on the author's word",
        },
      ],
    };
  }

  // Following the repository, from the first subscriber to the last: its working tree
  // and its git folders watched, each burst of changes read once.
  let watchers: FSWatcher[] = [];
  let soon: Timer | undefined;
  const changed = () => {
    clearTimeout(soon);
    soon = setTimeout(() => void check(), 100);
  };
  async function follow(on: boolean) {
    for (const watcher of watchers) watcher.close();
    watchers = [];
    clearTimeout(soon);
    if (!on) return;
    const folders = new Set([
      top,
      ...(await git(top, ["rev-parse", "--absolute-git-dir", "--git-common-dir"]))
        .trim()
        .split("\n")
        .map((dir) => (dir.startsWith("/") ? dir : `${top}/${dir}`)),
    ]);
    watchers = [...folders].map((dir) => watch(dir, { recursive: true, persistent: false }, changed));
  }

  async function subscribe(listener: (head: Head | null) => void) {
    await check();
    if (!listeners.size) await follow(true);
    listeners.add(listener);
    listener(head);
    return () => {
      if (listeners.delete(listener) && !listeners.size) void follow(false);
    };
  }

  // Its own store followed too: where what git is changes, as its components are written
  // again, it is read anew, and the store moves, so nothing it serves is left behind.
  let ownHead: string | null = null;
  await own.subscribe((now) => {
    if (!now || now.act === ownHead) return;
    const first = ownHead === null;
    ownHead = now.act;
    if (first) return;
    checking = checking.then(async () => {
      kept = new Map((await shipped(own)).map((holon) => [holon.id, holon]));
      projections.clear();
    });
    void check();
  });

  return { read: answer, offer, subscribe };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const lines = (all: unknown[]) => encoder.encode(all.map((line) => `${JSON.stringify(line)}\n`).join(""));
const decoded = (bytes: Uint8Array) =>
  decoder
    .decode(bytes)
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
