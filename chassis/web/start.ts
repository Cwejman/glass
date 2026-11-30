// The chassis started on a page, given its configuration as the field holds it: a holon of
// glass's type chassis, named by its route. It draws its layers bottom first, each above
// the one before: a layer drawing a use draws it, the lowest into the element given; a
// layer drawing none is a layer of overlays (overlay.ts), and the topmost of them is where
// what stands above opens. The components it draws for its own cases are the ones the
// configuration names, and the keys it answers its keys, each opening its expression in
// that topmost layer, at the top of the window.
//
// Whoever starts it gives the field, how a component's code is loaded, and the gestures
// the root reserves, each over the lowest layer, opening in the topmost; and is told when
// the page waits on reads.

import type { Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { applying, type Glass } from "../../language/shipped.ts";
import { draw, type Drawer } from "./chassis.ts";
import { keyed } from "./keys.ts";
import { overlays, type Overlays } from "./overlay.ts";
import { realizedOn, type Load } from "./realized.ts";

// A gesture the root reserves: over what is drawn within an element, opening in the
// overlays given, until the function returned is called.
export type Gesture = (within: Element, at: { drawer: Drawer; overlays: Overlays; root: Read }) => () => void;

export type Starting = {
  engine: Pick<Engine, "read" | "subscribe" | "commit">;
  glass: Glass;
  load: Load;
  gestures?: readonly Gesture[];
  reading?(busy: boolean): void;
};

// A chassis's configuration, as read: each layer by what it draws, if anything; the
// components for its own cases, by id; and its keys.
type Configuration = {
  layers: { draws?: Read }[];
  own: Pick<Drawer, "choose" | "fallback" | "problem">;
  keys: { keys: string; opens: string }[];
};

// The chassis drawing into the element, as its configuration says, until the function
// returned is called.
export async function started(into: Element, configuration: string, given: Starting): Promise<() => void> {
  const { engine, glass, load, gestures = [], reading } = given;
  const read = (asked: Read) => engine.read(asked);
  const { layers, own, keys } = await configurationOf(read, glass, configuration);
  const drawer: Drawer = { engine, glass, ...(await realizedOn(read, glass, "web", load)), ...own, reading };

  const stops: (() => void)[] = [];
  let lowest: Read | undefined;
  let above: Overlays | undefined;
  for (const { draws } of layers) {
    if (!draws) {
      above = overlays(drawer);
      stops.push(above.dispose);
      continue;
    }
    const element = lowest ? document.body.appendChild(document.createElement("div")) : into;
    if (lowest) element.className = "layer drawing";
    lowest ??= draws;
    stops.push(await draw(element, draws, drawer));
  }
  if (!lowest) throw new Error(`the chassis ${configuration} draws nothing`);

  if (above) {
    const opens = above;
    for (const gesture of gestures) stops.push(gesture(into, { drawer, overlays: opens, root: lowest }));
    stops.push(
      keyed(
        keys.map(({ keys, opens: text }) => ({
          keys,
          act: async () => {
            const opened = await read(applying(glass, "parse", text));
            if ("value" in opened && isRecord(opened.value)) opens.open(opened.value as unknown as Read, "top");
            else console.warn(`the key ${keys} opens nothing: ${"problem" in opened ? opened.problem : "not a read"}`);
          },
        })),
      ),
    );
  }
  return () => stops.reverse().forEach((stop) => stop());
}

// The configuration a route names, in one read: its body, each layer's and each key's.
async function configurationOf(read: Engine["read"], glass: Glass, route: string): Promise<Configuration> {
  const body = `holon(${route}).body`;
  const text = `{own: ${body}, layers: map(${body}.layers, l => holon(l).body), keys: map(else(${body}.keys, []), k => holon(k).body)}`;
  const asked = await read(applying(glass, "parse", text));
  if (!("value" in asked)) throw new Error(asked.problem);
  const answer = await read(asked.value as unknown as Read);
  if (!("value" in answer) || !isRecord(answer.value)) throw new Error(`the chassis ${route} does not read: ${"problem" in answer ? answer.problem : "no record"}`);
  const said = answer.value as { own: Record<string, Value>; layers: Record<string, Value>[]; keys: Record<string, Value>[] };

  const id = (key: "choose" | "fallback" | "problem") => {
    const value = said.own[key] ?? null;
    if (!isRef(value)) throw new Error(`the chassis ${route} names no ${key}`);
    return value.$ref;
  };
  return {
    layers: said.layers.map(({ draws }) => (isRef(draws ?? null) ? { draws: { gives: { $ref: (draws as { $ref: string }).$ref } } } : {})),
    own: { choose: id("choose"), fallback: id("fallback"), problem: id("problem") },
    keys: said.keys.flatMap(({ keys, opens }) => (typeof keys === "string" && typeof opens === "string" ? [{ keys, opens }] : [])),
  };
}
