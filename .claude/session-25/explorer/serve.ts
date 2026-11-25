// The elevation explorer: a small server reading the elevation and the sessions through
// the engine here, every request asked anew, and a page to look upon them.
import { applying, found } from "/Users/jcwejman/git/glass/language/shipped.ts";
import { engineHere } from "/Users/jcwejman/git/glass/stores.ts";

const engine = await engineHere();
const glass = await found((read) => engine.read(read));

async function ask(text: string): Promise<any> {
  const parsed = await engine.read(applying(glass, "parse", text));
  if ("problem" in parsed) throw new Error(parsed.problem);
  const answer = await engine.read(parsed.value as any);
  if ("problem" in answer) throw new Error(answer.problem);
  return answer.value;
}

const labels = ["2","f-select","f-licence","f-web","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27"];

async function sessions() {
  const whole = await ask("whole(@author:Sessions)");
  const h = whole.holons;
  const root = h[whole.root];
  const cite: Record<string, any> = {};
  const list = root.body.sessions.map((r: any, i: number) => {
    const s = h[r.$ref];
    const label = labels[i] ?? String(i);
    const said = (s.body.said ?? []).map((u: any) => {
      const utt = h[u.$ref] ?? {};
      const c = { id: u.$ref, session: label, order: utt.body?.order, as: utt.body?.as };
      cite[u.$ref] = c;
      return c;
    });
    return { id: r.$ref, label, name: s.name, on: s.body.on, said };
  });
  return { list, cite };
}

async function elevation() {
  const whole = await ask("whole(@wiki:Elevation)");
  const h = whole.holons;
  const { list, cite } = await sessions();
  const node = (id: string): any => {
    const x = h[id];
    if (!x) return { id, missing: true };
    if ((x.types ?? []).includes("topic")) return { id, topic: x.name, holds: (x.body.holds ?? []).map((r: any) => node(r.$ref)) };
    return { id, says: x.body.says, status: x.body.status, work: x.body.work ?? null,
      ground: (x.body.ground ?? []).map((g: any) => cite[g.$ref] ?? { id: g.$ref, session: "?", order: "?" }) };
  };
  return { tree: node(whole.root), sessions: list.map(({ said, ...s }: any) => ({ ...s, count: said.length })) };
}

async function utterance(id: string) {
  const text = await ask(`text(@${id})`);
  return { id, text };
}

async function sessionOrder(label: string) {
  const { list } = await sessions();
  return list.find((s: any) => s.label === label) ?? null;
}

const page = Bun.file(import.meta.dir + "/index.html");
Bun.serve({
  port: 4340,
  async fetch(req) {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/api/elevation") return Response.json(await elevation());
      if (url.pathname === "/api/utterance") return Response.json(await utterance(url.searchParams.get("id")!));
      if (url.pathname === "/api/session") return Response.json(await sessionOrder(url.searchParams.get("label")!));
      return new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } });
    } catch (e) {
      return Response.json({ problem: String((e as Error).message) }, { status: 500 });
    }
  },
});
console.log("elevation explorer on http://127.0.0.1:4340");
