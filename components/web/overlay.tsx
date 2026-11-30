// Overlay: what is opened above the page, each drawn by what draws it, the last above the
// others. Escape closes the last; a press within one closes those above it, and a press
// beside them all closes every one. One is closed by proposing what is opened without
// it, so it goes the way it came: as what it was opened from, let go.
//
// While anything is opened, the page beside it is covered by nothing that shows, so a
// press there closes what is opened rather than reaching the page.

import { h } from "./jsx.ts";
import type { Realization } from "../../chassis/web/chassis.ts";

export const overlay: Realization = ([opened = null], io) => {
  const items = Array.isArray(opened) ? opened : [];
  const keep = (count: number) => count < items.length && void io.propose(items.slice(0, count));

  const pressed = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !items.length) return;
    event.preventDefault();
    event.stopPropagation();
    keep(items.length - 1);
  };

  return (
    <div class="overlay" onKeyDown={pressed}>
      {items.length > 0 && <div class="beside" onPointerDown={() => keep(0)} />}
      {items.map((item, index) => (
        <div class="opened" onPointerDown={() => keep(index + 1)}>
          {io.draw(item, index)}
        </div>
      ))}
    </div>
  );
};

export default overlay;
