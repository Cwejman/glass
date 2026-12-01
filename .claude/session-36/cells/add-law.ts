// A law of Airlock's added, written in glass's language upon those before it, held by
// Airlock's root, its placeholders typed as named.
// bun add-law.ts <name> '<text>' '<says>' ['placeholder=store:type,...'] [image]
// With image last, it is also an image, as Canvas draws one.
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const [name, text, says, typed = "", image] = process.argv.slice(2);
const stores = await holonsHere("airlock", "components", "glass");
const typeIn = (route: string) => {
  const [store, typeName] = route.split(":");
  return stores[store!]!.find((h) => h.name === typeName && h.mould !== undefined)!.id;
};
const types = Object.fromEntries(typed.split(",").filter(Boolean).map((pair) => pair.split("=")));
const root = stores.airlock!.find((h) => h.name === "airlock" && Array.isArray(h.body.contents))!;
if (stores.airlock!.some((h) => h.name === name && h.body.input)) throw new Error(`${name} is already written`);
const engine = await engineHere({ writes: ["airlock"] });
const glass = await found((read) => engine.read(read));
const parsed = await engine.read(applying(glass, "parse", text!));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${name}-$1"`),
) as Written[];
const fn = written.find(({ id }) => id === `~${name}-1`)!;
fn.name = name;
fn.body = { says, ...fn.body };
if (image === "image") fn.instance = [...fn.instance, typeIn("components:image")];
for (const { $ref } of fn.body.input as { $ref: string }[]) {
  const placeholder = written.find(({ id }) => id === $ref)!;
  if (types[placeholder.name!]) placeholder.instance = [typeIn(types[placeholder.name!]!)];
}
const done = await engine.commit({
  says: `${name}, a law of Airlock's written in glass's language: ${says!.charAt(0).toLowerCase()}${says!.slice(1)}`,
  at: {},
  holons: [...written, { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), { $ref: fn.id, $holds: true }] } }],
} as never);
console.log(name, JSON.stringify(done).slice(0, 120));
process.exit("landed" in (done as object) ? 0 : 1);
