// The value natives the GPU writes, the engine runs too, by the same name: one function,
// realized by each that runs it, so a law means the same wherever it is worked out. What
// add and mul say is widened as they now are: numbers, or lists of them item by item.
import { holonsHere, engineHere } from "../../../stores.ts";
const names = ["sub", "div", "min", "max", "clamp", "mix", "smoothstep", "floor", "fract", "abs", "sin", "cos", "exp", "pow", "ln"];
const widened: Record<string, string> = {
  add: "The two given, added: numbers, or lists of numbers item by item, a number spread across a list.",
  mul: "The two given, multiplied: numbers, or lists of numbers item by item, a number spread across a list.",
};
const { glass } = await holonsHere("glass");
const fns = glass!.filter((h) => (names.includes(h.name!) && (h.body.realized as { webgl?: unknown })?.webgl && !h.body.native) || (h.name! in widened && h.body.native === h.name));
if (fns.length !== names.length + 2) throw new Error(`found ${fns.length}`);
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The value natives the GPU writes, the engine runs too, by the same name: one function, realized by each that runs it; add and mul over lists of numbers too",
  at: {},
  holons: fns.map((h) => ({ ...h, body: { ...h.body, ...(widened[h.name!] ? { says: widened[h.name!] } : { native: h.name }) } })),
} as never);
console.log(JSON.stringify(done).slice(0, 150));
process.exit(0);
