// The page's gestures for what it shows, the root's own, as the root reserves them:
//
//   - With the command key held, the place under the pointer is outlined: the innermost
//     drawing there, or a holon a drawing draws as one of its items, a row or a link.
//   - A press with the other button opens, where it was pressed, the place's levels: each
//     drawing it stands within, from the page's root down, and the holon pressed, as a
//     line of crumbs, the innermost chosen. The level chosen, or one pointed at or
//     focused, is outlined on the page; the arrows move along them. Below, the level
//     chosen: a holon to be edited in place, its name and each key of its body drawn by
//     Field given get of the holon there, so an edit walks back and is committed
//     (Editor); a drawing, by what draws it and what it was given, which are edited once
//     expressions are drawn as pieces. A press outside any drawing is a press on the root.
//
// With shift held, the press is the browser's own.

import { h } from "../components/web/jsx.ts";
import type { Engine, Read } from "../engine/engine.ts";
import { isRecord, isRef, ref, type Value } from "../engine/read/values.ts";
import { applying, type Glass } from "../language/shipped.ts";
import { drawingsAt, isDrawing, type Drawer } from "../chassis/web/chassis.ts";
import { draw } from "../chassis/web/chassis.ts";
import type { Overlays } from "../chassis/web/overlay.ts";

type Placing = { drawer: Drawer; overlays: Overlays };

// One level of a place: what draws it, or the holon it is, the element it stands as on
// the page, the holon it shows, and what it was given, where it is a drawing.
export type Level = { name: string; element: Element; holon?: string; given?: Value[] };

// The element a drawing stands as: its host draws nothing of its own, so what it holds.
const shownBy = (host: Element) => host.firstElementChild ?? host;

// The levels of the place at a node, outermost first: each drawing it stands within, and,
// where it is within an item a drawing draws, the holon that item is. A node outside
// every drawing is the root's place.
export function levelsAt(node: Element, root: Element): Level[] {
  const within = drawingsAt(node);
  const drawings = within.length ? within : drawingsAt(root.querySelector(".drawn")).slice(0, 1);
  const levels: Level[] = drawings.map(({ name, node: host, given }) => ({
    name: name ?? "A drawing",
    element: shownBy(host),
    given,
    ...(isRef(given[0] ?? null) && { holon: (given[0] as { $ref: string }).$ref }),
  }));
  const item = node.closest("[data-ref]");
  const innermost = drawings.at(-1)?.node;
  const id = item?.getAttribute("data-ref");
  if (item && id && innermost?.contains(item) && levels.at(-1)?.holon !== id)
    levels.push({ name: "", element: item, holon: id });
  return levels;
}

// The editor of a holon, as text the language reads: Editor given the holon and, for its
// name and each key of its body in turn, the key and Field given what is held there.
export function editorOf(id: string, keys: readonly string[]): string {
  const fields = ["name", ...keys].map(
    (key) => `{key: ${JSON.stringify(key)}, value: Field(get(@${id}, ${JSON.stringify(key)}))}`,
  );
  return `Editor(@${id}, [${fields.join(", ")}])`;
}

// The gestures, over what is drawn within the element, until the function returned is
// called.
export function placing(within: Element, { drawer, overlays }: Placing): () => void {
  const { engine, glass } = drawer;
  const read = (asked: Read) => engine.read(asked);
  let open: { close(): void } | undefined;

  // The command key held: the innermost level under the pointer outlined.
  const hovering = (event: PointerEvent) => {
    if (open) return;
    if (!event.metaKey) return overlays.outline(null);
    const levels = levelsAt(event.target as Element, within);
    overlays.outline(levels.at(-1)?.element ?? null);
  };
  const released = (event: KeyboardEvent) => event.key === "Meta" && !open && overlays.outline(null);

  async function opening(event: MouseEvent) {
    if (event.shiftKey) return;
    const levels = levelsAt(event.target as Element, within);
    if (!levels.length) return;
    event.preventDefault();
    open?.close();
    await Promise.all(
      levels.map(async (level) => {
        if (level.name || !level.holon) return;
        level.name = (await nameOf(level.holon, glass, read)) ?? "A holon";
      }),
    );
    const menu = placeMenu(levels, { drawer, overlays, glass, read });
    const close = overlays.show(menu.node, { x: event.clientX, y: event.clientY }, () => {
      menu.dispose();
      overlays.outline(null);
      if (open === opened) open = undefined;
    });
    const opened = { close };
    open = opened;
  }

  const onContext = (event: Event) => void opening(event as MouseEvent);
  within.addEventListener("contextmenu", onContext);
  within.addEventListener("pointermove", hovering as EventListener);
  addEventListener("keyup", released);
  return () => {
    open?.close();
    within.removeEventListener("contextmenu", onContext);
    within.removeEventListener("pointermove", hovering as EventListener);
    removeEventListener("keyup", released);
  };
}

