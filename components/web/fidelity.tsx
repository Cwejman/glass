// A key's or a holon's title, drawn as a press on the degree what it holds is drawn at,
// from counted, to names, to regions, to each grown. Pressed, one degree more for every
// holon alike, so holons of one kind change together; with option, for this one alone, its
// own degree standing over what they share; with shift, one less. Its own degree is a
// number, what holons alike share a record, { degree }, so either lands through get in
// what is grown, in the field, and fits only its own place. The degree it stands at now,
// worked out by what draws it, comes as a list, [degree, deepest], with how deep it can
// go, so no step is offered that would show nothing more.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { anchored } from "./anchor.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const least = 0;
export const most = 3;
export const unpressed = 2;

export const fidelity: Realization = ([own = null, said = null, alike = null, now = null, theme = null], io) => {
  const shared = alike && typeof alike === "object" && !Array.isArray(alike) ? (alike as { degree?: unknown }).degree : undefined;
  // How deep it can go, as what draws it says: no step offered that would show nothing.
  const deepest = Array.isArray(now) && typeof now[1] === "number" ? now[1] : most;
  const at =
    Array.isArray(now) && typeof now[0] === "number"
      ? now[0]
      : typeof own === "number"
        ? own
        : typeof shared === "number"
          ? shared
          : unpressed;
  return (
    <button
      type="button"
      class="fidelity"
      style={themeStyle(io, theme)}
      data-degree={at}
      data-own={typeof own === "number" ? "yes" : "no"}
      title="Press for more of it, for all alike; option-press for this one alone; shift for less"
      onClick={(event: Event) => {
        const pressed = event as MouseEvent;
        const next = Math.min(deepest, Math.max(least, at + (pressed.shiftKey ? -1 : 1)));
        if (next === at) return;
        anchored(event.currentTarget as Element);
        void io.propose(pressed.altKey ? next : { degree: next });
      }}
    >
      {typeof said === "string" ? said : ""}
      <span class="fidelity-marks" aria-hidden="true">
        {Array.from({ length: deepest }, (_, step) => step).map((step) => (
          <i data-on={step < at ? "yes" : "no"} />
        ))}
      </span>
    </button>
  );
};

export default fidelity;
