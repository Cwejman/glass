// List given sizes: an optional placeholder of a record, how its items share its length.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components } = await holonsHere("glass", "components");
const list = components!.find((h) => h.name === "List" && Array.isArray(h.body.input))!;
const record = glass!.find((h) => h.name === "record" && h.mould !== undefined && !Object.keys(h.mould).length)!;
const input = list.body.input as { $ref: string }[];
if (input.length !== 2) throw new Error("List already takes more than items and direction");

const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "List given sizes: how its items share its length, fixed, growing or fitting, the edges between them moved in place",
  at: {},
  into: "components",
  holons: [
    { id: "~sizes", instance: [record.id], name: "sizes", body: {} },
    {
      ...list,
      body: {
        ...list.body,
        says: "A list, each item drawn in turn by what draws it: in a column, or in a row where it is given one; where given sizes, its items sharing its length as each says, fixed, growing or fitting, the edges between them moved in place.",
        input: [...input, { $ref: "~sizes", $holds: true, $optional: true }],
      },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
