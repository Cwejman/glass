// The way back: a value proposed where a drawing stands, walked back through the
// expression that gave it to a change that would make the expression give it.
//
// A drawing stands at the uses walked from the root to the one that drew it (values.ts),
// and what it was given is that use's arguments, matched to its component's input by
// type. A value proposed names no argument: it is proposed for the one placeholder of
// that input whose type it fits, never by its position, since what a component takes is
// a set matched by type, not a list in order (23/17). Where none fits, or more than one
// does, there is no way back. From that argument the walk goes outward:
//   - a use of get(holon, key) ends it: the change is that holon with key set to the value,
//     or, of the key name, the holon named the value; where either is a placeholder a
//     lambda bound as the drawing was made, it is what it was bound to;
//   - a use of each(list, fn) goes on into its list, given each item of the value taken
//     back: a drawing of the component fn gives back what it was given first, any other
//     item what the reverse fn names makes of it;
//   - a use whose function names a reverse goes on into its first argument, given what
//     the reverse makes of the value, the other arguments held as they are;
//   - a placeholder goes on in the use one step out, at the placeholder's place in the
//     input of the component that use applies;
//   - an optional placeholder the use left unfilled, and an offer standing filled, ends
//     it at the offered holon: the change is that holon, its body holding the value's keys;
//   - anything else has no way back, and gives null.
//
// The walk only reads; whether the change is committed is for whoever proposed it.

import type { Holon } from "../../stores/store.ts";
import {
  fits,
  inputOf,
  isComponentType,
  kindOf,
  knownAs,
  matched,
  placeAs,
  type Given,
  type Known,
  type Place,
} from "./input.ts";
import type { Calling, Native } from "./natives/natives.ts";
import { isRecord, isRef, type Rec, type Value } from "./values.ts";

// What a holon's own keys say, kept apart from its body, so get gives them and no change
// of a body key reaches them.
const own = ["id", "name", "store", "instance", "mould"];

