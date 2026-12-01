// An estate: a place as one flat tiling of widgets, nothing nested in anything. Every holon
// is drawn as the same widgets, in the same order, so holons alike read alike and siblings
// are seen as siblings:
//
//   who it is, its name and type, set on the edge of the holon, heading all of it;
//   for each key, a widget shaped by what it holds: holons as squares filling a bar, each
//   in its slice of the holon's hue; words as a tile of words; a number as a figure.
//
// What a key holds is drawn within its cell, as regions of it divided by lines, never as
// cards on it: pressing a region's name grows its holon whole within it, its own keys
// dividing it further, and so on as deep as one presses. Pressed again it goes. Going to a
// holon is apart from growing it: the arrow beside a region's name, shown where it is
// pointed at, and a place's own name on its edge, make it the place, as a link does. What is grown is held
// in the field, in the site's reading, so a press is a change like any other.
//
// It draws a holon no component more particular takes, so it stands where the fallback
// does; given the field's roots, each is a row of the tiling, in its slice of the wheel.

import { h, type Child } from "./jsx.ts";
import { hrefTo } from "./link.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, titleOf, type Said } from "./summary.ts";
import { least, most, unpressed } from "./fidelity.tsx";

// Where the wheel begins, and how far a holon's parts spread around its hue.
const first = 30;
const spread = 70;
// So many squares a bar holds, the rest counted after them.
const squares = 120;

export const estate: Realization = ([given = null, hue = null, depth = null, theme = null], io) => {
  const style = themeStyle(io, theme);
  const tiles = tiling(io);
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return (
      <div class="estate places" style={style}>
        {given.map(({ $ref }, at) => (
          <div class="estate-row">{tiles.holon($ref, first + (360 * at) / given.length)}</div>
        ))}
      </div>
    );
  const own = typeof hue === "number" ? hue : first;
  // The holon gone to, the place itself, given no hue by any owner: it has the whole room,
  // so it is drawn at its fullest until contracted.
  const placed = typeof hue !== "number";
  // How deep it unfolds where nothing of its own is held: as deep as what holds it gives
  // it; the place itself, fullest; else its keys as regions.
  return (
    <div class="estate" style={style}>
      {isRef(given) ? holonTiles(given.$ref, own, io, tiles, typeof depth === "number" ? depth : placed ? deepestHolon : unpressed) : <div class="tile words">{plain(given)}</div>}
    </div>
  );
};

// What lays holons into the tiling: a holon's own widgets, by the component the field
// finds for it where one takes it, else as an estate in its hue, flowing into the tiling
// it is laid in; and what grows a square, Grow given whether it is grown, as held at the
// place in the field.
type Tiles = {
  holon(id: string, hue: number, depth?: number): Child;
  grow(key: string, said: string): { grown: boolean; drawn: Child };
  fidelity(own: string, alike: string, said: string, otherwise?: number, deepest?: number): { degree: number; drawn: Child };
};

function tiling(io: IO): Tiles {
  let index = 0;
  return {
    holon(id, hue, depth) {
      const taken = io.read(
        q`taking([${ref(id)}], find(?c, [?c, "instance", @glass:interface/component]) | filter(c => get(c.realized, "web")))`,
      );
      if (taken === undefined) return null;
      if (Array.isArray(taken) && taken.length > 0) return io.draw(ref(id), index++);
      const drawing =
        depth === undefined
          ? io.read(q`Estate(${ref(id)}, ${Math.round(hue) % 360})`)
          : io.read(q`Estate(${ref(id)}, ${Math.round(hue) % 360}, ${depth})`);
      return drawing === undefined ? null : io.draw(drawing, index++);
    },
    grow(key, said) {
      const grown = io.read(q`get(@reading:grown, ${key})`) === true;
      const drawing = io.read(q`Grow(get(@reading:grown, ${key}), ${said})`);
      return { grown, drawn: drawing === undefined ? <span class="grow">{said}</span> : io.draw(drawing, index++) };
    },
    // The degree this one is drawn at: its own, where pressed alone; else what holons alike
    // share; else what it follows.
    fidelity(own, alike, said, otherwise = unpressed, deepest = most) {
      const mine = io.read(q`get(@reading:grown, ${own})`);
      const shared = io.read(q`get(@reading:grown, ${alike})`);
      const theirs = shared && typeof shared === "object" && !Array.isArray(shared) ? (shared as { degree?: unknown }).degree : undefined;
      const held = typeof mine === "number" ? mine : typeof theirs === "number" ? theirs : otherwise;
      // Never deeper than what it holds can fill.
      const degree = Math.min(held, deepest);
      const drawing = io.read(
        q`Fidelity(get(@reading:grown, ${own}), ${said}, get(@reading:grown, ${alike}), ${[degree, deepest]})`,
      );
      return { degree, drawn: drawing === undefined ? <span class="fidelity">{said}</span> : io.draw(drawing, index++) };
    },
  };
}

