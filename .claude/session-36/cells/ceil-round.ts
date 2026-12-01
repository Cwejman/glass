// ceil declared, and round realized on the GPU: both run on both, so the cells' grid takes
// ceil, and ceiling, written by hand upon floor, goes.
import { holonsHere, engineHere } from "../../../stores.ts";
const { glass, airlock } = await holonsHere("glass", "airlock");
const floor = glass!.find((h) => h.name === "floor" && h.body.native === "floor")!;
const round = glass!.find((h) => h.name === "round" && h.body.native === "round")!;
const functions = glass!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
const value = glass!.find((h) => h.name === "value" && h.mould)!.id;
const ceiling = airlock!.find((h) => h.name === "ceiling" && h.body.input)!;
const root = airlock!.find((h) => h.name === "airlock" && Array.isArray(h.body.contents))!;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "ceil, the whole number at or above, run by the engine and the GPU; round realized on the GPU too",
  at: {},
  holons: [
    { id: "~ceil", instance: floor.instance, name: "ceil", body: { says: "The whole number at or above the value given.", native: "ceil", input: [{ $ref: "~ceil-0", $holds: true }], realized: { webgl: { call: "ceil" } } } },
    { id: "~ceil-0", instance: [value], name: "value", body: {} },
    { ...round, body: { ...round.body, says: "The whole number nearest the value given.", realized: { webgl: { call: "round" } } } },
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), { $ref: "~ceil", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
console.log(ceiling.id, root.id);
process.exit(0);
