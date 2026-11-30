// Layers: what it holds stacked, each above the one before: the first the ground, in the
// page's flow; each after it standing over the whole window, letting a press through
// wherever it draws nothing.

import { h } from "./jsx.ts";
import type { Realization } from "../../chassis/web/chassis.ts";

export const layers: Realization = ([held = null], io) => (
  <div class="layers">
    {(Array.isArray(held) ? held : []).map((layer, index) => (
      <div class={index === 0 ? "layer ground" : "layer"}>{io.draw(layer, index)}</div>
    ))}
  </div>
);

export default layers;
