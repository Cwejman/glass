// Frame: what it holds, within a border, raised from the page, filling the room it is
// given.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const frame: Realization = ([holds = null], io) => (
  <div class="frame">{holds === null ? null : io.draw(holds)}</div>
);

export default frame;
