// ref, a native glass ships, so a change written in the language may place a reference in
// a body, holding where asked; and the site's configuration of its chassis naming by
// reference what it named by route: where presses land, and the holon / sets.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, chassis, site, reading } = await holonsHere("glass", "chassis", "site", "reading");
const functions = glass!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
const [fn, string, boolean] = ["1M6YD90YH1TJ000", "1M7Z0CEYH385003", "1M7Z0CEYH385004"];
const type = (name: string) => chassis!.find((h) => h.name === name && h.mould)!;
const pressed = chassis!.find((h) => h.name === "pressed")!;
const bar = reading!.find((h) => h.name === "bar")!;
const web = site!.find((h) => h.name === "web")!;
const reservations = site!.filter((h) => h.body.sets !== undefined);
const held = (id: string, optional = false) => ({ $ref: id, $holds: true, ...(optional && { $optional: true }) });

const engine = await engineHere({ writes: ["glass", "chassis", "site"] });
const done = await engine.commit({
  says: "ref, a native glass ships, a reference to the holon an id names, holding where asked; and the site's chassis naming by reference where presses land and what / sets",
  at: {},
  holons: [
    {
      id: "~ref",
      instance: [fn],
      name: "ref",
      body: {
        says: "A reference to the holon an id names, holding it where holds is true: what a change written in the language places in a body.",
        native: "ref",
        input: [held("~ref-id"), held("~ref-holds", true)],
      },
    },
    { id: "~ref-id", instance: [string], name: "id", body: {} },
    { id: "~ref-holds", instance: [boolean], name: "holds", body: {} },
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), held("~ref")] } },
    {
      ...type("chassis"),
      mould: {
        ...type("chassis").mould,
        lands: { optional: true, says: "The whole what is pressed lands in, holding each press.", shape: "ref" },
      },
    },
    {
      ...type("reservation"),
      mould: {
        ...type("reservation").mould,
        sets: { optional: true, says: "The holon it sets, in place of landing a press.", shape: "ref" },
      },
    },
    { ...web, body: { ...web.body, lands: { $ref: pressed.id } } },
    ...reservations.map((r) => ({ ...r, body: { ...r.body, sets: { $ref: bar.id } } })),
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit(0);
