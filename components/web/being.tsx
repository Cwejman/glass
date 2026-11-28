// A being: one mathematical phenomenon, seen from its centre, and beneath it what it is
// tuned by, each parameter drawn by what takes it, a knob for a parameter.
//
// It is a rosette, as an engraver turns one: rings of light about a centre, each ring one
// closed curve, r(θ) = ρ(1 + a·cos(nθ + φ) + b·cos(3nθ − 2φ)), its phase φ turned a little
// from each ring to the next. Its five parameters are the five terms of that one curve,
// each a characteristic of the whole and each to be read in it: the fold n, how many
// petals; the depth a, how far each petal reaches; the rings, how many curves the light
// is drawn in; the twist, how far φ turns from ring to ring, so the petals spiral out
// from the centre; and the ripple b, a finer wave riding each petal. Its colour is of the
// mathematics too: each point is coloured by the phase of the wave it lies on, so colour
// runs round each petal as the curve does. It turns slowly, each ring at its own rate.
//
// The render is a function of the field alone: it gives the canvas, as attributes, where
// each parameter stands, live as a knob turns. One loop, apart from any render, draws
// every being on the page from what its canvas says.

import { h } from "./jsx.ts";
import { type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { standing } from "./knob.tsx";

// What each of a being's parameters is in the rosette, in their order; a being holding
// more is drawn with these five.
export const terms = ["its fold", "its depth", "its rings", "its twist", "its ripple"];

export const being: Realization = ([held = null], io) => {
  const parameters = io.read(q`get(${held}, "parameters")`);
  const each = (Array.isArray(parameters) ? parameters : []).slice(0, terms.length);
  const stood = each.map((parameter) => standing(parameter, io));

  // The loop drawing it, begun where it is not running; it reads only the canvas.
  lighting();
  return (
    <figure class="being">
      <canvas
        class="being-light"
        role="img"
        aria-label={stood
          .map(({ name, share }, i) => `${name}, ${terms[i]}, ${Math.round(share * 100)}%`)
          .join("; ")}
        data-shares={stood.map(({ share }) => share.toFixed(4)).join(" ")}
      />
      <div class="being-terms">{each.map((parameter: Value, i: number) => io.draw(parameter, i))}</div>
    </figure>
  );
};

export default being;

// ---- The rosette, drawn apart from any render

const shader = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float shares[5];
out vec4 colour;

const float TAU = 6.28318530718;

// The colour of a phase: between gold and a pale sea light, so colour runs round each
// petal as the wave does.
vec3 hue(float phase) {
  return mix(vec3(1.0, 0.72, 0.4), vec3(0.42, 0.76, 1.0), 0.5 + 0.5 * cos(TAU * phase));
}

void main() {
  float unit = min(size.x, size.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / unit;
  float pixel = 1.0 / unit;
  float r = length(p);
  float theta = atan(p.y, p.x);

  float n = floor(3.0 + shares[0] * 9.0 + 0.5);
  float a = 0.03 + 0.32 * shares[1];
  float rings = floor(3.0 + shares[2] * 37.0 + 0.5);
  float twist = shares[3] * 0.5;
  float b = 0.09 * shares[4];
  float m = 3.0 * n;

  vec3 light = vec3(0.0);
  // At the very centre the angle is no angle, so nothing is drawn there.
  for (int j = 0; j < 40; j++) {
    if (float(j) >= rings || r < 0.012) break;
    float out_ = (float(j) + 1.0) / rings;
    float rho = 0.06 + 0.34 * out_;
    float phi = float(j) * twist + time * 0.04 * (1.0 + out_);
    float wave = n * theta + phi;
    float fine = m * theta - 2.0 * phi;
    float curve = rho * (1.0 + a * cos(wave) + b * cos(fine));
    // The distance to the curve, its slope taken into account so a petal's side is as
    // fine as its tip.
    float slope = rho * (a * n * sin(wave) + b * m * sin(fine)) / max(r, 0.001);
    float d = abs(r - curve) / sqrt(1.0 + slope * slope);
    float line = exp(-pow(d / (0.9 * pixel), 2.0));
    light += hue(wave / TAU + out_ * 0.35) * line * (0.4 + 0.6 * (1.0 - out_ * 0.6));
  }
  // The centre, faintly lit.
  light += vec3(1.0, 0.8, 0.6) * 0.05 * exp(-r * 12.0);

  float most = max(max(light.r, light.g), light.b);
  light *= (1.0 - exp(-most * 1.4)) / max(most, 0.0001);
  colour = vec4(light, 1.0);
}`;

type Lit = {
  gl: WebGL2RenderingContext;
  at: Record<"size" | "time" | "shares", WebGLUniformLocation | null>;
};

const lit = new WeakMap<HTMLCanvasElement, Lit | null>();
let looping = false;

// So many frames the loop waits with no being on the page before it stops: a render is
// laid out only once its reads answer, so its canvas may come some frames after it.
const patience = 240;

// Starts the one loop that draws every being on the page, where it is not running yet;
// it stops once none has been there for a while.
function lighting() {
  if (looping || typeof requestAnimationFrame === "undefined") return;
  looping = true;
  let idle = 0;
  const frame = (now: number) => {
    const canvases = [...document.querySelectorAll<HTMLCanvasElement>("canvas.being-light")];
    for (const canvas of canvases) draw(canvas, now / 1000);
    idle = canvases.length ? 0 : idle + 1;
    if (idle < patience) requestAnimationFrame(frame);
    else looping = false;
  };
  requestAnimationFrame(frame);
}

function draw(canvas: HTMLCanvasElement, time: number) {
  if (!lit.has(canvas)) lit.set(canvas, lightOf(canvas));
  const made = lit.get(canvas);
  if (!made) return;
  const { gl, at } = made;

  const scale = devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * scale);
  const height = Math.round(canvas.clientHeight * scale);
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  gl.viewport(0, 0, width, height);

  const shares = (canvas.dataset.shares ?? "").split(" ").map(Number);
  const padded = terms.map((_, i) => (Number.isFinite(shares[i]) ? shares[i]! : 0));
  gl.uniform2f(at.size, width, height);
  gl.uniform1f(at.time, time);
  gl.uniform1fv(at.shares, padded);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// A canvas made ready to draw the rosette: the shader and one triangle covering it; null
// where it cannot be.
function lightOf(canvas: HTMLCanvasElement): Lit | null {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;

  const compiled = (kind: number, source: string) => {
    const made = gl.createShader(kind)!;
    gl.shaderSource(made, source);
    gl.compileShader(made);
    if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made) ?? "");
    return made;
  };
  const program = gl.createProgram()!;
  gl.attachShader(
    program,
    compiled(
      gl.VERTEX_SHADER,
      `#version 300 es
      in vec2 corner;
      void main() { gl_Position = vec4(corner, 0.0, 1.0); }`,
    ),
  );
  gl.attachShader(program, compiled(gl.FRAGMENT_SHADER, shader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "");
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = Object.fromEntries(
    ["size", "time", "shares"].map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Lit["at"];
  return { gl, at };
}
