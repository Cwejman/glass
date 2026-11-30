// An estate: a space filled with what exists there. Given the field's roots, each is a
// band across the whole width, laid down the page, as tall as what it holds asks. Within
// a holon's space each of its fields takes a region, and each region is shared among what
// is there, by weight: a holon referred to is drawn in its region as an estate of its
// own, so a reference is seen as what it refers to; text is its text; a number is itself.
// Space is split across, then down, then across again, at each level within.
//
// Fidelity is the room a space is given: each estate within is given less, and one given
// none still shows what is there, its name and what it says, and what it holds as blocks
// sized by weight, unread. Nothing becomes a label in place of what it is. A holon only
// pointed at, not held, is drawn the same, within a chrome saying the store it lives in.

import { h, type Child } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, type Said } from "./summary.ts";

// The room an estate is given where none is said.
const roomy = 3;
// So many of what a region holds are drawn; the rest share one block.
const most = 48;

export const estate: Realization = ([given = null, room = null, theme = null], io) => {
  const left = typeof room === "number" ? room : roomy;
  const style = themeStyle(io, theme);
  const nest = nested(io);
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return (
      <div class="estate bands" style={style}>
        {given.map(({ $ref: id }) => (
          <div class="band" style={`--weight: ${weightOf(io, id) ?? 1}`}>
            {nest(id, left)}
          </div>
        ))}
      </div>
    );
  return (
    <div class="estate" style={style} data-room={left}>
      {isRef(given) ? holonIn(given.$ref, left, io, nest) : regionOf(given, left, 0, io, nest)}
    </div>
  );
};

// Draws a holon within as an estate of its own, given the room said, each at the next
// index; nothing while its drawing is read.
type Nest = (id: string, room: number) => Child;

function nested(io: IO): Nest {
  let index = 0;
  return (id, room) => {
    const drawing = io.read(q`Estate(${ref(id)}, ${room})`);
    return drawing === undefined ? null : io.draw(drawing, index++);
  };
}

// A holon filling its space: its name and what it says along its top, then its fields,
// each a region sharing the rest.
function holonIn(id: string, room: number, io: IO, nest: Nest): Child {
  const read = io.read(q`holon(${ref(id)})`);
  if (read === undefined) return null;
  const said = saidOf(read);
  if (!said) return <p class="note">No store mounted here keeps this holon.</p>;

  const held = room > 0 ? io.read(q`find(?p, [${ref(id)}, "$holds", ?p])`) : [];
  const holds = new Set(Array.isArray(held) ? held.filter(isRef).map(({ $ref }) => $ref) : []);
  const text = textOf(said.body.says) ?? textOf(said.body.text);
  const fields = Object.entries(said.body).filter(([key]) => key !== "says" && !(key === "text" && text !== undefined));

  return (
    <article class="tile" data-holon={id} data-room={room}>
      {(said.name || text) && (
        <header>
          {said.name && <h3 class="name">{said.name}</h3>}
          {text && <p class="text">{text}</p>}
        </header>
      )}
      {fields.length > 0 && (
        <div class="space" data-axis={axisOf(room)}>
          {fields.map(([key, inner]) => (
            <section class="region" style={`--weight: ${weightOfValue(inner)}`}>
              {fields.length > 1 && <span class="key">{key}</span>}
              {regionOf(inner, room, room, io, nest, holds)}
            </section>
          ))}
        </div>
      )}
      {said.types.length > 0 && <span class="kind">{said.types.join(" · ")}</span>}
    </article>
  );
}

