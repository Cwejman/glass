// Whether a law means the same on the engine and on the GPU: each case an expression giving
// a colour from constants, worked out by the engine, and printed as an image for the GPU;
// a page (alike.html, beside what this writes) draws each on one pixel and compares.
// bun alike.ts <folder to write into>
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";
import { reached } from "../../../renderers/webgl/gather.ts";
import { glslAt } from "../../../renderers/webgl/glsl.ts";
import { printed, type Holon } from "../../../renderers/webgl/print.ts";

const cases = [
  `toned([0.3, 0.6, 1.2])`,
  `hsv([tinted(0.2, @"green and yellow"), 0.7, 0.9])`,
  `light({amount: 0.8, tint: 0.3}, @"green and yellow")`,
  `light({amount: 1.9, tint: 0.9}, @"green and yellow")`,
  `[slat(0.5, 0.12), slat(0.1, 0.12), smoothstep(0.2, 0.4, quantile(0.3))]`,
  `[deviation(0.61), fract(ramp(57, @"green and yellow")), div(add(sin(turn(0.3, 2, 0.25)), 1), 2)]`,
  `mix([0.1, 0.2, 0.3], [0.9, 0.5, 0.1], smoothstep(0, 1, 0.3))`,
];

const folder = process.argv[2]!;
const engine = await engineHere();
const glass = await found((read) => engine.read(read));
const ask = async (text: string) => {
  const parsed = await engine.read(applying(glass, "parse", text));
  if (!("value" in parsed)) throw new Error(parsed.problem);
  return parsed.value as unknown as { gives: unknown; holons: Holon[] };
};
const value = async (text: string) => {
  const read = await engine.read((await ask(text)) as never);
  if (!("value" in read)) throw new Error(read.problem);
  return read.value;
};
const [use, get, point, frame, time] = ((await value(
  "[@glass:language/use, @glass:functions/get, @components:point, @components:frame, @components:time]",
)) as { $ref: string }[]).map(({ $ref }) => $ref);

const wholes = new Map<string, Record<string, Holon> | undefined>();
const out = [];
for (const text of cases) {
  const expected = await value(text);
  const image = await ask(`(point, frame, time) => ${text}`);
  const local = new Map(image.holons.map((h) => [h.id, h]));
  const root = (image.gives as { $ref: string }).$ref;
  for (const { $ref } of local.get(root)!.body.input as { $ref: string }[]) local.get($ref)!.instance = [[point, frame, time][(local.get(root)!.body.input as { $ref: string }[]).findIndex((p) => p.$ref === $ref)]!];
  for (let round = 0; round < 30; round++) {
    const { complete } = reached(root, (id) => {
      if (local.has(id)) return Object.fromEntries([...local].filter(([key]) => key === id || key.startsWith("~")));
      if (!wholes.has(id)) wholes.set(id, undefined);
      return wholes.get(id);
    });
    if (complete) break;
    for (const [id, got] of wholes)
      if (got === undefined) {
        const read = await engine.read(applying(glass, "whole", { $ref: id }));
        if (!("value" in read)) throw new Error(read.problem);
        wholes.set(id, (read.value as { holons: Record<string, Holon> }).holons);
      }
  }
  const holons = new Map<string, Holon>([...local]);
  for (const each of wholes.values()) for (const h of Object.values(each ?? {})) holons.set(h.id, h);
  const { shader, uniforms } = printed(root, (id) => holons.get(id), { use: use!, get: get!, point: point!, frame: frame!, time: time! }, glslAt);
  const given = Object.fromEntries(uniforms.map(({ name, holon, key }) => [name, holons.get(holon)!.body[key]]));
  out.push({ text, expected, shader, given });
}
writeFileSync(join(folder, "cases.json"), JSON.stringify(out, null, 1));
console.log(out.map(({ text, expected }) => `${text} = ${JSON.stringify(expected)}`).join("\n"));
process.exit(0);
