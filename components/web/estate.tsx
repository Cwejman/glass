// An estate: a place filled with what exists there. Each key of a holon is a slot, and the
// key decides how what it holds is drawn: what it refers to is drawn where it is referred
// to, never a link to follow. A slot says as much of what it holds as its room allows,
// each form saying what is there and none drawn smaller:
//
//   counted, what it holds said as what it is, 60 sessions;
//   a figure, where the data gives one: when each was made, as a strip across time, every
//   id carrying its birth, and how much each holds, as bars;
//   the members, by name, each telling more of itself when pointed at;
//   whole, what a single reference reaches, drawn in place.
//
// The place gives its width down and each slot asks for room by what it holds, its height
// growing with what it shows; the look picks the form by the room a slot is given. Beside
// its keys a place shows its bearings: where it is held, and what refers to it. It draws a
// holon no component more particular takes, so it stands where the fallback does.

import { h, type Child } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, titleOf, type Said } from "./summary.ts";

// How far in a place is drawn: the place itself, a holon whole within a slot, a name.
type Degree = 0 | 1 | 2;
// So many members are named, and the rest counted after them.
const named = 120;

export const estate: Realization = ([given = null, degree = null, theme = null], io) => {
  const at = (typeof degree === "number" ? Math.min(Math.max(degree, 0), 2) : 0) as Degree;
  const style = themeStyle(io, theme);
  const nest = nested(io);
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return (
      <div class="estate places" style={style}>
        {given.map(({ $ref }) => nest($ref, 0))}
      </div>
    );
  return (
    <div class="estate" style={style} data-degree={at}>
      {isRef(given) ? holonAt(given.$ref, at, io, nest) : <div class="slot">{plain(given)}</div>}
    </div>
  );
};

// What a reference reaches, drawn where it is referred to: by the component the field
// finds for it, where one takes it and it is a place of its own, else as an estate.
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

// A holon at a degree: a place, a holon whole within a slot, or its name.
function holonAt(id: string, degree: Degree, io: IO, nest: Nest): Child {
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
    slotOf(degree === 1 && keys.length === 1 ? "" : key, inner, degree, holds, io, nest),
  );
  if (degree === 0) slots.push(...bearingsOf(id, io, nest));

  return (
    <article class={degree === 0 ? "place" : "whole"} data-holon={id}>
      <header>
        <h2 class="name">{nameOf(said, id)}</h2>
        <span class="kind">{said.types.join(" · ")}</span>
        {says && <p class="says">{says}</p>}
      </header>
      {slots.length > 0 && <div class="slots">{slots}</div>}
    </article>
  );
}

// A place's bearings: where it is held, and what refers to it, each a slot.
function bearingsOf(id: string, io: IO, nest: Nest): Node[] {
  const wholes = io.read(q`wholes(${ref(id)})`);
  const above = (Array.isArray(wholes) ? wholes.filter(isRef).map(({ $ref }) => $ref) : []).filter(
    (each) => each !== id,
  );
  const referring = io.read(q`${ref(id)} | in | map(e => e.from)`);
  const from = Array.isArray(referring) ? [...new Set(referring.filter(isRef).map(({ $ref }) => $ref))] : [];
  return [
    ...(above.length ? [slot("held in", "bearing", 1, runOf(above, 0, io, nest, true))] : []),
    ...(from.length ? [slot("referred to by", "bearing", from.length > 8 ? 2 : 1, runOf(from, 0, io, nest))] : []),
  ];
}

// A key's slot: what it holds, by the forms its room allows.
function slotOf(key: string, value: Value, degree: Degree, holds: Set<string>, io: IO, nest: Nest): Node {
  if (isRef(value)) {
    const pointed = !holds.has(value.$ref);
    return slot(key, pointed ? "key pointed" : "key", 2, nest(value.$ref, (degree + 1) as Degree));
  }
  if (Array.isArray(value) && value.length > 0 && value.every(isRef)) {
    const ids = value.map(({ $ref }) => $ref);
    // A key its count already says, 38 sessions under sessions, is said once.
    const counted = countedOf(ids.map((id) => saidAt(io, id) ?? undefined)) ?? "";
    const label = key && counted.toLowerCase().includes(key.toLowerCase()) ? "" : key;
    return slot(label, "key", ids.length > 24 ? 4 : ids.length > 6 ? 3 : 2, runOf(ids, degree, io, nest));
  }
  const text = textOf(value);
  if (text !== undefined) return slot(key, "key", text.length > 400 ? 4 : text.length > 120 ? 2 : 1, <p class="text">{text}</p>);
  return slot(key, "key", 1, plain(value));
}

const slot = (key: string, kind: string, need: number, content: Child): Node => (
  <section class={`slot ${kind}`} data-need={need}>
    {key && <h3 class="key">{key}</h3>}
    {content}
  </section>
);

// A run of holons a key holds: counted, a figure of when each was made and how much each
// holds, the members by name, and, where few and at the place itself, each whole.
function runOf(ids: string[], degree: Degree, io: IO, nest: Nest, way = false): Node {
  const members = ids.map((id) => ({ id, said: saidAt(io, id) ?? undefined }));
  // At the place itself, a few are each drawn whole, each saying its own runs.
  const whole = degree === 0 && !way && ids.length <= 8;
  const counted = way ? undefined : countedOf(members.map(({ said }) => said));
  return (
    <div class="run" data-whole={whole ? "yes" : "no"}>
      {counted && <p class="counted">{counted}</p>}
      {!way && figureOf(members, !rowed(members))}
      {!way && spreadOf(members)}
      {whole ? wholesOf(members, io, nest) : namesOf(members, io, way)}
    </div>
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
        {full.map(({ id, said }) => (
          <div class="whole-at" data-wide={said && sizeOf(said.body as Value) > 24 ? "yes" : "no"}>
            {nest(id, 1)}
          </div>
        ))}
      </div>
      {bare.length > 0 && namesOf(bare, io, false)}
    </div>
  );
}

