// A being: one body, and beneath it what it is tuned by, each parameter drawn by what
// takes it, a knob for a parameter.
//
// Its parameters are not five things but five characteristics of one body, each whole in
// itself and each its own to the eye: a swelling, the body's build, warm; a tide of bands
// passing over it, blue; cells, a fine grain of its skin, green; a twist of ridges
// spiralling round it, violet; and a crown of petals at its waist, gold. How far a
// parameter stands is how pronounced its characteristic is, its shape on the body and
// its colour where that shape rises, so the image says which are there and how far. They
// are one body because they are made of one surface: each shapes the same skin, lit by
// the same light, breathing one breath, so a swelling carries the tide and the cells over
// it, and none can take the place of another, each being of a scale and kind of its own.
//
// The render is a function of the field alone: it gives the canvas, as attributes, where
// each parameter stands, live as a knob turns. One loop, apart from any render, draws
// every being on the page from what its canvas says.

import { h } from "./jsx.ts";
import { type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { standing } from "./knob.tsx";

// The characteristics of a being, in the order of its parameters, each with its colour
// as light. A being holding more is drawn with these five.
export const characteristics = [
  { is: "a swelling", light: [1.0, 0.45, 0.2] },
  { is: "a tide", light: [0.2, 0.62, 1.0] },
  { is: "cells", light: [0.45, 0.92, 0.42] },
  { is: "a twist", light: [0.7, 0.45, 1.0] },
  { is: "a crown", light: [1.0, 0.8, 0.35] },
];

const css = ([r, g, b]: number[]) => `rgb(${[r, g, b].map((c) => Math.round(c! * 255)).join(" ")})`;

export const being: Realization = ([held = null], io) => {
  const parameters = io.read(q`get(${held}, "parameters")`);
  const each = (Array.isArray(parameters) ? parameters : []).slice(0, characteristics.length);
  const stood = each.map((parameter) => standing(parameter, io));

  // The loop drawing the body, begun where it is not running; it reads only the canvas.
  lighting();
  return (
    <figure class="being">
      <canvas
        class="being-light"
        role="img"
        aria-label={stood
          .map(({ name, share }, i) => `${name}, ${characteristics[i]!.is}, ${Math.round(share * 100)}%`)
          .join("; ")}
        data-shares={stood.map(({ share }) => share.toFixed(4)).join(" ")}
      />
      <div class="being-members">
        {each.map((parameter: Value, i: number) => (
          <div class="being-member" style={`--member: ${css(characteristics[i]!.light)}`}>
            {io.draw(parameter, i)}
          </div>
        ))}
      </div>
    </figure>
  );
};

export default being;

// ---- The body, drawn apart from any render

const shader = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float shares[5];
uniform vec3 lights[5];
out vec4 colour;

mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Each characteristic as what it raises of the skin at a direction from the body's heart.
float swelling(vec3 n, float t) {
  vec3 a = normalize(vec3(sin(t * 0.23), 0.6, cos(t * 0.23)));
  vec3 b = normalize(vec3(cos(t * 0.19 + 2.0), -0.5, sin(t * 0.19 + 2.0)));
  vec3 c = normalize(vec3(sin(t * 0.17 + 4.0), 0.05, cos(t * 0.17 + 4.0)));
  return pow(max(dot(n, a), 0.0), 3.0) + pow(max(dot(n, b), 0.0), 3.0) + pow(max(dot(n, c), 0.0), 3.0);
}
float tide(vec3 n, float t) { return sin(n.y * 9.0 - t * 1.3); }
float cells(vec3 n, float t) {
  vec3 q = n * 13.0 + vec3(0.0, t * 0.25, 0.0);
  return sin(q.x) * sin(q.y) * sin(q.z);
}
// It fades towards the poles, where its spiral would meet itself.
float twist(vec3 n, float t) { return sin(atan(n.z, n.x) * 5.0 + n.y * 7.0 - t * 0.7) * sqrt(max(1.0 - n.y * n.y, 0.0)); }
float crown(vec3 n, float t) {
  return exp(-n.y * n.y * 16.0) * pow(0.5 + 0.5 * cos(atan(n.z, n.x) * 9.0 + t * 0.4), 5.0);
}

float raised(int i, vec3 n, float t) {
  if (i == 0) return swelling(n, t);
  if (i == 1) return tide(n, t);
  if (i == 2) return cells(n, t);
  if (i == 3) return twist(n, t);
  return crown(n, t);
}

// How far each may raise the skin at its fullest: each of a scale of its own.
const float reach[5] = float[5](0.26, 0.045, 0.035, 0.055, 0.2);

// The body as it stands at a moment: turned, breathing, its skin raised by each.
vec3 held(vec3 p, float t) {
  p.xz *= turn(t * 0.12);
  p.yz *= turn(0.35);
  return p;
}
float body(vec3 p, float t) {
  vec3 n = normalize(p);
  float r = 0.62 * (1.0 + 0.025 * sin(t * 0.9));
  for (int i = 0; i < 5; i++) r += shares[i] * reach[i] * raised(i, n, t);
  return (length(p) - r) * 0.5;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * size) / min(size.x, size.y);
  vec3 from = vec3(0.0, 0.0, 3.9);
  vec3 ray = normalize(vec3(uv, -1.55));
  float t = time;

  float went = 0.0, nearest = 10.0;
  bool met = false;
  for (int k = 0; k < 160; k++) {
    float d = body(held(from + ray * went, t), t);
    nearest = min(nearest, d);
    if (d < 0.0006) { met = true; break; }
    went += d;
    if (went > 7.0) break;
  }

  float all_ = 0.0;
  vec3 tint = vec3(0.0);
  for (int i = 0; i < 5; i++) { all_ += shares[i]; tint += lights[i] * shares[i]; }
  tint /= max(all_, 0.001);

  vec3 light = vec3(0.0);
  if (met) {
    vec3 p = held(from + ray * went, t);
    vec2 e = vec2(0.0015, 0.0);
    vec3 normal = normalize(vec3(
      body(p + e.xyy, t) - body(p - e.xyy, t),
      body(p + e.yxy, t) - body(p - e.yxy, t),
      body(p + e.yyx, t) - body(p - e.yyx, t)));
    // The normal back in the eye's frame, so the light stays where it is as the body turns.
    vec3 seen = normal;
    seen.yz *= turn(-0.35);
    seen.xz *= turn(-t * 0.12);
    vec3 n = normalize(p);

    // Its colour: each characteristic's light where its shape rises, as far as it stands.
    vec3 skin = vec3(0.05, 0.05, 0.06);
    vec3 coloured = vec3(0.0);
    float weight = 0.0;
    for (int i = 0; i < 5; i++) {
      float w = shares[i] * max(raised(i, n, t), 0.0) * (i == 0 || i == 4 ? 1.0 : 0.6);
      coloured += lights[i] * w;
      weight += w;
    }
    vec3 own = coloured / max(weight, 0.0001);
    skin = mix(skin, own, clamp(weight * 1.2, 0.0, 0.85));

    vec3 key = normalize(vec3(-0.5, 0.75, 0.6));
    vec3 half_ = normalize(key - ray);
    float diffuse = max(dot(seen, key), 0.0) * 0.85 + 0.12;
    float shine = pow(max(dot(seen, half_), 0.0), 56.0) * 0.55;
    float rim = pow(1.0 - max(dot(seen, -ray), 0.0), 3.0);
    // Lit, and glowing a little from within where a characteristic rises.
    light = skin * diffuse * 0.8 + own * clamp(weight, 0.0, 1.0) * 0.22 + vec3(shine) + tint * rim * 0.6;
    // The crown and the tide's crests give light of their own.
    light += lights[4] * shares[4] * crown(n, t) * 0.5;
    light += lights[1] * shares[1] * smoothstep(0.85, 1.0, tide(n, t)) * 0.25;
  } else {
    // Around it, the air lit faintly by what it is.
    light = tint * exp(-max(nearest, 0.0) * 9.0) * 0.22 * min(all_, 1.5);
  }

  // A curve on brightness alone, so strong colour stays itself rather than going white.
  float most = max(max(light.r, light.g), light.b);
  light *= (1.0 - exp(-most * 1.6)) / max(most, 0.0001);
  colour = vec4(light, 1.0);
}`;

type Lit = {
  gl: WebGL2RenderingContext;
  at: Record<"size" | "time" | "shares" | "lights", WebGLUniformLocation | null>;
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
  const padded = characteristics.map((_, i) => (Number.isFinite(shares[i]) ? shares[i]! : 0));
  gl.uniform2f(at.size, width, height);
  gl.uniform1f(at.time, time);
  gl.uniform1fv(at.shares, padded);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// A canvas made ready to draw the body: the shader, one triangle covering it, and what
// never changes, each characteristic's colour; null where it cannot be.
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
    ["size", "time", "shares", "lights"].map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Lit["at"];
  gl.uniform3fv(
    at.lights,
    characteristics.flatMap(({ light }) => light),
  );
  return { gl, at };
}
