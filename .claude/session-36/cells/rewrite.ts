// A function of Airlock's written again: its body parsed from the text given, its id, name,
// what it says and its placeholders' types kept; what its body held before let go.
// bun rewrite.ts <name> '<text>' ['<says>']
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const [name, text, says] = process.argv.slice(2);
const { airlock } = await holonsHere("airlock");
const fn = airlock!.find((h) => h.name === name && h.body.input)!;
const engine = await engineHere({ writes: ["airlock"] });
const glass = await found((read) => engine.read(read));
const held = await engine.read(applying(glass, "whole", { $ref: fn.id }));
if (!("value" in held)) throw new Error(held.problem);
const before = Object.keys((held.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== fn.id);
const parsed = await engine.read(applying(glass, "parse", text!));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${name}-$1"`),
) as Written[];
const fresh = written.find(({ id }) => id === `~${name}-1`)!;
const old = (fn.body.input as { $ref: string }[]).map(({ $ref }) => airlock!.find(({ id }) => id === $ref)!);
(fresh.body.input as { $ref: string }[]).forEach(({ $ref }) => {
  const placeholder = written.find(({ id }) => id === $ref)!;
  const was = old.find((p) => p.name === placeholder.name);
  if (was) placeholder.instance = was.instance;
});
const done = await engine.commit({
  says: `${name} written again${says ? `: ${says}` : ""}`,
  at: {},
  holons: [...written.filter(({ id }) => id !== fresh.id), { ...fn, body: { ...fresh.body, says: says ?? fn.body.says } }],
  gone: before,
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit("landed" in (done as object) ? 0 : 1);
