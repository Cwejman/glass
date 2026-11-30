// The chassis started, given its configuration as the field holds it: a holon of the type
// chassis, the chassis's own archetype (chassis/.glass), named by its route. It draws the root use the configuration names, by the
// renderer it is given, with the components it names for its own cases; and it reserves
// the inputs the configuration names. What the renderer catches of them lands in the field
// as a press, held by the whole the configuration says presses land in, where whatever
// draws from there, as the site's overlay does, shows it; nothing is drawn by the chassis
// itself, and nothing is handled: what is shown follows from the presses held.
//
// The surface is the renderer's: the chassis tells it the title the configuration gives,
// as it changes, and when what is shown waits on reads.
//
// Whoever starts it gives the engine, how a component's code is loaded, and the renderer;
// what glass ships, the chassis depends on and finds itself.

import type { Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { applying, found, type Glass } from "../../language/shipped.ts";
import { draw, type Drawer } from "./chassis.ts";
import { realizedOn, type Load } from "./realized.ts";
import type { Caught, Renderer } from "./renderer.ts";

export type Starting = {
  engine: Pick<Engine, "read" | "subscribe" | "commit">;
  load: Load;
  renderer: Renderer;
};

// An input reserved, and, where it sets a value, the holon, its key and the value.
type Reserved = { input: string; sets?: string; key?: string; to?: Value };

// A chassis's configuration, as read: the root it draws, the components for its own cases
// by id, the inputs it reserves, the whole presses land in, and the type a press is of.
type Configuration = {
  root: Read;
  title?: Read;
  own: Pick<Drawer, "choose" | "fallback" | "problem">;
  reserves: Reserved[];
  lands: string;
  press: string;
};

// The chassis drawing into the element, as its configuration says, until the function
// returned is called.
//
// A reservation may instead say it sets a value: the holon it names, by its route, its key
// set to what it says, as / opens the reader's bar.
export async function started(into: Element, configuration: string, given: Starting): Promise<() => void> {
  const { engine, load, renderer } = given;
  const read = (asked: Read) => engine.read(asked);
  const glass = await found(read);
  const { root, title, own, reserves, lands, press } = await configurationOf(read, glass, configuration);
  const drawer: Drawer = {
    engine,
    glass,
    ...(await realizedOn(read, glass, "web", load)),
    ...own,
    reading: (busy) => void renderer.busy(busy),
    outline: (place) => void renderer.outline(place),
  };

  // A press landed: the press itself, the level chosen the holon pressed, or else the use
  // nearest it, held by the whole presses land in, after those held there now.
  async function land(caught: Caught) {
    const reserved = reserves.find(({ input }) => input === caught.input);
    if (reserved?.sets) return set(reserved);
    const { input, at, holon, x, y } = caught;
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

  // A value set, where a reservation says so: its holon's key, the rest of it kept.
  async function set({ input, sets, key, to }: Reserved) {
    const named = await read(applying(glass, "parse", `holon(${sets})`));
    const holon = "value" in named ? await read(named.value as unknown as Read) : named;
    if (!("value" in holon) || !isRecord(holon.value) || !key) return console.warn(`${input} sets nothing: ${JSON.stringify(holon)}`);
    const { id, instance, name, body } = holon.value as { id: string; instance: string[]; name?: string; body: Record<string, Value> };
    const done = await engine.commit({
      holons: [{ id, instance, ...(name !== undefined && { name }), body: { ...body, [key]: to ?? null } }],
      says: `${input} pressed, setting ${key} of ${name ?? id}`,
      at: {},
    } as never);
    if (!("landed" in done)) console.warn(`${input} did not set ${key}: ${JSON.stringify(done)}`);
  }

  const stop = await draw(into, root, drawer);
  // The title, kept as it changes; a title that does not read is said, and none is set.
  const untitled = title
    ? await engine.subscribe(title, (answer) =>
        "value" in answer && typeof answer.value === "string"
          ? void renderer.title(answer.value)
          : console.warn(`the title does not read: ${"problem" in answer ? answer.problem : "no text"}`),
      )
    : () => {};
  await renderer.reserve(reserves.map(({ input }) => input));
  const unsubscribe = await renderer.subscribe((caught) => void land(caught));
  return () => {
    unsubscribe();
    untitled();
    void renderer.reserve([]);
    stop();
  };
}

// The configuration a route names, in one read.
async function configurationOf(read: Engine["read"], glass: Glass, route: string): Promise<Configuration> {
  const body = `holon(${route}).body`;
  const text = `{body: ${body}, reserves: map(else(${body}.reservations, []), r => holon(r).body), press: @chassis:press}`;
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
  if (!isRef(press)) throw new Error("the chassis's store ships no press");
  // Where presses land is said by its route, since what is pressed is never kept beyond the
  // page: a buffer's whole, its id given as it is begun.
  if (typeof said.lands !== "string") throw new Error(`the chassis ${route} says nowhere presses land`);
  const lands = await read(applying(glass, "parse", said.lands));
  const landing = "value" in lands && isRecord(lands.value) ? (lands.value as { gives?: Value }).gives : null;
  if (!isRef(landing ?? null)) throw new Error(`presses land nowhere: ${said.lands}`);
  return {
    root: { gives: { $ref: id("root") } },
    ...(isRef(said.title ?? null) && { title: { gives: { $ref: (said.title as { $ref: string }).$ref } } }),
    own: { choose: id("choose"), fallback: id("fallback"), problem: id("problem") },
    reserves: (Array.isArray(reserves) ? reserves : []).flatMap((each) => {
      if (!isRecord(each) || typeof (each as Record<string, Value>).input !== "string") return [];
      const { input, sets, key, to } = each as Record<string, Value>;
      return [{ input: input as string, ...(typeof sets === "string" && { sets }), ...(typeof key === "string" && { key }), ...(to !== undefined && { to }) }];
    }),
    lands: (landing as { $ref: string }).$ref,
    press: press.$ref,
  };
}
