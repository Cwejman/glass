// Places every session's brief from .claude/session-26/briefs/all/*.md into Knowledge's
// Sessions, newest first, through author/rewrite.ts: first each session's brief with its
// flow, then each one's matters beneath it. A brief file: `### Session N`, its paragraphs,
// then `#### title` per matter with paragraphs or `- ` bullets.
import { $ } from "bun";
const dir = ".claude/session-26/briefs/all/", tools = ".claude/session-26/tools/";
type Brief = { name: string; flow: any[]; parts: Brief[] };
const parse = (text: string): Brief => {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const top: Brief = { name: "", flow: [], parts: [] };
  let at = top;
  for (const b of blocks) {
    const h = b.match(/^(#{2,4})\s+(.*)$/);
    if (h && !b.includes("\n")) {
      if (h[1] === "####") { at = { name: h[2]!.trim(), flow: [], parts: [] }; top.parts.push(at); }
      else top.name = h[2]!.trim();
      continue;
    }
    if (/^- /.test(b)) at.flow.push({ list: b.split(/\n(?=- )/).map((l) => l.replace(/^- /, "").replace(/\n\s*/g, " ").trim()) });
    else at.flow.push(b.replace(/\n/g, " "));
  }
  return top;
};
const files = [...new Bun.Glob("*.md").scanSync(dir)].sort();
const briefs = await Promise.all(files.map(async (f) => parse(await Bun.file(dir + f).text())));
for (const b of briefs) if (!/^Session \d+$/.test(b.name) || !b.flow.length) throw new Error(`malformed: ${b.name || "?"}`);
const holon = async (q: string) => JSON.parse(await $`bun engine/ask.ts ${q} --json`.quiet().text());
const sessions = (await holon(`holon(@Knowledge/Sessions)`)).id as string;
const run = async (patch: any[], name: string) => { await Bun.write(tools + name, JSON.stringify(patch)); console.log((await $`bun author/rewrite.ts ${tools + name}`.quiet().text()).slice(-120)); };
// Each placed first, so the newest, placed last, stands first.
await run([...briefs.map((b) => ({ new: b.name, under: sessions, flow: b.flow })), { says: `Every session's brief placed in Knowledge's Sessions, newest first: ${briefs.map((b) => b.name.replace("Session ", "")).join(", ")}` }], "place-1.json");
const parts = (await holon(`holon(@Knowledge/Sessions)`)).body.parts as { $ref: string }[];
const byName = new Map<string, string>();
for (const p of parts) byName.set((await holon(`holon(@${p.$ref})`)).name, p.$ref);
const patch: any[] = [];
for (const b of briefs) for (const m of [...b.parts].reverse()) patch.push({ new: m.name, under: byName.get(b.name)!, flow: m.flow });
await run([...patch, { says: "Every session's brief given its matters beneath it" }], "place-2.json");
process.exit(0);
