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

export const field: Realization = ([value = null], io): Drawn => {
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
    };
    return input;
  }

  // What is typed, as the kind of value shown: undefined where it does not read.
  const read = (text: string): Value | undefined =>
    kind === "words" ? text : text.trim() === "" || Number.isNaN(Number(text)) ? undefined : Number(text);

  const holder = (<span class="edit-holder">{node}</span>) as HTMLElement;
  return {
    node: holder,
    // A value typed into is taken in place; a truth ticked or not; anything else, and a
    // holon, whose name may since have been read, made again.
    update([next = null]) {
      if (kindOf(next) === kind && taking) return taking(next);
      if (kindOf(next) === kind && kind === "truth") return void ((node as HTMLInputElement).checked = next as boolean);
      shown = next;
      kind = kindOf(next);
      node = made();
      holder.replaceChildren(node);
    },
  };
};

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
