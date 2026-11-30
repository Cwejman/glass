// An estate: a place filled with what exists there. Each key of a holon is a slot, and the
// key decides how what it holds is drawn: what it refers to is drawn where it is referred
// to, never a link to follow. Each form says what is there, in words, never drawn smaller:
//
//   at the place itself, a few held are each drawn whole, saying their own keys;
//   else a run is contracted: counted, 38 sessions, and, where it says something, when
//   they were made and how a number they share spreads;
//   pressed, it grows: a row for each member, its name and what it holds, counted by key;
//   a member pressed grows whole in place beneath its row, and is pressed again to go.
//
// What is grown is held in the field, in the site's reading, by the place and key, so a
// press is a change like any other; Grow draws what a slot says of itself as the press.
// Beside its keys a place shows its bearings: where it is held, and what refers to it. It
// draws a holon no component more particular takes, so it stands where the fallback does.

import { h, type Child } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, titleOf, type Said } from "./summary.ts";

// How far in a place is drawn: the place itself, a holon whole within a slot, a name.
type Degree = 0 | 1 | 2;

export const estate: Realization = ([given = null, degree = null, theme = null], io) => {
  const at = (typeof degree === "number" ? Math.min(Math.max(degree, 0), 2) : 0) as Degree;
  const style = themeStyle(io, theme);
  const nest = nested(io);
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return (
      <div class="estate places" style={style}>
        {given.map(({ $ref }, at) => (
          <div class="place-at" style={sliced(at, given.length)}>
            {nest($ref, 0)}
          </div>
        ))}
      </div>
    );
  return (
    <div class="estate" style={style} data-degree={at}>
      {isRef(given) ? holonAt(given.$ref, at, io, nest) : <div class="slot">{plain(given)}</div>}
    </div>
  );
};

// What a reference reaches, drawn where it is referred to: by the component the field
// finds for it, where one takes it and it is a place of its own, else as an estate. And
// what grows a slot: what it says of itself drawn by Grow, given whether it is grown, as
// held at the place in the field, so a press lands there.
type Nest = (id: string, degree: Degree) => Child;
type Growing = (key: string, said: string) => { grown: boolean; drawn: Child };

function nested(io: IO): Nest & { grow: Growing } {
  let index = 0;
  const nest = (id: string, degree: Degree): Child => {
    const taken = io.read(
      q`taking([${ref(id)}], find(?c, [?c, "instance", @glass:interface/component]) | filter(c => get(c.realized, "web")))`,
    );
    if (taken === undefined) return null;
    if (Array.isArray(taken) && taken.length > 0 && degree === 0) return io.draw(ref(id), index++);
    const drawing = io.read(q`Estate(${ref(id)}, ${degree})`);
    return drawing === undefined ? null : io.draw(drawing, index++);
  };
  const grow: Growing = (key, said) => {
    const grown = io.read(q`get(@reading:grown, ${key})`) === true;
    const drawing = io.read(q`Grow(get(@reading:grown, ${key}), ${said})`);
    return { grown, drawn: drawing === undefined ? <span class="grow">{said}</span> : io.draw(drawing, index++) };
  };
  return Object.assign(nest, { grow });
}

// A holon at a degree: a place, a holon whole within a slot, or its name.
function holonAt(id: string, degree: Degree, io: IO, nest: Nest & { grow: Growing }): Child {
  const said = saidAt(io, id);
  if (said === undefined) return null;
  if (said === null) return <p class="meta">No store mounted here keeps this holon.</p>;
  if (degree === 2) return <span class="name-only">{nameOf(said, id)}</span>;

  const says = saysOf(said, io);
  const keys = Object.entries(said.body).filter(
    ([key, inner]) => !(key === "says" || (key === "text" && says)) && !isEmpty(inner),
  );
  const held = io.read(q`find(?p, [${ref(id)}, "$holds", ?p])`);
  const holds = new Set(Array.isArray(held) ? held.filter(isRef).map(({ $ref }) => $ref) : []);
  // A holon within a slot with one key says nothing by naming it.
  const slots = keys.map(([key, inner]) =>
    slotOf(degree === 1 && keys.length === 1 ? "" : key, inner, degree, holds, io, nest, `${id}/${key}`),
  );
  if (degree === 0) slots.push(...bearingsOf(id, io, nest));

  return (
    <article class={degree === 0 ? "place" : "whole"} data-holon={id}>
      <header>
        <h2 class="name">{nameOf(said, id)}</h2>
        <span class="kind">{said.types.join(" · ")}</span>
        {says && <p class="says">{says}</p>}
      </header>
      {slots.length > 0 && <div class="slots">{slots.map((each, at) => sliceOf(each, at, slots.length))}</div>}
    </article>
  );
}

