// What a slot says of itself, drawn as a press that grows it or contracts it: pressed, it
// proposes its opposite, landing through get in what is grown at the place, in the field.
// It is always there, never behind a menu; grown, it stands in the ink of what is open.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { anchored } from "./anchor.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const grow: Realization = ([grown = null, said = null, theme = null], io) => (
  <button
    type="button"
    class="grow"
    style={themeStyle(io, theme)}
    aria-expanded={grown === true ? "true" : "false"}
    title={typeof said === "string" ? said : ""}
    onClick={(event: Event) => {
      anchored(event.currentTarget as Element);
      void io.propose(grown !== true);
    }}
  >
    {typeof said === "string" ? said : ""}
  </button>
);

export default grow;
