// One value, edited where it is shown, as what it is: words in a line, which grows to
// several where they hold a line break; a number; a truth, a box ticked. A holon it refers
// to is shown by its name; a list, its items in a line, each as what it is; a record, each
// key beside what it holds. Those are not yet changed here: they are given as
// expressions, edited once expressions are drawn as pieces.
//
// What is edited is proposed back as what it is given once it is done with: on Enter, or
// as focus leaves it, a truth at once. Escape puts back what was there. Where the way
// back finds no change, the field is read-only; JSON that does not read is marked, and
// nothing proposed.
//
// It keeps its node, for the focus and the caret the browser keeps in it; a value coming
// back while it is being edited waits until editing is done.

import { h } from "./jsx.ts";
import { isRef, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Drawn, IO, Realization } from "../../chassis/web/chassis.ts";
import { themeOn } from "./theming.ts";

type Kind = "words" | "number" | "truth" | "holon" | "list" | "record";

const kindOf = (value: Value): Kind =>
  typeof value === "string"
    ? "words"
    : typeof value === "number"
      ? "number"
      : typeof value === "boolean"
        ? "truth"
        : isRef(value)
          ? "holon"
          : Array.isArray(value)
            ? "list"
            : "record";

export const field: Realization = ([value = null, about = null, theme = null], io): Drawn => {
  const told = aboutOf(about);
  let shown = value;
  let kind = kindOf(value);
  // How what is typed into takes a value coming back, where it is typed into.
  let taking: ((value: Value) => void) | undefined;
  // A value said as text, as it is typed.
  const said = (value: Value): string => (value === null ? "" : String(value));

  let node = made();

  function made(): HTMLElement {
    taking = undefined;
    if (kind === "truth") return truth(shown as boolean);
    if (kind === "words" || kind === "number") return typed();
    return (<span class="edit shown">{shownAs(shown, io)}</span>) as HTMLElement;
  }

  function truth(on: boolean): HTMLElement {
    const box = (<input type="checkbox" class="edit" />) as HTMLInputElement;
    box.checked = on;
    box.addEventListener("change", async () => {
      if (!(await io.propose(box.checked))) {
        box.checked = !box.checked;
        box.disabled = true;
      }
    });
    return box;
  }

  // Words or a number, in an element that is typed into.
  function typed(): HTMLElement {
    const many = kind === "words" && String(shown).includes("\n");
    const input = (
      many ? <textarea class="edit" rows="3" spellcheck="false" /> : <input class="edit" spellcheck="false" />
    ) as HTMLInputElement | HTMLTextAreaElement;
    if (input instanceof HTMLInputElement) input.type = kind === "number" ? "number" : "text";
    input.value = said(shown);

    let editing = false;
    let meter: ((value: Value) => void) | undefined;
    input.addEventListener("focus", () => (editing = true));
    input.addEventListener("keydown", (event) => {
      const key = event as KeyboardEvent;
      if (key.key === "Escape" && input.value !== said(shown)) {
        key.stopPropagation();
        input.value = said(shown);
        input.classList.remove("unread");
      } else if (key.key === "Enter" && !(many && key.shiftKey)) {
        key.preventDefault();
        void done();
      }
    });
    input.addEventListener("blur", () => void done().then(() => (editing = false)));

    async function done() {
      if (input.value === said(shown)) return;
      const next = read(input.value);
      if (next === undefined) return input.classList.add("unread");
      input.classList.remove("unread");
      if (await io.propose(next)) shown = next;
      else input.readOnly = true;
    }

    taking = (value) => {
      shown = value;
      if (!editing) input.value = said(value);
      meter?.(value);
    };
    if (kind !== "number") return input;

    // A number has a knob beside it, turned by dragging up or right, or by the wheel: the
    // number moves as it turns, and once let go it is proposed, as a number typed is.
    const knobbed = knob(Number(shown), told, {
      turning: (value) => (input.value = said(value)),
      turned: async (value) => {
        input.value = said(value);
        await done();
      },
    });
    meter = knobbed.meter;
    return (
      <span class="number" title={told.says ?? ""}>
        {knobbed.node}
        {input}
        {told.unit && <span class="unit">{told.unit}</span>}
      </span>
    ) as HTMLElement;
  }

  // What is typed, as the kind of value shown: undefined where it does not read.
  const read = (text: string): Value | undefined =>
    kind === "words" ? text : text.trim() === "" || Number.isNaN(Number(text)) ? undefined : Number(text);

  const holder = (<span class="edit-holder">{node}</span>) as HTMLElement;
  themeOn(holder, io, theme);
  return {
    node: holder,
    // A value typed into is taken in place; a truth ticked or not; anything else, and a
    // holon, whose name may since have been read, made again; and the theme it is given
    // set on it anew.
    update([next = null, , given = null]) {
      themeOn(holder, io, given);
      if (kindOf(next) === kind && taking) return taking(next);
      if (kindOf(next) === kind && kind === "truth") return void ((node as HTMLInputElement).checked = next as boolean);
      shown = next;
      kind = kindOf(next);
      node = made();
      holder.replaceChildren(node);
    },
  };
};

