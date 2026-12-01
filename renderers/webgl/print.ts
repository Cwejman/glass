// An image printed for the GPU: a function of the field, taking a point, a frame and a time
// and giving a colour, written as one fragment shader. What the field says is printed as it
// says it: a native realized on webgl as its operator, its call, or the GLSL function in the
// file it names, which the renderer holds; a function written in the field, its body, with what it is given bound to
// names; a list of numbers as a vector; a record as its values, by key; a holon the image
// reads, as a look, its numbers as uniforms, so the field moving changes them without
// printing again. Each use is worked out once where it stands, however often it is reached.
// Pure: given the holons, the same text.
//
// An image is light, not paint: where it is black nothing is drawn, and what lies beneath
// shows through; each point covers as much as its brightest channel, its colour already
// that much of itself, as the canvas composes it.
//
// The surface's own values reach the shader by type: a point, where the shader is working
// out, from the top left in the surface's own pixels, as the page lays it out, whatever
// the screen's density; the frame, its size; the time, the seconds since it began.
//
// What the GPU does not run, and stands on nothing the surface gives, as a session's
// statistic, is asked of the engine: a read, as any program's, answered again when the
// field moves. Only a use whose own function the GPU does not run is asked; what it is
// given decides for itself. Every ask is made in one pass, waiting until all answer.
//
// What cannot be printed is said in the field's words, naming the function, never left for
// the GPU to refuse in its own.

import { isRecord, isRef, type Value } from "../../engine/read/values.ts";

// A holon as a whole read gives it.
export type Holon = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };

// What the printer meets by identity, by id: a use, get, and what a surface gives.
export type Types = { use: string; get: string; point: string; frame: string; time: string };

type Kind = "float" | "vec2" | "vec3" | "vec4";
type Valued = { code: string; kind: Kind };
// A list of records the engine gave, read by the shader as a table: its texture, each
// record a column, each field a row.
type Table = { table: string; fields: string[] };
// What an expression prints as: a value of a kind, a record of them, a holon read, a
// table, or one record of a table, at an index worked out on the GPU.
// A use the engine has not yet answered stands in as waiting, so every ask is made at once.
type Term = Valued | { record: Record<string, Term> } | { holon: string } | Table | { row: Table; index: string } | { waiting: true };

// A uniform: a number of a holon, by key.
export type Uniform = { name: string; holon: string; key: string };

// A table's numbers: as wide as it holds records, as tall as each has fields, field by field.
export type Data = { width: number; height: number; numbers: number[] };

// The shader, the numbers of holons it reads, and what the engine gave it: numbers and
// vectors by uniform, and tables by texture.
export type Printed = {
  shader: string;
  uniforms: Uniform[];
  given: Record<string, number | number[]>;
  tables: Record<string, Data>;
};

// What printing waits on: a use asked of the engine that has not yet answered.
export class Waiting extends Error {}

// What a use the GPU cannot work out gives, asked of the engine, or nothing until it answers.
export type Asked = (use: string) => Value | undefined;

type Webgl = { operator?: string; call?: string; takes?: Kind[]; gives?: Kind; source?: string; needs?: Value[] };

const kinds: Kind[] = ["float", "vec2", "vec3", "vec4"];
const widthOf = (kind: Kind) => kinds.indexOf(kind) + 1;
const isValue = (term: Term): term is Valued => "code" in term;
// The names the shader's own lines use, which no native's GLSL may take.
const own = /^(v\d+|point|light|uFrame|uTime|uDensity|[uat]_\w+|main|fragColor)$/;

// A number as GLSL writes a float.
const float = (n: number) => {
  if (!Number.isFinite(n)) throw new Error(`${n} is no number the GPU can hold`);
  let text = Math.abs(n).toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 12 });
  if (!text.includes(".")) text += ".0";
  return n < 0 ? `(-${text})` : text;
};

// The GLSL of a function of glass's own, by the path its holon names.
export type Glsl = (path: string) => string | undefined;

