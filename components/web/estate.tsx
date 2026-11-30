// An estate: a value given a space, and filled with what it holds. A holon is a tile
// with its name, then each of its fields in a tile of its own, laid to fit; where a field
// refers to a holon, that holon is drawn there, in its tile, as an estate of its own, so
// what is seen is what is at the reference, never a link to it. A holon only pointed at,
// not held, is drawn the same, within a chrome saying where it lives.
//
// It recurses by room, not by a set depth: each estate drawn within is given less, and
// one given none is drawn at its least, its name and what it holds counted. A list is its
// items, each an estate; the more there are, the less room each is given.

import { h, type Child } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { countsOf, saidOf, titleOf, type Said } from "./summary.ts";

// The room an estate is given where none is said.
const roomy = 3;
// So many items of a list are drawn, and the rest counted.
const most = 60;

export const estate: Realization = ([given = null, room = null, theme = null], io) => {
  const left = typeof room === "number" ? room : roomy;
  return (
    <div class="estate" style={themeStyle(io, theme)} data-room={left}>
      {filled(given, left, io, nested(io))}
    </div>
  );
};

// Draws a holon within, as an estate of its own given the room said, each at the next
// index; nothing while its drawing is read.
type Nest = (id: string, room: number) => Child;

function nested(io: IO): Nest {
  let index = 0;
  return (id, room) => {
    const drawing = io.read(q`Estate(${ref(id)}, ${room})`);
    return drawing === undefined ? null : io.draw(drawing, index++);
  };
}

// A value in a space: a holon as a tile of its fields, a list as its items, anything
// else as what it is.
function filled(given: Value, room: number, io: IO, nest: Nest): Child {
  if (isRef(given)) return holonIn(given.$ref, room, io, nest);
  // A list given on its own is the space itself: its items share it, given the room.
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return valueIn(given, room + 1, io, nest);
  return valueIn(given, room, io, nest);
}

// A holon in its tile: its name and what it is, then its fields, each a tile; given no
// room, only its name and what it holds, counted.
function holonIn(id: string, room: number, io: IO, nest: Nest): Child {
  const read = io.read(q`holon(${ref(id)})`);
  if (read === undefined) return null;
  const said = saidOf(read);
  if (!said) return <p class="note">No store mounted here keeps this holon.</p>;

  const held = io.read(q`find(?p, [${ref(id)}, "$holds", ?p])`);
  const holds = new Set(Array.isArray(held) ? held.filter(isRef).map(({ $ref }) => $ref) : []);
  const fields = Object.entries(said.body);
  const least = room <= 0;

  return (
    <article class={least ? "tile least" : "tile"} data-holon={id}>
      {headed(said, id, least)}
      {least
        ? null
        : fields.length > 0 && (
            <div class="fields-laid">
              {fields.map(([key, inner]) => fieldIn(key, inner, room, holds, io, nest))}
            </div>
          )}
    </article>
  );
}

// What a tile says of the holon it is: its name, or its text where it has none and keeps
// one; what it is, quietly; and, at its least, what it holds, counted.
function headed(said: Said, id: string, least: boolean): Child {
  const text = textOf(said.body.text);
  const named = said.name ?? (text === undefined ? titleOf(said, id) : undefined);
  const counts = least ? countsOf(said.body) : undefined;
  return (
    <header>
      {named !== undefined && <h3 class="name">{named}</h3>}
      <span class="kind">{said.types.join(" · ")}</span>
      {least && named === undefined && text !== undefined && <p class="text clamped">{text}</p>}
      {counts && <span class="counts">{counts}</span>}
    </header>
  );
}

// A field in a tile of its own, under its key, weighed by how much it holds so the tiles
// share the space by need.
function fieldIn(key: string, inner: Value, room: number, holds: Set<string>, io: IO, nest: Nest): Node {
  return (
    <section class="field-tile" data-weight={weightOf(inner)}>
      <h4 class="key">{key}</h4>
      {valueIn(inner, room, io, nest, holds)}
    </section>
  );
}

// A value within a holon's field: words, a number, a holon drawn there as an estate, a
// list as its items, a record as its fields.
function valueIn(value: Value, room: number, io: IO, nest: Nest, holds?: Set<string>): Child {
  if (value === null || value === undefined) return <span class="meta">nothing</span>;
  if (typeof value === "string") return <p class="text">{value}</p>;
  if (typeof value === "number" || typeof value === "boolean")
    return <span class="figure">{typeof value === "number" ? value.toLocaleString("en") : String(value)}</span>;
  if (isRef(value)) return referred(value.$ref, room - 1, io, nest, holds);
  if (isDrawing(value)) return io.draw(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return <span class="meta">none</span>;
    const text = textOf(value);
    if (text !== undefined) return <p class="text">{text}</p>;
    const each = room - 1 - (value.length > 6 ? 1 : 0) - (value.length > 24 ? 1 : 0);
    return (
      <div class="items">
        {value.slice(0, most).map((item) =>
          isRef(item) ? referred(item.$ref, each, io, nest, holds) : <div class="item">{valueIn(item, each + 1, io, nest)}</div>,
        )}
        {value.length > most && <span class="meta more">{`${(value.length - most).toLocaleString("en")} more`}</span>}
      </div>
    );
  }

  const fields = Object.entries(value as Record<string, Value>);
  if (!fields.length) return <span class="meta">nothing</span>;
  return (
    <div class="fields-laid">
      {fields.map(([key, inner]) => fieldIn(key, inner, room, holds ?? new Set(), io, nest))}
    </div>
  );
}

// A holon referred to, drawn where it is referred to; one only pointed at, within a
// chrome saying the store it lives in.
function referred(id: string, room: number, io: IO, nest: Nest, holds?: Set<string>): Child {
  const drawn = nest(id, Math.max(room, 0));
  if (!holds || holds.has(id)) return drawn;
  const store = io.read(q`holon(${ref(id)}).store`);
  return (
    <div class="pointed">
      <span class="where">{typeof store === "string" ? `→ ${store}` : "→"}</span>
      {drawn}
    </div>
  );
}

// Text kept as one string, or as runs of strings, as a paragraph keeps it.
function textOf(value: Value | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.length > 0 && value.every((run) => typeof run === "string"))
    return value.join("");
  return undefined;
}

// How much a value holds, from 1 to 3, for the space its tile is given.
function weightOf(value: Value): number {
  if (Array.isArray(value)) return value.length > 8 ? 3 : value.length > 2 ? 2 : 1;
  if (typeof value === "string") return value.length > 400 ? 3 : value.length > 120 ? 2 : 1;
  if (isRecord(value) && !isRef(value)) return Object.keys(value).length > 4 ? 2 : 1;
  return isRef(value) ? 2 : 1;
}

export default estate;
