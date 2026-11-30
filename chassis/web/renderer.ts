// The renderer on the DOM, the part of it that stands apart so far: what it catches of
// input, and what it outlines. Drawing, the morph and the hosts, still stand in chassis.ts,
// to move behind this face next.
//
// It catches the inputs the chassis reserves before any component sees them, and tells the
// chassis where each landed: the uses walked from the root to the drawing there, the holon
// within it, and the point pressed. An input is named as the chassis names it: secondary,
// a press with the other button, shift held leaving it the browser's; or a key, with mod
// for the command key on a Mac and control elsewhere, shift and alt, joined by +, as
// mod+k. A key pressed with nothing more is not taken while typing, so typing stays typing.
//
// It outlines a place it is asked to, a line over the drawing there, kept over it as the
// page scrolls; and, of its own, with the command key held, the drawing under the pointer.
//
// The surface is its own: it says the document's title it is told, and, told the page waits
// on reads, shows a thin line running along the top once a wait has lasted a moment, so a
// quick one shows nothing.

import { drawingsAt, type Outlined } from "./chassis.ts";
import { isRef } from "../../engine/read/values.ts";

// What was caught: the input, where it landed, and the point, where it was pressed.
export type Caught = { input: string; at: string[]; holon?: string; x?: number; y?: number };

export type Renderer = {
  // The inputs the chassis reserves, in place of those reserved before.
  reserve(inputs: readonly string[]): Promise<void>;
  // Told what is caught, until the function returned is called.
  subscribe(listener: (caught: Caught) => void): Promise<() => void>;
  // A place outlined, or none.
  outline(place: Outlined | null): Promise<void>;
  // The surface's title.
  title(text: string): Promise<void>;
  // Whether what is shown waits on reads.
  busy(waiting: boolean): Promise<void>;
};

// So long a wait lasts before it is shown.
const patience = 150;

// Whether a key pressed is the one an input names.
export function matches(keys: string, event: KeyboardEvent, mac = /Mac|iPhone|iPad/.test(navigator.platform)) {
  const parts = keys.toLowerCase().split("+");
  const key = parts.at(-1)!;
  const wants = new Set(parts.slice(0, -1));
  const command = mac ? event.metaKey : event.ctrlKey;
  return (
    event.key.toLowerCase() === key &&
    wants.has("mod") === command &&
    wants.has("shift") === event.shiftKey &&
    wants.has("alt") === event.altKey
  );
}

// Where a node stands: each use walked from the root to the drawing it is in, outermost
// first, gathered from every drawing it stands within, since a drawing a component made of
// data draws counts its uses from that component; and the holon within the innermost, an
// item it draws or what it was given first.
function placeOf(node: Node | null): Pick<Caught, "at" | "holon"> {
  const drawings = drawingsAt(node);
  const innermost = drawings.at(-1);
  if (!innermost) return { at: [] };
  const at = [...new Set(drawings.flatMap((drawing) => drawing.at))];
  const item = node instanceof Element ? node.closest("[data-ref]") : null;
  const holon =
    item && innermost.node.contains(item)
      ? item.getAttribute("data-ref")!
      : isRef(innermost.given[0] ?? null)
        ? (innermost.given[0] as { $ref: string }).$ref
        : undefined;
  return { at, ...(holon && { holon }) };
}

// The element a place stands as: the outermost drawing reached through its last use, or,
// within it, a drawing given the holon, else an item drawing it.
function elementOf({ at, holon }: Outlined, within: Document): Element | null {
  const last = at.at(-1);
  const shown = (host: Element) => host.firstElementChild ?? host;
  for (const host of within.querySelectorAll(".drawn")) {
    const own = drawingsAt(host).at(-1);
    if (own?.node !== host || (last !== undefined && own.at.at(-1) !== last)) continue;
    if (!holon) return shown(host);
    for (const inner of [host, ...host.querySelectorAll(".drawn")]) {
      const given = drawingsAt(inner).at(-1)?.given[0] ?? null;
      if (isRef(given) && given.$ref === holon) return shown(inner);
    }
    return host.querySelector(`[data-ref="${CSS.escape(holon)}"]`) ?? shown(host);
  }
  return null;
}

// The renderer over a document, until it is let go.
export function dom(within: Document = document): Renderer & { dispose(): void } {
  let reserved: readonly string[] = [];
  const listeners = new Set<(caught: Caught) => void>();
  const tell = (caught: Caught) => listeners.forEach((listener) => listener(caught));

  // The line laid over what is outlined: what was asked, or, with the command key held,
  // what is under the pointer.
  const line = within.createElement("div");
  line.className = "outline";
  line.hidden = true;
  within.body.append(line);
  let asked: Element | null = null;
  let hovered: Element | null = null;
  const lay = () => {
    const outlined = hovered ?? asked;
    if (!outlined?.isConnected) return void (line.hidden = true);
    const { left, top, width, height } = outlined.getBoundingClientRect();
    Object.assign(line.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    line.hidden = false;
  };

  // The line showing the page waits.
  const waiting = within.createElement("div");
  waiting.className = "busy";
  waiting.hidden = true;
  within.body.append(waiting);
  let lasting: ReturnType<typeof setTimeout> | undefined;

  const secondary = (event: MouseEvent) => {
    if (event.shiftKey || !reserved.includes("secondary")) return;
    event.preventDefault();
    tell({ input: "secondary", ...placeOf(event.target as Node), x: event.clientX, y: event.clientY });
  };
  const keyed = (event: KeyboardEvent) => {
    const typing = (event.target as Element | null)?.closest?.("input, textarea, [contenteditable]");
    const input = reserved.find((keys) => keys !== "secondary" && matches(keys, event));
    if (!input || (typing && !input.includes("+"))) return;
    event.preventDefault();
    tell({ input, ...placeOf(within.activeElement) });
  };
  const hovering = (event: PointerEvent) => {
    const innermost = event.metaKey ? drawingsAt(event.target as Node).at(-1)?.node : undefined;
    hovered = innermost ? (innermost.firstElementChild ?? innermost) : null;
    lay();
  };
  const released = (event: KeyboardEvent) => {
    if (event.key !== "Meta") return;
    hovered = null;
    lay();
  };

  within.addEventListener("contextmenu", secondary);
  within.addEventListener("keydown", keyed);
  within.addEventListener("pointermove", hovering);
  within.addEventListener("keyup", released);
  addEventListener("scroll", lay, true);
  addEventListener("resize", lay);

  return {
    async reserve(inputs) {
      reserved = inputs;
    },
    async subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    async outline(place) {
      asked = place && elementOf(place, within);
      lay();
    },
    async title(text) {
      within.title = text;
    },
    async busy(busy) {
      clearTimeout(lasting);
      if (busy) lasting = setTimeout(() => (waiting.hidden = false), patience);
      else waiting.hidden = true;
    },
    dispose() {
      within.removeEventListener("contextmenu", secondary);
      within.removeEventListener("keydown", keyed);
      within.removeEventListener("pointermove", hovering);
      within.removeEventListener("keyup", released);
      removeEventListener("scroll", lay, true);
      removeEventListener("resize", lay);
      line.remove();
      clearTimeout(lasting);
      waiting.remove();
    },
  };
}
