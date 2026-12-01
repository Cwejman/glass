// A look tuned by knobs: each number a look holds drawn by Field, given get of the look
// there, and what the look's type says of that number, its reach from least to most, so
// each shows its knob and is proposed back, as Tuning draws a theme. Made of data, of
// Airlock's, and found by type: a look drawn is a look to be tuned. Each number's reach is
// said once, in the look's mould, beside what the number is.
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const reach: Record<string, [number, number]> = {
  period: [4, 120],
  lanes: [1, 48],
  gap: [0, 0.45],
  stretch: [1, 16],
  black: [0, 1],
  hue: [0, 1],
  span: [-1, 1],
  pair: [0, 1],
  exposure: [0, 3],
  grain: [0, 2],
};

const { airlock, glass } = await holonsHere("airlock", "glass");
const look = airlock!.find((h) => h.name === "look" && h.mould)!;
const root = airlock!.find((h) => h.name === "airlock" && Array.isArray(h.body.contents))!;
const component = glass!.find((h) => h.name === "component" && h.mould)!.id;
if (airlock!.some((h) => h.name === "Look")) throw new Error("Look is already written");

const engine = await engineHere({ writes: ["airlock"] });
const language = await found((read) => engine.read(read));
const text = `(look) => Editor(look, keys(look) | map(k => {key: k, value: Field(get(look, k), get(get(@airlock:look, "mould"), k))}))`;
const parsed = await engine.read(applying(language, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~look-$1"'),
) as Written[];
const drawn = written.find(({ id }) => id === "~look-1")!;
drawn.name = "Look";
drawn.instance = [component];
drawn.body = { says: "A look to be tuned: each of its numbers drawn by Field, given get of the look there and what its type says of the number, so each shows its knob, reaching as far as the type says.", ...drawn.body };
const placeholder = written.find(({ id }) => id === (drawn.body.input as { $ref: string }[])[0]!.$ref)!;
placeholder.instance = [look.id];

const mould = Object.fromEntries(
  Object.entries(look.mould as Record<string, Record<string, unknown>>).map(([key, said]) => [
    key,
    { ...said, ...(reach[key] ? { least: reach[key]![0], most: reach[key]![1] } : {}) },
  ]),
);
const done = await engine.commit({
  says: "Look, a look tuned by knobs, each number drawn by Field as far as the look's type says it reaches; the reach of each of a look's numbers said in its mould",
  at: {},
  holons: [
    ...written,
    { ...look, mould },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), { $ref: drawn.id, $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit(0);
