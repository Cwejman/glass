// The page: the root of what is drawn on the web, the one component whose element stands
// for the document itself. It says the tab's title, and draws what it holds as the page.
//
// Offered a theme from above, it sets it on its own element (theming.ts), so all it draws
// is drawn with it.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import type { Realization } from "../../chassis/web/chassis.ts";

export const page: Realization = ([title = null, held = null, theme = null], io) => {
  document.title = typeof title === "string" ? title : "";
  return (
    <div class="page" style={themeStyle(io, theme)}>
      {io.draw(held)}
    </div>
  );
};

export default page;
