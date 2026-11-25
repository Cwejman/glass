// One commit: Knowledge restored as the twenty-third session left it, the failed
// elevation let go from the present save its root, emptied, and the moulds of topic and
// statement written to the form of the twenty-sixth session (.claude/session-26/form.md).
// bun .claude/session-26/tools/restore.ts
import { holonsHere } from "../../../stores.ts";
import { commitOf } from "../../../author/field.ts";

const { then, changed, goneSince, newSince } = await Bun.file(".claude/session-26/tools/knowledge-then.json").json();
const { wiki } = await holonsHere("wiki");
const now = new Map(wiki!.map((h: any) => [h.id, h]));
const thenById = new Map((then as any[]).map((h) => [h.id, h]));

// The failed elevation: its root and all it holds.
const root = wiki!.find((h: any) => h.name === "Elevation" && h.instance.length && Array.isArray(h.body.holds))!;
const held = new Set<string>();
const walk = (id: string) => {
  if (held.has(id)) return;
  held.add(id);
  for (const r of (now.get(id)?.body.holds ?? []) as any[]) walk(r.$ref);
};
walk(root.id);
held.delete(root.id);

const statement = wiki!.find((h: any) => h.name === "statement" && h.mould)!;
const topic = wiki!.find((h: any) => h.name === "topic" && h.mould)!;

const statementType = {
  ...statement,
  body: {
    says: "A meaning lifted from what was said, named in its fewest words as a purpose rather than a claim; it stands in every topic that holds it. Its status is read by a session from the author's words, unratified until he has read it.",
  },
  mould: {
    says: { says: "Its one meaning, one sentence under the rule, a second only for its reason; as long as it must be to be true, and no longer.", shape: "string" },
    status: { says: "Where it stands, its last word: open, proposed (a session's, not taken up), leaning (the author's, with doubt), settled (the author's plain decision) or closed (let go or replaced).", shape: "string" },
    by: { says: "For settled or leaning, the author's own utterance that decides it as written; for closed, whatever caused it, an utterance, a statement or a commit.", shape: "ref", holds: false, optional: true },
    grounds: { says: "The utterances it rests on, in the order said; said again, it gains grounds, never a second statement.", shape: { list: "ref" }, holds: false },
    work: { says: "Only on something to build: todo, then done, done resting on the utterance where a session reported it built, saying it was done, not how.", shape: "string", optional: true },
  },
};
const topicType = {
  ...topic,
  body: { says: "What talk is about, by a short name: it holds statements and topics, and, where talk was about it, its spans; it claims nothing and has no status." },
  mould: {
    holds: { says: "Its statements and topics, in reading order.", shape: { list: "ref" }, holds: true },
    spans: { says: "Where talk was about it: each a use of between, a session and its first and last utterance, across any sessions.", shape: { list: "ref" }, holds: true, optional: true },
  },
};

// What the failed sessions took out comes back as new holons, under handles, since ids
// are the engine's to give; every reference to one is pointed at its handle.
let minted = 0;
const handle = new Map<string, string>((goneSince as string[]).map((id) => [id, `~${++minted}`]));
const rehandled = (value: any): any => {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(rehandled);
  if (typeof value.$ref === "string" && handle.has(value.$ref)) return { ...value, $ref: handle.get(value.$ref) };
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rehandled(v)]));
};
const restored = [...changed, ...goneSince].map((id: string) => {
  const h = thenById.get(id);
  return { ...h, id: handle.get(id) ?? id, body: rehandled(h.body) };
});
const emptied = { ...now.get(root.id), body: { ...now.get(root.id).body, holds: [] } };
const gone = [...new Set([...newSince, ...held])].filter((id) => !thenById.has(id));

console.log({ restored: restored.length, gone: gone.length });
console.log(await commitOf({
  holons: [...restored, emptied, statementType, topicType] as any,
  gone,
  into: "wiki",
  says: "Knowledge restored as the twenty-third session left it; the failed elevation let go, its root emptied to be drawn again; topic and statement given the form of the twenty-sixth session",
}));
process.exit(0);
