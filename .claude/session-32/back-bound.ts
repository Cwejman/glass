// The way back given what a lambda bound: an optional record, each placeholder by its id.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const back = glass!.find((h) => h.name === "back" && h.body.native === "back")!;
const record = glass!.find((h) => h.name === "record" && h.mould !== undefined && !Object.keys(h.mould).length)!;
const input = back.body.input as unknown[];
if (input.length !== 2) throw new Error("back already takes more than the uses and the value");

const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The way back given what a lambda bound, so a get within one reaches the holon and key it was given",
  at: {},
  holons: [
    { id: "~bound", instance: [record.id], name: "bound", body: {} },
    {
      ...back,
      body: {
        ...back.body,
        says: "The way back: the change that would make the drawing standing at the uses given be given the value, at the one placeholder of its input whose type it fits, a placeholder a lambda bound read as what it was bound to, or null where there is none.",
        input: [...input, { $ref: "~bound", $holds: true, $optional: true }],
      },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
