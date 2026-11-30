// Floating: what it is given drawn in a box standing above the page, placed by its anchor:
// a point in the window, the box below it and to its right, or above it or to its left
// where the point lies past the window's middle, never past the edge; or "top", centred a
// tenth of the way down. It moves nothing beneath it. What can be typed into it is focused
// once it is drawn, or else the first thing that can be focused, so keys reach it.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { themeStyle } from "./theming.ts";

// How far a box stands from the window's edge, as its look keeps it (overlay.css).
const margin = 32;

// Where a box stands for its anchor, said as the browser places it.
export function placedAt(anchor: Value, room: { width: number; height: number }): Record<string, string> {
  const { x, y } = (isRecord(anchor) ? anchor : {}) as { x?: Value; y?: Value };
  if (typeof x !== "number" || typeof y !== "number")
    return { left: "50%", top: "10vh", translate: "-50% 0", "max-height": `calc(80dvh - ${margin}px)` };
  const placed: Record<string, string> = {};
  if (x <= room.width / 2) placed.left = `${Math.max(margin, x)}px`;
  else placed.right = `${Math.max(margin, room.width - x)}px`;
  if (y <= room.height / 2) {
    placed.top = `${Math.max(margin, y)}px`;
    placed["max-height"] = `${room.height - Math.max(margin, y) - margin}px`;
  } else {
    placed.bottom = `${Math.max(margin, room.height - y)}px`;
    placed["max-height"] = `${Math.min(y, room.height - margin) - margin}px`;
  }
  return placed;
}

const typed = "input:not([type='checkbox']):not([readonly]), textarea:not([readonly])";
const focusable = "input, textarea, select, button, [href], [tabindex]:not([tabindex='-1'])";

// The box's element focuses what can be typed into once it is drawn there, else the first
// thing that can be focused; never taking the focus from within it.
function focusing(box: HTMLElement) {
  const drawn = new MutationObserver(() => {
    if (!box.isConnected) return;
    const typing = box.querySelector<HTMLElement>(typed);
    if (typing) {
      drawn.disconnect();
      if (!box.contains(document.activeElement)) typing.focus();
    } else if (!box.contains(document.activeElement)) box.querySelector<HTMLElement>(focusable)?.focus();
  });
  drawn.observe(box, { childList: true, subtree: true });
  setTimeout(() => drawn.disconnect(), 2000);
}

export const floating: Realization = ([anchor = null, content = null, theme = null], io) => {
  const at = placedAt(anchor, { width: innerWidth, height: innerHeight });
  const style = [themeStyle(io, theme), ...Object.entries(at).map(([key, value]) => `${key}: ${value}`)]
    .filter(Boolean)
    .join("; ");
  const box = (
    <div class="floating" role="dialog" style={style}>
      {io.draw(content)}
    </div>
  ) as HTMLElement;
  focusing(box);
  return box;
};

export default floating;
