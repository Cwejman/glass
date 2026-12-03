// A git repository, read from git itself on a machine: what the git integration projects
// into the field. Nothing here knows of holons; it asks git with the commands a developer
// would run, and gives back what git answered as plain values. Git is asked in its own
// plain words, whatever the reader's language, so a refusal reads the same everywhere, and
// never takes the locks git takes only to tidy, so reading never stands in a writer's way.
//
//   state      what the integration's head names: the commit HEAD is at and the branch
//              checked out, every local branch and its commit, and how the working tree
//              differs from HEAD, each changed file named by the hash of its content as it
//              is on disk, as git would store it. So a state is named by content alone.
//   history    every commit reachable from a branch or from HEAD, with its parents and the
//              paths it changed; a merge, what it brought into its first parent.
//   tree       the tree a commit records, all the way down: each directory and file by its
//              path, a file with its blob and size.
//   contents   blobs by their hashes, through one cat-file.
//
// Renames are not looked for: git finds them by comparing contents, which costs a second
// over this repository's history, and a rename reads plainly as one path gone and one come.

import { stat } from "node:fs/promises";
import { join } from "node:path";

export type Branch = { name: string; commit: string };

// A path that differs from HEAD: how it stands in the index and in the working tree, and,
// where it is on disk, the hash of its content there.
export type Change = { path: string; index: string; tree: string; blob: string | null };

export type State = {
  top: string;
  head: { commit: string | null; branch: string | null };
  branches: Branch[];
  changes: Change[];
};

// A commit, and each path it changed with the blob it left there, or null where it let the
// path go.
export type Commit = {
  sha: string;
  parents: string[];
  tree: string;
  author: string;
  when: string;
  message: string;
  changed: { path: string; blob: string | null }[];
};

export type Entry = {
  path: string;
  kind: "directory" | "file" | "commit";
  object: string;
  size: number | null;
};

const env = { ...Bun.env, LC_ALL: "C" };

// Runs git in a folder, giving what it printed, or throwing what it said.
export async function git(folder: string, args: string[], input?: string): Promise<string> {
  const run = Bun.spawn(["git", "--no-optional-locks", ...args], {
    cwd: folder,
    env,
    stdin: input === undefined ? "ignore" : new TextEncoder().encode(input),
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ]);
  if (code !== 0) throw new Error(`git ${args[0]} could not read ${folder}: ${err.trim()}`);
  return out;
}

const fields = (text: string, by: string) => text.split(by).filter((each) => each !== "");

// The top folder of the repository a folder lies in.
export const topOf = async (folder: string) => (await git(folder, ["rev-parse", "--show-toplevel"])).trim();

// ---- State

export async function stateOf(top: string): Promise<State> {
  const [refs, status] = await Promise.all([
    git(top, ["for-each-ref", "--format=%(refname:strip=2)%00%(objectname)", "refs/heads"]),
    git(top, ["status", "--porcelain=v2", "-z", "--branch", "--untracked-files=all", "--no-renames"]),
  ]);

  const head: State["head"] = { commit: null, branch: null };
  const changes: Omit<Change, "blob">[] = [];
  for (const line of fields(status, "\0")) {
    if (line.startsWith("# branch.oid "))
      head.commit = line.slice(13) === "(initial)" ? null : line.slice(13);
    else if (line.startsWith("# branch.head "))
      head.branch = line.slice(14) === "(detached)" ? null : line.slice(14);
    else if (line.startsWith("1 ") || line.startsWith("u ")) {
      const parts = line.split(" ");
      const path = parts.slice(line.startsWith("1 ") ? 8 : 10).join(" ");
      changes.push({ path, index: said(parts[1]![0]!), tree: said(parts[1]![1]!) });
    } else if (line.startsWith("? ")) changes.push({ path: line.slice(2), index: "", tree: "untracked" });
  }

  // Each changed file on disk, named by the hash of what it holds there.
  const onDisk = (
    await Promise.all(
      changes.map(async ({ path }) =>
        (await stat(join(top, path)).catch(() => null))?.isFile() ? path : null,
      ),
    )
  ).filter((path): path is string => path !== null);
  const hashed = onDisk.length
    ? fields(await git(top, ["hash-object", "--no-filters", "--stdin-paths"], `${onDisk.join("\n")}\n`), "\n")
    : [];
  const blobs = new Map(onDisk.map((path, i) => [path, hashed[i]!]));

  return {
    top,
    head,
    branches: fields(refs, "\n").map((line) => {
      const [name, commit] = line.split("\0") as [string, string];
      return { name, commit };
    }),
    changes: changes.map((change) => ({ ...change, blob: blobs.get(change.path) ?? null })),
  };
}