export function printed(
  image: string,
  holonOf: (id: string) => Holon | undefined,
  types: Types,
  glsl: Glsl,
  asked: Asked = () => undefined,
): Printed {
  const statements: string[] = [];
  const sources = new Map<string, string>();
  const uniforms = new Map<string, Uniform>();
  const given: Record<string, number | number[]> = {};
  const tables: Record<string, Data> = {};
  // Each use worked out once in each scope it is reached in, by its id.
  const worked = new WeakMap<ReadonlyMap<string, Term>, Map<string, Term>>();
  const calling: string[] = [];
  let names = 0;

  const holon = (id: string) => {
    const found = holonOf(id);
    if (!found) throw new Error(`${id} was not read`);
    return found;
  };
  const named = (id: string) => holonOf(id)?.name ?? id;

  // A value given a name of its own, so what uses it more than once works it out once.
  function bound(term: Term): Term {
    if (!isValue(term) || /^[\w.]+$/.test(term.code)) return term;
    const name = `v${names++}`;
    statements.push(`${term.kind} ${name} = ${term.code};`);
    return { code: name, kind: term.kind };
  }

  function value(term: Term, what: string): Valued {
    if (isValue(term)) return term;
    if ("waiting" in term) return { code: "0.0", kind: "float" };
    if ("record" in term || "row" in term) throw new Error(`${what} is given a record where it takes a number or a vector`);
    if ("table" in term) throw new Error(`${what} is given a list of records where it takes a number or a vector`);
    throw new Error(`${what} is given ${named(term.holon)} whole where it takes a number or a vector`);
  }

  // Whether the GPU runs a function itself: the language's get, one realized there, or one
  // written in the field whose body it runs. What it is given decides for itself.
  function runs(fn: Holon, seen: Set<string> = new Set()): boolean {
    if (fn.id === types.get || (fn.body.realized as { webgl?: unknown } | undefined)?.webgl) return true;
    if (fn.body.body === undefined || seen.has(fn.id)) return false;
    return within(fn.body.body, new Set([...seen, fn.id]));
  }
  function within(given: unknown, seen: Set<string>): boolean {
    if (Array.isArray(given)) return given.every((item) => within(item, seen));
    if (isRecord(given)) return Object.values(given).every((item) => within(item, seen));
    if (!isRef(given)) return true;
    const held = holonOf(given.$ref);
    if (!held?.instance.includes(types.use)) return true;
    const fn = holonOf((held.body.fn as { $ref: string }).$ref);
    return !!fn && runs(fn, seen) && ((held.body.args as unknown[]) ?? []).every((arg) => within(arg, seen));
  }

  // Whether a value stands on nothing the surface gives: no placeholder bound where it is,
  // nor in a function it is given, as a lambda that names one.
  function closed(given: unknown, scope: ReadonlyMap<string, Term>, seen: Set<string> = new Set()): boolean {
    if (Array.isArray(given)) return given.every((item) => closed(item, scope, seen));
    if (isRecord(given)) return Object.values(given).every((item) => closed(item, scope, seen));
    if (!isRef(given)) return true;
    if (scope.has(given.$ref)) return false;
    if (seen.has(given.$ref)) return true;
    const held = holonOf(given.$ref);
    const more = new Set([...seen, given.$ref]);
    if (held?.instance.includes(types.use)) return ((held.body.args as unknown[]) ?? []).every((arg) => closed(arg, scope, more));
    return held?.body.body === undefined || closed(held.body.body, scope, more);
  }

  // What the engine gave for a use, as the shader reads it: a number, a truth, or a vector
  // as a uniform; a record as its numbers; a list of records as a table, its fields every
  // number or truth any of them holds, a missing one read as 0.
  const waiting = new Set<string>();
  function from(use: Holon): Term {
    const got = asked(use.id);
    if (got === undefined) {
      waiting.add(use.id);
      return { waiting: true };
    }
    return held(got, use.id.replace(/\W/g, ""), named((use.body.fn as { $ref: string }).$ref));
  }
  function held(got: Value, id: string, what: string): Term {
    const number = (item: unknown) => typeof item === "number" || typeof item === "boolean";
    if (got === null) throw new Error(`${what} gives nothing here`);
    if (number(got) || (Array.isArray(got) && got.length === 1 && number(got[0]))) {
      given[`a_${id}`] = Number(Array.isArray(got) ? got[0] : got);
      return { code: `a_${id}`, kind: "float" };
    }
    if (Array.isArray(got) && got.length >= 2 && got.length <= 4 && got.every(number)) {
      given[`a_${id}`] = got.map(Number);
      return { code: `a_${id}`, kind: kinds[got.length - 1]! };
    }
    if (Array.isArray(got) && got.every(isRecord)) {
      const records = got as Record<string, Value>[];
      const fields = [...new Set(records.flatMap((record) => Object.keys(record).filter((key) => number(record[key]))))].sort();
      const numbers: number[] = [];
      for (const field of fields) for (const record of records) numbers.push(number(record[field]) ? Number(record[field]) : 0);
      tables[`t_${id}`] = { width: Math.max(records.length, 1), height: Math.max(fields.length, 1), numbers };
      return { table: `t_${id}`, fields };
    }
    if (isRecord(got))
      return { record: Object.fromEntries(Object.entries(got).map(([key, item]) => [key, held(item, `${id}_${key.replace(/\W/g, "")}`, `${what}'s ${key}`)])) };
    throw new Error(`${what} gives what the GPU cannot hold: a number, a vector, a record, or a list of records of numbers`);
  }

  // Values made one kind: a float spread across the widest; vectors of two widths refused.
  function alike(terms: Valued[], what: string): { codes: string[]; kind: Kind } {
    const wide = terms.reduce<Kind>((at, { kind }) => (widthOf(kind) > widthOf(at) ? kind : at), "float");
    const codes = terms.map(({ code, kind }) => {
      if (kind === wide) return code;
      if (kind === "float") return `${wide}(${code})`;
      throw new Error(`${what} is given a ${kind} and a ${wide}, which are not alike`);
    });
    return { codes, kind: wide };
  }

  function print(given: unknown, scope: ReadonlyMap<string, Term>): Term {
    if (typeof given === "number") return { code: float(given), kind: "float" };
    if (Array.isArray(given)) {
      if (given.length === 0) throw new Error("an empty list is no vector");
      const items = given.map((item) => value(print(item, scope), "a list"));
      if (items.length === 1) return items[0]!;
      if (items.length > 4 || items.some(({ kind }) => kind !== "float"))
        throw new Error(`a list of ${items.length} is no vector the GPU holds`);
      return { code: `vec${items.length}(${items.map(({ code }) => code).join(", ")})`, kind: kinds[items.length - 1]! };
    }
    if (isRef(given)) {
      const id = given.$ref;
      if (scope.has(id)) return scope.get(id)!;
      const held = holon(id);
      if (!held.instance.includes(types.use)) return { holon: id };
      let here = worked.get(scope);
      if (!here) worked.set(scope, (here = new Map()));
      if (!here.has(id)) {
        // What the GPU cannot run, and stands on nothing the surface gives, is asked of the
        // engine: a read, worked out where the field is.
        const fn = holonOf((held.body.fn as { $ref: string }).$ref);
        const engine = !!fn && !runs(fn) && closed(given, scope);
        here.set(id, engine ? from(held) : bound(used(held, scope)));
      }
      return here.get(id)!;
    }
    if (isRecord(given))
      return { record: Object.fromEntries(Object.entries(given).map(([key, item]) => [key, bound(print(item, scope))])) };
    throw new Error(`${JSON.stringify(given)} is nothing the GPU can be given`);
  }

  function used(use: Holon, scope: ReadonlyMap<string, Term>): Term {
    const fn = holon((use.body.fn as { $ref: string }).$ref);
    const name = fn.name ?? fn.id;
    const args = (use.body.args as unknown[]) ?? [];

    if (fn.id === types.get) {
      const [of, key] = args;
      const from = print(of, scope);
      if ("waiting" in from) return from;
      if ("table" in from) return { row: from, index: value(print(key, scope), "get").code };
      if (typeof key !== "string") throw new Error(`get is given ${JSON.stringify(key)} where it takes a key`);
      if ("record" in from) {
        if (!(key in from.record)) throw new Error(`the record holds no ${key}`);
        return from.record[key]!;
      }
      if ("holon" in from) {
        const uniform = `u_${from.holon.replace(/\W/g, "")}_${key.replace(/\W/g, "")}`;
        uniforms.set(uniform, { name: uniform, holon: from.holon, key });
        return { code: uniform, kind: "float" };
      }
      if ("row" in from) {
        const field = from.row.fields.indexOf(key);
        if (field < 0) throw new Error(`the records hold no number ${key}`);
        const { table } = from.row;
        return { code: `texelFetch(${table}, ivec2(clamp(int(${from.index}), 0, textureSize(${table}, 0).x - 1), ${field}), 0).r`, kind: "float" };
      }
      if ("table" in from) throw new Error(`a list of records is read by its place, not by ${key}`);
      const axis = "xyzw".indexOf(key) >= 0 ? "xyzw".indexOf(key) : "rgba".indexOf(key);
      if (axis < 0 || from.kind === "float" || axis >= widthOf(from.kind))
        throw new Error(`a ${from.kind} holds no ${key}`);
      return { code: `${from.code}.${"xyzw"[axis]}`, kind: "float" };
    }

    const webgl = (fn.body.realized as { webgl?: Webgl } | undefined)?.webgl;
    if (webgl) {
      const terms = args.map((arg) => value(print(arg, scope), name));
      if (webgl.operator) {
        if (terms.length !== 2) throw new Error(`${name} takes two, and is given ${terms.length}`);
        const { codes, kind } = alike(terms, name);
        return { code: `(${codes[0]} ${webgl.operator} ${codes[1]})`, kind };
      }
      if (webgl.source) defined(fn);
      if (webgl.takes) {
        if (terms.length !== webgl.takes.length) throw new Error(`${name} takes ${webgl.takes.length}, and is given ${terms.length}`);
        terms.forEach(({ kind }, i) => {
          if (kind !== webgl.takes![i]) throw new Error(`${name} takes a ${webgl.takes![i]}, and is given a ${kind}`);
        });
        return { code: `${webgl.call}(${terms.map(({ code }) => code).join(", ")})`, kind: webgl.gives ?? webgl.takes[0]! };
      }
      const { codes, kind } = alike(terms, name);
      return { code: `${webgl.call}(${codes.join(", ")})`, kind: webgl.gives ?? kind };
    }

    if (fn.body.body !== undefined) {
      if (calling.includes(fn.id)) throw new Error(`${name} reaches itself, and an image is worked out at once, never in turns`);
      const inputs = (fn.body.input as { $ref: string }[]) ?? [];
      if (args.length > inputs.length) throw new Error(`${name} takes ${inputs.length}, and is given ${args.length}`);
      const inner = new Map(scope);
      inputs.forEach(({ $ref }, i) => inner.set($ref, bound(print(args[i] ?? null, scope))));
      calling.push(fn.id);
      try {
        return print(fn.body.body, inner);
      } finally {
        calling.pop();
      }
    }

    throw new Error(`${name} is not written for the GPU`);
  }

  // A native's GLSL, and those its GLSL calls, each once, those it calls first.
  function defined(fn: Holon, needing: string[] = []) {
    const webgl = (fn.body.realized as { webgl: Webgl }).webgl;
    if (sources.has(fn.id)) return;
    if (needing.includes(fn.id)) throw new Error(`${fn.name ?? fn.id}'s GLSL needs itself`);
    if (own.test(webgl.call ?? "")) throw new Error(`${fn.name ?? fn.id}'s GLSL takes the name ${webgl.call}, which the shader's own lines use`);
    for (const need of webgl.needs ?? []) if (isRef(need)) defined(holon(need.$ref), [...needing, fn.id]);
    const text = glsl(webgl.source!);
    if (text === undefined) throw new Error(`the renderer holds no GLSL for ${fn.name ?? fn.id} at ${webgl.source}`);
    sources.set(fn.id, text);
  }

  const fn = holon(image);
  const surface: [string, Valued][] = [
    [types.point, { code: "point", kind: "vec2" }],
    [types.frame, { code: "uFrame", kind: "vec2" }],
    [types.time, { code: "uTime", kind: "float" }],
  ];
  const scope = new Map<string, Term>();
  for (const { $ref } of (fn.body.input as { $ref: string }[]) ?? []) {
    const given = surface.find(([type]) => holon($ref).instance.includes(type));
    if (!given) throw new Error(`${named($ref)} is none of what a surface gives: a point, a frame or a time`);
    scope.set($ref, given[1]);
  }
  calling.push(fn.id);
  let colour: Valued;
  try {
    colour = value(print(fn.body.body, scope), fn.name ?? fn.id);
    if (waiting.size > 0) throw new Waiting(`waiting on the engine for ${[...waiting].join(", ")}`);
  } catch (problem) {
    // While the engine has not answered, what stands in may not fit: wait, and print again.
    if (waiting.size > 0) throw new Waiting(`waiting on the engine for ${[...waiting].join(", ")}`);
    throw problem;
  }
  if (colour.kind !== "vec3") throw new Error(`${fn.name ?? fn.id} gives a ${colour.kind}, where an image gives a colour of three numbers`);

  const shader = [
    "#version 300 es",
    "precision highp float;",
    "uniform vec2 uFrame;",
    "uniform float uTime;",
    "uniform float uDensity;",
    ...[...uniforms.keys()].map((name) => `uniform float ${name};`),
    ...Object.entries(given).map(([name, value]) => `uniform ${Array.isArray(value) ? kinds[value.length - 1] : "float"} ${name};`),
    ...Object.keys(tables).map((name) => `uniform highp sampler2D ${name};`),
    "out vec4 fragColor;",
    ...sources.values(),
    "void main(){",
    "  vec2 point = vec2(gl_FragCoord.x / uDensity, uFrame.y - gl_FragCoord.y / uDensity);",
    ...statements.map((line) => `  ${line}`),
    `  vec3 light = ${colour.code};`,
    "  fragColor = vec4(light, max(light.r, max(light.g, light.b)));",
    "}",
  ].join("\n");

  return { shader, uniforms: [...uniforms.values()], given, tables };
}
