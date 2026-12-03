// Git's own store, as kept, written again through the engine: a commit points at the files
// it changed rather than naming their paths; the file type says what a file outside HEAD's
// tree is; and the functions gathered under a whole of their own, touching read through
// the files a commit points at.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; mould?: Record<string, unknown>; body: Record<string, unknown> };
const held = (id: string) => ({ $ref: id, $holds: true });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);

const { git } = (await holonsHere("git")) as { git: Written[] };
const named = (name: string, has: (h: Written) => boolean = () => true) => git.find((h) => h.name === name && has(h))!;
const root = named("git", (h) => Array.isArray(h.body.contents));
const types = named("types", (h) => Array.isArray(h.body.holds));
const typeOf = (name: string) => git.find((h) => h.name === name && h.mould && refs(types.body.holds).includes(h.id))!;
const fns = ["ancestors", "ahead", "touching"].map((n) => named(n, (h) => refs(root.body.contents).includes(h.id)));
const touching = fns[2]!;

const engine = await engineOver(await storesHere(), { writes: ["git"] });
const language = await found((read) => engine.read(read));

// The holons a function holds, beside itself, as they stand: let go when it is written again.
const whole = await engine.read(applying(language, "whole", { $ref: touching.id }));
if (!("value" in whole)) throw new Error(whole.problem);
const before = Object.keys((whole.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== touching.id);

const text = `(directory) => @git:git/commits.holds | filter(c => lt(0, size(filter(c.files, f => eq(take(split(f.path, "/"), size(split(directory.path, "/"))), split(directory.path, "/"))))))`;
const parsed = await engine.read(applying(language, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~t$1"')) as Written[];
const fresh = written.find(({ id }) => id === "~t1")!;

const commit = typeOf("commit"), file = typeOf("file");
const { paths: _paths, ...commitMould } = commit.mould as Record<string, unknown>;
const done = await engine.commit({
  says: "Git's commits point at the files they changed; a file outside HEAD's tree said; its functions gathered under a whole of their own, touching read through the files a commit points at",
  at: {},
  into: "git",
  holons: [
    ...written.filter(({ id }) => id !== fresh.id),
    { ...touching, body: { says: touching.body.says, input: fresh.body.input, body: fresh.body.body } },
    {
      ...commit,
      mould: {
        ...commitMould,
        files: { says: "The files it changed, each the file holon of its path; a merge, what it brought into its first parent.", shape: { list: "ref" }, holds: false },
      },
    },
    {
      ...file,
      body: { says: "A file, one holon through every version, its id derived from its path. In HEAD's tree it is named and held by its directory; a path a commit changed that HEAD's tree no longer holds is answered too, by its path, nameless and holding no content." },
    },
    { id: "~functions", instance: [], name: "functions", body: { says: "What derives from what git gives, written in glass's language.", holds: fns.map((f) => held(f.id)) } },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as { $ref: string }[]).filter((r) => !fns.some((f) => f.id === r.$ref)), held("~functions")] } },
  ],
  gone: before,
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in (done as object) ? 0 : 1);
