// Git's touching written again as a meet of sets, reading no file's path: beneath, the
// files and directories a directory holds all the way down; changing, the commits whose
// files meet a set of files; touching, the commits changing what is beneath a directory.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const held = (id: string) => ({ $ref: id, $holds: true });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);

const { git } = (await holonsHere("git")) as { git: Written[] };
const whole = git.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
const touching = git.find((h) => h.name === "touching" && refs(whole.body.holds).includes(h.id))!;

const engine = await engineOver(await storesHere(), { writes: ["git"] });
const language = await found((read) => engine.read(read));
const read = async (expression: unknown) => {
  const answer = await engine.read(expression as never);
  if (!("value" in answer)) throw new Error(answer.problem);
  return answer.value as never;
};

const before = Object.keys((await read(applying(language, "whole", { $ref: touching.id }))).holons).filter((id) => id !== touching.id);
const holons: Written[] = [];
const added: string[] = [];
const commitOne = async (name: string, says: string, text: string, keep?: Written) => {
  const parsed = await read(applying(language, "parse", text));
  const written = JSON.parse(JSON.stringify((parsed as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${name}$1"`)) as Written[];
  const fn = written.find(({ id }) => id === `~${name}1`)!;
  const done = await engine.commit({
    says: `${name}, a function of git's written in glass's language: ${says}`,
    at: {},
    into: "git",
    holons: [
      ...written.filter(({ id }) => id !== fn.id),
      keep ? { ...keep, body: { says, input: fn.body.input, body: fn.body.body } } : { ...fn, name, body: { says, ...fn.body } },
      ...(keep ? [] : [{ ...whole, body: { ...whole.body, holds: [...(whole.body.holds as unknown[]), ...added.map(held), held(fn.id)] } }]),
    ],
    ...(keep && { gone: before }),
  } as never);
  if (!("landed" in (done as object))) throw new Error(`${name}: ${JSON.stringify(done)}`);
  if (!keep) added.push((done as { ids: Record<string, string> }).ids[fn.id]!);
  console.log(name, "landed");
};

await commitOne("beneath", "What a directory holds all the way down: its files and directories, as HEAD's tree holds them.", `(directory) => follow([directory], d => d.entries) | map(e => e.to)`);
await commitOne("changing", "The commits whose files meet the files given.", `(files) => @git:git/commits.holds | filter(c => lt(0, size(and(c.files, files))))`);
await commitOne("touching", "The commits that changed anything beneath a directory, as HEAD's tree holds it; a file gone from the tree is not beneath it.", `(directory) => changing(beneath(directory))`, touching);
process.exit(0);