// A holon, named on its edge where it is the place, its name heading it where it lies
// within another: what it says across its top, then a widget for each key, divided from
// each other by lines. Within another holon it is a region of its owner's cell, never a
// card on it, its keys dividing it further.
function holonTiles(id: string, hue: number, io: IO, tiles: Tiles, otherwise: number): Child {
  const said = saidAt(io, id);
  if (said === undefined) return null;
  if (said === null) return <div class="tile words meta">No store mounted here keeps this holon.</div>;
  const says = saysOf(said, io);
  const keys = Object.entries(said.body).filter(
    ([key, inner]) => !(key === "says" || (key === "text" && says)) && !isEmpty(inner),
  );
  const kind = said.types[0] ?? "holon";
  // The degree of all its keys, held by its kind, so holons alike change together; a key
  // pressed on its own keeps its own.
  // How many levels it can unfold: none where it refers to nothing; its keys alone where
  // nothing it refers to holds more; else as deep as a holon unfolds.
  const referred = keys.flatMap(([, inner]) =>
    Array.isArray(inner) ? inner.filter(isRef).map(({ $ref }) => $ref) : isRef(inner) ? [inner.$ref] : [],
  );
  const deepest = !referred.length
    ? 1
    : referred.slice(0, regions).some((each) => {
          const its = saidAt(io, each);
          return its && holdsMore(its);
        })
      ? deepestHolon
      : unpressed;
  const { degree, drawn: titled } = tiles.fidelity(
    `degree/${id}`,
    `degree/${kind}`,
    nameOf(said, id),
    otherwise,
    deepest,
  );
  const widgets = keys.map(([key, inner]) => widgetOf(id, kind, key, inner, hue, io, tiles, degree));

  return (
    <div class="estate-holon" style={toned(hue)} data-holon={id}>
      <header class="who">
        <h2 class="name">{titled}</h2>
        <span class="kind">{said.types.join(" · ") || "holon"}</span>
        <a class="go" href={hrefTo(id)} title="Go to it" aria-label={`Go to ${nameOf(said, id)}`}>
          →
        </a>
      </header>
      {says && <p class="says">{says}</p>}
      {widgets.length > 0 && <div class="widgets">{widgets}</div>}
    </div>
  );
}

// So many members a key shows as regions of its cell; past that, as squares filling a bar.
const regions = 40;
// How many levels a holon may unfold at the most: its keys' degrees, then each level grown.
const deepestHolon = 5;

