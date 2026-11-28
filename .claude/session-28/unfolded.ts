// Writes unfolding into the field, one commit across three stores: the type unfolded in
// glass's interface; the holon the location serves of it, beneath the location's root;
// and Brief's optional placeholder of it, so an offer of it fills Brief where it stands.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, location, components } = await holonsHere("glass", "location", "components");
const named = (holons: typeof glass, name: string, test = (_: any) => true) => {
  const found = holons!.filter((h) => h.name === name && test(h));
  if (found.length !== 1) throw new Error(`${found.length} holons named ${name}`);
  return found[0]!;
};
const interfaceWhole = named(glass, "interface", (h) => Array.isArray(h.body.holds));
const root = named(location, "location", (h) => Array.isArray(h.body.contents));
const brief = named(components, "Brief", (h) => Array.isArray(h.body.input));
const held = ($ref: string) => ({ $ref, $holds: true });

const change = {
  says: "Unfolding in the field: the type unfolded in glass's interface, the location serving a holon of it from the address, and Brief taking it by an optional placeholder",
  at: {},
  holons: [
    {
      id: "~type",
      instance: [],
      name: "unfolded",
      mould: {
        holons: {
          says: "The holons opened where they stand, each drawn in place of the face or card that leads to it.",
          shape: "json",
        },
      },
      body: {
        says: "What is unfolded where a place stands: the holons opened in place rather than led to. Offered down the holarchy, it fills every component taking it.",
      },
    },
    {
      ...interfaceWhole,
      body: { ...interfaceWhole.body, holds: [...interfaceWhole.body.holds, held("~type")] },
    },
    { id: "~unfolded", instance: ["~type"], name: "unfolded", body: { holons: [] } },
    { ...root, body: { ...root.body, contents: [...root.body.contents, held("~unfolded")] } },
    { id: "~placeholder", instance: ["~type"], name: "unfolded", body: {} },
    {
      ...brief,
      body: {
        ...brief.body,
        input: [...brief.body.input, { $ref: "~placeholder", $holds: true, $optional: true }],
      },
    },
  ],
};

const engine = await engineHere({ writes: ["glass", "location", "components"] });
const done = await engine.commit(change as never);
console.log(JSON.stringify(done, null, 1));
process.exit("refused" in done ? 1 : 0);
