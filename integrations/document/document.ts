// The document: a program holding the page's document in the field, serving a store of its
// own and consuming the engine. Its store holds one holon, page, saying how the page
// stands as a document:
//
//   theme  the theme the page is drawn with: each number it holds set on the page's root
//          in the unit its type's mould gives it, over the numbers the look is built with
//          (theme.css), set again whenever the theme changes and let go when it no longer
//          gives one;
//   asks   an expression whose answer is what the page asks, read live;
//   name   the site's name: the tab says what is asked, then the name, or the name alone.
//
// Change the holon and the page follows: another theme, or another title. It keeps only
// the present, as a buffer does, and lives as long as the page. Whoever sets glass up
// starts its store, mounts it and begins it (documentStore, begun), as any store is; the
// document then only follows the holon it is told of (documented).

import type { Answer, Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Ref, type Value } from "../../engine/read/values.ts";
import { applying, type Glass } from "../../language/shipped.ts";
import type { Store } from "../../stores/store.ts";
import type { Change } from "../../engine/commit/change.ts";
import { buffer } from "../../stores/buffer/buffer.ts";

// The variables a theme sets on the page: each number its body holds, by the key's name,
// in the unit its type's mould gives that key.
export function variablesOf(theme: Value, moulds: Value): Record<string, string> {
  const units = unitsOf(moulds);
  const numbers = Object.entries(recordOf(recordOf(theme).body)).filter(isNumber);

  return Object.fromEntries(numbers.map(([key, value]) => [`--${key}`, `${value}${units[key] ?? ""}`]));
}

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

// What the document is begun with.
export type Begun = { theme: Ref; asks: string; name: string };

// The store the document is kept in: the present alone, as a buffer keeps it, living as
// long as the page. Whoever sets glass up starts it and mounts it, as any store.
export const documentStore = (): Store => buffer();

// The change that begins the document, in the store mounted under the name given: its
// root, and the holon page, given what it is begun with, named apart from the root so an
// address finds it alone.
export function begun(name: string, glass: Glass, given: Begun): Change {
  return {
    holons: [
      {
        id: "~store",
        instance: [glass.store],
        name,
        body: { shape: { $ref: "~shape" }, contents: [{ $ref: "~document", $holds: true }] },
      },
      { id: "~document", instance: [], name: "page", body: { ...given } },
      { id: "~shape", instance: [glass.shape], name: `${name}'s own`, body: {} },
    ],
    says: "the document begun",
    into: name,
    at: {},
  };
}

// The document followed, by the read naming it: the page's root given the theme's
// numbers, the tab its title. The function returned lets it go.
export async function documented(
  engine: Pick<Engine, "read" | "subscribe">,
  glass: Glass,
  named: string,
  root: HTMLElement = document.documentElement,
): Promise<() => void> {
  // A read written as text, read once by the language.
  const parsed = async (text: string): Promise<Read> => {
    const answer = await engine.read(applying(glass, "parse", text));
    if (!("value" in answer)) throw new Error(answer.problem);
    return answer.value as unknown as Read;
  };
  const valued = (answer: Answer): Value => ("value" in answer ? (answer.value ?? null) : null);

  // What follows the document as it stands now, let go when it changes.
  let following: (() => void)[] = [];
  let set: string[] = [];
  const letGo = () => {
    for (const stop of following) stop();
    following = [];
  };

  // Each change follows anew; one overtaken by a newer change lets go of what it began.
  let turn = 0;
  async function follow(standing: Value) {
    const mine = ++turn;
    letGo();
    const keep = (stop: () => void) => (mine === turn ? following.push(stop) : stop());
    const body = isRecord(standing) && isRecord((standing as Record<string, Value>).body)
      ? ((standing as Record<string, Value>).body as Record<string, Value>)
      : {};
    const name = typeof body.name === "string" ? body.name : "";

    if (isRef(body.theme ?? null)) {
      const theme = body.theme as Ref;
      const asked = await parsed(`{holon: holon(@${theme.$ref}), moulds: map(get(@${theme.$ref}, "instance"), t => get(t, "mould"))}`);
      keep(
        await engine.subscribe(asked, (answer) => {
          const { holon = null, moulds = null } = (valued(answer) ?? {}) as { holon?: Value; moulds?: Value };
          const now = variablesOf(holon, moulds);
          for (const each of set) if (!(each in now)) root.style.removeProperty(each);
          for (const [each, value] of Object.entries(now)) root.style.setProperty(each, value);
          set = Object.keys(now);
        }),
      );
    }

    if (typeof body.asks === "string" && body.asks) {
      keep(
        await engine.subscribe(await parsed(body.asks), (answer) => {
          const asked = valued(answer);
          document.title = typeof asked === "string" && asked ? `${asked} · ${name}` : name;
        }),
      );
    } else document.title = name;
  }

  const stop = await engine.subscribe(await parsed(`holon(${named})`), (answer) => void follow(valued(answer)));
  return () => {
    stop();
    letGo();
  };
}