// A place's bearings: where it is held, and what refers to it, each a slot.
function bearingsOf(id: string, io: IO, nest: Nest & { grow: Growing }): Node[] {
  const wholes = io.read(q`wholes(${ref(id)})`);
  const above = (Array.isArray(wholes) ? wholes.filter(isRef).map(({ $ref }) => $ref) : []).filter(
    (each) => each !== id,
  );
  const referring = io.read(q`${ref(id)} | in | map(e => e.from)`);
  const from = Array.isArray(referring) ? [...new Set(referring.filter(isRef).map(({ $ref }) => $ref))] : [];
  return [
    ...(above.length ? [slot("held in", "bearing", 1, wayOf(above, io))] : []),
    ...(from.length ? [slot("referred to by", "bearing", from.length > 8 ? 2 : 1, runOf(from, 1, io, nest, `${id}/referred`))] : []),
  ];
}

// A key's slot: what it holds, by the forms its room allows.
function slotOf(
  key: string,
  value: Value,
  degree: Degree,
  holds: Set<string>,
  io: IO,
  nest: Nest & { grow: Growing },
  place: string,
): Node {
  if (isRef(value)) {
    const pointed = !holds.has(value.$ref);
    return slot(key, pointed ? "key pointed" : "key", 2, nest(value.$ref, (degree + 1) as Degree));
  }
  if (Array.isArray(value) && value.length > 0 && value.every(isRef)) {
    const ids = value.map(({ $ref }) => $ref);
    // A key its count already says, 38 sessions under sessions, is said once.
    const counted = countedOf(ids.map((id) => saidAt(io, id) ?? undefined)) ?? "";
    const label = key && counted.toLowerCase().includes(key.toLowerCase()) ? "" : key;
    return slot(label, "key", ids.length > 24 ? 4 : ids.length > 6 ? 3 : 2, runOf(ids, degree, io, nest, place));
  }
  const text = textOf(value);
  if (text !== undefined) return slot(key, "key", text.length > 400 ? 4 : text.length > 120 ? 2 : 1, <p class="text">{text}</p>);
  return slot(key, "key", 1, plain(value));
}

// A part's slice of what holds it, as the rule's surface lays colour: each holds a slice
// of the wheel, shared equally among what it holds, so siblings stand in neighbouring hues
// of one family and a part's hue says whose it is. The look reads it as --i of --n.
const sliced = (at: number, of: number) => `--i: ${at}; --n: ${Math.max(1, of)}`;

function sliceOf(node: Node, at: number, of: number): Node {
  if (node instanceof HTMLElement) {
    node.style.setProperty("--i", String(at));
    node.style.setProperty("--n", String(Math.max(1, of)));
  }
  return node;
}

const slot = (key: string, kind: string, need: number, content: Child): Node => (
  <section class={`slot ${kind}`} data-need={need}>
    {key && <h3 class="key">{key}</h3>}
    {content}
  </section>
);

