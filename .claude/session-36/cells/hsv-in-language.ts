// hsv written in glass's language, over the value natives both the engine and the GPU run,
// so it means the same on both; its GLSL file goes. Its id is kept, so what calls it follows.
import { unlinkSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const { glass } = await holonsHere("glass");
const hsv = glass!.find((h) => h.name === "hsv" && h.body.realized)!;
const text = `(colour) => mul(colour.z, mix([1, 1, 1], clamp(sub(abs(sub(mul(fract(add([colour.x, colour.x, colour.x], [1, 0.6666667, 0.3333333])), 6), 3)), 1), 0, 1), colour.y))`;
const engine = await engineHere({ writes: ["glass"] });
const language = await found((read) => engine.read(read));
const held = await engine.read(applying(language, "whole", { $ref: hsv.id }));
if (!("value" in held)) throw new Error(held.problem);
const before = Object.keys((held.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== hsv.id);
const parsed = await engine.read(applying(language, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~hsv-$1"')) as Written[];
const fresh = written.find(({ id }) => id === "~hsv-1")!;
const done = await engine.commit({
  says: "hsv written in glass's language over the value natives, so the engine and the GPU work it out alike; its GLSL file goes",
  at: {},
  holons: [
    ...written.filter(({ id }) => id !== fresh.id),
    { ...hsv, body: { says: hsv.body.says, input: fresh.body.input, body: fresh.body.body } },
  ],
  gone: before,
} as never);
console.log(JSON.stringify(done).slice(0, 150));
unlinkSync(join(import.meta.dir, "../../../renderers/webgl/glsl/hsv.glsl"));
process.exit(0);
