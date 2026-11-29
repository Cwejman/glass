// A list, each item drawn in turn by what draws it, kept in place as the list changes:
// one under another, or side by side where it is given the direction row. Each item is
// drawn at its index, so it may propose its own removal from the list.
//
// Offered a theme from above, it sets it on its own element (theming.ts), so all it draws
// is drawn with it.
//
// Where it is given sizes, a record, they say how its items share its length, item by
// item in order, under each: { fixed: 240 }, a length in pixels kept whatever the room;
// { grow: 1, min, max }, a share of the room left, by weight, within a least and a most;
// { fit: true }, as long as the item asks, as is every item given none. Sized, a row no
// longer wraps.
//
// Between two items whose lengths can be moved, one fixed, or both growing, an edge is
// drawn, dragged or moved by the arrows: a fixed item takes the length moved, and two
// growing ones share their weight anew as their lengths now stand. While it is dragged
// only the list moves, nothing committed; once let go, the sizes are proposed back, and
// where there is no way back they are put back as they were, the chassis marking the
// list fixed.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO, Realization } from "../../chassis/web/chassis.ts";
import { themeStyle } from "./theming.ts";

// How one item takes its share of the list's length.
export type Size = { fixed: number } | { grow: number; min?: number; max?: number } | { fit: true };

const isFixed = (size: Size | undefined): size is { fixed: number } =>
  size !== undefined && "fixed" in size && typeof size.fixed === "number";
const isGrow = (size: Size | undefined): size is { grow: number; min?: number; max?: number } =>
  size !== undefined && "grow" in size && typeof size.grow === "number";

// The sizes a list is given, item by item, or none where it is given none.
export function sizesOf(given: Value, count: number): Size[] | undefined {
  const each = isRecord(given) ? (given as Record<string, Value>).each : undefined;
  if (!Array.isArray(each)) return undefined;
  return Array.from({ length: count }, (_, i): Size => {
    const size = each[i];
    return isRecord(size) && (isFixed(size as Size) || isGrow(size as Size)) ? (size as Size) : { fit: true };
  });
}

// An item's share as the browser lays it out.
export function flexOf(size: Size): string {
  if (isFixed(size)) return `0 0 ${size.fixed}px`;
  if (isGrow(size)) return `${size.grow} 1 0`;
  return "0 1 auto";
}

// Whether the edge between two items can be moved.
export const movable = (before: Size, after: Size) =>
  isFixed(before) || isFixed(after) || (isGrow(before) && isGrow(after));

// The two items' sizes once the edge between them has moved by so much, their lengths
// as they stood before given: a fixed item takes the length moved, the one before the
// edge first where both are; two growing share their weight as their lengths now stand.
export function moved(before: Size, after: Size, lengths: [number, number], by: number): [Size, Size] {
  // Neither is moved past the least, nor at all where the two have no length to share.
  const least = 24;
  if (lengths[0] + lengths[1] < 2 * least) return [before, after];
  const by_ = Math.max(least - lengths[0], Math.min(by, lengths[1] - least));
  if (isFixed(before) && isFixed(after))
    return [{ fixed: Math.round(lengths[0] + by_) }, { fixed: Math.round(lengths[1] - by_) }];
  if (isFixed(before)) return [{ fixed: Math.round(lengths[0] + by_) }, after];
  if (isFixed(after)) return [before, { fixed: Math.round(lengths[1] - by_) }];
  if (isGrow(before) && isGrow(after)) {
    const weight = before.grow + after.grow;
    const share = (lengths[0] + by_) / (lengths[0] + lengths[1]);
    const round = (n: number) => Math.round(n * 1000) / 1000;
    return [
      { ...before, grow: round(weight * share) },
      { ...after, grow: round(weight * (1 - share)) },
    ];
  }
  return [before, after];
}

