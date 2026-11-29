// What it is given, drawn with a theme's numbers set on the page: each number the theme
// gives, in the unit its type's mould gives that key, set as the look's variable of the
// same name on the page's root, so everything drawn, and every overlay above it, is drawn
// with it. A number the theme does not give keeps the look's own (chassis/web/look/
// tokens.css). It is set again whenever the theme changes, as it is read.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";

// The variables a theme sets, each a number in its unit, by its name.
export function variablesOf(theme: Value, moulds: Value): Record<string, string> {
  const units: Record<string, string> = {};
  for (const mould of Array.isArray(moulds) ? moulds : [])
    if (isRecord(mould))
      for (const [key, field] of Object.entries(mould as Record<string, Value>))
        if (isRecord(field) && typeof (field as Record<string, Value>).unit === "string")
          units[key] = (field as Record<string, Value>).unit as string;
  const held = isRecord(theme) ? (theme as Record<string, Value>).body : undefined;
  const body = isRecord(held ?? null) ? (held as Record<string, Value>) : {};
  return Object.fromEntries(
    Object.entries(body)
      .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]))
      .map(([key, value]) => [`--${key}`, `${value}${units[key] ?? ""}`]),
  );
}

export const themed: Realization = ([theme = null, content = null], io) => {
  const variables = variablesOf(
    io.read(q`holon(${theme})`) ?? null,
    io.read(q`map(get(${theme}, "instance"), type => get(type, "mould"))`) ?? null,
  );
  for (const [name, value] of Object.entries(variables)) document.documentElement.style.setProperty(name, value);
  return <div class="themed">{io.draw(content)}</div>;
};

export default themed;
