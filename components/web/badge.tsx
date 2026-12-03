// Badge: a glyph of a few letters, tinted by a hue, a turn of the colour wheel, or grey
// where it is given none; as wide for every glyph, so what follows badges lines up.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const badge: Realization = ([glyph = null, hue = null]) => (
  <span class="badge" style={typeof hue === "number" ? `--hue: ${hue}` : undefined}>
    {typeof glyph === "string" ? glyph : ""}
  </span>
);

export default badge;
