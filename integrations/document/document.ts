// The document: an integration projecting the page's document into the field, both ways.
// What it is it ships in its own store, the .glass beside it: its root, standing on glass;
// the types style and title; and their holons, which the document gives as it runs: style,
// each variable set on the document's root, by its name, each value as the web says it;
// and title, what the tab says.
//
// Running, it serves that same store, the same holons under the same ids and addresses,
// each as the document stands; not running, strata serves it as kept, so whatever depends
// on the document reads it alike either way. It is started by browser.ts, finding its
// store where it lies.
//
// The document is the one source of truth: a read reads it, and a change writes back to
// it, the variables given set on the root and those no longer given let go, the title
// given said by the tab. It never calls the engine.
//
// It keeps only the present, as a buffer does, and names every head it has had, so a
// change's at is checked.

import { canonical } from "../../stores/canonical.ts";
import { hashOf } from "../../stores/act.ts";
import { present } from "../../stores/buffer/buffer.ts";
import { refusals } from "../../stores/strata/refusals.ts";
import type { Act, Head, Holon, Reply, Store } from "../../stores/store.ts";

// What the document holds, each by its name: how it reads it, how a body is wrong for it,
// and how a body given is written back.
type Projected = {
  read(): Holon["body"];
  wrong(body: Holon["body"]): string | undefined;
  write(body: Holon["body"]): void;
};

function projections(page: Document, root: HTMLElement): Record<string, Projected> {
  const variables = () => [...root.style].filter((name) => name.startsWith("--"));
  return {
    style: {
      read: () => ({ variables: Object.fromEntries(variables().map((name) => [name, root.style.getPropertyValue(name)])) }),
      wrong({ variables }) {
        if (variables === null || typeof variables !== "object" || Array.isArray(variables))
          return "a style holds its variables";
        for (const [name, value] of Object.entries(variables))
          if (!name.startsWith("--") || typeof value !== "string") return "a style's variables are each a text";
      },
      write({ variables: given }) {
        const set = given as Record<string, string>;
        for (const name of variables()) if (!(name in set)) root.style.removeProperty(name);
        for (const [name, value] of Object.entries(set)) root.style.setProperty(name, value);
      },
    },
    title: {
      read: () => ({ text: page.title }),
      wrong: ({ text }) => (typeof text === "string" ? undefined : "a title holds its text"),
      write: ({ text }) => void (page.title = text as string),
    },
  };
}

// The document, started from its own store.
export async function documentStore(own: Store, page: Document = document): Promise<Store> {
  const projected = projections(page, page.documentElement);
  const holons = new Map((await shipped(own)).map((holon) => [holon.id, holon]));
  const kept = [...holons.values()].filter((holon) => holon.instance.length > 0 && holon.name! in projected);
  for (const name of Object.keys(projected))
    if (!kept.some((holon) => holon.name === name)) throw new Error(`the document's own store holds no ${name}`);
  // What projects a holon written, by its id.
  const projecting = (holon: Holon) => projected[kept.find(({ id }) => id === holon.id)?.name ?? ""];

  const had = new Map<string, Head>();
  const listeners = new Set<(head: Head | null) => void>();
  let head: Head | null = null;

  // The store moved to the document as it stands, named by the act that moved it.
  async function move(act: string) {
    for (const holon of kept) holons.set(holon.id, { ...holon, body: projected[holon.name!]!.read() });
    head = { act, commit: await hashOf(canonical({ act, before: head?.commit ?? null })) };
    had.set(act, head);
    for (const listener of listeners) listener(head);
  }

  const begun = hashOf(canonical(kept.map((holon) => projected[holon.name!]!.read()))).then(move);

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

  // A change writes back to the document what it gives each holon.
  async function offer(act: Act): Promise<Reply> {
    await begun;
    const refused = await refusals(act);
    if (refused.length) return { refused };
    if (had.has(act.hash)) return { accepted: had.get(act.hash)! };

    if (act.gone.length) return refusedFor("the document's holons are the document's, and are never taken out");
    for (const holon of act.holons) {
      const projection = projecting(holon);
      if (!projection) return refusedFor("the document holds only its style and its title");
      const wrong = projection.wrong(holon.body);
      if (wrong) return refusedFor(wrong);
    }
    if ((act.over?.commit ?? null) !== head?.commit) return { changed: head! };

    for (const holon of act.holons) projecting(holon)!.write(holon.body);
    await move(act.hash);
    return { accepted: head! };
  }

  async function subscribe(listener: (head: Head | null) => void) {
    await begun;
    listeners.add(listener);
    listener(head);
    return () => void listeners.delete(listener);
  }

  return { read, offer, subscribe };
}

const refusedFor = (says: string): Reply => ({ refused: [{ rule: "document", says }] });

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
