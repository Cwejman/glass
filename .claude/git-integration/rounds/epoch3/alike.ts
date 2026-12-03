// Births alike in body under any name: token-multiset similarity over signature and body.
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const F = await Bun.file(import.meta.dir + "/field3.json").json();
const parents = new Map<string, string[]>();
for (const l of execFileSync("git", ["rev-list", "--all", "--parents"], { cwd: top, maxBuffer: 1 << 26 }).toString().trim().split("\n")) { const [c, ...p] = l.split(" "); parents.set(c, p); }
const anc = new Map<string, Set<string>>();
const ancestors = (c: string) => { if (anc.has(c)) return anc.get(c)!; const s = new Set<string>(); const st = [c]; while (st.length) { const x = st.pop()!; for (const p of parents.get(x) ?? []) if (!s.has(p)) { s.add(p); st.push(p); } } anc.set(c, s); return s; };
const related = (a: string, b: string) => a === b || ancestors(a).has(b) || ancestors(b).has(a);
const B: any[] = [];
for (const c of F.commits) for (const x of c.changes) if (!x.b && x.a && !x.moved && !/\.test\./.test(x.d)) { const v = F.vtext[x.a]; if (v.k === "type") continue; const t = (v.b.match(/[A-Za-z_$][\w$]*|\d+|[^\s\w]/g) ?? []); if (t.length < 30) continue; const m = new Map<string, number>(); for (const k of t) m.set(k, (m.get(k) ?? 0) + 1); B.push({ d: x.d, sha: c.sha, on: c.on, m, n: t.length, when: c.when }); }
const sim = (a: Map<string, number>, b: Map<string, number>) => { let i = 0, u = 0; const ks = new Set([...a.keys(), ...b.keys()]); for (const k of ks) { const x = a.get(k) ?? 0, y = b.get(k) ?? 0; i += Math.min(x, y); u += Math.max(x, y); } return i / u; };
let n = 0; const hits: any[] = [];
for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.d === b.d) continue; if (Math.min(a.n, b.n) / Math.max(a.n, b.n) < 0.6) continue; n++; const s = sim(a.m, b.m); if (s < 0.75) continue; if (a.d.split("#")[1] === b.d.split("#")[1] && a.d.split("#")[0] !== b.d.split("#")[0] && s === 1) { /* moved across commits */ }
  hits.push({ s: +s.toFixed(2), a: a.d, b: b.d, ind: !related(a.sha, b.sha), sa: a.sha.slice(0, 8), sb: b.sha.slice(0, 8), onA: a.on.filter((x: string) => !x.startsWith("backup")).slice(0, 2).join(","), onB: b.on.filter((x: string) => !x.startsWith("backup")).slice(0, 2).join(",") }); }
console.log("births with a body of 30+ tokens", B.length, "pairs compared", n, "alike >= .75:", hits.length, "independent:", hits.filter(h => h.ind).length);
const live = (s: string) => s.length > 0;
for (const h of hits.filter(h => h.ind && h.a.split("#")[1] !== h.b.split("#")[1]).sort((x, y) => y.s - x.s).slice(0, 30)) console.log(h.s, h.a, h.sa, "[" + h.onA + "]", "|", h.b, h.sb, "[" + h.onB + "]");
console.log("-- same line of descent, different names, alike >= .9");
for (const h of hits.filter(h => !h.ind && h.s >= 0.9 && h.a.split("#")[1] !== h.b.split("#")[1]).slice(0, 15)) console.log(h.s, h.a, "|", h.b);
