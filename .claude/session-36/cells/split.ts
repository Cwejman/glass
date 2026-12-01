// split, a native glass already runs (engine/read/natives/values.ts), declared in the field
// as join is, so the language can call it: the pieces of a text, cut wherever what is given
// stands. Held by glass's functions, beside join.
import { holonsHere, engineHere } from "../../../stores.ts";

const { glass } = await holonsHere("glass");
const join = glass!.find((h) => h.name === "join" && h.body.native === "join")!;
const functions = glass!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
if (glass!.some((h) => h.body.native === "split")) throw new Error("split is already declared");
const string = glass!.find((h) => h.name === "string" && h.mould)!;

const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "split, a native the engine runs, declared as join is, so the language may call it: the pieces of a text, cut wherever what is given stands",
  at: {},
  holons: [
    {
      id: "~split",
      instance: join.instance,
      name: "split",
      body: {
        native: "split",
        says: "The pieces of the text given, cut wherever the second text given stands; cut by nothing, its characters. What is not a text gives no pieces.",
        input: [
          { $ref: "~text", $holds: true },
          { $ref: "~by", $holds: true },
        ],
      },
    },
    { id: "~text", instance: [string.id], name: "text", body: {} },
    { id: "~by", instance: [string.id], name: "by", body: {} },
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), { $ref: "~split", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit(0);
