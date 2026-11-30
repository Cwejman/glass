// A place pressed: its levels as a line of crumbs, from the page's root down, each use it
// was reached through, named by what it applies, then the holon pressed, where it was one.
// It is given the press, as the chassis caught it, and the level chosen, which a crumb
// pressed proposes, so the choice is the press's, kept in the field; none chosen, the last
// is. A crumb pointed at or focused, and the level chosen, are outlined where they stand.

import { h } from "./jsx.ts";
import { isRef, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { themeStyle } from "./theming.ts";

type Ref = { $ref: string };

export const place: Realization = ([press = null, chosen = null, theme = null], io) => {
  const at = io.read(q`get(${press}, "at")`);
  const holon = io.read(q`get(${press}, "holon")`);
  const uses = (Array.isArray(at) ? at : []).filter(isRef) as Ref[];
  const levels: Ref[] = [...uses, ...(isRef(holon ?? null) ? [holon as Ref] : [])];
  const names = io.read(q`map(${levels}, l => else(get(get(l, "fn"), "name"), get(l, "name")))`);

  const index = levels.findIndex(({ $ref }) => isRef(chosen) && chosen.$ref === $ref);
  const current = index < 0 ? levels.length - 1 : index;
  // Where a level stands on the page: the uses down to it, and the holon, if it is one.
  const where = (i: number) =>
    i < uses.length ? { at: uses.slice(0, i + 1).map(({ $ref }) => $ref) } : { at: uses.map(({ $ref }) => $ref), holon: levels[i]!.$ref };
  const outline = (i: number) => io.outline(where(i));
  if (levels.length) outline(current);

  const stepping = (event: KeyboardEvent, i: number) => {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!by || !levels[i + by]) return;
    event.preventDefault();
    void io.propose(levels[i + by] as Value);
  };

  return (
    <nav class="place" aria-label="This place" style={themeStyle(io, theme)}>
      <ol class="crumbs">
        {levels.map((level, i) => (
          <li>
            <button
              type="button"
              class={i < uses.length ? "crumb drawing" : "crumb holon"}
              aria-current={i === current ? "step" : undefined}
              onClick={() => void io.propose(level as Value)}
              onPointerEnter={() => outline(i)}
              onPointerLeave={() => outline(current)}
              onFocus={() => outline(i)}
              onKeyDown={(event: KeyboardEvent) => stepping(event, i)}
            >
              {Array.isArray(names) && typeof names[i] === "string" ? names[i] : i < uses.length ? "A use" : "A holon"}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default place;
