// Overlays: what stands above everything the chassis draws, in a layer of its own at the
// chassis's root. An overlay draws a read, as the page's root is drawn (chassis.ts), so
// what is drawn in it proposes back through the read it was opened with, and belongs to
// whoever opened it; the layer only paints it above.
//
// An overlay may also show what its opener made itself, as the root's own menus are, and
// be closed with it, the onClose given told once it is.
//
// The layer also outlines an element, wherever it stands on the page, drawing nothing on
// it: a line in the layer, kept over it as the page scrolls or the window changes.
//
// An overlay is placed by where it was opened from, a point pressed or an element: below
// and to the right of it, above or to the left where there is no room, and never past the
// edge of the window; placed again whenever what it draws changes its size, so nothing
// beneath it moves. It closes on Escape, on a press outside it, or when whoever opened it
// asks. One opened from within another stands above it, and closes with it.

import type { Read } from "../../engine/engine.ts";
import { draw, type Drawer } from "./chassis.ts";

// Where an overlay is opened from: a point in the window, an element, or the top of the
// window, where what is opened by a key stands, centred, a tenth of the way down.
export type From = { x: number; y: number } | Element | "top";

export type Overlays = {
  // An overlay drawing the read, opened from where given; the function returned closes it.
  open(read: Read, from: From): () => void;
  // An overlay showing a node, opened from where given, told once it closes.
  show(node: Node, from: From, onClose?: () => void): () => void;
  // The element outlined, or none.
  outline(element: Element | null): void;
  // The read the overlay a node stands in draws, where it stands in one that draws a read.
  readOf(node: Node): Read | undefined;
  // Every overlay closed, and the layer let go.
  dispose(): void;
};

// A box in the window, and the room an overlay has there.
type Box = { left: number; top: number; right: number; bottom: number };
type Size = { width: number; height: number };

// How far an overlay stands from what it was opened from; and from the window's edge, as
// its look keeps it (chassis/web/look/chassis.css).
const gap = 8;
const margin = 32;

// Where an overlay of a size stands, opened from a box, in a window of a size: below the
// box, or above it where there is more room there; aligned to its left, or its right
// where it would pass the edge; kept within the window, its top first where it is taller.
export function placed(size: Size, from: Box, room: Size): { left: number; top: number } {
  const below = room.height - from.bottom - margin;
  const above = from.top - margin;
  const top = size.height <= below || below >= above ? from.bottom + gap / 2 : from.top - gap / 2 - size.height;
  const left = from.left + size.width <= room.width - margin ? from.left : from.right - size.width;
  return {
    left: Math.max(margin, Math.min(left, room.width - margin - size.width)),
    top: Math.max(margin, Math.min(top, room.height - margin - size.height)),
  };
}

const boxOf = (from: From, size: Size): Box => {
  if (from instanceof Element) return from.getBoundingClientRect();
  if (from !== "top") return { left: from.x, top: from.y, right: from.x, bottom: from.y };
  const left = (window.innerWidth - size.width) / 2;
  const top = window.innerHeight / 10 - gap / 2;
  return { left, top, right: left + size.width, bottom: top };
};

// What can be focused within an overlay, the first taken as it opens: what is typed into
// before anything else.
const typed = "input:not([type='checkbox']):not([readonly]), textarea:not([readonly])";
const focusable = "input, textarea, select, button, [href], [tabindex]:not([tabindex='-1'])";

