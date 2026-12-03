// Git read through the field: a repository made for each test, git started over it with its
// own store, and the field asked in glass's language as anyone asks it.

import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { applying, found } from "../../language/shipped.ts";
import { engineOver, open, storesHere } from "../../stores.ts";
import type { Head, Holon, Store } from "../../stores/store.ts";
import { gitStore } from "./git.ts";
import { git } from "./repository.ts";

const made: string[] = [];
const stops: (() => unknown)[] = [];
afterEach(async () => {
  for (const stop of stops.splice(0)) await stop();
  made.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

const own = () => open(join(import.meta.dir, ".glass"));

// A repository: main with two commits, a branch with one more, and a working tree changed.
async function repository() {
  const top = mkdtempSync(join(tmpdir(), "git-"));
  made.push(top);
  const run = (...args: string[]) => git(top, args);
  const write = (path: string, text: string) => {
    mkdirSync(join(top, path, ".."), { recursive: true });
    writeFileSync(join(top, path), text);
  };
  const commit = async (says: string) => {
    await run("add", "-A");
    await run("-c", "user.name=Test", "-c", "user.email=test@glass", "commit", "-q", "-m", says);
  };

  await run("init", "-q", "-b", "main");
  write("README.md", "# A repository\n");
  write("notes/.glass/head", "a store's head\n");
  await commit("The first");
  write("notes/today.md", "Today.\n");
  await commit("Notes begun");
  await run("checkout", "-q", "-b", "feature");
  write("code/a.ts", "export const a = 1;\n");
  await commit("Code on a branch");
  await run("checkout", "-q", "main");
  write("README.md", "# A repository, changed\n");
  write("loose.txt", "not yet added\n");
  return { top, run, write, commit };
}

// An engine over glass's stores, git running over the repository in place of its own.
async function fieldOver(top: string) {
  const stores = new Map([...(await storesHere())].filter(([name]) => name !== "git"));
  const engine = await engineOver(stores);
  await engine.mount("git", await gitStore(own(), top));
  stops.push(() => engine.unmount("git"));
  const language = await found((read) => engine.read(read));
  return async (text: string) => {
    const parsed = await engine.read(applying(language, "parse", text));
    if (!("value" in parsed)) throw new Error(parsed.problem);
    const answer = await engine.read(parsed.value as never);
    if (!("value" in answer)) throw new Error(answer.problem);
    return answer.value;
  };
}

test("where HEAD is, the branches, and HEAD's tree, a file holding its content", async () => {
  const { top } = await repository();
  const ask = await fieldOver(top);

  expect(await ask("@git:git/head.branch.name")).toBe("main");
  expect(await ask("@git:git/head.commit.message")).toBe("Notes begun");
  expect(await ask("@git:git/branches.holds | map(b => b.name)")).toEqual(["feature", "main"]);
  expect(await ask("@git:git/tree.entries | map(e => e.name)")).toEqual(["README.md", "notes"]);
  expect(await ask('@git:git/tree/notes/"today.md".content')).toBe("Today.\n");
  // HEAD's tree, not the disk: the README as committed.
  expect(await ask('@git:git/tree/"README.md".content')).toBe("# A repository\n");
});

test("what a branch holds that main does not, and the commits touching a folder", async () => {
  const { top } = await repository();
  const ask = await fieldOver(top);

  expect(await ask("ahead(@git:git/branches/feature, @git:git/branches/main) | map(c => c.message)")).toEqual(
    ["Code on a branch"],
  );
  expect(await ask("ahead(@git:git/branches/main, @git:git/branches/feature)")).toEqual([]);
  expect(await ask('touching(@git:git/tree/notes/".glass") | map(c => c.message)')).toEqual(["The first"]);
  expect(await ask("touching(@git:git/tree/notes) | size")).toBe(2);
});

test("a commit points at the files it changed; one gone from the tree is answered by its path", async () => {
  const { top, run, commit } = await repository();
  await run("rm", "-q", "notes/today.md");
  await commit("Notes let go");
  const ask = await fieldOver(top);

  // The commit took the README changed and the loose file added beside the note let go.
  expect(await ask("@git:git/head.commit.files | map(f => f.path)")).toEqual([
    "README.md",
    "loose.txt",
    "notes/today.md",
  ]);
  expect(await ask("@git:git/head.commit.files | map(f => f.name)")).toEqual([
    "README.md",
    "loose.txt",
    null,
  ]);
  expect(await ask('changing([@git:git/tree/"README.md"]) | map(c => c.message)')).toEqual([
    "Notes let go",
    "The first",
  ]);
});

test("every commit points at its tree, so every branch is navigable, read from git as it is opened", async () => {
  const { top } = await repository();
  const ask = await fieldOver(top);

  expect(await ask("@git:git/branches/feature.commit.tree.entries | map(e => e.name)")).toEqual([
    "README.md",
    "code",
    "notes",
  ]);
  expect(await ask("@git:git/branches/main.commit.tree.entries | map(e => e.name)")).toEqual([
    "README.md",
    "notes",
  ]);
  const code = '@git:git/branches/feature.commit.tree.entries | filter(e => eq(e.name, "code"))';
  expect(await ask(`${code} | map(e => e.tree.entries | map(f => f.file.path))`)).toEqual([["code/a.ts"]]);
});

test("a file's versions, newest first, each as a commit left it", async () => {
  const { top, write, commit } = await repository();
  write("README.md", "# A repository, again\n");
  await commit("The README again");
  const ask = await fieldOver(top);

  expect(
    await ask('versions(@git:git/tree/"README.md") | map(v => [v.body.commit.message, v.body.content])'),
  ).toEqual([
    ["The README again", "# A repository, again\n"],
    ["The first", "# A repository\n"],
  ]);
});

test("the uncommitted changes, each named by the hash of its content on disk", async () => {
  const { top, run } = await repository();
  const ask = await fieldOver(top);

  const changes = (await ask("@git:git/changes.entries")) as {
    path: string;
    tree: string;
    blob: string;
    file?: unknown;
  }[];
  expect(changes.map(({ path, tree }) => [path, tree])).toEqual([
    ["README.md", "modified"],
    ["loose.txt", "untracked"],
  ]);
  expect(changes[0]!.blob).toBe((await run("hash-object", "README.md")).trim());
  expect(changes[0]!.file).toBeDefined();
  expect(changes[1]!.file).toBeUndefined();
});

test("the store moves with the repository, and a head it had is answered as it was", async () => {
  const { top, commit } = await repository();
  const store = await gitStore(own(), top);
  const heads: Head[] = [];
  const stop = await store.subscribe((head) => head && heads.push(head));
  stops.push(stop);

  const before = heads[0]!;
  await commit("Changed and added");
  for (let waited = 0; heads.length < 2 && waited < 5000; waited += 50) await Bun.sleep(50);
  expect(heads.length).toBeGreaterThan(1);
  const now = heads.at(-1)!;

  const headIn = async (at: Head) => {
    const holons = await holonsOf(store, at);
    const head = holons.find((holon) => holon.name === "head" && "commit" in holon.body)!;
    const commit = holons.find((holon) => holon.id === (head.body.commit as { $ref: string }).$ref);
    return commit?.body.message;
  };
  expect(await headIn(before)).toBe("Notes begun");
  expect(await headIn(now)).toBe("Changed and added");
});

test("git is never written through the field, and says so", async () => {
  const { top } = await repository();
  const store = await gitStore(own(), top);
  const reply = await store.offer({ holons: [], parts: [], gone: [], at: [] } as never);
  expect("refused" in reply && reply.refused.some(({ rule }) => rule === "git")).toBe(true);
});

test("kept, not running, what git projects into says it is not read", async () => {
  const kept = own();
  let head: Head | null = null;
  (await kept.subscribe((now) => void (head = now)))();
  const said = new TextDecoder().decode(await kept.read(head!, { facts: { a: "says" } }));
  expect(said).toContain("Read from git while the integration runs");
});

// Every holon of a store at a head: the root and all it holds, and the commits beside.
async function holonsOf(store: Store, at: Head): Promise<Holon[]> {
  const lines = (bytes: Uint8Array) =>
    new TextDecoder()
      .decode(bytes)
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  const named = lines(await store.read(at, { facts: { a: "name" } })) as { e: string }[];
  return lines(await store.read(at, { holons: [...new Set(named.map(({ e }) => e))] })) as Holon[];
}
