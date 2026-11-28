// A being: one phenomenon drawn of its parameters, and beneath it the parameters
// themselves, each drawn by what takes it, a knob for a parameter.
//
// Each parameter is a member of the being, whole in itself: a closed line of light with
// a fold, a colour and a drift of its own, so it can always be told apart, whatever the
// others do. How far it stands is how far it is let through: the depth of its folds, its
// width and its light. The members are one body: they share its breath, a cycle passing
// round them each in turn, and its size, which grows with all that is let through, and
// each leans a little into the folds of the others, never so far as to lose its own.
//
// The render is a function of the field alone: it gives the canvas, as attributes, what
// it is to show, where each member stands, live as a knob turns. One loop, apart from
// any render, draws every being on the page from what its canvas says.

import { h } from "./jsx.ts";
import { type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { standing } from "./knob.tsx";

// The members a being is drawn with, in the order of its parameters: the fold, the
// colour as light, and the drift, in turns a second. A being holding more draws these.
export const members = [
  { fold: 3, light: [1.0, 0.42, 0.16], drift: 0.021 },
  { fold: 5, light: [0.16, 0.7, 1.0], drift: -0.014 },
  { fold: 4, light: [0.42, 0.95, 0.36], drift: 0.011 },
  { fold: 7, light: [0.72, 0.42, 1.0], drift: -0.008 },
  { fold: 6, light: [1.0, 0.84, 0.4], drift: 0.017 },
];

const css = ([r, g, b]: number[]) => `rgb(${[r, g, b].map((c) => Math.round(c! * 255)).join(" ")})`;

export const being: Realization = ([held = null], io) => {
  const parameters = io.read(q`get(${held}, "parameters")`);
  const each = (Array.isArray(parameters) ? parameters : []).slice(0, members.length);
  const stood = each.map((parameter) => standing(parameter, io));

  // The loop drawing the light, begun where it is not running; it reads only the canvas.
  lighting();
  return (
    <figure class="being">
      <canvas
        class="being-light"
        role="img"
        aria-label={stood.map(({ name, share }) => `${name} ${Math.round(share * 100)}%`).join(", ")}
        data-shares={stood.map(({ share }) => share.toFixed(4)).join(" ")}
      />
      <div class="being-members">
        {each.map((parameter: Value, i: number) => (
          <div class="being-member" style={`--member: ${css(members[i]!.light)}`}>
            {io.draw(parameter, i)}
          </div>
        ))}
      </div>
    </figure>
  );
};

export default being;

// ---- The light, drawn apart from any render

const shader = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float shares[5];
uniform float folds[5];
uniform vec3 lights[5];
uniform float drifts[5];
out vec4 colour;

const float TAU = 6.28318530718;

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / min(size.x, size.y);
  float r = length(p);
  float a = atan(p.y, p.x);

  float all_ = 0.0;
  for (int i = 0; i < 5; i++) all_ += shares[i];
  float mean = all_ / 5.0;
  // The body: it grows with all that is let through.
  float body = 0.24 + 0.1 * mean;
  // The breath, one cycle passing round the members in turn.
  float breath = time * 0.55;

  vec3 light = vec3(0.0);
  vec3 within = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float s = shares[i];
    float turn = time * drifts[i] * TAU;
    float pulse = 0.5 + 0.5 * sin(breath - float(i) * TAU / 5.0);
    // Its own folds, as deep as it is let through, breathing with the rest.
    float depth = (0.012 + 0.11 * s) * (0.82 + 0.18 * pulse);
    // Each leans a little into the folds of the others, held by its own share.
    float lean = 0.0;
    for (int j = 0; j < 5; j++)
      if (j != i) lean += shares[j] * sin(folds[j] * (a - time * drifts[j] * TAU));
    lean *= 0.012 * s;
    float reach = body + 0.06 * (s - mean) + float(i) * 0.004;

    // Three strands, a ribbon, so its line is a living thing rather than a stroke.
    for (int k = -1; k <= 1; k++) {
      float offset = float(k) * (0.006 + 0.01 * s);
      float line = reach + offset + depth * sin(folds[i] * (a - turn) + float(k) * 0.18) + lean;
      float d = abs(r - line);
      float width = 0.0016 + 0.0036 * s;
      float glow = exp(-pow(d / width, 2.0)) * (0.12 + 0.88 * s) * (k == 0 ? 1.0 : 0.45);
      glow += exp(-d / 0.05) * 0.05 * s;
      light += lights[i] * glow;
    }
    within += lights[i] * s;
  }
  // What is within the body, faintly the light of all it holds.
  within /= max(all_, 0.001);
  light += within * 0.06 * smoothstep(body + 0.02, 0.0, r) * min(all_, 1.0);

  // A curve on brightness alone, so strong colour stays itself rather than going white.
  float most = max(max(light.r, light.g), light.b);
  light *= (1.0 - exp(-most * 1.5)) / max(most, 0.0001);
  colour = vec4(light, 1.0);
}`;

type Lit = {
  gl: WebGL2RenderingContext;
  at: Record<"size" | "time" | "shares" | "folds" | "lights" | "drifts", WebGLUniformLocation | null>;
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
  const padded = members.map((_, i) => (Number.isFinite(shares[i]) ? shares[i]! : 0));
  gl.uniform2f(at.size, width, height);
  gl.uniform1f(at.time, time);
  gl.uniform1fv(at.shares, padded);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// A canvas made ready to draw the light: the shader, one triangle covering it, and what
// never changes, each member's fold, colour and drift; null where it cannot be.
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
    ["size", "time", "shares", "folds", "lights", "drifts"].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  ) as Lit["at"];
  gl.uniform1fv(
    at.folds,
    members.map(({ fold }) => fold),
  );
  gl.uniform3fv(
    at.lights,
    members.flatMap(({ light }) => light),
  );
  gl.uniform1fv(
    at.drifts,
    members.map(({ drift }) => drift),
  );
  return { gl, at };
}
