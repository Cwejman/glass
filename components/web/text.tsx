// Text: words, as the role it is given says them: a title, a label, a note beside what it
// notes, or a turn showing whether something is open. Without words it draws nothing.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const text: Realization = ([words = null, role = null]) => (
  <span class={["text", typeof role === "string" ? role : "plain"].join(" ")}>
    {typeof words === "string" || typeof words === "number" ? String(words) : ""}
  </span>
);

export default text;
