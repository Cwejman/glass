// A pane: a region of a layout, its title and a note beside it above what it holds, which
// scrolls within the pane where it is longer, so a layout of panes stands still while each
// is read. What it holds is drawn by what draws it.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const pane: Realization = ([title = null, holds = null, note = null, theme = null], io) => (
  <section class="pane" style={themeStyle(io, theme)}>
    <header>
      <h2>{typeof title === "string" ? title : ""}</h2>
      {typeof note === "string" && note && <span class="note">{note}</span>}
    </header>
    <div class="within">{holds === null ? <p class="empty">Nothing here.</p> : io.draw(holds)}</div>
  </section>
);

export default pane;
