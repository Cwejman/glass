// Ranges: the theme type's mould giving each number a least and a most; Field taking an
// optional about, the mould's entry for what it is given, so its knob turns within the
// range and says the unit; and Tuning written anew to give each Field its entry.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const ranges: Record<string, [number, number]> = {
  s1: [0, 16], s2: [0, 24], s3: [0, 32], s4: [0, 48], s5: [0, 64], s6: [0, 96], s7: [0, 128],
  "gutter-wide": [0, 96], "gutter-narrow": [0, 48], measure: [20, 80], radius: [0, 32], control: [16, 48],
  "bar-top": [0, 48], "title-gap": [0, 160], "fade-top": [0, 160], "fade-bottom": [0, 240],
  "size-small": [0.5, 1.25], "size-body": [0.75, 1.5], "size-up": [0.75, 2], "size-title": [0.75, 2.5],
  "ratio-wide": [1, 2], "ratio-narrow": [1, 2], quick: [0, 2], slow: [0, 4],
};

const text = `t => Editor(t, concat([{key: "name", value: Field(get(t, "name"))}], keys(get(holon(t), "body")) | map(k => {key: k, value: Field(get(t, k), get(first(map(get(t, "instance"), ty => get(ty, "mould"))), k))})))`;

const { glass, components } = await holonsHere("glass", "components");
const byId = new Map(components!.map((h) => [h.id, h]));
const record = glass!.find((h) => h.name === "record" && h.mould !== undefined && !Object.keys(h.mould).length)!;
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const field = components!.find((h) => h.name === "Field" && Array.isArray(h.body.input))!;
const tuning = components!.find((h) => h.name === "Tuning")!;

// What Tuning's body holds, every use and placeholder beneath it, to be let go.
const held = new Set<string>();
const walk = (value: unknown): void => {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) return value.forEach(walk);
  const ref = (value as { $ref?: unknown }).$ref;
  if (typeof ref === "string") {
    const holon = byId.get(ref);
    if (holon && !held.has(ref) && holon.id !== theme.id) {
      held.add(ref);
      walk(holon.body);
    }
    return;
  }
  Object.values(value).forEach(walk);
};
// What Tuning's own commit minted, but Tuning itself: ids of its moment, counted up to it.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const minted = tuning.id.slice(0, -3);
const count = [...tuning.id.slice(-3)].reduce((n, c) => n * 32 + alphabet.indexOf(c), 0);
held.clear();
for (let n = 0; n < count; n++)
  held.add(minted + [2, 1, 0].map((p) => alphabet[Math.floor(n / 32 ** p) % 32]).join(""));

const engine = await engineHere({ writes: ["components"] });
const shipped = await found((read) => engine.read(read));
const parsed = await engine.read(applying(shipped, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const read = parsed.value as unknown as { gives: { $ref: string }; holons: Holon[] };
const handle = (id: string) => (id.startsWith("~") ? `~r${id.slice(1)}` : id);
const rehandled = (value: unknown): unknown => {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(rehandled);
  const each = value as Record<string, unknown>;
  if (typeof each.$ref === "string") return { ...each, $ref: handle(each.$ref) };
  return Object.fromEntries(Object.entries(each).map(([key, inner]) => [key, rehandled(inner)]));
};
const lambda = read.holons.find(({ id }) => id === read.gives.$ref)!;
const placeholders = new Set((lambda.body.input as { $ref: string }[]).map(({ $ref }) => $ref));
const carried = read.holons
  .filter(({ id }) => id !== lambda.id)
  .map((holon) => ({
    ...holon,
    id: handle(holon.id),
    ...(placeholders.has(holon.id) && { instance: [theme.id], name: "theme" }),
    body: rehandled(holon.body) as Holon["body"],
  }));

const mould = Object.fromEntries(
  Object.entries(theme.mould!).map(([key, entry]) => [
    key,
    ranges[key] ? { ...entry, least: ranges[key]![0], most: ranges[key]![1] } : entry,
  ]),
);

const done = await engine.commit({
  says: "Ranges: each of the theme's numbers given a least and a most, Field told about what it is given, and Tuning giving each Field its entry",
  at: {},
  holons: [
    { ...theme, mould: mould as never },
    { id: "~about", instance: [record.id], name: "about", body: {} },
    {
      ...field,
      body: {
        ...field.body,
        says: "One value, edited where it is shown, as what it is: words, a number with its knob, a truth; told about it where it can be, its least, its most and its unit; proposed back as what it is given once it is done with.",
        input: [...(field.body.input as unknown[]), { $ref: "~about", $holds: true, $optional: true }],
      },
    },
    ...carried,
    { ...tuning, body: { ...tuning.body, input: rehandled(lambda.body.input), body: rehandled(lambda.body.body) } },
  ],
  gone: [...held],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit("refused" in done ? 1 : 0);
