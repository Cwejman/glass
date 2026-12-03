import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const H = await Bun.file(import.meta.dir + "/heart3.json").json();
const F = await Bun.file(import.meta.dir + "/field3.json").json();
const when: Record<string, string> = {};
for (const s of Object.keys(H.subjects)) when[s] = execFileSync("git", ["log", "-1", "--format=%aI", s], { cwd: top }).toString().trim();
// Where each live line leaves main, and its tip, for the strands.
const strands: Record<string, any> = {};
for (const b of [...H.live, "main"]) { const tip = F.branches[b].tip; const base = b === "main" ? tip : execFileSync("git", ["merge-base", "main", b], { cwd: top }).toString().trim(); strands[b] = { tip, tipWhen: F.branches[b].when, base, baseWhen: execFileSync("git", ["log", "-1", "--format=%aI", base], { cwd: top }).toString().trim() }; }
// Pure functions a probe runs: each version transpiled from TypeScript, its types gone.
const tr = new Bun.Transpiler({ loader: "ts" });
const js: Record<string, string> = {};
for (const p of H.pairs) if (p.a.d.endsWith("#derivedId") && p.b.d.endsWith("#derivedId")) for (const h of [p.a.h, p.b.h]) { const v = F.vtext[h]; const text = v.t ?? (v.b ? v.s + " " + v.b : v.s); js[h] = tr.transformSync('const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";\n' + text.replace(/^export\s+/, "") + "\nglobalThis.__probe = derivedId;"); }
await Bun.write(top + "/.claude/git-integration/moodboard/heart3.js", "window.HEART = " + JSON.stringify({ ...H, when, strands, js }) + ";");
console.log("pairs", H.pairs.length);
