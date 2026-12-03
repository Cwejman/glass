// Git's own store, as kept: the type tree, a directory as one commit keeps it, and the
// commit's tree.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";

type Written = { id: string; instance: string[]; name?: string; mould?: Record<string, unknown>; body: Record<string, unknown> };
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);
const { git } = (await holonsHere("git")) as { git: Written[] };
const types = git.find((h) => h.name === "types" && Array.isArray(h.body.holds))!;
const commit = git.find((h) => h.name === "commit" && h.mould && refs(types.body.holds).includes(h.id))!;

const engine = await engineOver(await storesHere(), { writes: ["git"] });
const done = await engine.commit({
  says: "Git's tree: a directory as one commit keeps it, every commit pointing at its own, so every branch and every commit is navigable",
  at: {},
  into: "git",
  holons: [
    {
      id: "~tree",
      instance: [],
      name: "tree",
      body: { says: "A directory as one commit keeps it, named by git's hash of it and its path, read from git when asked: its entries by name, holding no bytes, so a partial integration holding only git's index answers it too." },
      mould: {
        path: { says: "Its path from the repository's top; a commit's own tree's is empty.", shape: "string" },
        entries: {
          says: "What it holds, each by its name: a directory pointing at its tree; a file pointing at the file of its path, with the blob this tree holds there and its size.",
          shape: "json",
        },
      },
    },
    { ...commit, mould: { ...commit.mould, tree: { says: "The tree it records, its own directory at the repository's top.", shape: "ref", holds: false } } },
    { ...types, body: { ...types.body, holds: [...(types.body.holds as unknown[]), { $ref: "~tree", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 160));
process.exit("landed" in (done as object) ? 0 : 1);
