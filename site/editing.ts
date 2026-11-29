// The page's gesture for editing: a place pressed with the other button opens, in an
// overlay where it was pressed (chassis/web/overlay.ts), the holon shown there, to be
// edited in place: its name and each key of its body, each drawn by Field given what the
// holon holds there, so an edit is walked back through get to a change of the holon, and
// committed. The root reserves the gesture; what is edited is the components'.
//
// The holon is the innermost one there: one a drawing draws as one of its items, a row or
// a link, named by data-ref; else one a drawing marks it shows, by data-holon; else the
// one the drawing was given first. A place showing no holon opens nothing.
//
// With alt held, the press is the inspector's (inspector.tsx); with shift, the browser's.

import type { Engine } from "../engine/engine.ts";
import { isRecord, isRef, ref, type Value } from "../engine/read/values.ts";
import { applying, type Glass } from "../language/shipped.ts";
import { drawingsAt } from "../chassis/web/chassis.ts";
import type { Overlays } from "../chassis/web/overlay.ts";

type Editing = { engine: Pick<Engine, "read">; glass: Glass; overlays: Overlays };

// The holon shown at a node: by the item it is, what the drawing marks it shows, or what
// the drawing there was given first.
export function holonAt(node: Element): string | undefined {
  const marked = node.closest("[data-ref]")?.getAttribute("data-ref") ?? node.closest("[data-holon]")?.getAttribute("data-holon");
  if (marked) return marked;
  const given = drawingsAt(node).at(-1)?.given[0];
  return isRef(given ?? null) ? (given as { $ref: string }).$ref : undefined;
}

// The editor of a holon, as text the language reads: Editor given the holon and, for its
// name and each key of its body in turn, the key and Field given what is held there.
export function editorOf(id: string, keys: readonly string[]): string {
  const fields = ["name", ...keys].map((key) => `{key: ${JSON.stringify(key)}, value: Field(get(@${id}, ${JSON.stringify(key)}))}`);
  return `Editor(@${id}, [${fields.join(", ")}])`;
}

// Opens the editor of the holon at any place pressed with the other button within the
// element, until the function returned is called.
export function editing(within: Element, { engine, glass, overlays }: Editing): () => void {
  async function open(event: MouseEvent) {
    if (event.shiftKey || event.altKey) return;
    const id = holonAt(event.target as Element);
    if (!id) return;
    event.preventDefault();

    const read = (asked: Parameters<Engine["read"]>[0]) => engine.read(asked);
    const holon = await read(applying(glass, "holon", ref(id)));
    if (!("value" in holon) || !isRecord(holon.value)) return;
    const { body } = holon.value as Record<string, Value>;
    const keys = isRecord(body) ? Object.keys(body) : [];

    const parsed = await read(applying(glass, "parse", editorOf(id, keys)));
    if (!("value" in parsed) || !isRecord(parsed.value)) return;
    overlays.open(parsed.value as never, { x: event.clientX, y: event.clientY });
  }

  const onContext = (event: Event) => void open(event as MouseEvent);
  within.addEventListener("contextmenu", onContext);
  return () => within.removeEventListener("contextmenu", onContext);
}
