// styles: a theme as the web sets it, written in the language and held with the components:
// each number it holds, by the key's name as a variable, in the web's unit for the kind
// its type gives the key. The document is given it (integrations/document).
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const text = `t => keys(t) | filter(k => eq(kind(get(t, k)), "number")) | fold({}, (r, k) => put(r, join(["--", k]), join([get(t, k), get({length: "px", size: "rem", duration: "s"}, get(get(first(map(get(t, "instance"), ty => get(ty, "mould"))), k), "unit"))])))`;

const { glass, components } = await holonsHere("glass", "components");
const fn = glass!.find((h) => h.name === "function" && h.mould?.input)!.id;
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
if (components!.some((h) => h.name === "styles")) throw new Error("already written");

const engine = await engineHere({ writes: ["components"] });
const shipped = await found((read) => engine.read(read));
const parsed = await engine.read(applying(shipped, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const read = parsed.value as unknown as { gives: { $ref: string }; holons: Holon[] };
const handle = (id: string) => (id.startsWith("~") ? `~s${id.slice(1)}` : id);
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

const done = await engine.commit({
  says: "styles: a theme as the web sets it, each number a variable in the web's unit for its kind",
  at: {},
  holons: [
    ...carried,
    {
      id: "~styles",
      instance: [fn],
      name: "styles",
      body: {
        says: "A theme as the web sets it: each number it holds a variable by its key's name, in the web's unit for the kind its type gives the key.",
        input: rehandled(lambda.body.input),
        body: rehandled(lambda.body.body),
      },
    },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), { $ref: "~styles", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
