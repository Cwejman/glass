// The chassis started, given its configuration as the field holds it: a holon of the type
// chassis, the chassis's own archetype (chassis/.glass), named by its route. It draws the root use the configuration names, by the
// renderer it is given, with the components it names for its own cases; and it reserves
// the inputs the configuration names. What the renderer catches of them is changed in the
// field as the chassis's own pressing, a function in its store, says: a press held by the
// whole presses land in, where whatever draws from there, as the site's overlay does, shows
// it, or a holon a reservation sets. This code only commits what pressing gives; nothing
// is handled: what is shown follows from the field.
//
// The surface is the renderer's: the chassis tells it the title the configuration gives,
// as it changes, and when what is shown waits on reads.
//
// Whoever starts it gives the engine, how a component's code is loaded, and the renderer;
// what glass ships, the chassis depends on and finds itself.

import type { Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { applying, found, offering, type Glass } from "../../language/shipped.ts";
import { draw, type Drawer } from "./chassis.ts";
import { realizedOn, type Load } from "./realized.ts";
import type { Caught, Renderer } from "./renderer.ts";

export type Starting = {
  engine: Pick<Engine, "read" | "subscribe" | "commit">;
  load: Load;
  renderer: Renderer;
};

// A chassis's configuration, as read: itself, the root it draws, the components for its own
// cases by id, the inputs it reserves, and what a press changes, the chassis's own pressing.
type Configuration = {
  id: string;
  root: Read;
  title?: Read;
  own: Pick<Drawer, "picking" | "problem">;
  reserves: string[];
  pressing: string;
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
  const { id, root, title, own, reserves, pressing } = await configurationOf(read, glass, configuration);
  const drawer: Drawer = {
    engine,
    glass,
    ...(await realizedOn(read, glass, "web", load)),
    ...own,
    reading: (busy) => void renderer.busy(busy),
    outline: (place) => void renderer.outline(place),
  };

  // A press: the change the chassis's pressing gives for what was caught, committed.
  async function land(caught: Caught) {
    const change = await read(offering(glass, pressing, [caught as unknown as Value, { $ref: id }], []));
    if (!("value" in change) || !isRecord(change.value))
      return console.warn(`${caught.input} changes nothing: ${JSON.stringify(change)}`);
    const done = await engine.commit(change.value as never);
    // Nothing fails silently.
    if (!("landed" in done)) console.warn(`${caught.input} did not land: ${JSON.stringify(done)}`);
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
  await renderer.reserve(reserves);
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
  const text = `{chassis: holon(${route}).id, body: holon(${route}).body, reserves: map(else(holon(${route}).body.reservations, []), r => r.input), pressing: @chassis:pressing, picking: @chassis:picking}`;
  const asked = await read(applying(glass, "parse", text));
  if (!("value" in asked)) throw new Error(asked.problem);
  const answer = await read(asked.value as unknown as Read);
  if (!("value" in answer) || !isRecord(answer.value))
    throw new Error(`the chassis ${route} does not read: ${"problem" in answer ? answer.problem : "no record"}`);
  const { chassis, body: said, reserves, pressing, picking } = answer.value as {
    chassis: Value;
    body: Record<string, Value>;
    reserves: Value;
    pressing: Value;
    picking: Value;
  };

  const id = (key: string) => {
    const value = said[key] ?? null;
    if (!isRef(value)) throw new Error(`the chassis ${route} names no ${key}`);
    return value.$ref;
  };
  if (typeof chassis !== "string") throw new Error(`there is no chassis ${route}`);
  if (!isRef(pressing) || !isRef(picking)) throw new Error("the chassis's store ships no pressing or picking");
  return {
    id: chassis,
    root: { gives: { $ref: id("root") } },
    ...(isRef(said.title ?? null) && { title: { gives: { $ref: (said.title as { $ref: string }).$ref } } }),
    own: { picking: (picking as { $ref: string }).$ref, problem: id("problem") },
    reserves: (Array.isArray(reserves) ? reserves : []).filter((input): input is string => typeof input === "string"),
    pressing: pressing.$ref,
  };
}
