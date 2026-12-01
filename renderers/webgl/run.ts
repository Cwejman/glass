// A printed image run on a canvas, every frame, on the GPU: one triangle covering the
// canvas, the shader worked out at every point of it. Each frame it is given the surface's
// own values, its frame, the canvas's size in device pixels, and its time, the seconds
// since it began; and what it reads of the field, as it was last given: numbers and vectors
// as uniforms, and tables, lists of records, as textures of one number a texel.
//
// The canvas follows the size it is laid out at, at most twice the CSS pixel, and the image
// is given it in CSS pixels, so it looks alike on any screen; it draws only
// while it can be seen; and where the browser takes the GPU from it, it takes it back once
// the browser gives it again. This is the renderer's one program in time: it keeps the
// clock and the GPU's program, and nothing of the field.

const vertex = `#version 300 es
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p*2.0 - 1.0, 0.0, 1.0);
}
`;

// So many device pixels to a CSS pixel at most: past it, the cost grows and the eye sees
// no more.
const densest = 2;

import type { Data } from "./print.ts";

export type Running = {
  // What it reads of the field, from now on: numbers and vectors by uniform, tables by name.
  given(values: Record<string, number | number[]>, tables?: Record<string, Data>): void;
  stop(): void;
};

type Program = {
  program: WebGLProgram;
  shaders: WebGLShader[];
  array: WebGLVertexArrayObject | null;
  frame: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  density: WebGLUniformLocation | null;
};

function compiled(gl: WebGL2RenderingContext, type: number, text: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, text);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const said = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`the GPU could not read the image: ${said}`);
  }
  return shader;
}

function made(gl: WebGL2RenderingContext, shader: string): Program {
  const shaders = [compiled(gl, gl.VERTEX_SHADER, vertex), compiled(gl, gl.FRAGMENT_SHADER, shader)];
  const program = gl.createProgram()!;
  for (const each of shaders) gl.attachShader(program, each);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const said = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    for (const each of shaders) gl.deleteShader(each);
    throw new Error(`the GPU could not join the image: ${said}`);
  }
  return {
    program,
    shaders,
    array: gl.createVertexArray(),
    frame: gl.getUniformLocation(program, "uFrame"),
    time: gl.getUniformLocation(program, "uTime"),
    density: gl.getUniformLocation(program, "uDensity"),
  };
}

function freed(gl: WebGL2RenderingContext, { program, shaders, array }: Program) {
  gl.deleteProgram(program);
  for (const each of shaders) gl.deleteShader(each);
  gl.deleteVertexArray(array);
}

// The image run on the canvas, its clock begun at began, a time from performance.now.
export function run(canvas: HTMLCanvasElement, shader: string, began: number): Running {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true });
  if (!gl) throw new Error("this browser draws no WebGL2");
  let program: Program | undefined = made(gl, shader);
  let values: Record<string, number | number[]> = {};
  let tables: Record<string, Data> = {};
  // What each texture was last given, so a table is uploaded only when it changes.
  let sent = new Map<string, string>();
  let textures = new Map<string, WebGLTexture>();
  let places = new Map<string, WebGLUniformLocation | null>();
  const placed = () =>
    (places = new Map(
      [...Object.keys(values), ...Object.keys(tables)].map((name) => [name, gl.getUniformLocation(program!.program, name)]),
    ));

  // Each table a texture of one 32-bit number a texel, read whole, never blended.
  const uploaded = () => {
    for (const [name, texture] of textures)
      if (!(name in tables)) (gl.deleteTexture(texture), textures.delete(name), sent.delete(name));
    for (const [name, { width, height, numbers }] of Object.entries(tables)) {
      const said = `${width} ${height} ${numbers.join(" ")}`;
      if (sent.get(name) === said && textures.has(name)) continue;
      sent.set(name, said);
      const texture = textures.get(name) ?? gl.createTexture()!;
      textures.set(name, texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      const texels = new Float32Array(width * height);
      texels.set(numbers.slice(0, texels.length));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, width, height, 0, gl.RED, gl.FLOAT, texels);
    }
  };

  // Its size, in device pixels, exact where the browser says so.
  const sized = new ResizeObserver(([entry]) => {
    const ratio = Math.min(window.devicePixelRatio || 1, densest);
    const exact = entry?.devicePixelContentBoxSize?.[0];
    const scale = exact ? ratio / (window.devicePixelRatio || 1) : ratio;
    canvas.width = Math.max(1, Math.round((exact ? exact.inlineSize : canvas.clientWidth) * scale));
    canvas.height = Math.max(1, Math.round((exact ? exact.blockSize : canvas.clientHeight) * scale));
  });
  sized.observe(canvas);

  let seen = true;
  let next = 0;
  const draw = (now: number) => {
    next = 0;
    if (!program || !seen) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program.program);
    gl.bindVertexArray(program.array);
    // The frame in the surface's own pixels, as the page lays it out; the density, device
    // pixels to one of them.
    const density = canvas.clientWidth > 0 ? canvas.width / canvas.clientWidth : 1;
    gl.uniform2f(program.frame, canvas.width / density, canvas.height / density);
    gl.uniform1f(program.density, density);
    gl.uniform1f(program.time, Math.max(0, now - began) / 1000);
    for (const [name, value] of Object.entries(values)) {
      const at = places.get(name) ?? null;
      if (!Array.isArray(value)) gl.uniform1f(at, value);
      else if (value.length === 2) gl.uniform2fv(at, value);
      else if (value.length === 3) gl.uniform3fv(at, value);
      else gl.uniform4fv(at, value);
    }
    Object.keys(tables).forEach((name, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textures.get(name) ?? null);
      gl.uniform1i(places.get(name) ?? null, unit);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    next = requestAnimationFrame(draw);
  };
  const go = () => void (next ||= requestAnimationFrame(draw));

  const watched = new IntersectionObserver(([entry]) => {
    seen = entry?.isIntersecting ?? true;
    if (seen) go();
  });
  watched.observe(canvas);

  const lost = (event: Event) => {
    event.preventDefault();
    program = undefined;
  };
  const restored = () => {
    program = made(gl, shader);
    textures = new Map();
    sent = new Map();
    uploaded();
    placed();
    go();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  go();

  return {
    given(now, read = {}) {
      values = now;
      tables = read;
      if (program) (uploaded(), placed());
    },
    stop() {
      cancelAnimationFrame(next);
      sized.disconnect();
      watched.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      if (program && !gl.isContextLost()) {
        freed(gl, program);
        for (const texture of textures.values()) gl.deleteTexture(texture);
      }
      program = undefined;
    },
  };
}