// A run of holons a key holds. At the place itself, a few are each drawn whole, each
// saying its own runs. Else it is a slot to grow: contracted, it says what it holds,
// counted, and when it was made and how a shared number spreads, where those say
// something; grown, each member a row, its name and what it holds, and a member grown
// drawn whole in place beneath its row.
function runOf(ids: string[], degree: Degree, io: IO, nest: Nest & { grow: Growing }, place: string): Node {
  const members = ids.map((id) => ({ id, said: saidAt(io, id) ?? undefined }));
  if (degree === 0 && ids.length <= 8) return <div class="run" data-whole="yes">{wholesOf(members, io, nest)}</div>;
  const said = countedOf(members.map(({ said }) => said)) ?? `${ids.length} ${ids.length === 1 ? "holon" : "holons"}`;
  const { grown, drawn } = nest.grow(place, said);
  return (
    <div class="run" data-grown={grown ? "yes" : "no"}>
      {drawn}
      {!grown && figureOf(members)}
      {!grown && spreadOf(members)}
      {grown && rowsOf(members, io, nest, place)}
    </div>
  );
}

// The way to a place: every step above it, by name.
function wayOf(ids: string[], io: IO): Node {
  return (
    <p class="members way">
      {ids.map((id) => {
        const said = saidAt(io, id);
        return <span class="member">{said ? nameOf(said, id) : "…"}</span>;
      })}
    </p>
  );
}

// A few drawn whole, each as wide as what it holds asks; those that hold nothing gathered
// in a line after them, by name, so none stands as an empty room.
function wholesOf(members: { id: string; said?: Said }[], io: IO, nest: Nest): Node {
  const holding = (said?: Said) =>
    Object.entries(said?.body ?? {}).filter(([key, inner]) => key !== "says" && !isEmpty(inner)).length > 0;
  const full = members.filter(({ said }) => holding(said));
  const bare = members.filter(({ said }) => !holding(said));
  return (
    <div class="wholes-and">
      <div class="wholes">
        {full.map(({ id, said }, at) => (
          <div
            class="whole-at"
            style={sliced(at, full.length)}
            data-wide={said && sizeOf(said.body as Value) > 24 ? "yes" : "no"}
          >
            {nest(id, 1)}
          </div>
        ))}
      </div>
      {bare.length > 0 && (
        <p class="members">
          {bare.map(({ id, said }) => (
            <span class="member">{said ? nameOf(said, id) : "…"}</span>
          ))}
        </p>
      )}
    </div>
  );
}

// So many members a grown run shows a row each, the rest counted after them.
const rowsShown = 60;

// A grown run, a row each: what the member is called, and what it holds, counted by key;
// pointed at, its words. A member grown is drawn whole beneath its row.
function rowsOf(members: { id: string; said?: Said }[], io: IO, nest: Nest & { grow: Growing }, place: string): Node {
  return (
    <div class="rows">
      {members.slice(0, rowsShown).map(({ id, said }, at) => {
        const called = said ? (said.name ?? valuesSaid(said) ?? titleOf(said, id)) : "…";
        const { grown, drawn } = nest.grow(`${place}/${id}`, called);
        const says = said ? saysOf(said, io) : undefined;
        return (
          <div class="row" style={sliced(at, Math.min(members.length, rowsShown))} data-grown={grown ? "yes" : "no"} title={says ?? ""}>
            {drawn}
            <span class="row-holds">{said ? holdsOf(said) : ""}</span>
            {grown && <div class="row-whole">{nest(id, 1)}</div>}
          </div>
        );
      })}
      {members.length > rowsShown && (
        <p class="meta">{`and ${(members.length - rowsShown).toLocaleString("en")} more`}</p>
      )}
    </div>
  );
}

// Where alike holons share a number, how it spreads across them, said in words: each
// value and how many hold it, where there are few; else from the least to the most.
function spreadOf(members: { id: string; said?: Said }[]): Node | null {
  if (members.length < 8) return null;
  const keys = new Map<string, number[]>();
  for (const { said } of members)
    for (const [key, inner] of Object.entries(said?.body ?? {}))
      if (typeof inner === "number") keys.set(key, [...(keys.get(key) ?? []), inner]);
  const [key, values] = [...keys].sort((a, b) => b[1].length - a[1].length)[0] ?? [];
  if (!key || !values || values.length < members.length * 0.7) return null;
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const said =
    counts.size <= 6
      ? [...counts]
          .sort((a, b) => a[0] - b[0])
          .map(([value, count]) => `${count.toLocaleString("en")} at ${value.toLocaleString("en")}`)
          .join(" · ")
      : `from ${Math.min(...values).toLocaleString("en")} to ${Math.max(...values).toLocaleString("en")}`;
  return <p class="spread">{`${key}: ${said}`}</p>;
}

