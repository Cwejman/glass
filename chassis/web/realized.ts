// The components realized on a surface, as the field says: each component whose holon
// names its code there, under realized, is drawn by that code's default export. Whoever
// starts the chassis says how code is loaded, the page from what was built, a test from
// the source, and which components the chassis draws for its own cases, by route.
//
// A component may be realized on a surface nested in this one instead, as a canvas within
// a page: whoever starts the chassis says, for each such surface, how what its code gives
// is hosted here (chassis/gl/gl.ts), and a component with no code here is drawn so.
//
// The code is named by its path from the repository's root, for now, until code is read
// through git.

import type { Engine } from "../../engine/engine.ts";
import { isRecord, isRef, type Value } from "../../engine/read/values.ts";
import { applying, found, type Glass } from "../../language/shipped.ts";
import type { Drawer, Realization } from "./chassis.ts";

// A component's code, by its path, loaded.
export type Load = (path: string) => Promise<Realization>;

// The components the chassis draws for its own cases: the one that chooses where several
// could draw a value, the one drawing what no component takes by a type of the field, and
// the one saying a problem in place of a drawing that failed.
export type Own = { choose: string; fallback: string; problem: string };

// The surfaces nested here, each by its name, as what its code gives is hosted here.
export type Nested = Record<string, (code: never) => Realization>;

export async function realizedOn(
  read: Engine["read"],
  glass: Glass,
  surface: string,
  load: Load,
  own: Own,
  nested: Nested = {},
): Promise<Pick<Drawer, "realized" | "names" | keyof Own>> {
  const asked = await read(
    applying(
      glass,
      "parse",
      `find(?c, [?c, "instance", @glass:interface/component])
        | map(c => {component: c, name: c.name, code: c.realized})`,
    ),
  );
  if (!("value" in asked)) throw new Error(asked.problem);
  const answer = await read(asked.value as never);
  if (!("value" in answer)) throw new Error(answer.problem);

  // Every component, by its id: what it is called, and its code here, or on a surface
  // nested here, where it has some.
  const each = (answer.value as { component: Value; name: string; code: Value }[]).flatMap(
    ({ component, name, code }) => {
      if (!isRef(component)) return [];
      const codes = isRecord(code) ? (code as Record<string, Value>) : {};
      const on = [surface, ...Object.keys(nested)].find((one) => typeof codes[one] === "string");
      return [{ id: component.$ref, name, on, code: on && (codes[on] as string) }];
    },
  );
  const coded = each.filter(({ code }) => code);
  const loaded = await Promise.all(
    coded.map(async ({ on, code }) => {
      const realization = await load(code!);
      return on === surface ? realization : nested[on!]!(realization as never);
    }),
  );

  return {
    realized: new Map(coded.map(({ id }, i) => [id, loaded[i]!])),
    names: new Map(each.map(({ id, name }) => [id, name])),
    ...(await found(read, own)),
  };
}
