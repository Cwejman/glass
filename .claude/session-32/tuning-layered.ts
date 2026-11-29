// Tuning written anew: the keys of the theme and of what it lies over, so a layer of your
// own shows every number, each read through to what it lies over until it changes one,
// and a knob turned there writes into the layer alone.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const text = `t => Editor(t, concat([{key: "name", value: Field(get(t, "name"))}], minus(distinct(concat(keys(get(t, "over")), keys(t))), ["over"]) | map(k => {key: k, value: Field(get(t, k), get(first(map(get(t, "instance"), ty => get(ty, "mould"))), k))})))`;

const { components } = await holonsHere("components");
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const tuning = components!.find((h) => h.name === "Tuning")!;

// What Tuning's last writing minted, but Tuning itself: the ids its body and input name
// as handles were given, all of one moment.
const ids = new Set<string>();
const collect = (value: unknown): void => {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) return value.forEach(collect);
  const ref = (value as { $ref?: unknown }).$ref;
  if (typeof ref === "string") return void ids.add(ref);
  Object.values(value).forEach(collect);
};
collect(tuning.body.body);
collect(tuning.body.input);
// Walked from Tuning's body through what its own writing minted, the ids of one moment,
// never into the components it applies, which were minted at other moments.
const moment = [...ids][0]!.slice(0, -3);
const engine = await engineHere({ writes: ["components"] });
const shipped = await found((read) => engine.read(read));
const minted = new Set<string>();
const walk = async (value: unknown): Promise<void> => {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const each of value) await walk(each);
    return;
  }
  const ref = (value as { $ref?: unknown }).$ref;
  if (typeof ref === "string") {
    if (!ref.startsWith(moment) || minted.has(ref)) return;
    minted.add(ref);
    const kept = await engine.read(applying(shipped, "holon", { $ref: ref }));
    if ("value" in kept) await walk((kept.value as { body?: unknown } | null)?.body);
    return;
  }
  for (const each of Object.values(value)) await walk(each);
};
await walk(tuning.body.body);
await walk(tuning.body.input);

const parsed = await engine.read(applying(shipped, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const read = parsed.value as unknown as { gives: { $ref: string }; holons: Holon[] };
const handle = (id: string) => (id.startsWith("~") ? `~l${id.slice(1)}` : id);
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
  says: "Tuning reads the keys of a theme and of what it lies over, so a layer of your own shows every number",
  at: {},
  holons: [...carried, { ...tuning, body: { ...tuning.body, input: rehandled(lambda.body.input), body: rehandled(lambda.body.body) } }],
  gone: [...minted].filter((id) => id !== tuning.id),
} as never);
console.log(JSON.stringify(done).slice(0, 200), minted.size);
process.exit("refused" in done ? 1 : 0);
