// Glass's natives realized for the GPU: a function may now say how it is written on a surface
// beside the engine, under realized, as a component names its code per surface. On webgl,
// a native is written as a GLSL operator, a GLSL call, or a GLSL function whose source it
// holds, with the natives that source calls. add and mul, already the engine's, say how they
// are written there too; the arithmetic a shader needs is declared beside them. Those the
// engine does not run name no native; asked of the engine, they say so.
import { holonsHere, engineHere } from "../../../stores.ts";

const { glass } = await holonsHere("glass");
const functionType = glass!.find((h) => h.name === "function" && h.mould)!;
const functions = glass!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
const named = (name: string) => glass!.find((h) => h.name === name && h.body.native === name)!;
const add = named("add");
const mul = named("mul");
const number = glass!.find((h) => h.name === "number" && h.mould)!;
if (glass!.some((h) => h.name === "smoothstep")) throw new Error("the GPU's natives are already declared");

type Webgl = { operator?: string; call?: string; gives?: string; source?: string; needs?: unknown[] };
type Native = { name: string; says: string; takes: string[]; webgl: Webgl };

const hashSource = `float hash(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }`;
const noiseSource = `float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;
const fbmSource = `float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++){ s += a*noise(p); p = p*2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s/0.97; }`;
const hsvSource = `vec3 hsv(vec3 c){ vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0/3.0, 1.0/3.0))*6.0 - 3.0); return c.z*mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y); }`;

const natives: Native[] = [
  { name: "sub", says: "The second number given taken from the first.", takes: ["value", "less"], webgl: { operator: "-" } },
  { name: "div", says: "The first number given divided by the second.", takes: ["value", "by"], webgl: { operator: "/" } },
  { name: "min", says: "The lesser of the two given.", takes: ["value", "other"], webgl: { call: "min" } },
  { name: "max", says: "The greater of the two given.", takes: ["value", "other"], webgl: { call: "max" } },
  { name: "clamp", says: "The value given, kept between the low and the high given.", takes: ["value", "low", "high"], webgl: { call: "clamp" } },
  { name: "mix", says: "Between the first and the second given, as far as the third says: none of the way at 0, all of it at 1.", takes: ["from", "to", "amount"], webgl: { call: "mix" } },
  { name: "smoothstep", says: "How far the value given has come from the low edge to the high, 0 before it, 1 past it, eased between.", takes: ["low", "high", "value"], webgl: { call: "smoothstep" } },
  { name: "floor", says: "The whole number at or below the value given.", takes: ["value"], webgl: { call: "floor" } },
  { name: "fract", says: "What the value given holds past its whole number: a phase, from any ramp.", takes: ["value"], webgl: { call: "fract" } },
  { name: "abs", says: "The value given without its sign.", takes: ["value"], webgl: { call: "abs" } },
  { name: "sin", says: "The sine of the angle given, in radians.", takes: ["angle"], webgl: { call: "sin" } },
  { name: "cos", says: "The cosine of the angle given, in radians.", takes: ["angle"], webgl: { call: "cos" } },
  { name: "exp", says: "e raised to the value given.", takes: ["value"], webgl: { call: "exp" } },
  { name: "pow", says: "The first value given raised to the second.", takes: ["value", "power"], webgl: { call: "pow" } },
  { name: "hash", says: "A number between 0 and 1 for a point of three numbers, the same for the same point and unlike its neighbours': chance, as a pure function.", takes: ["point"], webgl: { call: "hash", gives: "float", source: hashSource } },
  { name: "noise", says: "A number between 0 and 1 for a point of three numbers, smooth from point to point: chance that flows.", takes: ["point"], webgl: { call: "noise", gives: "float", source: noiseSource, needs: ["~hash"] } },
  { name: "fbm", says: "Noise at five scales, each finer and fainter, so it has grain within its flow, as matter has.", takes: ["point"], webgl: { call: "fbm", gives: "float", source: fbmSource, needs: ["~noise"] } },
  { name: "hsv", says: "The colour, red, green and blue, of a hue, a saturation and a value given as three numbers, each from 0 to 1.", takes: ["colour"], webgl: { call: "hsv", gives: "vec3", source: hsvSource } },
];

const holons: unknown[] = [];
for (const { name, says, takes, webgl } of natives) {
  const inputs = takes.map((take, i) => ({ id: `~${name}-${i}`, instance: [number.id], name: take, body: {} }));
  const needs = webgl.needs?.map((ref) => ({ $ref: ref }));
  holons.push(
    {
      id: `~${name}`,
      instance: [functionType.id],
      name,
      body: { says, input: inputs.map(({ id }) => ({ $ref: id, $holds: true })), realized: { webgl: { ...webgl, ...(needs ? { needs } : {}) } } },
    },
    ...inputs,
  );
}

const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "A function may say how it is written on a surface beside the engine, under realized; add and mul say how they are written for the GPU, and the arithmetic a shader needs is declared beside them, written there: sub, div, min, max, clamp, mix, smoothstep, floor, fract, abs, sin, cos, exp, pow, hash, noise, fbm and hsv",
  at: {},
  holons: [
    {
      ...functionType,
      mould: {
        ...functionType.mould,
        realized: {
          optional: true,
          says: "How it is written on surfaces beside the engine, by surface. On webgl, for the GPU: an operator, or a call, with what it gives where that is not the type of what it is given, and the source of a GLSL function it calls, with the functions that source calls under needs.",
          shape: "json",
        },
      },
    },
    { ...add, body: { ...add.body, realized: { webgl: { operator: "+" } } } },
    { ...mul, body: { ...mul.body, realized: { webgl: { operator: "*" } } } },
    ...holons,
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), ...natives.map(({ name }) => ({ $ref: `~${name}`, $holds: true }))] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in (done as object) ? 0 : 1);
