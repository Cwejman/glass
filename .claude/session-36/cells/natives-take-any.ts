// The GPU's natives take any value, not only a number: a vector, a point or a time, as GLSL
// takes them; as the natives declared before them do, a value.
import { holonsHere, engineHere } from "../../../stores.ts";

const { glass } = await holonsHere("glass");
const number = glass!.find((h) => h.name === "number" && h.mould)!.id;
const value = glass!.find((h) => h.name === "value" && h.mould)!.id;
const gpu = glass!.filter((h) => (h.body.realized as { webgl?: unknown } | undefined)?.webgl && !h.body.native);
const placeholders = gpu.flatMap((f) => (f.body.input as { $ref: string }[]).map(({ $ref }) => glass!.find((h) => h.id === $ref)!));
const retyped = placeholders.filter((p) => p.instance.includes(number)).map((p) => ({ ...p, instance: [value] }));
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({ says: "The GPU's natives take any value, a vector, a point or a time, as GLSL takes them", at: {}, holons: retyped } as never);
console.log(retyped.length, JSON.stringify(done).slice(0, 200));
process.exit(0);
