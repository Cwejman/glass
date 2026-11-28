// A parameter as a knob: its name, and where it stands as a turn between the least and
// the most it may. Dragged up or down, the value it is turned to is held live, io.turn,
// where everything drawing the parameter reads it; let go, that value is proposed, the
// parameter changed and committed, and what was held let go. The arrow keys step it,
// each step proposed, Shift ten at a time. What the hand is doing while it drags lives
// in that gesture alone, from the press to the release; the knob keeps nothing else.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO, Realization } from "../../chassis/web/chassis.ts";

// So far the hand moves, in pixels, to turn a knob from its least to its most.
const travel = 200;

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

export const knob: Realization = ([parameter = null], io) => {
  const { name, low, high, value, share } = standing(parameter, io);
  const at = (share: number) => low + Math.min(1, Math.max(0, share)) * (high - low);

  // A press begins a gesture: the knob follows the hand from where it was, held live,
  // until the hand lets go, when where it stands is proposed.
  const press = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const node = event.currentTarget as HTMLElement;
    node.setPointerCapture(event.pointerId);
    const from = { y: event.clientY, share };
    let turned = value;
    const move = (moved: PointerEvent) => {
      turned = at(from.share + (from.y - moved.clientY) / travel);
      io.turn(turned);
    };
    const release = () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", release);
      node.removeEventListener("pointercancel", release);
      void io.propose({ value: turned }).finally(() => io.turn(null));
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
    event.preventDefault();
  };

  const step = (event: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    void io.propose({ value: at(share + (by * (event.shiftKey ? 10 : 1)) / 100) });
  };

  return (
    <div
      class="knob"
      role="slider"
      tabindex="0"
      aria-label={name}
      aria-valuemin={String(low)}
      aria-valuemax={String(high)}
      aria-valuenow={String(Number(value.toFixed(4)))}
      style={`--turned: ${share}`}
      onPointerDown={press}
      onKeyDown={step}
    >
      <span class="dial" aria-hidden="true">
        <span class="mark" />
      </span>
      <span class="knob-name">{name}</span>
      <span class="knob-value">{value.toFixed(2)}</span>
    </div>
  );
};

export default knob;