// Whether members are drawn a row each, each with what it holds beside its name.
const rowed = (members: { said?: Said }[]) => {
  const named = members.filter(({ said }) => said?.name);
  return named.length > 0 && named.length <= 60;
};

// The members by name, those that have one: a name not given says nothing, and those
// without one are already counted. The way to a place, every step, whatever it is called.
function namesOf(members: { id: string; said?: Said }[], io: IO, way: boolean): Node | null {
  const shown = way ? members : members.filter(({ said }) => !said || said.name);
  if (!shown.length) return null;
  // A row each, where few enough: its name, a bar of how much it holds on the run's one
  // scale, and what it holds, counted by key.
  if (!way && rowed(members)) {
    const sizes = shown.map(({ said }) => (said ? sizeOf(said.body as Value) : 0));
    const most = Math.max(1, ...sizes);
    return (
      <div class="rows">
        {shown.map(({ id, said }, at) => (
          <div class="row">
            {memberOf(id, said, io)}
            <i class="bar" style={`width: ${Math.max(2, Math.sqrt(sizes[at]! / most) * 100).toFixed(1)}%`} />
            <span class="row-holds">{said ? holdsOf(said) : ""}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <p class={way ? "members way" : "members"}>
      {shown.slice(0, named).map(({ id, said }) => memberOf(id, said, io))}
      {shown.length > named && <span class="meta">{`and ${(shown.length - named).toLocaleString("en")} more`}</span>}
    </p>
  );
}

// Where alike holons share a number, how it spreads across them: one bar for each value,
// as tall as how many hold it, the least and the most beneath.
function spreadOf(members: { id: string; said?: Said }[]): Node | null {
  if (members.length < 8) return null;
  const keys = new Map<string, number[]>();
  for (const { said } of members)
    for (const [key, inner] of Object.entries(said?.body ?? {}))
      if (typeof inner === "number") keys.set(key, [...(keys.get(key) ?? []), inner]);
  const [key, values] = [...keys].sort((a, b) => b[1].length - a[1].length)[0] ?? [];
  if (!key || !values || values.length < members.length * 0.7) return null;
  const least = Math.min(...values);
  const most = Math.max(...values);
  if (least === most) return <p class="spread-same">{`${key} ${least.toLocaleString("en")} for each`}</p>;
  const bins = Math.min(24, new Set(values).size);
  const counts = new Array<number>(bins).fill(0);
  for (const value of values) counts[Math.min(bins - 1, Math.floor(((value - least) / (most - least)) * bins))]! += 1;
  const tallest = Math.max(...counts);
  return (
    <div class="spread" title={`${key}: ${values.length} values from ${least} to ${most}`}>
      <span class="spread-key">{key}</span>
      <div class="spread-bars">
        {counts.map((count) => (
          <i style={`height: ${count ? Math.max(8, (count / tallest) * 100).toFixed(1) : 0}%`} />
        ))}
      </div>
      <span class="spread-from">{least.toLocaleString("en")}</span>
      <span class="spread-to">{most.toLocaleString("en")}</span>
    </div>
  );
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

// A run's figure: when each was made, a mark for each across the run's span of time, and
// how much each holds, as a bar for each in order.
// Each part is drawn only where it says something: when they were made, where many were
// made across more than a day; how much each holds, where many hold unlike amounts.
function figureOf(members: { id: string; said?: Said }[], withHolds = true): Node | null {
  if (members.length < 8) return null;
  const births = members.map(({ id }) => bornOf(id));
  const first = Math.min(...births);
  const last = Math.max(...births);
  const span = last - first;
  const sizes = members.map(({ said }) => (said ? sizeOf(said.body as Value) : 0));
  const most = Math.max(...sizes);
  const least = Math.min(...sizes);
  const dated = span > 86_400_000;
  const weighed = withHolds && most > 0 && least < most * 0.6;
  if (!dated && !weighed) return null;
  return (
    <div class="figure" aria-hidden="true">
      {dated && <span class="strip-key">made</span>}
      {dated && (
        <div class="births" title={`made ${dayOf(first)} to ${dayOf(last)}`}>
          {births.map((born) => (
            <i style={`left: ${(((born - first) / span) * 100).toFixed(2)}%`} />
          ))}
          <span class="from">{dayOf(first)}</span>
          <span class="to">{dayOf(last)}</span>
        </div>
      )}
      {weighed && <span class="strip-key">holds</span>}
      {weighed && (
        <div class="sizes" title={`each holds ${least.toFixed(0)} to ${most.toFixed(0)}`}>
          {sizes.map((size) => (
            <i style={`height: ${Math.max(6, Math.sqrt(size / most) * 100).toFixed(1)}%`} />
          ))}
        </div>
      )}
    </div>
  );
}

// A member by name, telling more of itself when pointed at: what it is, its words, and
// what it holds, counted by key.
function memberOf(id: string, said: Said | undefined, io: IO): Node {
  if (!said) return <span class="member">…</span>;
  const says = saysOf(said, io);
  const holds = holdsOf(said);
  return (
    <span class="member" tabindex="0" data-holon={id}>
      {nameOf(said, id)}
      <span class="tell" role="tooltip">
        <span class="tell-kind">{said.types.join(" · ")}</span>
        {says && <span class="tell-says">{says}</span>}
        {holds && <span class="tell-holds">{holds}</span>}
      </span>
    </span>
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
