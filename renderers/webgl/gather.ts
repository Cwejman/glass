// What printing an image needs of the field: the image whole, and every holon it reaches,
// each whole: the functions its uses apply, the holons they read, and the natives a
// native's GLSL calls. Each is asked of the field as any component asks it, live: what has
// not yet answered is waiting, and the rest is asked again on the next render, so what it
// reaches is followed as the field moves.

import { isRecord, isRef } from "../../engine/read/values.ts";
import type { Holon } from "./print.ts";

// A holon read whole, itself and all it holds by id, or nothing while it is read.
export type Whole = (id: string) => Record<string, Holon> | undefined;

// The ids a value refers to, anywhere within it.
function referred(value: unknown, into: Set<string>) {
  if (isRef(value)) into.add(value.$ref);
  else if (Array.isArray(value)) for (const item of value) referred(item, into);
  else if (isRecord(value)) for (const item of Object.values(value)) referred(item, into);
}

// The holons an image reaches, and whether every one has answered.
export function reached(image: string, whole: Whole): { holons: Map<string, Holon>; complete: boolean } {
  const holons = new Map<string, Holon>();
  const asked = new Set<string>();
  let complete = true;
  let waiting = [image];
  while (waiting.length > 0) {
    for (const id of waiting) {
      asked.add(id);
      const read = whole(id);
      if (read === undefined) complete = false;
      else for (const holon of Object.values(read)) holons.set(holon.id, holon);
    }
    const next = new Set<string>();
    for (const holon of holons.values()) referred(holon.body, next);
    waiting = [...next].filter((id) => !holons.has(id) && !asked.has(id));
  }
  return { holons, complete };
}
