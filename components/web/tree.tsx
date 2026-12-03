// A tree: its roots, each resolved by the function it is given into what it shows and
// what it holds: a label, an icon, the nodes it holds where it holds any, and the value
// pressing it selects, the node itself where none is said. A node holding others opens
// in place or closes; any other is selected by pressing it. A tree whose roots hold
// nothing is a list.
//
// It keeps nothing: its state, a record of what is selected, a holon, and what is open, a
// record of the opened nodes' keys, is proposed back whole where it was given from, so the
// field holds it. Its keys: up and down move along what is shown, right opens, left closes or goes
// to the node holding this one, enter or space presses.
//
// What the function says of a node:
//   label     the words shown;
//   icon      a record, its glyph and its hue, a turn of the colour wheel; or nothing;
//   holds     the nodes it holds, or nothing where it is a leaf;
//   value     what pressing it selects, and what keys it while open: a holon.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO, Realization } from "../../renderers/dom/draw.ts";

type Row = { node: Value; said: Record<string, Value>; key: string; depth: number; holds: Value[] | null };

export const tree: Realization = ([roots = null, resolve = null, state = null, theme = null], io) => {
  const resolver = functionOf(resolve);
  const held = isRecord(state) && !isRef(state) ? (state as Record<string, Value>) : {};
  const opened = isRecord(held.open) && !isRef(held.open) ? (held.open as Record<string, Value>) : {};
  const chosen = isRef(held.selected) ? held.selected.$ref : null;

  // What is shown, depth first: each root, and within each open node what it holds.
  const shown: Row[] = [];
  let waiting = false;
  const walk = (nodes: Value[], depth: number) => {
    for (const node of nodes) {
      const said = resolver ? io.read(q`apply(${resolver}, ${node})`) : { label: labelOf(node) };
      if (said === undefined) {
        waiting = true;
        continue;
      }
      const record =
        isRecord(said) && !isRef(said) ? (said as Record<string, Value>) : { label: labelOf(node) };
      const value = record.value ?? node;
      const key = isRef(value) ? value.$ref : JSON.stringify(value);
      const holds = Array.isArray(record.holds) ? record.holds : null;
      shown.push({ node, said: record, key, depth, holds });
      if (holds && opened[key] === true) walk(holds, depth + 1);
    }
  };
  walk(Array.isArray(roots) ? roots : [], 0);

  const toggle = (row: Row) =>
    void io.propose({ ...held, open: { ...opened, [row.key]: !(opened[row.key] === true) } });
  const press = (row: Row) => {
    if (row.holds) return toggle(row);
    const value = row.said.value ?? row.node;
    if (!isRef(value)) return;
    // Pressed again, what is selected is let go.
    void io.propose({ ...held, selected: value.$ref === chosen ? null : value });
  };

  // The keys move a focus held by the browser, among the rows shown.
  const keyed = (event: KeyboardEvent) => {
    const rows = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(".node")];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const row = shown[at];
    const focus = (i: number) => rows[Math.max(0, Math.min(rows.length - 1, i))]?.focus();
    if (event.key === "ArrowDown") focus(at + 1);
    else if (event.key === "ArrowUp") focus(at - 1);
    else if (event.key === "ArrowRight" && row?.holds && opened[row.key] !== true) toggle(row);
    else if (event.key === "ArrowLeft" && row?.holds && opened[row.key] === true) toggle(row);
    else if (event.key === "ArrowLeft" && row) {
      for (let i = at - 1; i >= 0; i--) if (shown[i]!.depth < row.depth) return void focus(i);
    } else if ((event.key === "Enter" || event.key === " ") && row) press(row);
    else if (event.key === "Escape" && chosen) void io.propose({ ...held, selected: null });
    else return;
    event.preventDefault();
  };

  return (
    <div
      class={["tree", waiting && "waiting"].filter(Boolean).join(" ")}
      role="tree"
      style={themeStyle(io, theme)}
      onKeyDown={keyed}
    >
      {shown.map((row) => {
        const isOpen = row.holds ? opened[row.key] === true : undefined;
        const icon = isRecord(row.said.icon) ? (row.said.icon as Record<string, Value>) : null;
        return (
          <button
            type="button"
            class={["node", row.key === chosen && "selected", row.holds && "holding", isOpen && "open"]
              .filter(Boolean)
              .join(" ")}
            role="treeitem"
            aria-expanded={isOpen}
            aria-selected={row.key === chosen}
            data-key={row.key}
            title={[label(row), typeof row.said.note === "string" ? row.said.note : ""]
              .filter(Boolean)
              .join(" · ")}
            style={`--depth: ${row.depth}`}
            onClick={() => press(row)}
          >
            <span class="turn" aria-hidden="true">
              {row.holds ? "›" : ""}
            </span>
            {icon ? (
              <span class="icon" style={typeof icon.hue === "number" ? `--hue: ${icon.hue}` : undefined}>
                {typeof icon.glyph === "string" ? icon.glyph : ""}
              </span>
            ) : null}
            <span class="label">{label(row)}</span>
            {typeof row.said.note === "string" && <span class="note">{row.said.note}</span>}
          </button>
        );
      })}
    </div>
  );
};

// The function a tree is given, as the engine gives one: a function held where it was
// written, by its id, or a function of the field.
function functionOf(given: Value): Value | null {
  if (isRecord(given) && typeof (given as Record<string, Value>).function === "string")
    return ref((given as Record<string, string>).function);
  return isRef(given) ? given : null;
}

const label = (row: Row) => (typeof row.said.label === "string" ? row.said.label : labelOf(row.node));
const labelOf = (node: Value) =>
  typeof node === "string" ? node : isRef(node) ? `@${node.$ref}` : JSON.stringify(node);

export default tree;
