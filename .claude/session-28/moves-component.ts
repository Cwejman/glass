// Declares Moves in the components store: the moves made through the field, each a link
// back to the address it left.
import { holonsHere, engineHere } from "../../stores.ts";

const { components } = await holonsHere("components");
const list = components!.find((h) => h.name === "List" && Array.isArray(h.body.input))!;
const items = components!.find((h) => h.id === list.body.input[0].$ref)!;
const root = components!.find(
  (h) => Array.isArray(h.body.contents) && h.body.contents.some((r: any) => r.$ref === list.id),
)!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Moves: the moves made through the field, newest first, each a link back to the address it left",
  at: {},
  holons: [
    { id: "~events", instance: items.instance, name: "events", body: {} },
    { id: "~asked", instance: items.instance, name: "asked", body: {} },
    {
      id: "~moves",
      instance: list.instance,
      name: "Moves",
      body: {
        input: [
          { $ref: "~events", $holds: true },
          { $ref: "~asked", $holds: true },
        ],
        realized: { web: "components/web/moves.tsx" },
        says: 'The moves made through the field, newest first, each what it said and when, a link back to the address it left: given log("location") and versions(@location:params).',
      },
    },
    { ...root, body: { ...root.body, contents: [...root.body.contents, { $ref: "~moves", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