// The overlays of a chassis, drawn by what it is given, in a layer laid over the document.
export function overlays(given: Drawer, within: Element = document.body): Overlays {
  const layer = document.createElement("div");
  layer.className = "layer";
  within.append(layer);

  type Open = { node: HTMLElement; close(): void };
  const stack: Open[] = [];

  // Every overlay above the one at index, and it too where asked, closed, the topmost first.
  const closeFrom = (index: number) => {
    for (const open of stack.slice(index).reverse()) open.close();
  };

  // A press outside every overlay closes them all; within one, those above it.
  const pressed = (event: PointerEvent) => {
    const at = stack.findIndex(({ node }) => node.contains(event.target as Node));
    closeFrom(at + 1);
  };
  const keyed = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !stack.length) return;
    event.preventDefault();
    event.stopPropagation();
    stack.at(-1)!.close();
  };
  document.addEventListener("pointerdown", pressed, true);
  document.addEventListener("keydown", keyed, true);

  // An overlay opened from where given, filled by what is given, which says how to stop
  // what it filled it with.
  function framed(from: From, fill: (node: HTMLElement) => Promise<() => void>, onClose?: () => void) {
    const returning = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = document.createElement("div");
    node.className = "overlay";
    node.setAttribute("role", "dialog");
    layer.append(node);

    // What is typed into is focused once it is drawn; until then, whatever can be focused
    // first, so the keys reach the overlay.
    let typedFocused = false;
    const focusing = () => {
      if (typedFocused) return;
      const typing = node.querySelector<HTMLElement>(typed);
      if (typing) {
        typedFocused = true;
        typing.focus();
        drawn.disconnect();
      } else if (!node.contains(document.activeElement)) node.querySelector<HTMLElement>(focusable)?.focus();
    };
    const drawn = new MutationObserver(focusing);
    drawn.observe(node, { childList: true, subtree: true });
    // A box is fixed as it opens; the top of the window is found again by the size.
    const opening = from instanceof Element ? boxOf(from, { width: 0, height: 0 }) : undefined;
    const place = () => {
      const size = { width: node.offsetWidth, height: node.offsetHeight };
      const { left, top } = placed(size, opening ?? boxOf(from, size), {
        width: window.innerWidth,
        height: window.innerHeight,
      });
      node.style.left = `${left}px`;
      node.style.top = `${top}px`;
    };
    const sized = new ResizeObserver(place);
    sized.observe(node);

    let stop: (() => void) | undefined;
    let closed = false;
    const opened: Open = {
      node,
      close() {
        if (closed) return;
        closed = true;
        // Focus held within it goes back to where it was before it opened.
        const held = node.contains(document.activeElement);
        sized.disconnect();
        drawn.disconnect();
        stop?.();
        node.remove();
        stack.splice(stack.indexOf(opened), 1);
        if (held && returning?.isConnected) returning.focus();
        onClose?.();
      },
    };
    stack.push(opened);
    place();
    void fill(node).then(
      (stopping) => (closed ? stopping() : (stop = stopping)),
      () => opened.close(),
    );
    return opened.close;
  }

  const drawing = new WeakMap<Element, Read>();
  const open = (read: Read, from: From) =>
    framed(from, (node) => (drawing.set(node, read), draw(node, read, given)));
  const readOf = (node: Node) => {
    const element = node instanceof Element ? node : node.parentElement;
    const overlay = element?.closest(".layer > .overlay");
    return overlay ? drawing.get(overlay) : undefined;
  };
  const show = (shown: Node, from: From, onClose?: () => void) =>
    framed(
      from,
      async (node) => {
        node.append(shown);
        return () => {};
      },
      onClose,
    );

  // The outline: one line in the layer, laid over the element outlined, again as the page
  // scrolls or the window changes.
  const line = document.createElement("div");
  line.className = "outline";
  line.hidden = true;
  layer.prepend(line);
  let outlined: Element | null = null;
  const lay = () => {
    if (!outlined?.isConnected) return void (line.hidden = true);
    const { left, top, width, height } = outlined.getBoundingClientRect();
    Object.assign(line.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    line.hidden = false;
  };
  addEventListener("scroll", lay, true);
  addEventListener("resize", lay);
  function outline(element: Element | null) {
    outlined = element;
    lay();
  }

  return {
    open,
    show,
    outline,
    readOf,
    dispose() {
      closeFrom(0);
      removeEventListener("scroll", lay, true);
      removeEventListener("resize", lay);
      document.removeEventListener("pointerdown", pressed, true);
      document.removeEventListener("keydown", keyed, true);
      layer.remove();
    },
  };
}
