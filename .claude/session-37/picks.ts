// The person's pick in the field: picks, a holon of the chassis's store holding, by each
// use, the component the person picked to draw it, kept only while the page is open as the
// store is a buffer there; picking, what a pick changes; and draws given the use it draws
// for, honouring a pick before it finds by type.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

const { chassis } = await holonsHere("chassis");
const type = chassis!.find((h) => h.name === "chassis" && h.mould)!;
const store = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
const draws = chassis!.find((h) => h.name === "draws")!;
const [string, use] = ["1M7Z0CEYH385003", "1M7Z0CEYH385000"];

const engine = await engineHere({ writes: ["chassis"] });
const glass = await found((read) => engine.read(read));

// picks first, so the functions written below find it by its route.
const made = await engine.commit({
  says: "picks, the component the person picked to draw each use, by the use",
  at: {},
  holons: [
    { id: "~picks", instance: [], name: "picks", body: { chosen: {} } },
    { ...store, body: { ...store.body, contents: [...(store.body.contents as unknown[]), { $ref: "~picks", $holds: true }] } },
  ],
} as never);
if (!("ids" in made)) throw new Error(JSON.stringify(made));
const held = await holonsHere("chassis");
const storeNow = held.chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;

type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
async function lambda(text: string, prefix: string) {
  const parsed = await engine.read(applying(glass, "parse", text));
  if (!("value" in parsed)) throw new Error(parsed.problem);
  const written = JSON.parse(
    JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${prefix}-$1"`),
  ) as Written[];
  const fn = written.find(({ id }) => id === `~${prefix}-1`)!;
  const input = fn.body.input as { $ref: string }[];
  const typed = (i: number, as: string) => (written.find(({ id }) => id === input[i]!.$ref)!.instance = [as]);
  return { written, fn, input, typed };
}

const picking = await lambda(
  `(use, component) => [holon(@chassis:picks)] | map(p => {holons: [{id: p.id, instance: p.instance, name: p.name, body: put(p.body, "chosen", put(else(p.body.chosen, {}), use, ref(component)))}], says: join(["picked to draw", use], " "), at: {}}) | first`,
  "picking",
);
picking.fn.name = "picking";
picking.fn.body = {
  says: "What a pick changes: given the use and the component the person picked to draw it, by their ids, picks holding it.",
  ...picking.fn.body,
};
picking.typed(0, string);
picking.typed(1, string);

const drawing = await lambda(
  `(given, use, chassis) => [get(else(@chassis:picks.chosen, {}), use.id)] | map(picked => if(picked, picked, [taking(given, find(?c, [?c, "instance", @glass:interface/component]) | filter(c => or(get(c.realized, chassis.surface), c.body)))] | map(found => if(eq(size(found), 1), first(found), if(eq(size(found), 0), chassis.fallback, {fn: chassis.choose, args: [found, first(given)]}))) | first)) | first`,
  "draws",
);
drawing.typed(1, use);
drawing.typed(2, type.id);
const [given, forUse, configured] = drawing.input;

// draws's own holons before, to go; draws itself kept by its id, as the site's root offers it.
const before = await engine.read(applying(glass, "whole", { $ref: draws.id }));
if (!("value" in before)) throw new Error(before.problem);
const gone = Object.keys((before.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== draws.id);
const renamed = (value: unknown) => JSON.parse(JSON.stringify(value).replaceAll('"~draws-1"', `"${draws.id}"`));

const done = await engine.commit({
  says: "The person's pick in the field: picks, held by each use; picking, what a pick changes; and draws given the use it draws for, honouring a pick before it finds by type",
  at: {},
  holons: [
    ...picking.written,
    ...renamed(drawing.written.filter(({ id }) => id !== "~draws-1")),
    {
      ...draws,
      body: {
        says: "What draws a value, given what a use naming no function gives, the use, and the chassis's configuration offered around it: the component the person picked for that use; else the component realized on its surface, in code or as data, that takes what is given by a type of the field; where several do, its chooser, given them and the value; where none does, its fallback.",
        input: [given, forUse, { ...configured!, $optional: true }],
        body: renamed(drawing.fn.body.body),
      },
    },
    { ...storeNow, body: { ...storeNow.body, contents: [...(storeNow.body.contents as unknown[]), { $ref: picking.fn.id, $holds: true }] } },
  ],
  gone,
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(0);
