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
// So in an overlay too, but for a place's own menu. With shift held, the press is the
// browser's own.

import { h } from "../components/web/jsx.ts";
import type { Engine, Read } from "../engine/engine.ts";
import { isRecord, isRef, ref, type Value } from "../engine/read/values.ts";
import { applying, type Glass } from "../language/shipped.ts";
import { drawingsAt, isDrawing, type Drawer } from "../chassis/web/chassis.ts";
import { draw } from "../chassis/web/chassis.ts";
import type { Overlays } from "../chassis/web/overlay.ts";

// What draws, the overlays it opens in, and the read the page's root is, whose uses the
// page's levels begin with.
type Placing = { drawer: Drawer; overlays: Overlays; root: Read };

// One level of a place: what draws it, or the holon it is, the element it stands as on
// the page, the holon it shows, the use it is where it is one, and what it was given,
// where it is a drawing.
export type Level = { name: string; element: Element; holon?: string; use?: string; given?: Value[] };

// The element a drawing stands as: its host draws nothing of its own, so what it holds.
const shownBy = (host: Element) => host.firstElementChild ?? host;

type Naming = (use: string) => Promise<string | undefined>;

// The levels of the place at a node, outermost first: each use it was reached through,
// from the page's root down, named by what it applies, a component made of data among
// them, as Reader is, standing as the first drawing reached through it; each drawing a
// component drew of a value it holds, which no use of its own applies; and, where it is
// within an item a drawing draws, the holon that item is. A node outside every drawing is
// the root's place.
export async function levelsAt(node: Element, root: Element, naming: Naming): Promise<Level[]> {
  const within = drawingsAt(node);
  const drawings = within.length ? within : drawingsAt(root.querySelector(".drawn")).slice(0, 1);
  const levels: Level[] = [];
  const seen = new Set<string>();
  drawings.forEach(({ name, node: host, given, at }) => {
    const element = shownBy(host);
    const fresh = at.filter((use) => !seen.has(use));
    for (const use of fresh) seen.add(use);
    for (const use of fresh) levels.push({ name: "", element, use });
    const own = fresh.length > 0;
    const holon = isRef(given[0] ?? null) ? (given[0] as { $ref: string }).$ref : undefined;
    // A drawing its use applies is that use's level; one drawn of a value is a level anew.
    const level: Level = own ? levels.at(-1)! : { name: name ?? "A drawing", element, use: "" };
    Object.assign(level, { name: name ?? level.name, given, ...(holon && { holon }) });
    if (!own) levels.push(level);
  });
  const item = node.closest("[data-ref]");
  const innermost = drawings.at(-1)?.node;
  const id = item?.getAttribute("data-ref");
  if (item && id && innermost?.contains(item) && levels.at(-1)?.holon !== id)
    levels.push({ name: "", element: item, holon: id });
  // A use of a component made of data is named by what it applies.
  await Promise.all(
    levels.map(async (level) => {
      if (!level.name && level.use) level.name = (await naming(level.use)) ?? "A use";
    }),
  );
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
export function placing(within: Element, { drawer, overlays, root }: Placing): () => void {
  const { engine, glass } = drawer;
  const read = (asked: Read) => engine.read(asked);
  let open: { close(): void } | undefined;

  // What a use applies, by its name: a use the read drawn there carries, the page's root
  // or an overlay's, found in it, any other read from the field.
  const naming = (at: Element): Naming => {
    const drawn = overlays.readOf(at) ?? root;
    const carried = new Map((drawn.holons ?? []).map((holon) => [holon.id, holon]));
    return async (use) => {
      const fn = carried.get(use)?.body.fn ?? (await valueOf(read(applying(glass, "get", ref(use), "fn"))));
      return isRef(fn ?? null) ? nameOf((fn as { $ref: string }).$ref, glass, read) : undefined;
    };
  };

  // A place is pressed on the page, or in an overlay other than a place's own menu.
  const placed = (target: EventTarget | null) =>
    target instanceof Element &&
    (within.contains(target) || (target.closest(".layer > .overlay") !== null && !target.closest(".place")));

  // The command key held: the innermost level under the pointer outlined.
  let hovered = 0;
  const hovering = async (event: PointerEvent) => {
    if (open || !placed(event.target)) return;
    if (!event.metaKey) return overlays.outline(null);
    const mine = ++hovered;
    const levels = await levelsAt(event.target as Element, within, async () => undefined);
    if (mine === hovered) overlays.outline(levels.at(-1)?.element ?? null);
  };
  const released = (event: KeyboardEvent) => event.key === "Meta" && !open && overlays.outline(null);

  async function opening(event: MouseEvent) {
    if (event.shiftKey || !placed(event.target)) return;
    event.preventDefault();
    const levels = await levelsAt(event.target as Element, within, naming(event.target as Element));
    if (!levels.length) return;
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
  document.addEventListener("contextmenu", onContext);
  document.addEventListener("pointermove", hovering as unknown as EventListener);
  addEventListener("keyup", released);
  return () => {
    open?.close();
    document.removeEventListener("contextmenu", onContext);
    document.removeEventListener("pointermove", hovering as unknown as EventListener);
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
        class={level.given || level.use ? "crumb drawing" : "crumb holon"}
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
    panel.replaceChildren(...(level.given ? [drawn(level)] : level.use ? [applied(level)] : []));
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

// A use of a component made of data, as a level: what it applies, drawn by its body.
function applied(level: Level): HTMLElement {
  return (
    <section class="drawing">
      <p class="by">
        <strong>{level.name}</strong>, a component made of data, drawn by what its body applies
      </p>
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

const valueOf = async (answer: ReturnType<Engine["read"]>): Promise<Value | undefined> => {
  const said = await answer;
  return "value" in said ? said.value : undefined;
};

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
