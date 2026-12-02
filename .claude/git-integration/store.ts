// Git's own store, integrations/git/.glass, written once through the engine: its root,
// standing on glass; its types; and the wholes it projects into, each saying, as kept,
// that it is read from git only while the integration runs.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { engineHere, open } from "../../stores.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const shape = { $ref: "1M75HB35AC75003" };
const folder = join(import.meta.dir, "../../integrations/git/.glass");
const k = (says: string, shape: unknown, more: Record<string, unknown> = {}) => ({ says, shape, ...more });
const unread =
  "Read from git while the integration runs on a machine; kept here, it holds nothing of any repository.";

const types = {
  commit: {
    says: "A commit git keeps, named by its sha.",
    mould: {
      message: k("What the commit says of itself.", "string"),
      author: k("Who made it, as git names them: a name and an address.", "string"),
      when: k("When it was committed.", "date"),
      parents: k(
        "The commits it follows, first the one it was made upon.",
        { list: "ref" },
        { holds: false },
      ),
      paths: k(
        "The paths it changed, from the repository's top; a merge, what it brought into its first parent.",
        { list: "string" },
      ),
    },
  },
  branch: {
    says: "A local branch, named by its name.",
    mould: { commit: k("The commit it is at.", "ref", { holds: false }) },
  },
  directory: {
    says: "A directory of a commit's tree, one holon through every version, its id derived from its path.",
    mould: {
      path: k("Its path from the repository's top; the tree's own is empty.", "string"),
      entries: k("What it holds, each by its name.", { list: "ref" }, { holds: true }),
      says: k("Where it is not read.", "string", { optional: true }),
    },
  },
  file: {
    says: "A file of a commit's tree, one holon through every version, its id derived from its path.",
    mould: {
      path: k("Its path from the repository's top.", "string"),
      blob: k("The hash git names its content by.", "string", { optional: true }),
      size: k("How many bytes it holds.", "number", { optional: true }),
      content: k("Its content, where its bytes are text.", "string", { optional: true }),
      says: k("Why it has no content: its bytes are not text, or it is a submodule.", "string", {
        optional: true,
      }),
    },
  },
  head: {
    says: "Where the working tree stands: the commit HEAD is at, and the branch checked out.",
    mould: {
      commit: k("The commit HEAD is at; nothing in a repository with none.", "ref", {
        holds: false,
        optional: true,
      }),
      branch: k("The branch checked out; nothing where HEAD is detached.", "ref", {
        holds: false,
        optional: true,
      }),
      says: k("Where it is not read.", "string", { optional: true }),
    },
  },
  changes: {
    says: "How the working tree differs from HEAD.",
    mould: {
      entries: k(
        "Each path that differs: path; index and tree, how it stands in the index and on disk, as added, modified, deleted, renamed, unmerged or untracked, or empty where it does not differ there; blob, the hash of its content on disk, as git would name it; and file, the file it is in HEAD's tree, where it is there.",
        "json",
        { optional: true },
      ),
      says: k("Where it is not read.", "string", { optional: true }),
    },
  },
};

const engine = await engineHere();
mkdirSync(folder, { recursive: true });
await engine.mount("git", open(folder), { write: true });
const typeNames = Object.keys(types);
const said = await engine.commit({
  says: "Git, an integration projecting a git repository into the field, read only: its root, standing on glass, its types, and the wholes it projects into, kept saying they are not read",
  at: {},
  into: "git",
  holons: [
    {
      id: "~git",
      instance: ["1M75HB35AC75002"],
      name: "git",
      body: {
        contents: ["~head", "~branches", "~commits", "~tree", "~changes", "~types"].map(held),
        dependencies: [held("~glass")],
        shape,
      },
    },
    { id: "~glass", instance: ["1M75HB35AC75001"], name: "glass", body: { shape } },
    {
      id: "~types",
      instance: [],
      name: "types",
      body: { holds: typeNames.map((name) => held(`~t-${name}`)) },
    },
    ...Object.entries(types).map(([name, { says, mould }]) => ({
      id: `~t-${name}`,
      instance: [],
      name,
      body: { says },
      mould,
    })),
    { id: "~head", instance: ["~t-head"], name: "head", body: { says: unread } },
    { id: "~branches", instance: [], name: "branches", body: { says: unread } },
    { id: "~commits", instance: [], name: "commits", body: { says: unread } },
    { id: "~tree", instance: ["~t-directory"], name: "tree", body: { path: "", entries: [], says: unread } },
    { id: "~changes", instance: ["~t-changes"], name: "changes", body: { says: unread } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 600));
process.exit("landed" in (said as object) ? 0 : 1);
