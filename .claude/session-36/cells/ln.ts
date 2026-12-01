// ln, the natural logarithm (log names history), declared beside exp and realized on the GPU, so a law can
// take a quantile, as Airlock's Black does.
import { holonsHere, engineHere } from "../../../stores.ts";
const { glass } = await holonsHere("glass");
const exp = glass!.find((h) => h.name === "exp" && h.body.realized)!;
const functions = glass!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
const value = glass!.find((h) => h.name === "value" && h.mould)!.id;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "ln, the natural logarithm, realized on the GPU beside exp",
  at: {},
  holons: [
    { id: "~ln", instance: exp.instance, name: "ln", body: { says: "The natural logarithm: the power e is raised to, to give the value given.", input: [{ $ref: "~ln-0", $holds: true }], realized: { webgl: { call: "log" } } } },
    { id: "~ln-0", instance: [value], name: "value", body: {} },
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), { $ref: "~ln", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(0);
