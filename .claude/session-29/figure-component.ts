// Declares Figure in the components store, realized in light (components/gl/figure.ts),
// and lays it in Reader beside the answer, given the same read: the figure of a brief.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components } = await holonsHere("glass", "components");
const unfolded = glass!.find((h) => h.name === "unfolded" && h.mould)!;
const answer = components!.find((h) => h.name === "Answer" && Array.isArray(h.body.input))!;
const read = components!.find((h) => h.id === answer.body.input[0].$ref)!;
const reader = components!.find((h) => h.name === "Reader")!;
const laid = components!.find((h) => h.id === reader.body.body.$ref)!;
const [search, answered] = laid.body.args[0];
// What Answer is given, the text parsed: pointed at, so Figure takes what it gives.
const parse = "1M7Z0CP5X2T000B";
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Figure: the figure of a brief, realized in light, laid in Reader beside the answer",
  at: {},
  holons: [
    { id: "~read", instance: read.instance, name: "read", body: {} },
    { id: "~unfolded", instance: [unfolded.id], name: "unfolded", body: {} },
    {
      id: "~figure",
      instance: answer.instance,
      name: "Figure",
      body: {
        input: [
          { $ref: "~read", $holds: true },
          { $ref: "~unfolded", $holds: true, $optional: true },
        ],
        realized: { gl: "components/gl/figure.ts" },
        says: "The figure of a brief: the whole of where one reads, at once. Each brief it holds a lobe around it in the order it is read, as large as it says, lit where it is read through or unfolded; pressing a face unfolds it or folds it again.",
      },
    },
    { id: "~use", instance: laid.instance, body: { fn: { $ref: "~figure" }, args: [{ $ref: parse }] } },
    { ...laid, body: { ...laid.body, args: [[search, answered, { $ref: "~use", $holds: true }]] } },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
