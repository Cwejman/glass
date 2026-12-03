// Inset: what it holds, set in by so many steps, as a level of a tree is.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const inset: Realization = ([holds = null, depth = null], io) => (
  <div class="inset" style={`--depth: ${typeof depth === "number" ? depth : 0}`}>
    {holds === null ? null : io.draw(holds)}
  </div>
);

export default inset;
