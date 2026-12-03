// Press: what it holds, drawn by what draws it, made pressable: pressed, it proposes the
// next state in place of the state it was given, so what pressing does is said where it
// is used, in the field, never here. Marked on, it is shown so, as what is selected is.

import { h } from "./jsx.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

export const press: Realization = ([holds = null, , next = null, on = null], io) => (
  <button
    type="button"
    class={on === true ? "press on" : "press"}
    aria-pressed={on === true}
    onClick={() => void io.propose(next)}
  >
    {holds === null ? null : io.draw(holds)}
  </button>
);

export default press;
