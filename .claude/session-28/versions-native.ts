// Declares the native versions in glass's functions: a holon's versions, newest first,
// each the body it had, as far as whatever holds it keeps its past.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const log = glass!.find((h) => h.name === "log" && h.body.native === "log")!;
const functions = glass!.find((h) => h.name === "functions" && (h.body.holds ?? h.body.contents))!;
const key = functions.body.holds ? "holds" : "contents";
const holonPlace = glass!.find((h) => h.name === "holon" && h.body.native === "holon")!;
const holonKind = glass!.find((h) => h.id === holonPlace.body.input[0].$ref)!.instance[0]!;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The native versions: a holon's versions, newest first, each the body it had",
  at: {},
  holons: [
    { id: "~holon", instance: [holonKind], name: "holon", body: {} },
    {
      id: "~versions",
      instance: log.instance,
      name: "versions",
      body: {
        input: [{ $ref: "~holon", $holds: true }],
        native: "versions",
        says: "The versions of the holon given, newest first, each the body it had, as far as whatever holds it keeps its past: all of it in strata, the present alone in a buffer, and the location each of its commits.",
      },
    },
    {
      ...functions,
      body: { ...functions.body, [key]: [...functions.body[key], { $ref: "~versions", $holds: true }] },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