// What a letter of git's status says.
function said(letter: string) {
  const words: Record<string, string> = {
    ".": "",
    M: "modified",
    T: "modified",
    A: "added",
    D: "deleted",
    R: "renamed",
    C: "copied",
    U: "unmerged",
  };
  return words[letter] ?? letter;
}

// ---- History

export async function historyOf(top: string): Promise<Commit[]> {
  const log = await git(top, [
    "log",
    "--branches",
    "--no-renames",
    "--diff-merges=first-parent",
    "--raw",
    "--no-abbrev",
    "-z",
    "--format=%x1e%H%x00%P%x00%T%x00%an <%ae>%x00%cI%x00%B",
    ...((await headCommit(top)) ? ["HEAD"] : []),
  ]);

  return fields(log, "\x1e").map((record) => {
    const [sha, parents, tree, author, when, message, ...raw] = record.split("\0") as string[];
    // Each change git lists: ":mode mode before after status", then its path.
    const changed: Commit["changed"] = [];
    for (let i = 0; i + 1 < raw.length; i += 2) {
      const after = raw[i]!.trim().split(" ")[3]!;
      changed.push({ path: raw[i + 1]!, blob: /^0+$/.test(after) ? null : after });
    }
    return {
      sha: sha!,
      parents: fields(parents!, " "),
      tree: tree!,
      author: author!,
      when: when!,
      message: message!.trim(),
      changed,
    };
  });
}

const headCommit = (top: string) =>
  git(top, ["rev-parse", "-q", "--verify", "HEAD^{commit}"]).then(
    (sha) => sha.trim(),
    () => "",
  );

// ---- A commit's tree

// One tree as git keeps it, its entries alone, each by its name.
export async function entriesOf(top: string, tree: string): Promise<(Entry & { name: string })[]> {
  const listed = await git(top, ["ls-tree", "-l", "-z", tree]);
  return fields(listed, "\0").map((line) => {
    const [meta, name] = line.split("\t") as [string, string];
    const [, type, object, size] = meta.split(/ +/) as [string, string, string, string];
    const kind = type === "tree" ? "directory" : type === "blob" ? "file" : "commit";
    return { name, path: name, kind, object, size: kind === "file" ? Number(size) : null };
  });
}

export async function treeAt(top: string, commit: string): Promise<Entry[]> {
  const listed = await git(top, ["ls-tree", "-r", "-t", "-l", "-z", commit]);
  return fields(listed, "\0").map((line) => {
    const [meta, path] = line.split("\t") as [string, string];
    const [, type, object, size] = meta.split(/ +/) as [string, string, string, string];
    const kind = type === "tree" ? "directory" : type === "blob" ? "file" : "commit";
    return { path, kind, object, size: kind === "file" ? Number(size) : null };
  });
}

// ---- Contents

// Blobs by their hashes, read through one cat-file, each as its bytes; one git does not
// hold is left out.
export async function contentsOf(top: string, blobs: readonly string[]): Promise<Map<string, Uint8Array>> {
  const found = new Map<string, Uint8Array>();
  if (!blobs.length) return found;

  const run = Bun.spawn(["git", "--no-optional-locks", "cat-file", "--batch"], {
    cwd: top,
    env,
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
  });
  run.stdin.write(`${blobs.join("\n")}\n`);
  run.stdin.end();
  const all = new Uint8Array(await new Response(run.stdout).arrayBuffer());
  await run.exited;

  const decoder = new TextDecoder();
  let at = 0;
  for (const asked of blobs) {
    const end = all.indexOf(10, at);
    if (end < 0) throw new Error(`git cat-file stopped before answering for ${asked}`);
    const header = decoder.decode(all.subarray(at, end));
    at = end + 1;
    if (header.endsWith(" missing")) continue;
    const size = Number(header.split(" ")[2]);
    found.set(asked, all.slice(at, at + size));
    at += size + 1;
  }
  return found;
}
