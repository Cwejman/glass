// What is unfolded where a component is drawn: the holon offered from above that the
// address holds unfolded (integrations/location/location.ts), taken by an optional
// placeholder, and read live. Unfolding or folding proposes that holon holding one more
// or one fewer; the way back ends at the holon offered, the change is committed, and
// every drawing reading it is drawn again because the field changed. Nothing is kept here.

import { h } from "./jsx.ts";
import { isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO } from "../../chassis/web/chassis.ts";

export type Unfolding = { open: Set<string>; toggle(id: string, name: string): Promise<boolean> };

// What is unfolded, as the holon offered at place holds it; nothing where none is offered.
// place is the index of the unfolded placeholder among what the component takes, second
// in Brief's input and Value's, as unfold-place.test.ts checks: a position, where glass matches by
// type, never by order (23/17), a debt owed to the thread Propose by type, not position,
// until io.propose names what it changes by its type.
export function unfoldingOf(unfolded: Value, io: IO, place = 1): Unfolding | undefined {
  if (!isRef(unfolded)) return undefined;
  const held = io.read(q`get(${unfolded}, "holons")`);
  const ids = (Array.isArray(held) ? held : []).flatMap((one) => (isRef(one) ? [one.$ref] : []));
  return {
    open: new Set(ids),
    toggle: (id, name) =>
      io.propose(
        { holons: (ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id]).map(ref) },
        place,
        `${ids.includes(id) ? "folded" : "unfolded"} ${name}`,
      ),
  };
}

// The control beside what may be unfolded: it unfolds it, or folds it again.
export const unfoldControl = (unfolding: Unfolding, id: string, name: string): Node => {
  const open = unfolding.open.has(id);
  return (
    <button
      type="button"
      class="unfold"
      aria-expanded={String(open)}
      aria-label={`${open ? "Fold" : "Unfold"} ${name}`}
      onClick={() => void unfolding.toggle(id, name)}
    >
      {open ? "−" : "+"}
    </button>
  ) as Node;
};
