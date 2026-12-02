// Git's functions, written in glass's language into git's own store, as kept: what derives
// from what git projects, never projected itself. Written to strata directly, since the
// running integration takes no writes.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

const functions = {
  ancestors: {
    says: "A commit and every commit it follows, all the way back.",
    text: `(commit) => concat([commit], follow([commit], c => c.parents) | map(e => e.to))`,
  },
  ahead: {
    says: "The commits a branch holds that another does not, as git log other..branch gives them.",
    text: `(branch, other) => minus(ancestors(branch.commit), ancestors(other.commit))`,
  },
  touching: {
    says: "The commits that changed anything beneath a directory.",
    text: `(directory) => @git:git/commits.holds | filter(c => lt(0, size(filter(c.paths, p => eq(take(split(p, "/"), size(split(directory.path, "/"))), split(directory.path, "/"))))))`,
  },
};

const engine = await engineOver(await storesHere(), { writes: ["git"] });
const language = await found((read) => engine.read(read));
const { git } = await holonsHere("git");
const root = git!.find((h) => h.name === "git" && Array.isArray(h.body.contents))!;

type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const holons: Written[] = [];
const named: string[] = [];
// Each in turn, since one calls one before it by its name.
for (const [name, { says, text }] of Object.entries(functions)) {
  const parsed = await engine.read(applying(language, "parse", text));
  if (!("value" in parsed)) throw new Error(`${name}: ${parsed.problem}`);
  const written = JSON.parse(
    JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(
      /"~(\d+)"/g,
      `"~${name}-$1"`,
    ),
  ) as Written[];
  const fn = written.find(({ id }) => id === `~${name}-1`)!;
  const done = await engine.commit({
    says: `${name}, a function of git's written in glass's language: ${says}`,
    at: {},
    into: "git",
    holons: [
      ...written.filter(({ id }) => id !== fn.id),
      { ...fn, name, body: { says, ...fn.body } },
      {
        ...root,
        body: {
          ...root.body,
          contents: [
            ...(root.body.contents as unknown[]),
            ...named.map((id) => ({ $ref: id, $holds: true })),
            { $ref: fn.id, $holds: true },
          ],
        },
      },
    ],
  } as never);
  if (!("landed" in (done as object))) throw new Error(`${name}: ${JSON.stringify(done)}`);
  named.push((done as { ids: Record<string, string> }).ids[fn.id]!);
  console.log(name, "landed");
}
process.exit(0);