// A key's widget, shaped by what it holds. Holons are regions of its cell, divided by
// lines, each its name and what it holds; pressed, a region grows: the holon is drawn
// whole within it, in place, its own keys dividing it further, and the cell takes the
// whole width of its owner to hold it. Many holons are squares filling a bar, a square
// pressed growing its holon within the cell beneath the bar. Words are a tile, a number a
// figure, a record its pairs.
function widgetOf(
  owner: string,
  kind: string,
  key: string,
  value: Value,
  hue: number,
  io: IO,
  tiles: Tiles,
  otherwise: number,
): Node {
  const ids = Array.isArray(value) && value.every(isRef) ? value.map(({ $ref }) => $ref) : isRef(value) ? [value.$ref] : [];
  if (ids.length) {
    const members = ids.map((id) => ({ id, said: saidAt(io, id) ?? undefined }));
    const told = countedOf(members.map(({ said }) => said));
    // Where the count says only what the key already says, 2 dependencies under
    // dependencies, the number alone.
    const counted = told && new RegExp(`^[\\d,]+ ${key}$`).test(told) ? told.split(" ")[0] : told;
    const alike = new Set(members.map(({ said }) => said?.types[0])).size === 1;
    const many = ids.length > regions;
    // The degree its holons are drawn at, held by the kind of holon and the key, so holons
    // alike are contracted and grown together.
    // How deep it can go: grown only where some of what it holds holds more in turn.
    const deepest = members.some(({ said }) => said && holdsMore(said)) ? most : unpressed;
    const { degree, drawn: titled } = tiles.fidelity(
      `degree/${owner}/${key}`,
      `degree/${kind}/${key}`,
      key,
      Math.min(otherwise, most),
      deepest,
    );
    // A holon grown here unfolds one level less than the holon holding it.
    const below = Math.max(unpressed, otherwise - 1);
    // At the most, each is grown, where few enough to be drawn whole together.
    const all = degree >= most && ids.length <= regions;
    let open = all;
    const drawn = members.slice(0, squares).map(({ id, said }, at) => {
      const its = hue - spread / 2 + (spread * (at + 0.5)) / Math.min(ids.length, squares);
      const called = said ? (said.name ?? valuesSaid(said) ?? titleOf(said, id)) : "…";
      const grow = tiles.grow(`${owner}/${key}/${id}`, called);
      const grown = grow.grown || all;
      if (grown) open = true;
      return { id, said, its, ...grow, grown };
    });
    const width = open ? "open" : ids.length > 24 ? "wide" : ids.length > 6 ? "mid" : "narrow";
    return (
      <section class={`tile bar ${width}`}>
        <h3 class="key">
          {titled}
          {counted && <span class="counted">{counted}</span>}
        </h3>
        {degree <= least ? null : degree === 1 ? (
          <p class="names-line">
            {drawn.map(({ drawn }) => drawn)}
            {ids.length > squares && <span class="meta">{`and ${(ids.length - squares).toLocaleString("en")} more`}</span>}
          </p>
        ) : many && degree < most ? (
          [
            <div class="squares">
              {drawn.map(({ its, grown, drawn }) => (
                <span class="square" style={toned(its)} data-grown={grown ? "yes" : "no"}>
                  {drawn}
                </span>
              ))}
              {ids.length > squares && (
                <span class="meta">{`and ${(ids.length - squares).toLocaleString("en")} more`}</span>
              )}
            </div>,
            madeOf(members),
            ...drawn
              .filter(({ grown }) => grown)
              .map(({ id, its }) => <div class="region grown">{tiles.holon(id, its, below)}</div>),
          ]
        ) : (
          <div class="regions">
            {drawn.map(({ id, said, its, grown, drawn }) => (
              <div class="region" style={toned(its)} data-grown={grown ? "yes" : "no"}>
                <p class="region-head">
                  {drawn}
                  {!alike && said && <span class="region-kind">{said.types[0] ?? ""}</span>}
                  <a class="go" href={hrefTo(id)} title="Go to it" aria-label={`Go to ${said ? nameOf(said, id) : "it"}`}>
                    →
                  </a>
                </p>
                {grown ? (
                  tiles.holon(id, its, below)
                ) : (
                  said && holdsOf(said) && <p class="region-holds">{holdsOf(said)}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }
  const text = textOf(value);
  if (text !== undefined)
    return (
      <section class={`tile words ${text.length > 240 ? "long" : ""}`} style={toned(hue)}>
        <h3 class="key">{key}</h3>
        <p class="text">{text}</p>
      </section>
    );
  if (typeof value === "number" || typeof value === "boolean")
    return (
      <section class="tile figure" style={toned(hue)}>
        <h3 class="key">{key}</h3>
        <span class="figure-number">{typeof value === "number" ? value.toLocaleString("en") : String(value)}</span>
      </section>
    );
  return (
    <section class="tile words" style={toned(hue)}>
      <h3 class="key">{key}</h3>
      {plain(value)}
    </section>
  );
}

// Whether a holon holds anything beyond its name and what it says, so growing it shows more.
const holdsMore = (said: Said) =>
  Object.entries(said.body).some(([key, inner]) => key !== "says" && !isEmpty(inner));

// What a holon holds, counted by key: 4 said · 1 sent.
function holdsOf(said: Said): string {
  return Object.entries(said.body)
    .filter(([, inner]) => Array.isArray(inner) && inner.length > 0 && inner.every(isRef))
    .map(([key, inner]) => `${(inner as Value[]).length} ${key}`)
    .join(" · ");
}

// A holon's hue, for the look to tone its widgets by.
const toned = (hue: number) => `--hue: ${(((Math.round(hue) % 360) + 360) % 360).toString()}`;

// When a bar's holons were made, in words, where many were made across more than a day.
function madeOf(members: { id: string }[]): Node | null {
  if (members.length < 8) return null;
  const births = members.map(({ id }) => bornOf(id));
  const from = Math.min(...births);
  const to = Math.max(...births);
  if (to - from <= 86_400_000) return null;
  return <p class="made">{`made ${dayOf(from)} to ${dayOf(to)}`}</p>;
}

// What a bar holds, said as what it is, where nearly all are of one kind: 38 sessions.
function countedOf(saids: (Said | undefined)[]): string | undefined {
  if (saids.length < 2) return undefined;
  const kinds = new Map<string, number>();
  for (const said of saids) {
    const kind = said?.types.find((type) => type !== "type") ?? (said?.types.includes("type") ? "type" : "holon");
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  const sorted = [...kinds].sort((a, b) => b[1] - a[1]);
  if (sorted[0]![1] < saids.length * 0.7) return `${saids.length.toLocaleString("en")}`;
  return sorted
    .slice(0, 2)
    .map(([kind, count]) => `${count.toLocaleString("en")} ${count === 1 ? kind : plural(kind)}`)
    .join(" · ");
}

const plural = (word: string) =>
  /s$/.test(word) ? word : /(x|ch|sh)$/.test(word) ? `${word}es` : /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`;

// A value no key gives more form to: a record's pairs, or its words.
function plain(value: Value): Child {
  if (value === null || value === undefined) return <span class="meta">nothing</span>;
  if (typeof value === "string") return <p class="text">{value}</p>;
  if (typeof value !== "object") return <span class="figure-number">{String(value)}</span>;
  if (isDrawing(value)) return <span class="meta">a drawing</span>;
  if (Array.isArray(value))
    return <p class="text">{value.map((item) => (typeof item === "object" ? JSON.stringify(item) : String(item))).join(", ")}</p>;
  return (
    <dl class="pairs">
      {Object.entries(value as Record<string, Value>).map(([key, inner]) => (
        <div>
          <dt>{key}</dt>
          <dd>{typeof inner === "object" && inner !== null ? (isRef(inner) ? "a holon" : JSON.stringify(inner)) : String(inner)}</dd>
        </div>
      ))}
    </dl>
  );
}

// A holon as the native holon reads it: nothing while read, null where no store keeps it.
function saidAt(io: IO, id: string): Said | null | undefined {
  const read = io.read(q`holon(${ref(id)})`);
  return read === undefined ? undefined : (saidOf(read) ?? null);
}

const nameOf = (said: Said, id: string) => said.name ?? titleOf(said, id);

// What a holon says: under says, its text, or, for prose, the words of its first paragraph.
function saysOf(said: Said, io: IO): string | undefined {
  const own = textOf(said.body.says) ?? textOf(said.body.text);
  if (own) return own;
  const flow = said.body.prose ?? said.body.flow;
  const opening = Array.isArray(flow) ? flow.find(isRef) : undefined;
  if (!opening) return undefined;
  const text = io.read(q`text(${opening})`);
  return typeof text === "string" ? text.replace(/[*_`#]/g, "").trim() || undefined : undefined;
}

// What an unnamed holon that says nothing is: its short values, in a line.
function valuesSaid(said: Said): string | undefined {
  const values = Object.entries(said.body)
    .filter(([, inner]) => typeof inner === "number" || (typeof inner === "string" && inner.length < 40))
    .slice(0, 3)
    .map(([key, inner]) => `${key} ${typeof inner === "number" ? inner.toLocaleString("en") : inner}`);
  return values.length ? values.join(" · ") : undefined;
}

function textOf(value: Value | undefined): string | undefined {
  if (typeof value === "string") return value || undefined;
  if (Array.isArray(value) && value.length > 0 && value.every((run) => typeof run === "string"))
    return value.join("") || undefined;
  return undefined;
}

const isEmpty = (value: Value) =>
  value === null ||
  (typeof value === "string" && value === "") ||
  (Array.isArray(value) && value.length === 0) ||
  (isRecord(value) && !isRef(value) && Object.keys(value).length === 0);

// When a holon was born: the first nine of its id's characters, its moment in
// milliseconds, in the alphabet ids are written in.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function bornOf(id: string): number {
  let ms = 0;
  for (const char of id.slice(0, 9)) ms = ms * 32 + Math.max(0, alphabet.indexOf(char));
  return ms;
}

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export default estate;
