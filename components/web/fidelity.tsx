// A key's title, drawn as a press on the degree its holons are drawn at: pressed, one
// degree more; with shift, one less; from counted, to their names, to regions, to each
// grown. The degree lands through get in what is grown, in the field. Given none, it stands
// at the degree it follows, as what holds it says under otherwise, or else at regions.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const least = 0;
export const most = 3;
export const unpressed = 2;

export const fidelity: Realization = ([degree = null, said = null, about = null, theme = null], io) => {
  const follows = about && typeof about === "object" && !Array.isArray(about) ? (about as { otherwise?: unknown }).otherwise : undefined;
  const now = typeof degree === "number" ? degree : typeof follows === "number" ? follows : unpressed;
  return (
    <button
      type="button"
      class="fidelity"
      style={themeStyle(io, theme)}
      data-degree={now}
      title="Press to show more of it; shift-press to show less"
      onClick={(event: Event) => {
        const next = Math.min(most, Math.max(least, now + ((event as MouseEvent).shiftKey ? -1 : 1)));
        if (next !== now) void io.propose(next);
      }}
    >
      {typeof said === "string" ? said : ""}
      <span class="fidelity-marks" aria-hidden="true">
        {[0, 1, 2].map((step) => (
          <i data-on={step < now ? "yes" : "no"} />
        ))}
      </span>
    </button>
  );
};

export default fidelity;
