// The document: a program holding the page's document in the field, serving a store of its
// own and consuming the engine. Its store holds one holon, document, saying how the page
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
// the present, as a buffer does, and lives as long as the page.

import type { Answer, Engine, Read } from "../../engine/engine.ts";
import { isRecord, isRef, type Ref, type Value } from "../../engine/read/values.ts";
import { applying, type Glass } from "../../language/shipped.ts";
import type { Store } from "../../stores/store.ts";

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

// What the document is begun with.
export type Begun = { theme: Ref; asks: string; name: string };

type Following = Pick<Engine, "read" | "subscribe" | "commit" | "mount">;

// The document begun in a store of its own, mounted as document, and followed: the page's
// root given the theme's numbers, the tab its title. The function returned lets it go.
export async function documented(
  engine: Following,
  glass: Glass,
  store: Store,
  begun: Begun,
  root: HTMLElement = document.documentElement,
): Promise<() => void> {
  await engine.mount("document", store, { write: true });
  const made = await engine.commit({
    holons: [
      { id: "~store", instance: [glass.store], name: "document", body: { shape: { $ref: "~shape" }, contents: [{ $ref: "~document", $holds: true }] } },
      { id: "~document", instance: [], name: "document", body: { ...begun } },
      { id: "~shape", instance: [glass.shape], name: "the document's own", body: {} },
    ],
    says: "the document begun",
    into: "document",
    at: {},
  } as never);
  if (!("ids" in made)) throw new Error(`the document could not be begun: ${JSON.stringify(made)}`);
  const id = (made.ids as Record<string, string>)["~document"]!;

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

  const stop = await engine.subscribe(await parsed(`holon(@${id})`), (answer) => void follow(valued(answer)));
  return () => {
    stop();
    letGo();
  };
}