export const list: Realization = ([items = null, direction = null, sizes = null, theme = null], io) => {
  const row = direction !== null && io.read(q`${direction}.name`) === "row";
  const each = Array.isArray(items) ? items : [items];
  const sized = sizesOf(sizes, each.length);
  const style = themeStyle(io, theme);
  if (!sized)
    return (
      <div class={row ? "list row" : "list"} style={style}>
        {each.map((item, i) => io.draw(item, i))}
      </div>
    );

  const node = (
    <div class={row ? "list row sized" : "list sized"} style={style}>
      {each.map((item, i) => [
        i > 0 && movable(sized[i - 1]!, sized[i]!) && edge(i, row),
        <div class="share" style={`flex: ${flexOf(sized[i]!)}`}>
          {io.draw(item, i)}
        </div>,
      ])}
    </div>
  ) as HTMLElement;

  // The edge before the item at index, moving it and the one before it. Its handlers work
  // from the edge pressed, the one on the page, never this render's own.
  function edge(index: number, row: boolean) {
    return (
      <div
        class="edge"
        role="separator"
        tabindex="0"
        aria-orientation={row ? "vertical" : "horizontal"}
        aria-label="Move the edge between these two"
        onPointerDown={(event: PointerEvent) => dragging(event, index, row)}
        onKeyDown={(event: KeyboardEvent) => keyed(event, index, row)}
      />
    );
  }

  // The items' shares where the list stands on the page: an edge's own list, since a render
  // laid over another keeps the nodes already shown, never this render's.
  const shares = (within: Element) =>
    [...within.children].filter((child): child is HTMLElement => child.classList.contains("share"));
  const lengthOf = (share: HTMLElement, row: boolean) => (row ? share.offsetWidth : share.offsetHeight);

  // The two sizes the edge before index gives, moved by so much from where they stood.
  function movedBy(index: number, row: boolean, by: number, from: [number, number]): Size[] {
    const next = [...sized!];
    [next[index - 1], next[index]] = moved(sized![index - 1]!, sized![index]!, from, by);
    return next;
  }

  // The sizes laid out as given, live, the list alone moving.
  function lay(within: Element, next: Size[]) {
    shares(within).forEach((share, i) => (share.style.flex = flexOf(next[i]!)));
  }

  async function settle(within: Element, next: Size[]) {
    if (JSON.stringify(next) === JSON.stringify(sized)) return;
    if (!(await proposeSizes(io, sizes, next))) lay(within, sized!);
  }

  function dragging(event: PointerEvent, index: number, row: boolean) {
    if (event.button !== 0) return;
    event.preventDefault();
    const line = (event.target as Element).closest<HTMLElement>(".edge")!;
    const within = line.parentElement!;
    const pair = shares(within).slice(index - 1, index + 1);
    const from: [number, number] = [lengthOf(pair[0]!, row), lengthOf(pair[1]!, row)];
    const start = row ? event.clientX : event.clientY;
    let next = sized!;
    // Held by the edge while dragged, so the pointer leaving it does not let go, where the
    // browser has the pointer to hold.
    try {
      line.setPointerCapture(event.pointerId);
    } catch {}
    line.classList.add("moving");

    const move = (moving: PointerEvent) => {
      next = movedBy(index, row, (row ? moving.clientX : moving.clientY) - start, from);
      lay(within, next);
    };
    const release = () => {
      line.removeEventListener("pointermove", move);
      line.removeEventListener("pointerup", release);
      line.removeEventListener("pointercancel", release);
      line.classList.remove("moving");
      void settle(within, next);
    };
    line.addEventListener("pointermove", move);
    line.addEventListener("pointerup", release);
    line.addEventListener("pointercancel", release);
  }

  // The arrows along the list move the edge 8 pixels, 80 with shift, each press let go.
  function keyed(event: KeyboardEvent, index: number, row: boolean) {
    const back = row ? "ArrowLeft" : "ArrowUp";
    const on = row ? "ArrowRight" : "ArrowDown";
    if (event.key !== back && event.key !== on) return;
    event.preventDefault();
    const within = (event.target as Element).closest(".edge")!.parentElement!;
    const pair = shares(within).slice(index - 1, index + 1);
    const step = (event.shiftKey ? 80 : 8) * (event.key === on ? 1 : -1);
    const next = movedBy(index, row, step, [lengthOf(pair[0]!, row), lengthOf(pair[1]!, row)]);
    lay(within, next);
    void settle(within, next);
  }

  return node;
};

// The sizes proposed back as the record the list was given, each item's size anew.
const proposeSizes = (io: IO, given: Value, next: Size[]) =>
  io.propose({ ...(given as Record<string, Value>), each: next as unknown as Value });

export default list;
