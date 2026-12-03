import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const git = (a: string[]) => execFileSync("git", a, { cwd: top, maxBuffer: 1 << 28 }).toString();
const src = await Bun.file(top + "/.claude/git-integration/moodboard/code.js").text();
const CODE = JSON.parse(src.replace(/^window.CODE = /, "").replace(/;\s*$/, ""));
const isTest = (f: string) => /\.test\.tsx?$|\/bench\/|fixture/.test(f);
const files = Object.keys(CODE.head).filter(f => !isTest(f)).sort();
const fidx = new Map(files.map((f, i) => [f, i]));
const D: any[] = []; const idx = new Map<string, number>();
for (const f of files) for (const d of CODE.head[f].decls) { const k = f + "#" + d.name; if (idx.has(k)) continue; idx.set(k, D.length); D.push({ f: fidx.get(f), n: d.name, k: d.kind, s: d.start, e: d.end, x: d.exported ? 1 : 0, d: d.says, us: [] as number[], u: [] as number[], c: [] as number[], b: [] as number[] }); }
for (const f of files) for (const [d, us] of Object.entries<string[]>(CODE.head[f].uses ?? {})) { const a = idx.get(f + "#" + d); if (a === undefined) continue; for (const u of us) { const b = idx.get(u); if (b === undefined || b === a || D[a].us.includes(b)) continue; D[a].us.push(b); D[b].u.push(a); } }
// dominators with a virtual root
const N = D.length, R = N; const S: number[][] = D.map(x => [...x.us]); S.push([]); const P: number[][] = D.map(x => [...x.u]); P.push([]);
for (let i = 0; i < N; i++) if (!P[i].length) { S[R].push(i); P[i].push(R); }
const reach = () => { const seen = new Set([R]); const st = [R]; while (st.length) { const v = st.pop()!; for (const w of S[v]) if (!seen.has(w)) { seen.add(w); st.push(w); } } return seen; };
let seen = reach(); for (let i = 0; i < N; i++) if (!seen.has(i)) { S[R].push(i); P[i].push(R); seen = reach(); }
const order: number[] = []; const vis = new Set<number>(); const dfs = (v: number) => { vis.add(v); for (const w of S[v]) if (!vis.has(w)) dfs(w); order.push(v); }; dfs(R);
const rpo = order.reverse(); const num = new Map(rpo.map((v, i) => [v, i])); const idom = new Map([[R, R]]);
const inter = (a: number, b: number) => { while (a !== b) { while (num.get(a)! > num.get(b)!) a = idom.get(a)!; while (num.get(b)! > num.get(a)!) b = idom.get(b)!; } return a; };
let ch = true; while (ch) { ch = false; for (const v of rpo) { if (v === R) continue; let nd: number | undefined; for (const p of P[v]) if (idom.has(p)) nd = nd === undefined ? p : inter(p, nd); if (nd !== undefined && idom.get(v) !== nd) { idom.set(v, nd); ch = true; } } }
D.forEach((x, i) => { const h = idom.get(i)!; x.h = h === R ? -1 : h; });
// changes
const C: any[] = [];
for (const c of CODE.changes) { const t: any[] = []; const gone: string[] = []; for (const x of c.touched) { const i = idx.get(x.file + "#" + x.decl); if (i !== undefined) t.push([i, x.added, x.removed]); else if (!isTest(x.file)) gone.push(x.file + "#" + x.decl); } const ci = C.length; C.push({ sha: c.sha, w: c.when, s: c.subject, t, g: gone.length, cl: c.claude ? 1 : 0, st: c.stores }); for (const [i] of t) if (!D[i].c.includes(ci)) D[i].c.push(ci); }
// branches
const BR = await Bun.file("branches.json").json();
const sess: Record<string, string> = { "recreate/reading-at-depth": "Sessions 27 to 30 (their records name this branch)", "parameters/knob-and-being": "Session 31 (its record names this branch)", "components/estate": "Session 39 (its record names this branch)", "body/sounding": "Session 41 (named by its keeping commit; no record yet)", "claude/engine-programs-4b8478": "a session running now; no record yet", "claude/git-integration-54c8cf": "this session, the git session; no record yet", "stores/acts-as-holons": "no session record names it" };
const B = Object.entries<any>(BR).map(([name, b]) => { const tip = git(["log", "-1", "--format=%h%x09%ad%x09%s", "--date=short", name]).trim().split("\t"); const ds = (b.decls as string[]).map(k => idx.get(k)).filter((x): x is number => x !== undefined); const bi = 0; return { name, ahead: b.ahead, files: b.files.length, nd: b.decls.filter((k: string) => !k.endsWith("(module)")).length, tip: tip[0], when: tip[1], s: tip[2], sess: sess[name] ?? "", d: ds }; });
B.forEach((b, bi) => b.d.forEach((i: number) => D[i].b.push(bi)));
const texts = files.map(f => { try { return require("node:fs").readFileSync(top + "/" + f, "utf8"); } catch { return ""; } });
const head = git(["log", "-1", "--format=%h%x09%ad%x09%s", "--date=short"]).trim().split("\t");
const recent = git(["log", "-24", "--format=%h%x09%ad%x09%s", "--date=short"]).trim().split("\n").map(l => l.split("\t"));
const data = { files, texts, D, C, B, head, branch: "claude/git-integration-54c8cf", recent };
const tpl = await Bun.file("sketch.tpl.html").text();
await Bun.write(top + "/.claude/git-integration/moodboard/sketch.html", tpl.replace("/*DATA*/", () => "window.G = " + JSON.stringify(data).replace(/<\/script/g, "<\\/script") + ";"));
console.log("decls", N, "held", D.filter(x => x.h >= 0).length, "changes", C.length, "branches", B.length);