// What a region holds, filling it: each holon referred to an estate of its own, given
// less room, or at no room left a block sized by weight; text its text; a list its items
// sharing the region; a record its fields.
function regionOf(value: Value, room: number, depth: number, io: IO, nest: Nest, holds?: Set<string>): Child {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return <p class="text">{value}</p>;
  if (typeof value === "number" || typeof value === "boolean")
    return <span class="figure">{typeof value === "number" ? value.toLocaleString("en") : String(value)}</span>;
  if (isRef(value)) return referred(value.$ref, room, io, nest, holds);
  if (isDrawing(value)) return io.draw(value);

  if (Array.isArray(value)) {
    const text = textOf(value);
    if (text !== undefined) return <p class="text">{text}</p>;
    if (value.length === 0) return null;
    const shown = value.slice(0, most);
    const weights = shown.map((item) => (isRef(item) && room > 0 ? (weightOf(io, item.$ref) ?? 1) : weightOfValue(item)));
    const cells = shown.length + (value.length > most ? 1 : 0);
    // Few share the space along one axis; many are laid as a grid of cells near square,
    // the heavier spanning two.
    if (cells <= 4)
      return (
        <div class="space" data-axis={axisOf(depth + 1)}>
          {shown.map((item, at) => (
            <div class="part" style={`--weight: ${weights[at]}`}>
              {isRef(item) ? referred(item.$ref, room, io, nest, holds) : regionOf(item, room, depth + 1, io, nest)}
            </div>
          ))}
        </div>
      );
    const columns = Math.min(cells, Math.max(2, Math.round(Math.sqrt(cells * 2))));
    const mean = weights.reduce((sum, weight) => sum + weight, 0) / weights.length;
    const spans = weights.map((weight) => (weight > mean * 1.8 ? 2 : 1));
    const rows = Math.ceil((spans.reduce((sum, span) => sum + span, 0) + cells - shown.length) / columns);
    return (
      <div class="grid" style={`--columns: ${columns}; --rows: ${rows}`}>
        {shown.map((item, at) => (
          <div class="part" style={spans[at] === 2 ? "grid-column: span 2" : ""}>
            {isRef(item) ? referred(item.$ref, room, io, nest, holds) : regionOf(item, room, depth + 1, io, nest)}
          </div>
        ))}
        {value.length > most && <div class="part rest" />}
      </div>
    );
  }

  const fields = Object.entries(value as Record<string, Value>);
  return (
    <div class="space" data-axis={axisOf(depth + 1)}>
      {fields.map(([key, inner]) => (
        <section class="region" style={`--weight: ${weightOfValue(inner)}`}>
          <span class="key">{key}</span>
          {regionOf(inner, room, depth + 1, io, nest, holds)}
        </section>
      ))}
    </div>
  );
}

// A holon referred to, drawn where it is referred to, with less room; with none left, a
// block. One only pointed at is drawn within a chrome saying the store it lives in.
function referred(id: string, room: number, io: IO, nest: Nest, holds?: Set<string>): Child {
  if (room <= 0) return <div class="block" data-holon={id} />;
  const drawn = nest(id, room - 1);
  if (!holds || holds.has(id)) return drawn;
  const store = io.read(q`holon(${ref(id)}).store`);
  return (
    <div class="pointed">
      <span class="where">{typeof store === "string" ? `→ ${store}` : "→"}</span>
      {drawn}
    </div>
  );
}

// Splits alternate, across then down, by the room left.
const axisOf = (level: number) => (level % 2 === 0 ? "down" : "across");

// How much a holon holds, read, as the share of space it asks; nothing while it is read.
function weightOf(io: IO, id: string): number | undefined {
  const read = io.read(q`holon(${ref(id)})`);
  if (read === undefined) return undefined;
  const said = saidOf(read);
  return said ? weighed(said) : 1;
}

const weighed = (said: Said) =>
  Math.round(Math.sqrt(1 + Object.values(said.body).reduce<number>((sum, inner) => sum + sizeOf(inner), 0)) * 10) / 10;

// How much a value asks of its region.
const weightOfValue = (value: Value) => Math.round(Math.sqrt(1 + sizeOf(value)) * 10) / 10;

function sizeOf(value: Value): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + (isRef(item) ? 4 : sizeOf(item)), 0);
  if (typeof value === "string") return Math.min(value.length / 60, 40);
  if (isRecord(value) && !isRef(value)) return Object.values(value).reduce<number>((sum, inner) => sum + sizeOf(inner), 0);
  return isRef(value) ? 4 : 1;
}

// Text kept as one string, or as runs of strings, as a paragraph keeps it.
function textOf(value: Value | undefined): string | undefined {
  if (typeof value === "string") return value || undefined;
  if (Array.isArray(value) && value.length > 0 && value.every((run) => typeof run === "string"))
    return value.join("");
  return undefined;
}

export default estate;
