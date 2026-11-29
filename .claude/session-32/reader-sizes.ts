// Reader's layout given its sizes: the search fitting what it holds, the answer growing
// into what is left, so the answer scrolls beneath the bar wherever Reader is drawn.
import { holonsHere, engineHere } from "../../stores.ts";

const { components } = await holonsHere("components");
const reader = components!.find((h) => h.name === "Reader")!;
const laid = components!.find((h) => h.id === (reader.body.body as { $ref: string }).$ref)!;
const args = laid.body.args as unknown[];
if (args.length !== 1) throw new Error("Reader's list is already given more than its items");

const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Reader's list given its sizes: the search fitting, the answer growing into what is left",
  at: {},
  holons: [{ ...laid, body: { ...laid.body, args: [...args, { each: [{ fit: true }, { grow: 1 }] }] } }],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
