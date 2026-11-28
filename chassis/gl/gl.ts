// The chassis's surface of light: a component realized under realized.gl, drawn on a
// canvas the web chassis hosts. It is no second chassis. The one chassis reads the
// field for it, applies it within the offers standing where it is drawn, keeps it in
// place, stands it as a boundary and walks back what it proposes, through the same io.
// What differs is only what its realization gives: no node, but a frame, plain data:
//
//   fragment  a fragment shader, the whole of how it is drawn, given v_uv over the canvas;
//   uniforms  what the shader is given, each a number or a list of them: one to four
//             numbers a float or a vector, more a list of vec4s;
//   regions   the places on it that a person may press, each where it is, in the
//             canvas's units, a disc, what it is called, whether it is lit, and what
//             pressing it does: each a button laid over the canvas, so the figure is
//             pressed as a page is, and read by whatever cannot see it;
//   says      what the figure shows, for whatever cannot see it.
//
// This renderer does what is left: it compiles each fragment once, gives the shader the
// page's ink, link and ground and the canvas's size beside the frame's uniforms, and
// draws. A frame given after another is eased into over a moment, number by number, so
// the light moves between what the field gave and never shows anything the field does
// not hold. The clock is the renderer's alone, and nothing is kept of it. Where a page
// has no WebGL, the regions still stand and the canvas stays blank.

import type { IO, Realization } from "../web/chassis.ts";
import type { Value } from "../../engine/read/values.ts";

export type Region = {
  x: number;
  y: number;
  radius: number;
  label: string;
  lit?: boolean;
  press?: () => unknown;
};

export type Frame = {
  fragment: string;
  uniforms: Record<string, number | readonly number[]>;
  regions?: readonly Region[];
  says?: string;
};

// A component realized in light: what it is given and the field, as a frame, or nothing
// to draw.
export type Lit = (given: Value[], io: IO) => Frame | null;

const easing = 450;

const vertex = `#version 300 es
in vec2 a_at;
out vec2 v_uv;
void main() {
  v_uv = a_at * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_at, 0.0, 1.0);
}`;

// A component realized in light, as the web chassis draws it: a canvas, and the regions
// over it, kept and updated in place.
export const hosted =
  (lit: Lit): Realization =>
  (given, io) => {
    const node = document.createElement("div");
    node.className = "lit";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    const regions = document.createElement("div");
    regions.className = "regions";
    node.append(canvas, regions);
    const light = lightOn(canvas);

    const update = (given: Value[]) => {
      const frame = lit(given, io);
      node.hidden = frame === null;
      if (!frame) return;
      canvas.setAttribute("aria-label", frame.says ?? "");
      regions.replaceChildren(...(frame.regions ?? []).map(button));
      light?.show(frame);
    };
    update(given);
    return { node, update, dispose: () => light?.stop() };
  };

// A region, a button over the canvas where it stands.
function button(region: Region): HTMLButtonElement {
  const pressed = document.createElement("button");
  pressed.type = "button";
  pressed.setAttribute("aria-label", region.label);
  pressed.title = region.label;
  if (region.lit !== undefined) pressed.setAttribute("aria-pressed", String(region.lit));
  const { style } = pressed;
  style.left = `${(region.x - region.radius) * 100}%`;
  style.top = `${(region.y - region.radius) * 100}%`;
  style.width = style.height = `${region.radius * 200}%`;
  if (region.press) pressed.addEventListener("click", () => void region.press!());
  return pressed;
}

type Uniforms = Frame["uniforms"];

// The canvas drawn by WebGL, or nothing where the page has none.
function lightOn(canvas: HTMLCanvasElement) {
  const context = canvas.getContext?.("webgl2", {
    premultipliedAlpha: false,
  }) as WebGL2RenderingContext | null;
  if (!context) return undefined;
  const gl = context;
  const programs = new Map<string, WebGLProgram>();
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  let frame: Frame | undefined;
  let from: Uniforms = {};
  let since = 0;
  let next = 0;

  const programOf = (fragment: string) => {
    let program = programs.get(fragment);
    if (program) return program;
    program = gl.createProgram()!;
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(`the figure's shader does not compile: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    programs.set(fragment, program);
    return program;
  };

  // The uniforms at a moment between those shown and those given.
  const between = (to: Uniforms, t: number): Uniforms =>
    Object.fromEntries(
      Object.entries(to).map(([name, value]) => {
        const was = from[name];
        if (typeof value === "number")
          return [name, typeof was === "number" ? was + (value - was) * t : value];
        if (!Array.isArray(was) || was.length !== value.length) return [name, value];
        return [name, value.map((one, i) => was[i]! + (one - was[i]!) * t)];
      }),
    );

  function paint() {
    next = 0;
    if (!frame) return;
    const t = Math.min(1, (performance.now() - since) / easing);
    const eased = 1 - (1 - t) ** 3;
    const uniforms = between(frame.uniforms, eased);
    const ratio = globalThis.devicePixelRatio ?? 1;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const program = programOf(frame.fragment);
    gl.useProgram(program);
    const at = gl.getAttribLocation(program, "a_at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const style = getComputedStyle(canvas);
    const page = {
      u_size: [canvas.width, canvas.height],
      u_ink: colourOf(style.color),
      u_link: colourOf(style.getPropertyValue("--link")),
      u_ground: colourOf(style.getPropertyValue("--ground")),
    };
    for (const [name, value] of Object.entries({ ...page, ...uniforms })) given(program, name, value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (t < 1) next = requestAnimationFrame(paint);
    else from = frame.uniforms;
  }

  function given(program: WebGLProgram, name: string, value: number | readonly number[]) {
    const at = gl.getUniformLocation(program, name);
    if (at === null) return;
    if (typeof value === "number") return gl.uniform1f(at, value);
    const numbers = new Float32Array(value);
    if (value.length === 2) gl.uniform2fv(at, numbers);
    else if (value.length === 3) gl.uniform3fv(at, numbers);
    else gl.uniform4fv(at, numbers);
  }

  const resized =
    typeof ResizeObserver === "function" ? new ResizeObserver(() => frame && paint()) : undefined;
  resized?.observe(canvas);

  return {
    show(given: Frame) {
      if (frame) from = between(frame.uniforms, Math.min(1, (performance.now() - since) / easing));
      frame = given;
      since = performance.now();
      if (!next) next = requestAnimationFrame(paint);
    },
    stop() {
      cancelAnimationFrame(next);
      resized?.disconnect();
      frame = undefined;
    },
  };
}

// A colour the page gives, as three numbers from zero to one.
function colourOf(css: string): number[] {
  const hex = css.trim().match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const rgb = css
    .match(/[\d.]+/g)
    ?.slice(0, 3)
    .map(Number);
  return rgb?.length === 3 ? rgb.map((one) => one / 255) : [0.5, 0.5, 0.5];
}