type Menu = { drawer: Drawer; overlays: Overlays; glass: Glass; read: (asked: Read) => ReturnType<Engine["read"]> };

// The menu of a place's levels: the crumbs, and below them the level chosen.
function placeMenu(levels: Level[], { drawer, overlays, glass, read }: Menu) {
  let chosen = levels.length - 1;
  let stopPanel: (() => void) | undefined;
  let turn = 0;

  const crumbs = levels.map((level, index) => (
    <li>
      <button
        type="button"
        class={level.given ? "crumb drawing" : "crumb holon"}
        onClick={() => choose(index)}
        onPointerEnter={() => overlays.outline(level.element)}
        onPointerLeave={() => overlays.outline(levels[chosen]!.element)}
        onFocus={() => overlays.outline(level.element)}
        onKeyDown={(event: KeyboardEvent) => stepping(event, index)}
      >
        {level.name}
      </button>
    </li>
  ));
  const panel = (<div class="level" />) as HTMLElement;
  const node = (
    <nav class="place" aria-label="This place">
      <ol class="crumbs">{crumbs}</ol>
      {panel}
    </nav>
  ) as HTMLElement;

  function stepping(event: KeyboardEvent, index: number) {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(levels.length - 1, index + by));
    choose(next);
    crumbs[next]!.querySelector("button")!.focus();
  }

  async function choose(index: number) {
    chosen = index;
    const mine = ++turn;
    const level = levels[index]!;
    crumbs.forEach((crumb, i) => crumb.querySelector("button")!.toggleAttribute("aria-current", i === index));
    overlays.outline(level.element);
    stopPanel?.();
    stopPanel = undefined;
    panel.replaceChildren(...(level.given ? [drawn(level)] : []));
    if (!level.holon) return;

    const editing = await editorRead(level.holon, glass, read);
    if (mine !== turn || !editing) return;
    const into = (<div class="editing" />) as HTMLElement;
    panel.append(into);
    const stopping = await draw(into, editing, drawer);
    if (mine !== turn) stopping();
    else stopPanel = stopping;
  }

  void choose(chosen);
  return { node, dispose: () => (turn++, stopPanel?.()) };
}

// A drawing as a level: what draws it, and what it was given, each said as what it is.
function drawn(level: Level): HTMLElement {
  return (
    <section class="drawing">
      <p class="by">
        Drawn by <strong>{level.name}</strong>, given
      </p>
      <ol class="given">
        {(level.given ?? []).map((value) => (
          <li>{saidOf(value)}</li>
        ))}
      </ol>
    </section>
  );
}

// A value given, in a few words: text as it is, a number, a list by its length, a holon
// by its id until named, a drawing by what draws it.
function saidOf(value: Value): string {
  if (value === null) return "nothing";
  if (typeof value === "string") return value.length > 80 ? `“${value.slice(0, 80)}…”` : `“${value}”`;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `a list of ${value.length}`;
  if (isRef(value)) return `a holon, @${value.$ref}`;
  if (isDrawing(value)) return "a drawing";
  return `a record of ${Object.keys(value).join(", ")}`;
}

async function nameOf(id: string, glass: Glass, read: Menu["read"]): Promise<string | undefined> {
  const answer = await read(applying(glass, "get", ref(id), "name"));
  return "value" in answer && typeof answer.value === "string" ? answer.value : undefined;
}

// The read drawing a holon's editor: its keys read, then the editor as text read by the
// language.
async function editorRead(id: string, glass: Glass, read: Menu["read"]): Promise<Read | undefined> {
  const holon = await read(applying(glass, "holon", ref(id)));
  if (!("value" in holon) || !isRecord(holon.value)) return;
  const { body } = holon.value as Record<string, Value>;
  const keys = isRecord(body) ? Object.keys(body) : [];
  const parsed = await read(applying(glass, "parse", editorOf(id, keys)));
  return "value" in parsed && isRecord(parsed.value) ? (parsed.value as unknown as Read) : undefined;
}
