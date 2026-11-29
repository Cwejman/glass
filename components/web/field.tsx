// One value, edited where it is shown, as what it is: words in a line, which grows to
// several where they hold a line break; a number; a truth, a box ticked; and anything
// else, a list or a record, as JSON. A holon it refers to is shown by its name, and not
// yet changed here; nor JSON that refers to holons, since its text would not keep
// whether each reference holds.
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

type Kind = "words" | "number" | "truth" | "holon" | "json";

const kindOf = (value: Value): Kind =>
  typeof value === "string"
    ? "words"
    : typeof value === "number"
      ? "number"
      : typeof value === "boolean"
        ? "truth"
        : isRef(value)
          ? "holon"
          : "json";

export const field: Realization = ([value = null], io): Drawn => {
  let shown = value;
  let kind = kindOf(value);
  // How what is typed into takes a value coming back, where it is typed into.
  let taking: ((value: Value) => void) | undefined;
  // A value said as text, as the kind shown.
  function said(value: Value): string {
    return kind === "json" ? JSON.stringify(value, null, 1) : value === null ? "" : String(value);
  }

  let node = made();

  function made(): HTMLElement {
    taking = undefined;
    if (kind === "truth") return truth(shown as boolean);
    if (kind === "holon") return holon(shown as { $ref: string }, io);
    return typed();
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

  // Words, a number, or JSON, in an element that is typed into.
  function typed(): HTMLElement {
    const many = kind === "json" || (kind === "words" && String(shown).includes("\n"));
    const input = (
      many ? <textarea class="edit" rows="3" spellcheck="false" /> : <input class="edit" spellcheck="false" />
    ) as HTMLInputElement | HTMLTextAreaElement;
    if (input instanceof HTMLInputElement) input.type = kind === "number" ? "number" : "text";
    input.value = said(shown);
    input.readOnly = kind === "json" && refers(shown);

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
  function read(text: string): Value | undefined {
    if (kind === "words") return text;
    if (kind === "number") return text.trim() === "" || Number.isNaN(Number(text)) ? undefined : Number(text);
    try {
      return JSON.parse(text) as Value;
    } catch {
      return undefined;
    }
  }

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

// Whether a value refers to a holon anywhere within it.
const refers = (value: Value): boolean =>
  isRef(value) || (value !== null && typeof value === "object" && Object.values(value).some(refers));

// A holon referred to, by its name, read as it renders.
function holon(value: { $ref: string }, io: IO): HTMLElement {
  const name = io.read(q`get(${value}, "name")`);
  return (
    <code class="edit holon" title={value.$ref}>
      @{typeof name === "string" ? name : value.$ref}
    </code>
  );
}

export default field;