// What a run holds, said as what it is, 60 sessions, where that says something: where
// they are many, or nearly all of one kind; by each kind where many and mixed.
function countedOf(saids: (Said | undefined)[]): string | undefined {
  const kinds = new Map<string, number>();
  for (const said of saids) {
    const kind = said?.types.find((type) => type !== "type") ?? (said?.types.includes("type") ? "type" : "holon");
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  const sorted = [...kinds].sort((a, b) => b[1] - a[1]);
  const alike = sorted[0]![1] >= saids.length * 0.7;
  if (saids.length < 2 || (!alike && saids.length <= 8)) return undefined;
  return sorted
    .slice(0, 3)
    .map(([kind, count]) => `${count.toLocaleString("en")} ${count === 1 ? kind : plural(kind)}`)
    .join(" · ");
}

const plural = (word: string) =>
  /s$/.test(word) ? word : /(x|ch|sh)$/.test(word) ? `${word}es` : /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`;

// When the members were made, where that says something, many made across more than a
// day: in words, from the first day to the last, and a mark for each across that time.
function figureOf(members: { id: string; said?: Said }[]): Node | null {
  if (members.length < 8) return null;
  const births = members.map(({ id }) => bornOf(id));
  const first = Math.min(...births);
  const last = Math.max(...births);
  const span = last - first;
  if (span <= 86_400_000) return null;
  return (
    <div class="made">
      <span class="made-said">{`made ${dayOf(first)} to ${dayOf(last)}`}</span>
      <div class="births" aria-hidden="true">
        {births.map((born) => (
          <i style={`left: ${(((born - first) / span) * 100).toFixed(2)}%`} />
        ))}
      </div>
    </div>
  );
}

// What a holon holds, counted by key: 4 said · 1 sent.
function holdsOf(said: Said): string {
  return Object.entries(said.body)
    .filter(([, inner]) => Array.isArray(inner) && inner.length > 0 && inner.every(isRef))
    .map(([key, inner]) => `${(inner as Value[]).length} ${key}`)
    .join(" · ");
}

// A value no key gives more form to: a number, a truth, a record's fields, or words.
function plain(value: Value): Child {
  if (value === null || value === undefined) return <span class="meta">nothing</span>;
  if (typeof value === "number") return <span class="figure-number">{value.toLocaleString("en")}</span>;
  if (typeof value === "boolean") return <span class="figure-number">{String(value)}</span>;
  if (typeof value === "string") return <p class="text">{value}</p>;
  if (isDrawing(value)) return <span class="meta">a drawing</span>;
  if (Array.isArray(value))
    return <p class="text">{value.map((item) => (typeof item === "object" ? JSON.stringify(item) : String(item))).join(", ")}</p>;
  const fields = Object.entries(value as Record<string, Value>);
  return (
    <dl class="pairs">
      {fields.map(([key, inner]) => (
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
  const first = Array.isArray(flow) ? flow.find(isRef) : undefined;
  if (!first) return undefined;
  const text = io.read(q`text(${first})`);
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

// How much a value holds: each holon referred to counts as one, words by their length.
function sizeOf(value: Value): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + (isRef(item) ? 1 : sizeOf(item)), 0);
  if (typeof value === "string") return value.length / 200;
  if (isRecord(value) && !isRef(value)) return Object.values(value).reduce<number>((sum, inner) => sum + sizeOf(inner), 0);
  return isRef(value) ? 1 : 0.1;
}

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
