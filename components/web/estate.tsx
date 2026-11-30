// An estate: the room on the screen filled with what exists at a place. It draws a holon
// that no component more particular takes, so it stands where the fallback does, and what
// is at each of its aspects is drawn in that aspect's share, by whatever the field finds
// for it, a holon nothing else takes as an estate again. A reference is never a link to
// go to: what it reaches is drawn where it is referred to.
//
// Space goes both ways. What each thing holds is its weight, its claim on the room; the
// room is the screen's, given down, and shared out by those claims, each share split
// again among what is in it, across, then down. Nothing is drawn smaller to fit and no
// share scrolls: each share measures its own room and says as much as fits there, all of
// it where there is room, then what it holds by name, then what it says, then its name.
//
// Reading goes as deep as can ever be shown: a holon, what it holds, and what those hold
// by name and what they say.

import { h, type Child } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, titleOf, type Said } from "./summary.ts";

// How far in a holon is read: whole, within one, within that, and said only.
type Degree = 0 | 1 | 2 | 3;
// So many of what an aspect holds are given a cell; the rest are named after them.
const shared = 48;

export const estate: Realization = ([given = null, degree = null, theme = null], io) => {
  const at = (typeof degree === "number" ? Math.min(Math.max(degree, 0), 3) : 0) as Degree;
  const nest = nested(io);
  const root = at === 0 ? "estate room" : "estate";
  // Places given side by side, as the field's roots are: across the width, each as wide
  // and as tall as what it holds asks, wrapping down the page.
  if (Array.isArray(given) && given.length > 0 && given.every(isRef)) {
    const ids = given.map(({ $ref }) => $ref);
    return (
      <div class="estate places" style={themeStyle(io, theme)}>
        {ids.map((id) => (
          <div class="place" style={`--weight: ${weightOf(io, id)}`}>
            {nest(id, 0)}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div class={root} style={themeStyle(io, theme)}>
      {isRef(given) ? holonAt(given.$ref, at, io, nest) : <div class="share">{valueAt(given, at, 1, io, nest)}</div>}
    </div>
  );
};

// What is at a reference, drawn in its share: by the component the field finds for it,
// where one takes it and it is the place itself, else as an estate a degree further in.
type Nest = (id: string, degree: Degree) => Child;

function nested(io: IO): Nest {
  let index = 0;
  return (id, degree) => {
    const taken = io.read(
      q`taking([${ref(id)}], find(?c, [?c, "instance", @glass:interface/component]) | filter(c => get(c.realized, "web")))`,
    );
    if (taken === undefined) return null;
    if (Array.isArray(taken) && taken.length > 0 && degree === 0) return io.draw(ref(id), index++);
    const drawing = io.read(q`Estate(${ref(id)}, ${degree})`);
    return drawing === undefined ? null : io.draw(drawing, index++);
  };
}

// Shares of a room, each by its weight: split in two of near equal weight, the halves
// laid across, then down, at each level within, so the room is filled and none scrolls.
type Share = { weight: number; drawn: () => Child; key?: string };

function tiled(shares: Share[], level: number): Child {
  if (shares.length === 0) return null;
  if (shares.length === 1)
    return (
      <div class="share" style={`--weight: ${shares[0]!.weight}`}>
        {shares[0]!.key && <span class="key">{shares[0]!.key}</span>}
        {shares[0]!.drawn()}
      </div>
    );
  const total = shares.reduce((sum, share) => sum + share.weight, 0);
  let half = 0;
  let cut = 1;
  for (; cut < shares.length; cut++) {
    half += shares[cut - 1]!.weight;
    if (half >= total / 2) break;
  }
  cut = Math.min(cut, shares.length - 1);
  const first = shares.slice(0, cut);
  const rest = shares.slice(cut);
  const weigh = (each: Share[]) => each.reduce((sum, share) => sum + share.weight, 0);
  return (
    <div class="split" data-axis={level % 2 === 0 ? "across" : "down"} style={`--weight: ${total}`}>
      <div class="part" style={`--weight: ${weigh(first)}`}>
        {tiled(first, level + 1)}
      </div>
      <div class="part" style={`--weight: ${weigh(rest)}`}>
        {tiled(rest, level + 1)}
      </div>
    </div>
  );
}

// A holon in its share: its name, what it says, and its aspects sharing the rest; said
// only, its name and what it says.
function holonAt(id: string, degree: Degree, io: IO, nest: Nest): Child {
  const read = io.read(q`holon(${ref(id)})`);
  if (read === undefined) return null;
  const said = saidOf(read);
  if (!said) return <p class="note">No store mounted here keeps this holon.</p>;
  const says = saysOf(said, io) ?? (said.name ? undefined : valuesSaid(said));
  const fields = Object.entries(said.body).filter(
    ([key, inner]) => !(key === "says" || (key === "text" && says)) && !isEmpty(inner),
  );
  // Its bearings, where it is the place: what holds it, and what refers to it.
  const bearings: [string, Value][] = [];
  if (degree === 0) {
    const wholes = io.read(q`wholes(${ref(id)})`);
    const above = (Array.isArray(wholes) ? wholes.filter(isRef) : []).filter(({ $ref }) => $ref !== id);
    if (above.length) bearings.push(["held in", above]);
    const referring = io.read(q`${ref(id)} | in | map(e => e.from)`);
    const from = Array.isArray(referring) ? [...new Set(referring.filter(isRef).map(({ $ref }) => $ref))] : [];
    if (from.length) bearings.push(["referred to by", from.map((each) => ({ $ref: each }))]);
  }
  const aspects = [...fields, ...bearings];

  return (
    <article class="tile" data-holon={id} data-degree={degree}>
      <header>
        <h2 class="name">{said.name ?? titleOf(said, id)}</h2>
        <span class="kind">{said.types.join(" · ")}</span>
      </header>
      {says && <p class="says">{says}</p>}
      {aspects.length > 0 && degree < 3 && (
        <div class="aspects">
          {tiled(
            aspects.map(([key, inner]) => ({
              key,
              weight: aspectWeight(io, inner),
              drawn: () => valueAt(inner, degree, 0, io, nest),
            })),
            degree + 1,
          )}
        </div>
      )}
      {fields.length > 0 && <p class="held-names">{namesIn(fields, io)}</p>}
    </article>
  );
}

// A value in an aspect's share: words, a number, what a reference reaches drawn there, a
// list as what it holds sharing the room, a record its fields.
function valueAt(value: Value, degree: Degree, level: number, io: IO, nest: Nest): Child {
  if (value === null || value === undefined) return <span class="meta">nothing</span>;
  if (typeof value === "string") return <p class="text">{value}</p>;
  if (typeof value === "number" || typeof value === "boolean")
    return <span class="figure">{typeof value === "number" ? value.toLocaleString("en") : String(value)}</span>;
  if (isRef(value)) return nest(value.$ref, (degree + 1) as Degree);
  if (isDrawing(value)) return io.draw(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return <span class="meta">none</span>;
    if (value.every((run) => typeof run === "string")) return <p class="text">{value.join("")}</p>;
    const holons = value.filter(isRef).map(({ $ref }) => $ref);
    // What it holds, each in a cell of its own, near square, saying as much as its cell
    // has room for; furthest in, by name.
    if (holons.length === value.length && degree >= 2)
      return <p class="names">{holons.map((id) => nameOf(io, id))}</p>;
    if (holons.length === value.length) {
      const rest = holons.slice(shared);
      const shown = holons.slice(0, shared);
      const weights = shown.map((id) => weightOf(io, id));
      const mean = weights.reduce((sum, weight) => sum + weight, 0) / weights.length;
      return (
        <div class={`cells degree-${degree + 1}`}>
          {shown.map((id, at) => (
            <div class="cell" style={weights[at]! > mean * 1.6 ? "grid-column: span 2; grid-row: span 2" : ""}>
              {nest(id, (degree + 1) as Degree)}
            </div>
          ))}
          {rest.length > 0 && <p class="names cell">{rest.map((id) => nameOf(io, id))}</p>}
        </div>
      );
    }
    return (
      <ol class="items">
        {value.map((item) => (
          <li>{valueAt(item, 2, level + 1, io, nest)}</li>
        ))}
      </ol>
    );
  }

  const fields = Object.entries(value as Record<string, Value>);
  if (!fields.length) return <span class="meta">nothing</span>;
  return (
    <dl class="lines">
      {fields.map(([key, inner]) => (
        <div>
          <dt>{key}</dt>
          <dd>{valueAt(inner, 2, level + 1, io, nest)}</dd>
        </div>
      ))}
    </dl>
  );
}

// What a holon holds, by name, for a share too small for their shares: shown in place of
// them, by the share's own measure.
function namesIn(fields: [string, Value][], io: IO): Child {
  const ids = fields.flatMap(([, inner]) =>
    Array.isArray(inner) ? inner.filter(isRef).map(({ $ref }) => $ref) : isRef(inner) ? [inner.$ref] : [],
  );
  return ids.slice(0, 40).map((id) => nameOf(io, id));
}

// A holon by its name, once read.
function nameOf(io: IO, id: string): Node {
  const read = io.read(q`holon(${ref(id)})`);
  const said = read === undefined ? undefined : saidOf(read);
  return <span class="named">{said ? (said.name ?? titleOf(said, id)) : "…"}</span>;
}

// What a holon says: under says, its text, or, for prose, the text of its first paragraph.
function saysOf(said: Said, io: IO): string | undefined {
  const own = textOf(said.body.says) ?? textOf(said.body.text);
  if (own) return own;
  const flow = said.body.prose ?? said.body.flow;
  const first = Array.isArray(flow) ? flow.find(isRef) : undefined;
  if (!first) return undefined;
  const text = io.read(q`text(${first})`);
  return typeof text === "string" ? text.replace(/[*_`]/g, "") : undefined;
}

// What an unnamed holon that says nothing is: its short values, in a line.
function valuesSaid(said: Said): string | undefined {
  const values = Object.entries(said.body)
    .filter(([, inner]) => typeof inner === "number" || (typeof inner === "string" && inner.length < 40))
    .slice(0, 4)
    .map(([key, inner]) => `${key} ${typeof inner === "number" ? inner.toLocaleString("en") : inner}`);
  return values.length ? values.join(" · ") : undefined;
}

const isEmpty = (value: Value) =>
  value === null || (Array.isArray(value) && value.length === 0) || (isRecord(value) && !isRef(value) && Object.keys(value).length === 0);

function textOf(value: Value | undefined): string | undefined {
  if (typeof value === "string") return value || undefined;
  if (Array.isArray(value) && value.length > 0 && value.every((run) => typeof run === "string"))
    return value.join("") || undefined;
  return undefined;
}

// A holon's claim on the room: how much it holds and says, and how much what it holds
// holds in turn, once read.
function weightOf(io: IO, id: string): number {
  const read = io.read(q`holon(${ref(id)})`);
  const said = read === undefined ? undefined : saidOf(read);
  if (!said) return 1;
  const held = Object.values(said.body).flatMap((inner) =>
    Array.isArray(inner) ? inner.filter(isRef).map(({ $ref }) => $ref) : isRef(inner) ? [inner.$ref] : [],
  );
  const within = held.slice(0, 40).reduce((sum, each) => {
    const inner = io.read(q`holon(${ref(each)})`);
    const its = inner === undefined ? undefined : saidOf(inner);
    return sum + (its ? sizeOf(its.body as Value) : 0);
  }, 0);
  return Math.round(Math.sqrt(1 + sizeOf(said.body as Value) + within / 2) * 10) / 10;
}

// An aspect's claim on its holon's room: what the holons it holds claim, or its own size.
function aspectWeight(io: IO, value: Value): number {
  const ids = Array.isArray(value) ? value.filter(isRef).map(({ $ref }) => $ref) : isRef(value) ? [value.$ref] : [];
  if (!ids.length) return weightOfValue(value);
  const each = ids.slice(0, shared).map((id) => weightOf(io, id));
  return Math.round(Math.sqrt(each.reduce((sum, weight) => sum + weight * weight, 0) + Math.max(0, ids.length - shared)) * 10) / 10;
}

const weightOfValue = (value: Value) => Math.round(Math.sqrt(1 + sizeOf(value)) * 10) / 10;

function sizeOf(value: Value): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + (isRef(item) ? 3 : sizeOf(item)), 0);
  if (typeof value === "string") return Math.min(value.length / 80, 12);
  if (isRecord(value) && !isRef(value)) return Object.values(value).reduce<number>((sum, inner) => sum + sizeOf(inner), 0);
  return isRef(value) ? 3 : 0.5;
}

export default estate;
