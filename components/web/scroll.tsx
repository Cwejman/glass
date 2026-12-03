// Scroll: what it holds, scrolling within the room it is given where it is longer.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const scroll: Realization = ([holds = null], io) => (
  <div class="scroll">{holds === null ? null : io.draw(holds)}</div>
);

export default scroll;
