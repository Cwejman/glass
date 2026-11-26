// Writes one session's drawing into the elevation, as one commit through the engine:
// each topic found by its name under the topic named, or made; its spans as uses of
// between; each statement found by its name within its topic, or made, its grounds and
// by resolved to the utterances they name, "n/u" for the nth session, "@<id>/u" for a
// session or fork by its id.
// bun .claude/session-26/tools/draw.ts <drawing.json> [--dry]
import { holonsHere } from "../../../stores.ts";
import { commitOf } from "../../../author/field.ts";

type Drawn = { name: string; under?: string | null; spans?: string[]; statements?: Statement[] };
type Statement = { name: string; says: string; status: string; by?: string; grounds?: string[]; work?: string };

const [file, dry] = [process.argv[2]!, process.argv.includes("--dry")];
const drawing: { session: number; topics: Drawn[] } = await Bun.file(file).json();
const { wiki, author, glass } = await holonsHere("wiki", "author", "glass");
const byId = new Map([...wiki!, ...author!].map((h: any) => [h.id, h]));

const type = (holons: any[], name: string) => holons.find((h) => h.name === name && h.mould)!.id;
const [topicType, statementType, useType] = [type(wiki!, "topic"), type(wiki!, "statement"), type(glass!, "use")];
const between = author!.find((h: any) => h.name === "between")!.id;

// Sessions by their number, read from the ordinal their name opens with.
const ordinals = ["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth","twentieth"];
const tens: Record<string, number> = { twenty: 20, thirty: 30 };
const numberOf = (name: string) => {
  const word = name.match(/^An? ([a-z-]+) session/)?.[1];
  if (!word) return undefined;
  const [ten, one] = word.split("-");
  if (one) return tens[ten!]! + ordinals.indexOf(one) + 1;
  const n = tens[word] ?? ordinals.indexOf(word) + 1;
  return n || undefined;
};
const sessionType = type(author!, "session");
const sessions = new Map<number, any>();
for (const h of author!) if (h.instance.includes(sessionType) && numberOf(h.name ?? "")) sessions.set(numberOf(h.name)!, h);

const sessionOf = (key: string) => {
  const s = key.startsWith("@") ? byId.get(key.slice(1)) : sessions.get(Number(key));
  if (!s) throw new Error(`no session ${key}`);
  return s;
};
const utterance = (ground: string) => {
  const [key, u] = ground.split("/");
  const s = sessionOf(key!);
  const ref = s.body.said.map((r: any) => byId.get(r.$ref)).find((h: any) => h.body.order === Number(u));
  if (!ref) throw new Error(`no utterance ${ground}`);
  return { $ref: ref.id };
};

let minted = 0;
const mint = () => `~${++minted}`;
const written = new Map<string, any>();
const write = (h: any) => (written.set(h.id, h), h);
const current = (id: string) => written.get(id) ?? byId.get(id);

const root = wiki!.find((h: any) => h.name === "Elevation" && h.instance.includes(topicType))!;
const childNamed = (parent: any, name: string) =>
  (parent.body.holds ?? []).map((r: any) => current(r.$ref)).find((h: any) => h?.name === name);
const allTopics = () => {
  const out: any[] = [];
  const walk = (h: any) => { if (!h?.instance?.includes(topicType)) return; out.push(h); (h.body.holds ?? []).forEach((r: any) => walk(current(r.$ref))); };
  walk(current(root.id));
  return out;
};
const topicNamed = (name: string) => allTopics().find((h) => h.name === name);
const hold = (parent: any, child: any) =>
  write({ ...parent, body: { ...parent.body, holds: [...(parent.body.holds ?? []), { $ref: child.id, $holds: true }] } });

const spanOf = (text: string) => {
  const m = text.match(/^between\(@([0-9A-Z]+|\d+),\s*(\d+),\s*(\d+)\)$/);
  if (!m) throw new Error(`not a span: ${text}`);
  const session = /^\d+$/.test(m[1]!) ? sessions.get(Number(m[1])) : byId.get(m[1]!);
  if (!session) throw new Error(`no session in ${text}`);
  return write({ id: mint(), instance: [useType], body: { fn: { $ref: between }, args: [{ $ref: session.id }, Number(m[2]), Number(m[3])] } });
};

// Topics first, each placed, so statements and by may name any of them.
for (const t of drawing.topics) {
  const parent = t.under ? topicNamed(t.under) : current(root.id);
  if (!parent) throw new Error(`no topic ${t.under} to stand ${t.name} under`);
  let topic = childNamed(parent, t.name);
  if (!topic) {
    topic = write({ id: mint(), instance: [topicType], name: t.name, body: { holds: [] } });
    hold(current(parent.id), topic);
  }
  const spans = (t.spans ?? []).map(spanOf).map((u) => ({ $ref: u.id, $holds: true }));
  if (spans.length) write({ ...current(topic.id), body: { ...current(topic.id).body, spans: [...(current(topic.id).body.spans ?? []), ...spans] } });
}
const statementNamed = (name: string) => {
  for (const t of allTopics()) {
    const s = (t.body.holds ?? []).map((r: any) => current(r.$ref)).find((h: any) => h?.name === name && h.instance.includes(statementType));
    if (s) return s;
  }
};
for (const t of drawing.topics) {
  const topic = topicNamed(t.name)!;
  for (const s of t.statements ?? []) {
    const by = s.by ? (/\/\d+$/.test(s.by) ? utterance(s.by) : (() => { const o = statementNamed(s.by!); if (!o) throw new Error(`no ${s.by}`); return { $ref: o.id }; })()) : undefined;
    const grounds = (s.grounds ?? []).map(utterance);
    const kept = childNamed(current(topic.id), s.name);
    const body = { says: s.says, status: s.status, ...(by && { by }), grounds: [...(kept?.body.grounds ?? []), ...grounds].filter((g, i, all) => all.findIndex((o: any) => o.$ref === g.$ref) === i), ...(s.work && { work: s.work }) };
    if (kept) write({ ...kept, body });
    else hold(current(topic.id), write({ id: mint(), instance: [statementType], name: s.name, body }));
  }
}

const holons = [...written.values()];
console.log({ topics: holons.filter((h) => h.instance.includes(topicType)).length, statements: holons.filter((h) => h.instance.includes(statementType)).length, spans: holons.filter((h) => h.instance.includes(useType)).length });
if (!dry) console.log(await commitOf({ holons, into: "wiki", says: `The ${ordinals[drawing.session - 1] ?? drawing.session} session drawn into the elevation` }));
process.exit(0);
