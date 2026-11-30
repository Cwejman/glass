// An estate: a holon's place on the page, filled with what exists there. It draws a
// holon that no component more particular takes, so it stands where the fallback does:
// what is at each of its aspects is drawn there, by whatever the field finds for it, a
// brief as Brief, and a holon nothing else takes as an estate again. So a reference is
// never a link to go to; what it refers to is seen where it is referred to.
//
// Space goes both ways. Down: the width a place is given, which its aspects share. Up:
// what each aspect holds, which says how much of that width it asks and how tall it
// grows. Nothing is drawn smaller to fit; where there is less room, less is said. That
// is fidelity, in three degrees: a holon whole, every aspect a slot; a holon within
// another, its name, what it says and each aspect in a line; and a holon within that,
// its name alone. Text is always read at its size.
//
// Its aspects are its fields, then where it is held and what refers to it, its bearings.
// The field's roots, given as a list, are each an estate across the whole width, laid
// down the page.

import { h, type Child } from "./jsx.ts";
import { hrefTo } from "./link.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import { isDrawing, type IO, type Realization } from "../../renderers/dom/draw.ts";
import { saidOf, titleOf, type Said } from "./summary.ts";

// The degrees of fidelity: whole, within, a line, named.
type Degree = 0 | 1 | 2 | 3;

// So many of a list are said within a slot, and so many names in a line.
const listed = 24;
const named = 32;

export const estate: Realization = ([given = null, degree = null, theme = null], io) => {
  const at = (typeof degree === "number" ? Math.min(Math.max(degree, 0), 3) : 0) as Degree;
  const style = themeStyle(io, theme);
  const nest = nested(io);
  if (Array.isArray(given) && given.length > 0 && given.every(isRef))
    return (
      <div class="estate roots" style={style}>
        {given.map(({ $ref: id }) => nest(id, 0))}
      </div>
    );
  return (
    <div class="estate" style={style} data-degree={at}>
      {isRef(given) ? holonAt(given.$ref, at, io, nest) : valueAt(given, at, io, nest)}
    </div>
  );
};

// What is at a reference, drawn where it is referred to: by the component the field
// finds for it where one takes it, else as an estate a degree further in; each at the
// next index, nothing while it is read.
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

// A holon at a degree.
function holonAt(id: string, degree: Degree, io: IO, nest: Nest): Child {
  const read = io.read(q`holon(${ref(id)})`);
  if (read === undefined) return null;
  const said = saidOf(read);
  if (!said) return <p class="note">No store mounted here keeps this holon.</p>;
  if (degree === 3) return nameOf(id, said);
  if (degree === 2) return lineOf(id, said, io);
  if (degree === 1) return within(id, said, io, nest);
  return whole(id, said, io, nest);
}

// A holon whole: its name and what it says, then every aspect a slot, each as wide as
// what it holds asks, the slots laid to fill the width and growing down as they need.
function whole(id: string, said: Said, io: IO, nest: Nest): Node {
  const says = saysOf(said, io);
  const fields = Object.entries(said.body).filter(([key]) => !(key === "says" || (key === "text" && says)));
  const wholes = io.read(q`wholes(${ref(id)})`);
  const above = (Array.isArray(wholes) ? wholes.filter(isRef).map(({ $ref }) => $ref) : []).filter((each) => each !== id);
  const referring = io.read(q`${ref(id)} | in | map(e => e.from)`);
  const from = Array.isArray(referring) ? [...new Set(referring.filter(isRef).map(({ $ref }) => $ref))] : [];

  return (
    <article class="whole" data-holon={id}>
      <header>
        <h2 class="name">{said.name ?? titleOf(said, id)}</h2>
        <span class="kind">{said.types.join(" · ")}</span>
        {says && <p class="says">{says}</p>}
      </header>
      <div class="slots">
        {fields.map(([key, inner]) => slot(key, inner, needOf(inner), valueAt(inner, 1, io, nest)))}
        {above.length > 0 && slot("held in", null, 1, <p class="line">{above.map((each) => nest(each, 3))}</p>, "bearing")}
        {from.length > 0 &&
          slot("referred to by", null, from.length > 6 ? 2 : 1, namesOf(from, nest), "bearing")}
      </div>
    </article>
  );
}

// A slot: an aspect under its key, as wide as it asks.
const slot = (key: string, _value: Value, need: number, content: Child, kind = "aspect"): Node => (
  <section class={`slot ${kind}`} data-need={need}>
    <h3 class="key">{key}</h3>
    {content}
  </section>
);

