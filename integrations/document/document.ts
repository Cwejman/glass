// The document: an integration projecting the page's document into the field, both ways.
// What it is it ships in its own store, the .glass beside it: its root, standing on glass;
// the type style; and the holon style, whose variables the document gives as it runs: each
// variable set on the document's root, by its name, each value as the web says it.
//
// Running, it serves that same store, the same holons under the same ids and addresses,
// style as the document stands; not running, strata serves it as kept, so whatever depends
// on the document reads it alike either way. It is started by browser.ts, finding its
// store where it lies.
//
// The document is the one source of truth: a read reads it, and a change writes back to
// it, the variables given set on the root, and those no longer given let go. It sets only
// variables, never another property, and it never calls the engine.
//
// It keeps only the present, as a buffer does, and names every head it has had, so a
// change's at is checked.

import { canonical } from "../../stores/canonical.ts";
import { hashOf } from "../../stores/act.ts";
import { present } from "../../stores/buffer/buffer.ts";
import { refusals } from "../../stores/strata/refusals.ts";
import type { Act, Head, Holon, Reply, Store } from "../../stores/store.ts";

// The document over its root, started from its own store.
export async function documentStore(own: Store, root: HTMLElement = document.documentElement): Promise<Store> {
  const holons = new Map((await shipped(own)).map((holon) => [holon.id, holon]));
  const style = [...holons.values()].find((holon) => holon.name === "style" && holon.instance.length > 0);
  if (!style) throw new Error("the document's own store holds no style");

  const had = new Map<string, Head>();
  const listeners = new Set<(head: Head | null) => void>();
  let head: Head | null = null;

  // The variables set on the root, as a style holds them.
  const projected = (): Holon["body"] => ({
    variables: Object.fromEntries(
      [...root.style].filter((name) => name.startsWith("--")).map((name) => [name, root.style.getPropertyValue(name)]),
    ),
  });

  // The store moved to the document as it stands, named by the act that moved it.
  async function move(act: string) {
    holons.set(style!.id, { ...style!, body: projected() });
    head = { act, commit: await hashOf(canonical({ act, before: head?.commit ?? null })) };
    had.set(act, head);
    for (const listener of listeners) listener(head);
  }

  const begun = hashOf(canonical(projected())).then(move);

  async function read(asked: Head, question: Parameters<Store["read"]>[1]) {
    await begun;
    if (had.get(asked.act)?.commit !== asked.commit) throw new Error(`a head the document never had: ${asked.commit}`);
    if ("act" in question)
      return lines(
        had.has(question.act) ? [{ act: question.act, ...(question.act !== head?.act && { kept: false }) }] : [],
      );
    if ("acts" in question) return lines([]);
    return present(holons, question);
  }

  // A change writes back to the document: the variables its style gives set on the root,
  // those it no longer gives let go.
  async function offer(act: Act): Promise<Reply> {
    await begun;
    const refused = await refusals(act);
    if (refused.length) return { refused };
    if (had.has(act.hash)) return { accepted: had.get(act.hash)! };

    const problem = unwritable(act);
    if (problem) return { refused: [{ rule: "document", says: problem }] };
    if ((act.over?.commit ?? null) !== head?.commit) return { changed: head! };

    const given = (act.holons.find((holon) => holon.id === style!.id)?.body.variables ?? {}) as Record<string, unknown>;
    for (const name of [...root.style]) if (name.startsWith("--") && !(name in given)) root.style.removeProperty(name);
    for (const [name, value] of Object.entries(given)) root.style.setProperty(name, String(value));

    await move(act.hash);
    return { accepted: head! };
  }

  // Why an act cannot be written back, or nothing where it can.
  function unwritable(act: Act): string | undefined {
    if (act.gone.length) return "the document's holons are the document's, and are never taken out";
    for (const { id, body } of act.holons) {
      if (id !== style!.id) return "the document holds only its style";
      const variables = body.variables;
      if (variables === null || typeof variables !== "object" || Array.isArray(variables))
        return "a style holds its variables";
      for (const [name, value] of Object.entries(variables))
        if (!name.startsWith("--") || typeof value !== "string") return "a style's variables are each a text";
    }
  }

  async function subscribe(listener: (head: Head | null) => void) {
    await begun;
    listeners.add(listener);
    listener(head);
    return () => void listeners.delete(listener);
  }

  return { read, offer, subscribe };
}

const encoder = new TextEncoder();
const lines = (all: unknown[]) => encoder.encode(all.map((line) => `${JSON.stringify(line)}\n`).join(""));

// Every holon a store of a few holons keeps, as it stands, each found by its name.
async function shipped(store: Store): Promise<Holon[]> {
  let head: Head | null = null;
  const stop = await store.subscribe((now) => void (head = now));
  stop();
  if (!head) throw new Error("the document's own store is empty");
  const named = linesOf(await store.read(head, { facts: { a: "name" } })) as { e: string }[];
  return linesOf(await store.read(head, { holons: [...new Set(named.map(({ e }) => e))] })) as Holon[];
}

const decoder = new TextDecoder();
const linesOf = (bytes: Uint8Array) =>
  decoder
    .decode(bytes)
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
