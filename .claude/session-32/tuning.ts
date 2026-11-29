// Tuning: a theme to be tuned, made of data. For its name and each key of its body, Field
// given get of the theme there, laid out by Editor, so every number shows its knob where
// the theme is drawn, found by its type; an edit walks back through get, the theme and key
// read as the lambda bound them.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const text = `t => Editor(t, concat([{key: "name", value: Field(get(t, "name"))}], keys(get(holon(t), "body")) | map(k => {key: k, value: Field(get(t, k))})))`;

const { glass, components } = await holonsHere("glass", "components");
const component = glass!.find((h) => h.name === "component" && h.mould !== undefined)!.id;
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!.id;
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
if (components!.some((h) => h.name === "Tuning")) throw new Error("already written");

const engine = await engineHere({ writes: ["components"] });
const shipped = await found((read) => engine.read(read));
const parsed = await engine.read(applying(shipped, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const read = parsed.value as unknown as { gives: { $ref: string }; holons: Holon[] };

// Each handle the language gave made the commit's own, so none meets another of its handles.
const handle = (id: string) => (id.startsWith("~") ? `~t${id.slice(1)}` : id);
const rehandled = (value: unknown): unknown => {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(rehandled);
  const record = value as Record<string, unknown>;
  if (typeof record.$ref === "string") return { ...record, $ref: handle(record.$ref) };
  return Object.fromEntries(Object.entries(record).map(([key, inner]) => [key, rehandled(inner)]));
};
const lambda = read.holons.find(({ id }) => id === read.gives.$ref)!;
const placeholders = new Set((lambda.body.input as { $ref: string }[]).map(({ $ref }) => $ref));
const carried = read.holons
  .filter(({ id }) => id !== lambda.id)
  .map((holon) => ({
    ...holon,
    id: handle(holon.id),
    ...(placeholders.has(holon.id) && { instance: [theme], name: "theme" }),
    body: rehandled(holon.body) as Holon["body"],
  }));

const done = await engine.commit({
  says: "Tuning: a theme to be tuned, made of data, each number with its knob where the theme is drawn",
  at: {},
  into: "components",
  holons: [
    ...carried,
    {
      id: "~tuning",
      instance: [component],
      name: "Tuning",
      body: {
        says: "A theme to be tuned: its name and each of its numbers drawn by Field, given get of the theme there, so each number shows its knob.",
        input: rehandled(lambda.body.input),
        body: rehandled(lambda.body.body),
      },
    },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), { $ref: "~tuning", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("refused" in done ? 1 : 0);
