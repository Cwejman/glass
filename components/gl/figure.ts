// The figure of a brief: the whole of where one reads, at once, beside the brief read as
// a line. Each brief it holds is a lobe around it, in the order it is read, from the top
// and turning clockwise: its share of the turn and its reach as much as it says, its
// light how lately it was born. A section, always read through, is lit. A face is lit
// once it is unfolded, and then its own briefs open as a ring beyond it. Pressing a face
// unfolds it or folds it again, the same move the brief's own control makes, proposing
// what is unfolded changed, so the page and the figure are one state: the address's.
//
// Given a read, as Answer is, and what is unfolded, by an optional placeholder; drawn
// only where the read gives a brief. Everything it shows is read from the holons as they
// are, nothing kept.

import type { Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO } from "../../chassis/web/chassis.ts";
import type { Frame, Lit, Region } from "../../chassis/gl/gl.ts";
import { unfoldingOf, type Unfolding } from "../web/unfold.tsx";

// The briefs a brief holds, each with what it says and holds: those standing in its flow,
// faces, then its sections, in the order it is read.
type Held = { id: string; name: string; measure: number; face: boolean };

// A lobe of the figure: where it stands in the turn, how far it reaches, and its light.
export type Lobe = Held & {
  angle: number;
  span: number;
  from: number;
  reach: number;
  depth: number;
  lit: boolean;
  birth: number;
};

const most = 64;
const deepest = 3;

export const figure: Lit = ([read = null, unfolded = null], io) => {
  if (!isRecord(read) || !("gives" in read)) return null;
  const value = io.read(read as unknown as Read);
  if (!isRef(value)) return null;
  const top = heldBy(io, value);
  if (!top?.length) return null;
  const unfolding = unfoldingOf(unfolded, io);
  const lobes = lobesOf(io, top, unfolding);
  return frameOf(lobes, unfolding);
};

// What a brief holds of briefs, or nothing while it is read or where it is no brief.
function heldBy(io: IO, brief: Ref): Held[] | undefined {
  const asked = (key: string) =>
    io.read(
      q`get(get(holon(${brief}), "body"), ${key})
        | filter(p => is(p, @glass:prose/brief))
        | map(p => {id: p, name: p.name, measure: measure(p)})`,
    );
  const flow = asked("prose");
  const parts = asked("parts");
  if (flow === undefined || parts === undefined) return undefined;
  const of = (list: Value, face: boolean) =>
    (Array.isArray(list) ? list : []).flatMap((one) => {
      const held = isRecord(one) ? (one as Record<string, Value>) : {};
      return isRef(held.id)
        ? [{ id: held.id.$ref, name: String(held.name ?? ""), measure: Number(held.measure) || 0, face }]
        : [];
    });
  return [...of(flow, true), ...of(parts, false)];
}

// The lobes of a brief's figure: its briefs around it, and around each face unfolded, its
// own beyond it, as deep as what is unfolded goes.
export function lobesOf(io: IO, top: Held[], unfolding?: Unfolding): Lobe[] {
  const lobes: Lobe[] = [];
  const ring = (held: Held[], start: number, turn: number, depth: number) => {
    const weights = held.map(({ measure }) => Math.sqrt(measure + 1));
    const whole = weights.reduce((sum, one) => sum + one, 0) || 1;
    let at = start;
    held.forEach((one, i) => {
      const span = (turn * weights[i]!) / whole;
      const from = 0.09 + depth * 0.14;
      const reach = 0.05 + 0.08 * Math.min(1, Math.log10(one.measure + 10) / 5);
      const open = one.face ? (unfolding?.open.has(one.id) ?? false) : true;
      if (lobes.length < most)
        lobes.push({
          ...one,
          angle: at + span / 2,
          span,
          from,
          reach,
          depth,
          lit: open,
          birth: birthOf(one.id),
        });
      if (one.face && open && depth + 1 < deepest) {
        const within = heldBy(io, { $ref: one.id });
        if (within?.length) ring(within, at, span, depth + 1);
      }
      at += span;
    });
  };
  ring(top, 0, Math.PI * 2, 0);
  return lobes;
}

