// A parameter as a knob, after the meters of the rule's surface: an arc of three
// quarters, the track, and on it where the parameter stands; its name beneath, and while
// it is pointed at, held or focused, where it stands in figures in the name's place.
//
// Dragged up or to the right it turns up, the value held live, io.turn, where everything
// drawing the parameter reads it; let go, that value is proposed, the parameter changed
// and committed, and what was held let go. The wheel turns it a step at a time, held
// live the same way and committed once the wheel rests; the arrow keys step it, each
// step proposed, Shift ten at a time. What the hand is doing lives in its gesture alone,
// from the press to the release, or from the first turn of the wheel to its rest.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO, Realization } from "../../chassis/web/chassis.ts";

// So far the hand moves, in pixels, to turn a knob from its least to its most; a step of
// the wheel or a key, as a share of the way; and how long the wheel rests before what it
// turned to is committed.
const travel = 150;
const step = 0.01;
const rest = 400;

// Where a parameter stands: its name, its least and most, and its value, the one being
// turned where it is, as a share of the way from the least to the most.
export function standing(parameter: Value, io: IO) {
  const read = io.read(q`holon(${parameter})`);
  const holon: Record<string, Value> = isRecord(read) ? (read as Record<string, Value>) : {};
  const body: Record<string, Value> = isRecord(holon.body) ? (holon.body as Record<string, Value>) : {};
  const name = typeof holon.name === "string" ? holon.name : "";
  const low = numberOr(body.low, 0);
  const high = numberOr(body.high, 1);
  const value = numberOr(io.turning(parameter), numberOr(body.value, low));
  const share = high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0;
  return { name, low, high, value, share };
}

const numberOr = (value: Value | undefined, otherwise: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : otherwise;

// A wheel's turning, while it lasts: where it has turned to, and the wait for it to rest.
const wheeling = new WeakMap<Element, { share: number; resting: ReturnType<typeof setTimeout> }>();

export const knob: Realization = ([parameter = null], io) => {
  const { name, low, high, value, share } = standing(parameter, io);
  const at = (share: number) => low + Math.min(1, Math.max(0, share)) * (high - low);
  const settle = (share: number) => void io.propose({ value: at(share) }).finally(() => io.turn(null));

  // A press begins a gesture: the knob follows the hand from where it was, held live,
  // until the hand lets go, when where it stands is proposed.
  const press = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const node = event.currentTarget as HTMLElement;
    node.setPointerCapture(event.pointerId);
    const from = { x: event.clientX, y: event.clientY, share };
    let turned = share;
    const move = (moved: PointerEvent) => {
      const by = from.y - moved.clientY + (moved.clientX - from.x);
      turned = Math.min(1, Math.max(0, from.share + by / travel));
      io.turn(at(turned));
    };
    const release = () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", release);
      node.removeEventListener("pointercancel", release);
      settle(turned);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
    event.preventDefault();
  };

  const wheel = (event: WheelEvent) => {
    event.preventDefault();
    const node = event.currentTarget as HTMLElement;
    const was = wheeling.get(node);
    if (was) clearTimeout(was.resting);
    const turned = Math.min(1, Math.max(0, (was?.share ?? share) - Math.sign(event.deltaY) * step));
    io.turn(at(turned));
    wheeling.set(node, {
      share: turned,
      resting: setTimeout(() => {
        wheeling.delete(node);
        settle(turned);
      }, rest),
    });
  };

  const key = (event: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    void io.propose({ value: at(share + by * (event.shiftKey ? 10 : 1) * step) });
  };

  return (
    <div
      class="knob"
      role="slider"
      tabindex="0"
      title={name}
      aria-label={name}
      aria-valuemin={String(low)}
      aria-valuemax={String(high)}
      aria-valuenow={String(Number(value.toFixed(4)))}
      onPointerDown={press}
      onWheel={wheel}
      onKeyDown={key}
    >
      {meter(share)}
      <span class="knob-said">
        <span class="knob-name">{name}</span>
        <span class="knob-figure">{value.toFixed(2)}</span>
      </span>
    </div>
  );
};

export default knob;

// The meter: the track, three quarters of a circle from the lower left round to the lower
// right, and on it the arc as far as the knob stands.
function meter(share: number): SVGElement {
  const svg = (tag: string, attributes: Record<string, string>) => {
    const made = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
    return made;
  };
  const drawn = svg("svg", { viewBox: "0 0 40 40", "aria-hidden": "true" });
  drawn.append(
    svg("path", { class: "track", d: arc(1) }),
    svg("path", { class: "value", d: arc(Math.max(share, 0.002)) }),
  );
  return drawn;
}

// An arc of the meter, a share of the way round, on a circle of 15 about the middle.
function arc(share: number): string {
  const from = (135 * Math.PI) / 180;
  const to = from + share * 1.5 * Math.PI;
  const at = (angle: number) =>
    `${(20 + 15 * Math.cos(angle)).toFixed(2)} ${(20 + 15 * Math.sin(angle)).toFixed(2)}`;
  return `M ${at(from)} A 15 15 0 ${share * 270 > 180 ? 1 : 0} 1 ${at(to)}`;
}