// The arc a knob draws, from its start round to a share of the way, as on a meter: three
// quarters of a circle, opening at the foot.
function arc(share: number): string {
  const at = (t: number) => {
    const angle = Math.PI * (0.75 + 1.5 * t);
    return `${20 + 15 * Math.cos(angle)} ${20 + 15 * Math.sin(angle)}`;
  };
  const t = Math.max(0.002, Math.min(1, share));
  return `M ${at(0)} A 15 15 0 ${t > 2 / 3 ? 1 : 0} 1 ${at(t)}`;
}

// How finely a number turns: whole steps across a range of sixteen or more, a hundredth
// across less.
const stepOf = (range: number) => (range >= 16 ? 1 : 0.01);

// What a value is told of itself, where its type's mould says: its least, its most, its
// unit, and what it is.
export type About = { least?: number; most?: number; unit?: string; says?: string };

export function aboutOf(about: Value): About {
  const each = about !== null && typeof about === "object" && !Array.isArray(about) ? (about as Record<string, Value>) : {};
  const number = (key: string) => (typeof each[key] === "number" ? (each[key] as number) : undefined);
  const words = (key: string) => (typeof each[key] === "string" && each[key] ? (each[key] as string) : undefined);
  return {
    ...(number("least") !== undefined && { least: number("least") }),
    ...(number("most") !== undefined && { most: number("most") }),
    ...(words("unit") && { unit: words("unit") }),
    ...(words("says") && { says: words("says") }),
  };
}

// A knob for a number: its arc running across its least to its most, where it is told
// them, else from nothing to twice what it began at; turned that whole range by 150 pixels
// of dragging, a tenth of it with shift held, or by the wheel; and never past its least or
// its most, nor below nothing where it is told no least and did not begin there.
export function knob(
  start: number,
  { least: lower, most: upper }: About,
  told: { turning(value: number): void; turned(value: number): void },
) {
  const bottom = lower ?? Math.min(0, start);
  const top = upper ?? bottom + Math.max(Math.abs(start), 1) * 2;
  const range = top - bottom;
  const step = stepOf(range);
  let value = start;
  const shown = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shown.setAttribute("class", "value");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 40 40");
  const track = document.createElementNS("http://www.w3.org/2000/svg", "path");
  track.setAttribute("class", "track");
  track.setAttribute("d", arc(1));
  svg.append(track, shown);
  const node = (
    <span class="knob" role="slider" tabindex="0" aria-valuenow={String(start)} aria-label="Turn">
      {svg}
    </span>
  ) as HTMLElement;
  const meter = (next: Value) => {
    if (typeof next !== "number") return;
    value = next;
    shown.setAttribute("d", arc((value - bottom) / range));
    node.setAttribute("aria-valuenow", String(value));
  };
  meter(start);
  const round = (n: number) => Math.round(n / step) * step;
  const settle = (n: number) =>
    Math.min(upper ?? Infinity, Math.max(bottom, Number(round(n).toFixed(step < 1 ? 2 : 0))));

  node.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    try {
      node.setPointerCapture(event.pointerId);
    } catch {}
    node.classList.add("turning");
    const from = { x: event.clientX, y: event.clientY, value };
    let moved = false;
    const move = (moving: PointerEvent) => {
      const by = from.y - moving.clientY + (moving.clientX - from.x);
      if (!moved && Math.abs(by) < 4) return;
      moved = true;
      meter(settle(from.value + (by / 150) * range * (moving.shiftKey ? 0.1 : 1)));
      told.turning(value);
    };
    const release = () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", release);
      node.removeEventListener("pointercancel", release);
      node.classList.remove("turning");
      if (moved) told.turned(value);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
  });
  let wheeled: ReturnType<typeof setTimeout> | undefined;
  node.addEventListener("wheel", (event) => {
    event.preventDefault();
    meter(settle(value - Math.sign(event.deltaY) * step * (event.shiftKey ? 10 : 1)));
    told.turning(value);
    clearTimeout(wheeled);
    wheeled = setTimeout(() => told.turned(value), 400);
  });
  node.addEventListener("keydown", (event) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    meter(settle(value + by * step * (event.shiftKey ? 10 : 1)));
    told.turned(value);
  });
  return { node, meter };
}

// A value shown as what it is, nothing in it changed: a holon by its name, a list its items
// in a line, a record each key beside what it holds, anything else as it is said.
function shownAs(value: Value, io: IO): Node {
  if (isRef(value)) {
    const name = io.read(q`get(${value}, "name")`);
    return <span class="holon" title={value.$ref}>{typeof name === "string" ? name : "a holon"}</span>;
  }
  if (Array.isArray(value))
    return value.length ? (
      <span class="items">{value.map((item) => <span class="item">{shownAs(item, io)}</span>)}</span>
    ) : (
      <span class="none">none</span>
    );
  if (value !== null && typeof value === "object")
    return (
      <span class="record">
        {Object.entries(value).map(([key, held]) => (
          <span class="pair">
            <span class="key">{key}</span> {shownAs(held, io)}
          </span>
        ))}
      </span>
    );
  return <span>{value === null ? "nothing" : String(value)}</span>;
}

export default field;
