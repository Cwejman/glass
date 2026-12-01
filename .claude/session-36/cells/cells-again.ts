// cells written again, as two readers found: whether the author spoke it said once, as
// author, from the voice, where the drawing read it from how it was kept; the utterance
// itself given, so a press on its cell can name it; and a citation ended by a colon or a
// dash counted too. The function keeps its id; what its body held before goes.
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const { author } = await holonsHere("author");
const cells = author!.find((h) => h.name === "cells" && h.body.native === undefined && h.body.input)!;

const text = `(session, number) => [text(@Knowledge)] | map(known => session.said | map(u => [join([number, "/", u.order], "")] | map(cite => {utterance: u, number: cite, author: eq(u.voice, @"The author"), kept: u.as, at: u.at, paragraphs: u.flow | map(p => size(split(join(p.text, ""), ". "))), resolved: fold(u.flow | map(p => size(filter(p.text, r => r.typed))), 0, (a, b) => add(a, b)), cited: fold([")", ",", " ", ";", ".", "]", ":", "—", "–"] | map(d => add(size(split(known, join([cite, d], ""))), -1)), 0, (a, b) => add(a, b))}) | first)) | first`;

const engine = await engineHere({ writes: ["author"] });
const glass = await found((read) => engine.read(read));
const held = await engine.read(applying(glass, "whole", { $ref: cells.id }));
if (!("value" in held)) throw new Error(held.problem);
const before = Object.keys((held.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== cells.id);

const parsed = await engine.read(applying(glass, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~cells-$1"'),
) as Written[];
const fresh = written.find(({ id }) => id === "~cells-1")!;
const [given, cited] = (fresh.body.input as { $ref: string }[]).map(({ $ref }) => written.find(({ id }) => id === $ref)!);
const [oldGiven, oldCited] = (cells.body.input as { $ref: string }[]).map(({ $ref }) => author!.find(({ id }) => id === $ref)!);
given!.instance = oldGiven!.instance;
cited!.instance = oldCited!.instance;

const done = await engine.commit({
  says: "cells written again: whether the author spoke it, as author, from the voice; the utterance itself given; a citation ended by a colon or a dash counted",
  at: {},
  holons: [
    ...written.filter(({ id }) => id !== "~cells-1"),
    {
      ...cells,
      body: {
        ...fresh.body,
        says: "A session's characteristics, one record an utterance, to be drawn as cells: given the session and the number Knowledge cites it by, each utterance itself, its number as cited, whether the author spoke it, how it was kept, when, its paragraphs by how many sentences each says, how many of its words were resolved from what was typed, and how often Knowledge cites it as it stands.",
      },
    },
  ],
  gone: before,
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit(0);
