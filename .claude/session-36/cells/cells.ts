// cells, a function over the author's store: given a session and the number Knowledge cites
// it by, its characteristics, one record an utterance, for a session to be drawn as cells
// (.claude/session-36/airlock/CELLS.md). Each record: its number, as Knowledge cites it,
// 36/21; its voice; how it was kept, typed, spoken or answered; when, where kept; its
// paragraphs, each by how many sentences it says; how many of its words were resolved
// from what was typed; and how often Knowledge cites it, as it stands. Held by the
// author's statistics, beside the statistics it is one of.
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const { author, glass: shipped } = await holonsHere("author", "glass");
const session = author!.find((h) => h.name === "session" && h.mould)!;
const number = shipped!.find((h) => h.name === "number" && h.mould)!;
const statisticsType = author!.find((h) => h.name === "statistics" && h.mould)!;
const statistics = author!.find((h) => h.instance.includes(statisticsType.id))!;
if (author!.some((h) => h.name === "cells")) throw new Error("cells is already written");

const text = `(session, number) => [text(@Knowledge)] | map(known => session.said | map(u => [join([number, "/", u.order], "")] | map(cite => {number: cite, voice: u.voice, kept: u.as, at: u.at, paragraphs: u.flow | map(p => size(split(join(p.text, ""), ". "))), resolved: fold(u.flow | map(p => size(filter(p.text, r => r.typed))), 0, (a, b) => add(a, b)), cited: fold([")", ",", " ", ";", ".", "]"] | map(d => add(size(split(known, join([cite, d], ""))), -1)), 0, (a, b) => add(a, b))}) | first)) | first`;

const engine = await engineHere({ writes: ["author"] });
const glass = await found((read) => engine.read(read));
const parsed = await engine.read(applying(glass, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~cells-$1"'),
) as Written[];
const cells = written.find(({ id }) => id === "~cells-1")!;
const [given, cited] = (cells.body.input as { $ref: string }[]).map(({ $ref }) => written.find(({ id }) => id === $ref)!);
cells.name = "cells";
cells.body = {
  says: "A session's characteristics, one record an utterance, to be drawn as cells: given the session and the number Knowledge cites it by, each utterance's number as cited, its voice, how it was kept, when, its paragraphs by how many sentences each says, how many of its words were resolved from what was typed, and how often Knowledge cites it as it stands.",
  ...cells.body,
};
given!.instance = [session.id];
cited!.instance = [number.id];

const done = await engine.commit({
  says: "cells, a session's characteristics, one record an utterance, to be drawn as cells: its number as Knowledge cites it, voice, how it was kept, when, its paragraphs by sentences, words resolved, and how often Knowledge cites it",
  at: {},
  holons: [
    ...written,
    {
      ...statistics,
      body: { ...statistics.body, functions: [...((statistics.body.functions as unknown[]) ?? []), { $ref: cells.id, $holds: true }] },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 400));
process.exit(0);
