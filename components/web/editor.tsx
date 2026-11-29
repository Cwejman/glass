// A holon, to be edited where it is shown: what it is an instance of, and each of its
// fields under its key, the name first, each drawn by what draws it, a field given what
// the holon holds there, so what is edited is proposed back through it to the holon.
//
// It is given the holon and its fields, each a key and what draws it there, as a read
// opened over the holon makes them (site/editing.ts).

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Realization } from "../../chassis/web/chassis.ts";

export const editor: Realization = ([holon = null, fields = null, theme = null], io) => {
  const types = io.read(q`map(get(${holon}, "instance"), type => get(type, "name"))`);
  const each = Array.isArray(fields) ? fields.filter(isRecord) : [];
  return (
    <section class="editor" aria-label="This holon" style={themeStyle(io, theme)}>
      {Array.isArray(types) && types.length > 0 && (
        <p class="types">{types.filter((type): type is string => typeof type === "string").join(" · ")}</p>
      )}
      <dl>
        {each.map(({ key, value }, index) => [
          <dt>{String(key)}</dt>,
          <dd>{io.draw((value ?? null) as Value, index)}</dd>,
        ])}
      </dl>
    </section>
  );
};

export default editor;
