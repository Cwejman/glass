// The chassis started, given its configuration as the field holds it: a holon of glass's
// type chassis, named by its route. It draws the root use the configuration names, by the
// renderer it is given, with the components it names for its own cases; and it reserves
// the inputs the configuration names. What the renderer catches of them lands in the field
// as a press, held by the whole the configuration says presses land in, where whatever
// draws from there, as the site's overlay does, shows it; nothing is drawn by the chassis
// itself, and nothing is handled: what is shown follows from the presses held.
//
// Whoever starts it gives the field, how a component's code is loaded, and the renderer;
// and is told when the page waits on reads.

import type { Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { applying, type Glass } from "../../language/shipped.ts";
import { draw, type Drawer } from "./chassis.ts";
import { realizedOn, type Load } from "./realized.ts";
import type { Caught, Renderer } from "./renderer.ts";

export type Starting = {
  engine: Pick<Engine, "read" | "subscribe" | "commit">;
  glass: Glass;
  load: Load;
  renderer: Renderer;
  reading?(busy: boolean): void;
};

// A chassis's configuration, as read: the root it draws, the components for its own cases
// by id, the inputs it reserves, the whole presses land in, and the type a press is of.
type Configuration = {
  root: Read;
  own: Pick<Drawer, "choose" | "fallback" | "problem">;
  reserves: string[];
  lands: string;
  press: string;
};

// The chassis drawing into the element, as its configuration says, until the function
// returned is called.
export async function started(into: Element, configuration: string, given: Starting): Promise<() => void> {
  const { engine, glass, load, renderer, reading } = given;
  const read = (asked: Read) => engine.read(asked);
  const { root, own, reserves, lands, press } = await configurationOf(read, glass, configuration);
  const drawer: Drawer = {
    engine,
    glass,
    ...(await realizedOn(read, glass, "web", load)),
    ...own,
    reading,
    outline: (place) => void renderer.outline(place),
  };

  // A press landed: the press itself, the level chosen the holon pressed, or else the use
  // nearest it, held by the whole presses land in, after those held there now.
  async function land({ input, at, holon, x, y }: Caught) {
    const whole = await read(applying(glass, "holon", { $ref: lands }));
    if (!("value" in whole) || !isRecord(whole.value)) return console.warn(`no press lands: ${JSON.stringify(whole)}`);
    const { id, instance, name, body } = whole.value as { id: string; instance: string[]; name?: string; body: Record<string, Value> };
    const chosen = holon ?? at.at(-1);
    const done = await engine.commit({
      holons: [
        {
          id: "~press",
          instance: [press],
          body: {
            input,
            at: at.map(($ref) => ({ $ref })),
            ...(holon && { holon: { $ref: holon } }),
            ...(chosen && { chosen: { $ref: chosen } }),
            ...(x !== undefined && y !== undefined && { x, y }),
          },
        },
        {
          id,
          instance,
          ...(name !== undefined && { name }),
          body: { ...body, holds: [...(Array.isArray(body.holds) ? body.holds : []), { $ref: "~press", $holds: true }] },
        },
      ],
      says: `${input} pressed`,
      at: {},
    } as never);
    // Nothing fails silently.
    if (!("landed" in done)) console.warn(`a press did not land: ${JSON.stringify(done)}`);
  }

  const stop = await draw(into, root, drawer);
  await renderer.reserve(reserves);
  const unsubscribe = await renderer.subscribe((caught) => void land(caught));
  return () => {
    unsubscribe();
    void renderer.reserve([]);
    stop();
  };
}

// The configuration a route names, in one read.
async function configurationOf(read: Engine["read"], glass: Glass, route: string): Promise<Configuration> {
  const body = `holon(${route}).body`;
  const text = `{body: ${body}, reserves: map(else(${body}.reservations, []), r => get(r, "input")), press: @glass:interface/press}`;
  const asked = await read(applying(glass, "parse", text));
  if (!("value" in asked)) throw new Error(asked.problem);
  const answer = await read(asked.value as unknown as Read);
  if (!("value" in answer) || !isRecord(answer.value))
    throw new Error(`the chassis ${route} does not read: ${"problem" in answer ? answer.problem : "no record"}`);
  const { body: said, reserves, press } = answer.value as { body: Record<string, Value>; reserves: Value; press: Value };

  const id = (key: string) => {
    const value = said[key] ?? null;
    if (!isRef(value)) throw new Error(`the chassis ${route} names no ${key}`);
    return value.$ref;
  };
  if (!isRef(press)) throw new Error("glass ships no press");
  // Where presses land is said by its route, since what is pressed is never kept beyond the
  // page: a buffer's whole, its id given as it is begun.
  if (typeof said.lands !== "string") throw new Error(`the chassis ${route} says nowhere presses land`);
  const lands = await read(applying(glass, "parse", said.lands));
  const landing = "value" in lands && isRecord(lands.value) ? (lands.value as { gives?: Value }).gives : null;
  if (!isRef(landing ?? null)) throw new Error(`presses land nowhere: ${said.lands}`);
  return {
    root: { gives: { $ref: id("root") } },
    own: { choose: id("choose"), fallback: id("fallback"), problem: id("problem") },
    reserves: Array.isArray(reserves) ? reserves.filter((input): input is string => typeof input === "string") : [],
    lands: (landing as { $ref: string }).$ref,
    press: press.$ref,
  };
}
