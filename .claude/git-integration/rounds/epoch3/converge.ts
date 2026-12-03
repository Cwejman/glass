// Measures convergence: the same declaration written independently on two lines of descent.
// A birth is a change with no version before (not a move). Two births of one name are
// independent when neither commit is an ancestor of the other. For each, whether the body is
// alike (token Jaccard over the two versions), and whether the earlier one still stood.
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const F = await Bun.file(import.meta.dir + "/field3.json").json();
const parents = new Map<string, string[]>();
for (const l of execFileSync("git", ["rev-list", "--all", "--parents"], { cwd: top, maxBuffer: 1 << 26 }).toString().trim().split("\n")) { const [c, ...p] = l.split(" "); parents.set(c, p); }
const anc = new Map<string, Set<string>>();
const ancestors = (c: string): Set<string> => { if (anc.has(c)) return anc.get(c)!; const s = new Set<string>(); const st = [c]; while (st.length) { const x = st.pop()!; for (const p of parents.get(x) ?? []) if (!s.has(p)) { s.add(p); st.push(p); } } anc.set(c, s); return s; };
const related = (a: string, b: string) => a === b || ancestors(a).has(b) || ancestors(b).has(a);
const toks = (h: string | null) => new Set(((h && F.vtext[h] ? F.vtext[h].s + " " + F.vtext[h].b : "").match(/[A-Za-z_$][\w$]*|\S/g) ?? []));
const jac = (a: Set<string>, b: Set<string>) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i || 1); };
const births: { name: string; d: string; sha: string; h: string; on: string[]; when: string; subject: string; test: boolean }[] = [];
for (const c of F.commits) for (const x of c.changes) if (!x.b && x.a && !x.moved) { const name = x.d.split("#")[1].replace(/~\d+$/, ""); births.push({ name, d: x.d, sha: c.sha, h: x.a, on: c.on, when: c.when, subject: c.subject, test: /\.test\./.test(x.d) }); }
const byName = new Map<string, typeof births>(); for (const b of births) (byName.get(b.name) ?? byName.set(b.name, []).get(b.name)!).push(b);
const pairs: any[] = [];
let checked = 0;
for (const [name, bs] of byName) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
  const a = bs[i], b = bs[j]; checked++;
  if (related(a.sha, b.sha)) continue;
  pairs.push({ name, a: a.d, b: b.d, sa: a.sha.slice(0, 8), sb: b.sha.slice(0, 8), onA: a.on.filter((x: string) => !x.startsWith("backup/")).join(","), onB: b.on.filter((x: string) => !x.startsWith("backup/")).join(","), alike: +jac(toks(a.h), toks(b.h)).toFixed(2), test: a.test || b.test, samePath: a.d === b.d });
}
console.log("births", births.length, "names", byName.size, "same-name pairs checked", checked, "independent pairs", pairs.length);
const nontest = pairs.filter((p) => !p.test && p.name !== "default");
console.log("independent, outside tests, not default:", nontest.length, "distinct names", new Set(nontest.map((p) => p.name)).size);
console.log("of those at the same path:", nontest.filter((p) => p.samePath).length, "at different paths:", nontest.filter((p) => !p.samePath).length);
// Collapse cherry-picks: same path, body identical -> one change copied, not convergence.
const twins = nontest.filter((p) => !(p.samePath && p.alike === 1));
console.log("after removing identical copies at the same path (cherry-picks, rebases):", twins.length, "names", new Set(twins.map((p) => p.name)).size);
// Live: both tips on a live branch (committed since 2026-11-28) and neither on main.
const live = Object.entries(F.branches).filter(([b, v]: any) => v.when >= "2026-11-28" && !b.startsWith("backup/") && b !== "main").map(([b]) => b);
const onLive = (s: string) => s.split(",").some((x) => live.includes(x));
const mainHas = (s: string) => s.split(",").includes("main");
const liveTw = twins.filter((p) => (onLive(p.onA) || mainHas(p.onA)) && (onLive(p.onB) || mainHas(p.onB)) && !(mainHas(p.onA) && mainHas(p.onB)));
console.log("live pairs (each side on main or a live branch, not both on main):", liveTw.length);
for (const p of liveTw.sort((x, y) => y.alike - x.alike).slice(0, 60)) console.log(p.alike, p.name, "|", p.a, p.sa, "[" + p.onA + "]", "|", p.b, p.sb, "[" + p.onB + "]");
await Bun.write(import.meta.dir + "/converge.json", JSON.stringify({ pairs, twins, liveTw, live }));
