// Heart 2 (unconformity) and heart 3 (the cut), measured.
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const F = await Bun.file(import.meta.dir + "/field3.json").json();
const g = (a: string[]) => execFileSync("git", a, { cwd: top, maxBuffer: 1 << 26 }).toString();
const parents = new Map<string, string[]>(); for (const l of g(["rev-list", "--all", "--parents"]).trim().split("\n")) { const [c, ...p] = l.split(" "); parents.set(c, p); }
const anc = new Map<string, Set<string>>(); const A = (c: string) => { if (anc.has(c)) return anc.get(c)!; const s = new Set<string>([c]); const st = [c]; while (st.length) { const x = st.pop()!; for (const p of parents.get(x) ?? []) if (!s.has(p)) { s.add(p); st.push(p); } } anc.set(c, s); return s; };
const headAnc = A(F.head);
const line = F.commits.filter((c: any) => headAnc.has(c.sha));
// last change of each declaration along HEAD's line
const last = new Map<string, any>(); const sigCh = new Map<string, any[]>();
for (const c of line) for (const x of c.changes) { if (x.a) last.set(x.d, c); if (x.b && x.a && x.sig) (sigCh.get(x.d) ?? sigCh.set(x.d, []).get(x.d)!).push(c); }
// uses at HEAD: identifiers in each decl's HEAD text resolved through the file's links
let n = 0, onU = 0; const counts: number[] = []; const ex: string[] = [];
for (const [p, f] of Object.entries<any>(F.files)) { if (/\.test\./.test(p)) continue; const lines = F.texts[p].split("\n");
  for (const [name, kind, s, e] of f.decls) { const id = `${p}#${name}`; const lc = last.get(id); if (!lc) continue; n++;
    const body = lines.slice(s - 1, e).join("\n"); const used = new Set<string>(); for (const t of body.match(/[A-Za-z_$][\w$]*/g) ?? []) if (t !== name && Object.hasOwn(f.links, t) && !f.links[t].endsWith("#")) used.add(f.links[t]);
    const since = [...used].filter((u) => (sigCh.get(u) ?? []).some((c) => !A(lc.sha).has(c.sha)));
    if (since.length) { onU++; counts.push(since.length); if (ex.length < 12) ex.push(`${id} (last ${lc.sha.slice(0, 8)} ${lc.when.slice(0, 10)}) stands on ${since.slice(0, 3).join(", ")}`); } } }
counts.sort((a, b) => a - b);
console.log("HEAD declarations outside tests with a version on HEAD's line:", n, "standing on a used declaration whose signature changed since they were last written:", onU, "median", counts[counts.length >> 1], "p90", counts[Math.floor(counts.length * 0.9)]);
console.log(ex.join("\n"));
// The cut: declarations removed on HEAD's line (not moved) and later born again under the same name.
const removed = new Map<string, any>(); let reborn = 0; const rex: string[] = [];
for (const c of line) for (const x of c.changes) { const nm = x.d.split("#")[1]; if (!x.a && !x.moved) removed.set(nm, { c, d: x.d }); else if (!x.b && x.a && !x.moved && removed.has(nm) && !/\.test\./.test(x.d) && nm !== "default") { reborn++; if (rex.length < 12) rex.push(`${nm}: cut from ${removed.get(nm).d} at ${removed.get(nm).c.sha.slice(0, 8)} ${removed.get(nm).c.when.slice(0, 10)}, born again as ${x.d} at ${c.sha.slice(0, 8)} ${c.when.slice(0, 10)}`); removed.delete(nm); } }
console.log("names cut on HEAD's line and later born again (outside tests):", reborn); console.log(rex.join("\n"));
// Births on branches never reached by main or HEAD.
const mainAnc = A(F.branches.main.tip); let unmerged = 0; const byB: Record<string, number> = {};
for (const c of F.commits) { if (mainAnc.has(c.sha) || headAnc.has(c.sha)) continue; for (const x of c.changes) if (!x.b && x.a && !/\.test\./.test(x.d)) { unmerged++; const b = c.on.filter((y: string) => !y.startsWith("backup"))[0] ?? c.on[0] ?? "(none)"; byB[b] = (byB[b] ?? 0) + 1; } }
console.log("declarations born on lines neither main nor HEAD hold:", unmerged, byB);