export function back({ field, apply }: Calling): Record<string, Native> {
  async function known(id: string): Promise<Known | null> {
    const kept = await field.holon(id);
    if (!kept) return null;

    const types = await Promise.all(kept.holon.instance.map((type) => field.holon(type)));
    return knownAs(
      kept.holon,
      types.flatMap((type) => (type ? [type.holon] : [])),
    );
  }

  // A use's function and arguments, where the holon is a use naming a function; or, for a
  // use naming none where a drawing stands at the uses of at, the component the nearest
  // function offered there said draws what it gives, where that is written as values.
  async function useOf(id: string, at?: readonly string[]) {
    const found = await known(id);
    if (!found?.use) return null;

    const { fn, args } = found.holon.body;
    const given = Array.isArray(args) ? args : [];
    const named = isRef(fn) ? fn : at ? await drawnBy(given, at) : null;
    if (!named) return null;
    const applying = await known(named.$ref);
    return applying ? { fn: applying.holon, args: given } : null;
  }

  // What the nearest function offered where the uses of at stand says draws what is given,
  // where it names a component; none where what is given must be read, or it names a use,
  // as a chooser, which no value walks back through.
  async function drawnBy(args: unknown[], at: readonly string[]): Promise<{ $ref: string } | null> {
    const given = await Promise.all(args.map(givenOf));
    if (given.some((arg) => !arg)) return null;
    for (const id of [...at].reverse()) {
      const offers = (await known(id))?.holon.body.offer;
      for (const offer of Array.isArray(offers) ? offers.filter(isRef) : []) {
        const offered = await known(offer.$ref);
        if (!offered?.applicable || offered.types.some(isComponentType)) continue;
        const chosen = await apply({ $ref: offer.$ref }, [given.map((arg) => arg!.value() as Value)]);
        return isRef(chosen) ? { $ref: chosen.$ref } : null;
      }
    }
    return null;
  }

  // The argument of the last use of at that a function's input takes at a place. Where
  // an optional placeholder comes at or before it, and the use does not give every
  // placeholder, what each takes is matched as the evaluator matches it, by what the
  // arguments give, where each is a value written or quoted; one given anything else
  // stops the walk. An optional placeholder left unfilled was given the nearest offer of
  // its type, and the walk ends at that holon.
  async function argument(at: readonly string[], place: number, value: Value, bound: Rec): Promise<Value> {
    const use = at.length ? await useOf(at.at(-1)!, at) : null;
    if (!use) return null;

    const input = inputOf(use.fn);
    const each = input?.length === use.args.length;
    if (each || !input?.slice(0, place + 1).some((link) => link.$optional))
      return place in use.args ? expression(use.args[place], at, value, bound) : null;

    const places = await Promise.all(
      input.map(async (link) => {
        const found = await known(link.$ref);
        return found && placeAs(link, found);
      }),
    );
    const given = await Promise.all(use.args.map(givenOf));
    if (places.some((place) => !place) || given.some((arg) => !arg)) return null;

    const fit = (place: Place, arg: Given) => fits(place.types, arg, known);
    const { taking } = await matched(places as Place[], given as Given[], fit);
    const taken = taking[place];
    if (taken !== undefined) return expression(use.args[taken], at, value, bound);
    return places[place]?.optional ? offeredBack(places[place]!, at, value) : null;
  }

  // What an argument gives, where it is written as a value or quoted: a holon pointed
  // at, what a quote holds as written, or a value itself; else nothing, since what it
  // gives would have to be read.
  async function givenOf(written: unknown): Promise<Given | null> {
    const as = (value: Value): Given => ({ written, value: () => value });
    if (!isRef(written)) return isLiteral(written) ? as(written as Value) : null;
    const use = await useOf(written.$ref);
    if (!use) return (await known(written.$ref))?.use ? null : as({ $ref: written.$ref });
    return use.fn.body.native === "quote" ? as((use.args[0] ?? null) as Value) : null;
  }

  // An optional placeholder left unfilled, proposed a value: the nearest offer of its
  // type standing where the uses of at offer, nearest first, changed so its body holds
  // the value's keys, the rest kept.
  async function offeredBack(place: Place, at: readonly string[], value: Value): Promise<Value> {
    if (!isRecord(value)) return null;
    for (const id of [...at].reverse()) {
      const offers = (await known(id))?.holon.body.offer;
      for (const offer of Array.isArray(offers) ? offers.filter(isRef) : []) {
        const offered = { $ref: offer.$ref };
        if (await fits(place.types, { written: offered, value: () => offered }, known))
          return changed(offer.$ref, value as Rec);
      }
    }
    return null;
  }

  // The place in the input of the last use of at whose type the value fits, where exactly
  // one does; a placeholder taking a use itself is never proposed a value. Where none
  // fits, a record is proposed to the one optional placeholder taking holons of a type,
  // as keys for the holon an offer gave it.
  async function fitting(at: readonly string[], value: Value): Promise<number | null> {
    const use = at.length ? await useOf(at.at(-1)!, at) : null;
    const input = use && inputOf(use.fn);
    if (!input) return null;

    const places = await Promise.all(
      input.map(async (link) => {
        const found = await known(link.$ref);
        return found ? placeAs(link, found) : null;
      }),
    );
    const fitted = await Promise.all(
      places.map(
        async (place) =>
          !!place && !place.itself && (await fits(place.types, { written: value, value: () => value }, known)),
      ),
    );
    const fitting = fitted.flatMap((fit, place) => (fit ? [place] : []));
    if (fitting.length || !isRecord(value)) return fitting.length === 1 ? fitting[0]! : null;

    const offered = places.flatMap((place, index) =>
      place?.optional && place.types.length > 0 && place.types.every((type) => !kindOf(type)) ? [index] : [],
    );
    return offered.length === 1 ? offered[0]! : null;
  }

  // An expression written in the last use of at, proposed a value.
  async function expression(written: unknown, at: readonly string[], value: Value, bound: Rec): Promise<Value> {
    if (!isRef(written)) return null;

    const use = await useOf(written.$ref);
    if (use) {
      const { native, reverse } = use.fn.body;
      if (native === "get") return set(use.args.map((arg) => boundTo(arg, bound)), value);
      if (native === "each") return unapplied(use.args, at, value, bound);
      if (!isRef(reverse) || !use.args.length) return null;

      const [first, ...rest] = use.args;
      if (!rest.every(isLiteral)) return null;
      return expression(first, at, await apply(reverse, [value, ...(rest as Value[])]), bound);
    }

    const around = at.length > 1 ? await useOf(at.at(-2)!) : null;
    const place = around && inputOf(around.fn)?.findIndex((link) => link.$ref === written.$ref);
    if (place === null || place === undefined || place < 0) return null;
    return argument(at.slice(0, -1), place, value, bound);
  }

  // each(list, fn) given a list: the list it would be given, item by item, walked on.
  async function unapplied([items, fn]: unknown[], at: readonly string[], value: Value, bound: Rec): Promise<Value> {
    const applying = isRef(fn) && !(fn as { $holds?: boolean }).$holds ? await known(fn.$ref) : null;
    if (!applying?.applicable || !Array.isArray(value)) return null;

    const { reverse } = applying.holon.body;
    const drawn = applying.types.some(isComponentType);
    const back = async (item: Value): Promise<Value | undefined> => {
      if (drawn) return isDrawingOf(item, applying.holon.id) ? item.given[0] : undefined;
      return isRef(reverse) ? apply(reverse, [item]) : undefined;
    };

    const given = await Promise.all(value.map(back));
    if (given.some((item) => item === undefined)) return null;
    return expression(items, at, given as Value[], bound);
  }

  // The change get(holon, key) is walked back to: the holon, its body's key the value; or,
  // of its name, named so. What else a holon says of itself is no body's to change.
  async function set([holon, key]: unknown[], value: Value): Promise<Value> {
    if (!isRef(holon) || typeof key !== "string") return null;
    if (key !== "name") return changed(holon.$ref, { [key]: value }, key);
    if (typeof value !== "string" || !value) return null;

    const found = await known(holon.$ref);
    if (!found || found.use) return null;
    const { name } = found.holon;
    const named: Holon = { ...found.holon, name: value };
    return { holons: [named], says: `${name ?? holon.$ref} named ${value}`, at: {} } as unknown as Value;
  }

  // The change setting keys of a holon's body, the rest kept; none where it is a use, or
  // a key is its own.
  async function changed(of: string, keys: Rec, key?: string): Promise<Value> {
    const found = await known(of);
    if (!found || found.use || Object.keys(keys).some((key) => own.includes(key))) return null;

    const { id, instance, name, mould, body } = found.holon;
    const holon: Holon = {
      id,
      instance,
      ...(name !== undefined && { name }),
      ...(mould !== undefined && { mould }),
      body: { ...body, ...keys },
    };
    const says = `${key ?? Object.keys(keys).join(", ")} of ${name ?? id} set`;
    return { holons: [holon], says, at: {} } as unknown as Value;
  }

  return {
    // back(at, value, bound): the change that would make the drawing at at be given the
    // value, at the placeholder it fits, a placeholder a lambda bound read as what it was
    // bound to, or null where there is no way back.
    back: async ([at, value, bound]) => {
      if (!Array.isArray(at) || !at.every((id) => typeof id === "string")) return null;
      const proposed = value ?? null;
      const place = await fitting(at as string[], proposed);
      return place === null ? null : argument(at as string[], place, proposed, isRecord(bound ?? null) ? (bound as Rec) : {});
    },
  };
}

// A drawing as it leaves the engine, of the component given.
function isDrawingOf(value: Value, component: string): value is { given: Value[] } & Rec {
  const { $draw, given } = isRecord(value) ? (value as Rec) : {};
  return isRef($draw) && $draw.$ref === component && Array.isArray(given);
}

// An argument written as a placeholder a lambda bound, as what it was bound to; any other
// as it is written.
const boundTo = (written: unknown, bound: Rec): unknown =>
  isRef(written) && Object.hasOwn(bound, written.$ref) ? bound[written.$ref] : written;

// A value written as it is: no reference anywhere in it, so it gives itself.
function isLiteral(written: unknown): boolean {
  if (written === null || typeof written !== "object") return true;
  if (isRef(written)) return false;
  return Array.isArray(written)
    ? written.every(isLiteral)
    : isRecord(written) && Object.values(written).every(isLiteral);
}
