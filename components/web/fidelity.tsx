// A key's title, drawn as a press on the degree its holons are drawn at: pressed, one
// degree more; with shift, one less; from counted, to their names, to regions, to each
// grown. The degree lands through get in what is grown, in the field. Given none, it stands
// at regions, the degree a key is drawn at until it is pressed.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const least = 0;
export const most = 3;
export const unpressed = 2;

export const fidelity: Realization = ([degree = null, said = null, theme = null], io) => {
  const now = typeof degree === "number" ? degree : unpressed;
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