// The moment a holon was born, from the first nine characters of its id.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const birthOf = (id: string) =>
  [...id.slice(0, 9)].reduce((ms, char) => ms * 32 + Math.max(0, alphabet.indexOf(char)), 0);

// The frame drawn: the lobes as uniforms to the shader, and each face a region pressed.
export function frameOf(lobes: Lobe[], unfolding?: Unfolding): Frame {
  const births = lobes.map(({ birth }) => birth);
  const [first, last] = [Math.min(...births), Math.max(...births)];
  const lately = (birth: number) => (last > first ? (birth - first) / (last - first) : 1);
  const shape: number[] = [];
  const light: number[] = [];
  for (let i = 0; i < most; i++) {
    const lobe = lobes[i];
    shape.push(...(lobe ? [lobe.angle, lobe.span / 2, lobe.from, lobe.reach] : [0, 0, 0, 0]));
    light.push(
      ...(lobe ? [lobe.lit ? 1 : 0, lately(lobe.birth), lobe.depth, lobe.face ? 1 : 0] : [0, 0, 0, 0]),
    );
  }
  const regions: Region[] = lobes.flatMap((lobe) => {
    if (!lobe.face || !unfolding) return [];
    const r = lobe.from + lobe.reach / 2;
    return [
      {
        x: 0.5 + r * Math.sin(lobe.angle),
        y: 0.5 - r * Math.cos(lobe.angle),
        radius: Math.max(0.018, Math.min(0.05, lobe.reach / 2, r * Math.sin(lobe.span / 2))),
        label: `${lobe.lit ? "Fold" : "Unfold"} ${lobe.name}`,
        lit: lobe.lit,
        press: () => unfolding.toggle(lobe.id, lobe.name),
      },
    ];
  });
  const open = lobes.filter(({ face, lit }) => face && lit).map(({ name }) => name);
  return {
    fragment,
    uniforms: { u_shape: shape, u_light: light, u_count: lobes.length },
    regions,
    says: `The figure of what is read: ${lobes.filter(({ depth }) => depth === 0).length} briefs around it${
      open.length
        ? `, ${open.join(", ")} unfolded, ${lobes.filter(({ depth }) => depth > 0).length} beyond`
        : ""
    }.`,
  };
}

// The figure in light: each lobe a petal of the turn, a little apart from the next, its
// edge a line. A lit one is filled with the link's colour, the fuller the newer it was born;
// a folded face is only its edge, in the ink, faint. Nothing else is drawn but where one
// reads, a point at the middle.
const fragment = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 colour;
uniform vec4 u_shape[${most}];
uniform vec4 u_light[${most}];
uniform float u_count;
uniform vec2 u_size;
uniform vec3 u_ink;
uniform vec3 u_link;
const float PI = 3.14159265;

void main() {
  vec2 p = (v_uv - 0.5) * vec2(u_size.x / u_size.y, 1.0);
  float r = length(p);
  float theta = mod(atan(p.x, -p.y), 2.0 * PI);
  float px = 1.0 / u_size.y;
  vec4 c = vec4(0.0);
  for (int i = 0; i < ${most}; i++) {
    if (float(i) >= u_count) break;
    vec4 s = u_shape[i];
    vec4 l = u_light[i];
    float d = abs(mod(theta - s.x + PI, 2.0 * PI) - PI);
    float side = (s.y - d) * r - 0.004;
    float inner = r - s.z - 0.004;
    float bend = d / max(s.y, 0.001);
    float outer = s.z + s.w * (1.0 - 0.3 * bend * bend) - r;
    float sd = min(side, min(inner, outer));
    float fill = smoothstep(0.0, px, sd);
    float rim = 1.0 - smoothstep(0.0, 1.2 * px, abs(sd));
    float lately = 0.45 + 0.55 * l.y;
    vec3 tone = mix(u_ink, u_link, l.x);
    float a = l.x * fill * (0.16 + 0.4 * lately) + rim * mix(0.3, 0.9, l.x);
    if (a > c.a) c = vec4(tone, a);
  }
  float here = 1.0 - smoothstep(0.012, 0.012 + px, r);
  colour = vec4(mix(c.rgb, u_link, here), max(c.a, here));
}`;

export default figure;
