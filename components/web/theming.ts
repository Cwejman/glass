// The theme on the web: a theme's numbers as variables, which the components' look draws
// with, in the web's units for the theme's own. A theme is no surface's; how it is shown
// here is the web realization's, and this is it.
//
// A component taking a theme, offered it from above, sets themeStyle on its own element:
// the theme's numbers stand there and on everything drawn within it, over the numbers the
// look is built with (theme.css). A component given none sets nothing.

import type { IO } from "../../chassis/web/chassis.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";

// A node a component keeps, set to the theme it is given now, or to none.
export function themeOn(node: HTMLElement, io: IO, theme: Value) {
  const style = themeStyle(io, theme);
  if (style) node.setAttribute("style", style);
  else node.removeAttribute("style");
}

// The style a component taking a theme sets on its own element, read as it renders; none
// where it takes no theme, or until the theme is read.
export function themeStyle(io: IO, theme: Value): string | undefined {
  if (!isRef(theme)) return undefined;
  const holon = io.read(q`holon(${theme})`);
  const moulds = io.read(q`map(get(${theme}, "instance"), t => get(t, "mould"))`);
  if (holon === undefined || moulds === undefined) return undefined;

  const set = Object.entries(variablesOf(holon, moulds));
  return set.length ? set.map(([name, value]) => `${name}: ${value}`).join("; ") : undefined;
}

// The variables a theme sets on the page: each number its body holds, by the key's name,
// in the web's unit for the kind its type's mould gives that key.
export function variablesOf(theme: Value, moulds: Value): Record<string, string> {
  const units = unitsOf(moulds);
  const numbers = Object.entries(recordOf(recordOf(theme).body)).filter(isNumber);

  return Object.fromEntries(numbers.map(([key, value]) => [`--${key}`, `${value}${onWeb(units[key])}`]));
}

// A theme's units are no surface's: a length, a size against the body's, a duration. The web
// says them as pixels, rems and seconds; a unit it does not know it says as it is.
const web: Record<string, string> = { length: "px", size: "rem", duration: "s" };
const onWeb = (unit: string | undefined) => (unit === undefined ? "" : (web[unit] ?? unit));

// The unit each key is given, by the moulds of a holon's types, where one says it.
function unitsOf(moulds: Value): Record<string, string> {
  const entries = (Array.isArray(moulds) ? moulds : []).flatMap((mould) => Object.entries(recordOf(mould)));

  return Object.fromEntries(
    entries.flatMap(([key, field]) => {
      const { unit } = recordOf(field);
      return typeof unit === "string" ? [[key, unit]] : [];
    }),
  );
}

// A value as a record, or an empty one where it is none.
const recordOf = (value: Value | undefined): Record<string, Value> =>
  value !== undefined && isRecord(value) ? (value as Record<string, Value>) : {};

const isNumber = (entry: [string, Value]): entry is [string, number] =>
  typeof entry[1] === "number" && Number.isFinite(entry[1]);
