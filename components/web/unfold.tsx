// A holon said as a card that may unfold in place: drawn where it stands by the component
// found for it by its type, a brief as a brief, anything else as a value, and what that
// drawing holds unfolding in turn, as deep as the reader goes; folded, it is its card
// again. So a place is read further without leaving it, and the way to the holon itself
// stays the card's link.
//
// What is unfolded is the browser's, kept for the place as how a list was last shown is,
// a convenience and never the field; changing it renders the drawing again (io.again).

import { h, type Child } from "./jsx.ts";
import { ref } from "../../engine/read/values.ts";
import type { IO } from "../../chassis/web/chassis.ts";

const key = (place: string, id: string) => `glass:unfolded:${place}/${id}`;
const forThePage = new Set<string>();

export function isUnfolded(place: string, id: string): boolean {
  const at = key(place, id);
  try {
    const kept = localStorage.getItem(at);
    if (kept !== null) return kept === "1";
  } catch {}
  return forThePage.has(at);
}

function keep(place: string, id: string, unfolded: boolean) {
  const at = key(place, id);
  if (unfolded) forThePage.add(at);
  else forThePage.delete(at);
  try {
    if (unfolded) localStorage.setItem(at, "1");
    else localStorage.removeItem(at);
  } catch {}
}

// The card, with what unfolds it; unfolded, the holon drawn in its place at the index
// given among what the drawing around it draws.
export function unfoldable(
  io: IO,
  place: string,
  id: string,
  card: Child,
  index: number,
  name: string,
): Node {
  const unfolded = isUnfolded(place, id);
  const turn = (event: Event) => {
    event.preventDefault();
    keep(place, id, !unfolded);
    io.again();
  };

  return (
    <div class="unfoldable" data-unfolded={unfolded}>
      <button
        type="button"
        class="unfold"
        aria-expanded={String(unfolded)}
        aria-label={unfolded ? `Fold ${name}` : `Unfold ${name} here`}
        title={unfolded ? "Fold" : "Unfold here"}
        onClick={turn}
      />
      {unfolded ? <div class="unfolded">{io.draw(ref(id), index)}</div> : card}
    </div>
  );
}
