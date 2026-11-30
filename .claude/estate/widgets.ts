// Estate as a flat tiling of widgets: its second placeholder the hue a holon is drawn in,
// what holds it giving it its slice; and what it says of itself. Found by name, so it may
// be run again over what other sessions commit.
import { holonsHere, engineHere } from "../../stores.ts";

const { components } = await holonsHere("components");
const estate = components!.find((h) => h.name === "Estate" && h.body.realized)!;
const [, second] = estate.body.input as { $ref: string }[];
const placeholder = components!.find((h) => h.id === second!.$ref)!;

const engine = await engineHere({ writes: ["components"] });
const said = await engine.commit({
  says: "Estate a flat tiling of widgets: each holon its name and type, and a widget for each key, what it holds as squares filling a bar; growing one lays its widgets into the same tiling, in its hue; its second placeholder the hue",
  at: {},
  holons: [
    {
      ...estate,
      body: {
        ...estate.body,
        says: "A place as one flat tiling of widgets, nothing nested: each holon its name and type, and a widget for each key, what it holds as squares filling a bar, its words as a tile; pressing a square lays that holon's widgets into the same tiling, in its hue, where what holds it gave it its slice.",
      },
    },
    { ...placeholder, name: "hue" },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 200));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
