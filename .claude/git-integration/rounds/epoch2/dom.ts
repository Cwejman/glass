const src = await Bun.file("/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf/.claude/git-integration/moodboard/code.js").text();
const CODE = JSON.parse(src.replace(/^window.CODE = /, "").replace(/;\s*$/, ""));
const isTest = (f: string) => /\.test\.tsx?$|\/bench\/|fixture/.test(f);
const nodes: string[] = []; const idx = new Map<string, number>();
for (const [f, x] of Object.entries<any>(CODE.head)) { if (isTest(f)) continue; for (const d of x.decls) { const k = f + "#" + d.name; if (!idx.has(k)) { idx.set(k, nodes.length); nodes.push(k); } } }
const succ: number[][] = nodes.map(() => []); const pred: number[][] = nodes.map(() => []);
let edges = 0;
for (const [f, x] of Object.entries<any>(CODE.head)) { if (isTest(f)) continue; for (const [d, us] of Object.entries<string[]>(x.uses ?? {})) { const a = idx.get(f + "#" + d); if (a === undefined) continue; for (const u of us) { const b = idx.get(u); if (b === undefined || b === a) continue; if (!succ[a].includes(b)) { succ[a].push(b); pred[b].push(a); edges++; } } } }
const N = nodes.length; const R = N; // virtual root
const S = [...succ, []]; const P = [...pred, []];
for (let i = 0; i < N; i++) if (pred[i].length === 0) { S[R].push(i); P[i].push(R); }
// reach; add root edges for unreached (cycles)
const reach = () => { const seen = new Set<number>([R]); const st = [R]; while (st.length) { const v = st.pop()!; for (const w of S[v]) if (!seen.has(w)) { seen.add(w); st.push(w); } } return seen; };
let seen = reach(); for (let i = 0; i < N; i++) if (!seen.has(i)) { S[R].push(i); P[i].push(R); seen = reach(); }
// RPO
const order: number[] = []; const vis = new Set<number>(); const dfs = (v: number) => { vis.add(v); for (const w of S[v]) if (!vis.has(w)) dfs(w); order.push(v); }; dfs(R);
const rpo = order.reverse(); const num = new Map<number, number>(); rpo.forEach((v, i) => num.set(v, i));
const idom = new Map<number, number>([[R, R]]);
const inter = (a: number, b: number) => { while (a !== b) { while (num.get(a)! > num.get(b)!) a = idom.get(a)!; while (num.get(b)! > num.get(a)!) b = idom.get(b)!; } return a; };
let changed = true; while (changed) { changed = false; for (const v of rpo) { if (v === R) continue; let nd: number | undefined; for (const p of P[v]) if (idom.has(p)) nd = nd === undefined ? p : inter(p, nd); if (nd !== undefined && idom.get(v) !== nd) { idom.set(v, nd); changed = true; } } }
const top = (f: string) => f.split("/")[0];
let atRoot = 0, held = 0, otherFile = 0, otherDir = 0; const ex: string[] = []; const exDir: string[] = [];
for (let i = 0; i < N; i++) { const h = idom.get(i)!; if (h === R) { atRoot++; continue; } held++; const [fi] = nodes[i].split("#"); const [fh] = nodes[h].split("#"); if (fi !== fh) { otherFile++; if (ex.length < 12) ex.push(nodes[i] + "  <=  " + nodes[h]); } if (top(fi) !== top(fh)) { otherDir++; if (exDir.length < 25) exDir.push(nodes[i] + "  <=  " + nodes[h]); } }
const unused = pred.filter(p => p.length === 0).length;
const shared = pred.filter(p => p.length > 1).length;
console.log({ decls: N, edges, unusedAtHead: unused, usedByMany: shared, atRoot, held, heldInOtherFile: otherFile, heldInOtherTopDir: otherDir });
console.log(ex.join("\n")); console.log("--- other top dir"); console.log(exDir.join("\n"));
// subtree sizes
const kids: number[][] = Array.from({ length: N + 1 }, () => []); for (let i = 0; i < N; i++) kids[idom.get(i)!].push(i);
const size = (v: number): number => 1 + kids[v].reduce((s, k) => s + size(k), 0);
const tops = kids[R].map(k => [nodes[k], size(k)] as const).sort((a, b) => b[1] - a[1]);
console.log("top-level holders", tops.length, "largest:", tops.slice(0, 15));
// fold commits
const topOf = (i: number) => { while (idom.get(i)! !== R) i = idom.get(i)!; return i; };
const q = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return { n: s.length, med: s[Math.floor(s.length / 2)], p90: s[Math.floor(s.length * .9)], max: s.at(-1) }; };
const rows: any[] = [];
for (const c of CODE.changes) { const ds = c.touched.map((t: any) => idx.get(t.file + "#" + t.decl)).filter((x: any) => x !== undefined) as number[]; if (!ds.length) continue; const files = new Set(ds.map(d => nodes[d].split("#")[0])); const tps = new Set(ds.map(topOf)); rows.push({ d: ds.length, f: files.size, t: tps.size }); }
console.log("commits with resolvable decls", rows.length, "decls", q(rows.map(r => r.d)), "files", q(rows.map(r => r.f)), "top holders", q(rows.map(r => r.t)));
await Bun.write("dom.json", JSON.stringify({ nodes, idom: nodes.map((_, i) => { const h = idom.get(i)!; return h === R ? -1 : h; }), users: pred }));
