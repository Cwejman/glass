// add and mul take any value: the engine adds and multiplies numbers, and gives null for
// what it cannot use, as a native over values does; the GPU adds and multiplies vectors, a
// phase and a time as well, as it writes them.
import { holonsHere, engineHere } from "../../../stores.ts";

const { glass } = await holonsHere("glass");
const value = glass!.find((h) => h.name === "value" && h.mould)!.id;
const placeholders = ["add", "mul"].flatMap((name) => {
  const f = glass!.find((h) => h.name === name && h.body.native === name)!;
  return (f.body.input as { $ref: string }[]).map(({ $ref }) => glass!.find((h) => h.id === $ref)!);
});
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "add and mul take any value: the engine works numbers out, the GPU vectors, a phase and a time as well",
  at: {},
  holons: placeholders.map((p) => ({ ...p, instance: [value] })),
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(0);
