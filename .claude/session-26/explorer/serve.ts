// A small explorer of the elevation: a server asking the field through the engine here,
// anew on every load, and a page to look upon the sessions stretched out with their
// spans and grounds, and upon topics and statements apart.
// bun .claude/session-26/explorer/serve.ts, then http://127.0.0.1:4341
import { applying, found } from "../../../language/shipped.ts";
import { engineHere } from "../../../stores.ts";

const engine = await engineHere();
const glass = await found((read) => engine.read(read));

async function ask(text: string): Promise<any> {
  const parsed = await engine.read(applying(glass, "parse", text));
  if ("problem" in parsed) throw new Error(parsed.problem);
  const answer = await engine.read(parsed.value as any);
  if ("problem" in answer) throw new Error(answer.problem);
  return answer.value;
}

const ordinals = ["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth","twentieth"];
const numberOf = (name: string) => {
  const word = name.match(/^An? ([a-z-]+) session/)?.[1];
  if (!word) return undefined;
  const [ten, one] = word.split("-");
  if (one) return (ten === "twenty" ? 20 : 30) + ordinals.indexOf(one) + 1;
  return word === "twenty" ? 20 : word === "thirty" ? 30 : ordinals.indexOf(word) + 1 || undefined;
};

async function field() {
  const kept = await ask("whole(@author:Sessions)");
  const H = kept.holons;
  let last = "?";
  let forks = 0;
  const sessions = H[kept.root].body.sessions.map((r: any) => {
    const s = H[r.$ref];
    const n = numberOf(s.name ?? "");
    if (n) (last = String(n)), (forks = 0);
    const label = n ? String(n) : `${last}·f${++forks}`;
    const said = (s.body.said ?? []).map((u: any) => ({ id: u.$ref, order: H[u.$ref]?.body.order, as: H[u.$ref]?.body.as }));
    return { id: r.$ref, label, fork: !n, name: s.name, on: s.body.on, said };
  });
  const where: Record<string, { session: string; label: string; order: number; as: string }> = {};
  for (const s of sessions) for (const u of s.said) where[u.id] = { session: s.id, label: s.label, order: u.order, as: u.as };

  const elevation = await ask("whole(@wiki:Elevation)");
  const E = elevation.holons;
  const topics: any[] = [];
  const statements: Record<string, any> = {};
  const isType = (h: any, t: string) => (h?.types ?? []).includes(t);
  const walk = (id: string, path: string[], parent: string | null): string => {
    const t = E[id];
    const here = [...path, t.name];
    const topic = { id, name: t.name, path: here, parent, topics: [] as string[], statements: [] as string[],
      spans: (t.body.spans ?? []).map((r: any) => {
        const use = E[r.$ref];
        const [s, from, to] = use?.body.args ?? [];
        const session = sessions.find((x: any) => x.id === s?.$ref);
        return { session: s?.$ref, label: session?.label ?? "?", from, to };
      }) };
    topics.push(topic);
    for (const r of t.body.holds ?? []) {
      const h = E[r.$ref];
      if (isType(h, "topic")) topic.topics.push(walk(r.$ref, here, id));
      else if (isType(h, "statement")) {
        const st = (statements[r.$ref] ??= {
          id: r.$ref, name: h.name, says: h.body.says, status: h.body.status, work: h.body.work ?? null,
          by: h.body.by ? (where[h.body.by.$ref] ? { utterance: h.body.by.$ref, ...where[h.body.by.$ref] } : { statement: h.body.by.$ref }) : null,
          grounds: (h.body.grounds ?? []).map((g: any) => ({ utterance: g.$ref, ...(where[g.$ref] ?? { label: "?", order: "?" }) })),
          topics: [] as string[],
        });
        st.topics.push(id);
        topic.statements.push(r.$ref);
      }
    }
    return id;
  };
  const root = walk(elevation.root, [], null);
  return { sessions, topics, statements, root };
}

const page = Bun.file(import.meta.dir + "/index.html");
Bun.serve({
  port: 4341,
  async fetch(req) {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/api/field") return Response.json(await field());
      if (url.pathname === "/api/movements") {
        const dir = import.meta.dir + "/../movements/";
        const files = [...new Bun.Glob("*.json").scanSync(dir)].sort();
        const movements = (await Promise.all(files.map(async (f) => (await Bun.file(dir + f).json()).movements ?? []))).flat();
        return Response.json({ movements });
      }
      if (url.pathname === "/api/utterance") return Response.json({ text: await ask(`text(@${url.searchParams.get("id")})`) });
      return new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } });
    } catch (e) {
      return Response.json({ problem: String((e as Error).message) }, { status: 500 });
    }
  },
});
console.log("elevation explorer on http://127.0.0.1:4341");