// A holon within another: its name, what it says, and each aspect in a line, what it
// refers to by name.
function within(id: string, said: Said, io: IO, nest: Nest): Node {
  const says = saysOf(said, io);
  const fields = Object.entries(said.body).filter(([key]) => !(key === "says" || (key === "text" && says)));
  return (
    <div class="within" data-holon={id}>
      <p class="head">
        <a class="name" href={hrefTo(id)}>
          {said.name ?? titleOf(said, id)}
        </a>
        <span class="kind">{said.types.join(" · ")}</span>
      </p>
      {says && <p class="says">{says}</p>}
      {fields.length > 0 && (
        <dl class="lines">
          {fields.map(([key, inner]) => (
            <div>
              <dt>{key}</dt>
              <dd>{valueAt(inner, 2, io, nest)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

// A holon in a line: its name, and what it says after it, as far as the line goes.
function lineOf(id: string, said: Said, io: IO): Node {
  const says = saysOf(said, io);
  return (
    <p class="said-line" data-holon={id}>
      <a class="named" href={hrefTo(id)}>
        {said.name ?? titleOf(said, id)}
      </a>
      {says && <span class="says">{says}</span>}
    </p>
  );
}

// A holon named: its name, a way to it.
const nameOf = (id: string, said: Said): Node => (
  <a class="named" href={hrefTo(id)} data-holon={id}>
    {said.name ?? titleOf(said, id)}
  </a>
);

// A value at a degree: words, a number, what a reference refers to, a list as what it
// holds, a record as its fields. Further in, less is said: a list as its names.
function valueAt(value: Value, degree: Degree, io: IO, nest: Nest): Child {
  if (value === null || value === undefined) return <span class="meta">nothing</span>;
  if (typeof value === "string") return <p class={degree === 0 ? "text" : "text short"}>{value}</p>;
  if (typeof value === "number" || typeof value === "boolean")
    return <span class="figure">{typeof value === "number" ? value.toLocaleString("en") : String(value)}</span>;
  if (isRef(value)) return nest(value.$ref, degree);
  if (isDrawing(value)) return io.draw(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return <span class="meta">none</span>;
    if (value.every((run) => typeof run === "string")) return <p class="text short">{value.join("")}</p>;
    if (value.every(isRef)) {
      const ids = value.map(({ $ref }) => $ref);
      // As many as there is room for are said at this degree; past that, a line each;
      // past that again, by name.
      if (degree >= 3 || ids.length > listed) return namesOf(ids, nest);
      if (degree === 2) {
        if (ids.length > 16) return namesOf(ids, nest);
        return <div class="lines-of">{ids.map((each) => nest(each, 2))}</div>;
      }
      return (
        <div class={`held degree-${degree}`}>
          {ids.map((each) => (
            <div class="holding" data-need={heldNeed(io, each)}>
              {nest(each, degree)}
            </div>
          ))}
        </div>
      );
    }
    return (
      <ol class="items">
        {value.slice(0, listed).map((item) => (
          <li>{valueAt(item, 2, io, nest)}</li>
        ))}
        {value.length > listed && <li class="meta">{`and ${value.length - listed} more`}</li>}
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
          <dd>{valueAt(inner, 2, io, nest)}</dd>
        </div>
      ))}
    </dl>
  );
}

// Holons by their names, in a line that wraps; past so many, how many more.
const namesOf = (ids: string[], nest: Nest): Node => (
  <p class="line">
    {ids.slice(0, named).map((each) => nest(each, 3))}
    {ids.length > named && <span class="meta">{`and ${(ids.length - named).toLocaleString("en")} more`}</span>}
  </p>
);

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

function textOf(value: Value | undefined): string | undefined {
  if (typeof value === "string") return value || undefined;
  if (Array.isArray(value) && value.length > 0 && value.every((run) => typeof run === "string"))
    return value.join("") || undefined;
  return undefined;
}

// How much of the width a holon held asks, by how much it holds: one share or two.
function heldNeed(io: IO, id: string): number {
  const read = io.read(q`holon(${ref(id)})`);
  const said = read === undefined ? undefined : saidOf(read);
  if (!said) return 1;
  const holds = Object.values(said.body).reduce<number>(
    (sum, inner) => sum + (Array.isArray(inner) ? inner.filter(isRef).length : isRef(inner) ? 1 : 0),
    0,
  );
  return holds > 5 ? 2 : 1;
}

// How much of the width an aspect asks, by what it holds: one share, two, or the whole.
function needOf(value: Value): number {
  if (Array.isArray(value)) {
    const holons = value.filter(isRef).length;
    if (holons > listed) return 2;
    return holons > 6 ? 3 : holons > 2 ? 2 : 1;
  }
  if (typeof value === "string") return value.length > 600 ? 3 : value.length > 160 ? 2 : 1;
  if (isRecord(value) && !isRef(value)) return Object.keys(value).length > 4 ? 2 : 1;
  return isRef(value) ? 2 : 1;
}

export default estate;
