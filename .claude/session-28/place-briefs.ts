// Places the briefs of sessions 26 and 27 into Knowledge's Sessions, newest first,
// through author/rewrite.ts: each session's brief first, then its matters beneath it.
import { $ } from "bun";
const dir = ".claude/session-28/";
type Brief = { name: string; flow: any[]; parts: Brief[] };
const parse = (text: string): Brief => {
  const top: Brief = { name: "", flow: [], parts: [] };
  let at = top;
  for (const b of text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)) {
    const h = b.match(/^(#{3,4})\s+(.*)$/);
    if (h && !b.includes("\n")) {
      if (h[1] === "####") top.parts.push((at = { name: h[2]!.trim(), flow: [], parts: [] }));
      else top.name = h[2]!.trim();
      continue;
    }
    if (/^- /.test(b))
      at.flow.push({
        list: b.split(/\n(?=- )/).map((l) => l.replace(/^- /, "").replace(/\n\s*/g, " ").trim()),
      });
    else at.flow.push(b.replace(/\n/g, " "));
  }
  return top;
};
const briefs = await Promise.all(
  ["brief-26.md", "brief-27.md"].map(async (f) => parse(await Bun.file(dir + f).text())),
);
const holon = async (q: string) => JSON.parse(await $`bun engine/ask.ts ${q} --json`.quiet().text());
const sessions = "1M8E3RXDGRWN001";
const run = async (patch: any[], name: string) => {
  await Bun.write(dir + name, JSON.stringify(patch, null, 1));
  console.log((await $`bun author/rewrite.ts ${dir + name}`.quiet().text()).slice(-160));
};
await run(
  [
    ...briefs.map((b) => ({ new: b.name, under: sessions, flow: b.flow })),
    {
      says: "The briefs of the twenty-sixth and twenty-seventh sessions placed in Knowledge's Sessions, newest first",
    },
  ],
  "place-1.json",
);
const parts = (await holon(`holon(@${sessions})`)).body.parts as { $ref: string }[];
const byName = new Map<string, string>();
for (const p of parts.slice(0, 3)) byName.set((await holon(`holon(@${p.$ref})`)).name, p.$ref);
const patch: any[] = [];
for (const b of briefs)
  for (const m of [...b.parts].reverse())
    patch.push({ new: m.name, under: byName.get(b.name)!, flow: m.flow });
await run(
  [
    ...patch,
    { says: "The briefs of the twenty-sixth and twenty-seventh sessions given their matters beneath them" },
  ],
  "place-2.json",
);
process.exit(0);
