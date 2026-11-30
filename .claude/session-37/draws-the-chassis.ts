// What draws a value, the chassis's own, written once for every surface: given what a use
// naming no function gives, and the chassis's configuration offered around it, the
// component realized on its surface, in code or as data, that takes what is given by a
// type of the field; where several do, its chooser, given them and the value; where none
// does, its fallback. The site's root offers it and its configuration, web, which names
// its surface and fallback; the site's own draws on web let go.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

const { chassis, site, components } = await holonsHere("chassis", "site", "components");
const type = chassis!.find((h) => h.name === "chassis" && h.mould)!;
const store = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
const web = site!.find((h) => h.name === "web")!;
const root = site!.find((h) => h.name === "root" && h.body.fn)!;
const siteRoot = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
const onWeb = site!.find((h) => h.name === "draws on web")!;
const value = components!.find((h) => h.name === "Value" && h.instance.length > 0)!;

const engine = await engineHere({ writes: ["chassis", "site"] });
const glass = await found((read) => engine.read(read));

// draws on web and all it holds, to go.
const held = await engine.read(applying(glass, "whole", { $ref: onWeb.id }));
if (!("value" in held)) throw new Error(held.problem);
const gone = Object.keys((held.value as { holons: Record<string, unknown> }).holons);

const text = `(given, chassis) => [taking(given, find(?c, [?c, "instance", @glass:interface/component]) | filter(c => or(get(c.realized, chassis.surface), c.body)))] | map(found => if(eq(size(found), 1), first(found), if(eq(size(found), 0), chassis.fallback, {fn: chassis.choose, args: [found, first(given)]}))) | first`;
const parsed = await engine.read(applying(glass, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~draws-$1"'),
) as Written[];
const draws = written.find(({ id }) => id === "~draws-1")!;
const [, configured] = draws.body.input as { $ref: string; $holds: boolean }[];
// The second placeholder, the chassis's configuration, left unfilled by a use and so
// given the nearest offered.
draws.name = "draws";
draws.body = {
  says: "What draws a value, given what a use naming no function gives and the chassis's configuration offered around it: the component realized on its surface, in code or as data, that takes what is given by a type of the field; where several do, its chooser, given them and the value; where none does, its fallback.",
  ...draws.body,
  input: [(draws.body.input as unknown[])[0], { ...configured!, $optional: true }],
};
const placeholder = written.find(({ id }) => id === configured!.$ref)!;
placeholder.instance = [type.id];

const done = await engine.commit({
  says: "What draws a value the chassis's own, written once for every surface; the site's root offering it and the configuration of its chassis, web, which names its surface and fallback",
  at: {},
  holons: [
    ...written,
    { ...store, body: { ...store.body, contents: [...(store.body.contents as unknown[]), { $ref: draws.id, $holds: true }] } },
    {
      ...type,
      mould: {
        ...type.mould,
        surface: { says: "The surface it draws on, as components name their code under realized.", shape: "string" },
        fallback: { says: "The component drawing what no component takes by a type of the field.", shape: "ref" },
      },
    },
    { ...web, body: { ...web.body, surface: "web", fallback: { $ref: value.id } } },
    {
      ...root,
      body: {
        ...root.body,
        offer: [
          ...(root.body.offer as { $ref: string }[]).filter(({ $ref }) => $ref !== onWeb.id),
          { $ref: draws.id },
          { $ref: web.id },
        ],
      },
    },
    {
      ...siteRoot,
      body: {
        ...siteRoot.body,
        contents: (siteRoot.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== onWeb.id),
      },
    },
  ],
  gone,
} as never);
console.log(JSON.stringify(done).slice(0, 400));
process.exit(0);
