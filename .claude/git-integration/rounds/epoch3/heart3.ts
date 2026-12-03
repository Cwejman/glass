// The heart, derived: the same trait arising on lines that did not share it.
// Three ways a declaration born on a live line is found again elsewhere:
//   name  — born under the same name on another line, neither birth an ancestor of the other;
//   kin   — it uses a declaration that is itself an identical twin (a copied constant), and the
//           declaration on the other side uses the other copy;
//   stood — it is alike (token multiset ≥ .6, 12+ tokens) to a declaration that already stood,
//           under another name or path, where its line left main: written again, not reused.
// Each pair carries its common ancestor, where neither existed, and both births' words.
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const F = await Bun.file(import.meta.dir + "/field3.json").json();
const S: [string, string, string | null][] = await Bun.file(import.meta.dir + "/sessions.json").json();
const g = (a: string[]) => execFileSync("git", a, { cwd: top, maxBuffer: 1 << 26 }).toString().trim();
const parents = new Map<string, string[]>(); for (const l of g(["rev-list", "--all", "--parents"]).split("\n")) { const [c, ...p] = l.split(" "); parents.set(c, p); }
const anc = new Map<string, Set<string>>(); const A = (c: string) => { if (anc.has(c)) return anc.get(c)!; const s = new Set<string>([c]); const st = [c]; while (st.length) { const x = st.pop()!; for (const p of parents.get(x) ?? []) if (!s.has(p)) { s.add(p); st.push(p); } } anc.set(c, s); return s; };
const related = (a: string, b: string) => A(a).has(b) || A(b).has(a);
const live = Object.entries<any>(F.branches).filter(([b, v]) => v.when >= "2026-11-28" && !b.startsWith("backup/") && b !== "main").map(([b]) => b);
const mainSet = A(F.branches.main.tip);
const lineOf = (c: any) => c.on.filter((b: string) => live.includes(b) && !mainSet.has(c.sha)).sort((x: string, y: string) => F.branches[x].when < F.branches[y].when ? -1 : 1)[0] ?? (mainSet.has(c.sha) ? "main" : null);
const bag = (h: string) => { const v = F.vtext[h]; const t = ((v.s + " " + v.b).match(/[A-Za-z_$][\w$]*|\d+|[^\s\w]/g) ?? []); const m = new Map<string, number>(); for (const k of t) m.set(k, (m.get(k) ?? 0) + 1); return { m, n: t.length }; };
const sim = (a: Map<string, number>, b: Map<string, number>) => { let i = 0, u = 0; for (const k of new Set([...a.keys(), ...b.keys()])) { const x = a.get(k) ?? 0, y = b.get(k) ?? 0; i += Math.min(x, y); u += Math.max(x, y); } return u ? i / u : 0; };
const base = (a: string, b: string) => g(["merge-base", a, b]);

type Birth = { d: string; sha: string; h: string; line: string | null; when: string };
const births: Birth[] = [];
for (const c of F.commits) for (const x of c.changes) if (!x.b && x.a && !x.moved && !/\.test\./.test(x.d) && !x.d.endsWith("#default")) births.push({ d: x.d, sha: c.sha, h: x.a, line: lineOf(c), when: c.when });
const onLive = (b: Birth) => b.line !== null;
const nm = (d: string) => d.split("#")[1].replace(/~\d+$/, "");
const pairs: any[] = []; const seen = new Set<string>();
const add = (how: string, a: Birth, b: Birth, extra: any = {}) => {
  const k = [a.d, a.sha, b.d, b.sha].join("|"); const k2 = [b.d, b.sha, a.d, a.sha].join("|"); if (seen.has(k) || seen.has(k2)) return; seen.add(k);
  const ba = bag(a.h), bb = bag(b.h);
  pairs.push({ how, a: { d: a.d, sha: a.sha, h: a.h, line: a.line, when: a.when }, b: { d: b.d, sha: b.sha, h: b.h, line: b.line, when: b.when }, alike: +sim(ba.m, bb.m).toFixed(2), same: F.vtext[a.h].s + F.vtext[a.h].b === F.vtext[b.h].s + F.vtext[b.h].b, base: base(a.sha, b.sha), ...extra });
};
// name
const byName = new Map<string, Birth[]>(); for (const b of births) (byName.get(nm(b.d)) ?? byName.set(nm(b.d), []).get(nm(b.d))!).push(b);
let nameChecked = 0;
for (const bs of byName.values()) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
  const a = bs[i], b = bs[j]; if (!onLive(a) || !onLive(b) || (a.line === "main" && b.line === "main")) continue; nameChecked++;
  if (related(a.sha, b.sha)) continue;
  if (a.d === b.d && F.vtext[a.h].s + F.vtext[a.h].b === F.vtext[b.h].s + F.vtext[b.h].b) continue; // the same change copied (cherry-pick, rebase)
  add("name", a, b);
}
// kin: users of identical twin constants
const usesIn = (b: Birth, name: string) => births.filter((x) => x.sha === b.sha && x.d.split("#")[0] === b.d.split("#")[0] && x.d !== b.d && new RegExp(`\\b${name}\\b`).test(F.vtext[x.h].b + F.vtext[x.h].s));
for (const p of [...pairs]) if (p.same) {
  const A1 = births.find((x) => x.d === p.a.d && x.sha === p.a.sha)!, B1 = births.find((x) => x.d === p.b.d && x.sha === p.b.sha)!;
  for (const ua of usesIn(A1, nm(A1.d))) for (const ub of usesIn(B1, nm(B1.d))) if (sim(bag(ua.h).m, bag(ub.h).m) >= 0.4) add("kin", ua, ub, { through: nm(A1.d) });
}
// stood: alike to a declaration standing at its line's base under another name or path
const lastBefore = (id: string, at: Set<string>) => { let h: string | null = null; for (const c of F.commits) if (at.has(c.sha)) for (const x of c.changes) if (x.d === id) h = x.a; return h; };
const allIds = [...new Set(F.commits.flatMap((c: any) => c.changes.map((x: any) => x.d)))].filter((d: any) => !/\.test\./.test(d)) as string[];
const standing = new Map<string, { id: string; h: string; m: Map<string, number>; n: number }[]>();
let stoodChecked = 0;
for (const b of births) {
  if (!b.line || b.line === "main") continue;
  const bs = base(b.sha, F.branches.main.tip);
  if (!standing.has(bs)) { const at = A(bs); standing.set(bs, allIds.map((id) => ({ id, h: lastBefore(id, at)! })).filter((x) => x.h).map((x) => ({ ...x, ...bag(x.h) })).filter((x) => x.n >= 12)); }
  const me = bag(b.h); if (me.n < 16 || F.vtext[b.h].k === "type") continue;
  for (const s of standing.get(bs)!) {
    if (s.id === b.d || nm(s.id) === nm(b.d)) continue; if (Math.min(s.n, me.n) / Math.max(s.n, me.n) < 0.5) continue; stoodChecked++;
    const v = sim(me.m, s.m); if (v < 0.85 || F.vtext[s.h].k === "type") continue;
    // the standing one must still stand at the birth (not moved into this one)
    if (F.commits.find((c: any) => c.sha === b.sha).changes.some((x: any) => x.d === s.id && !x.a)) continue;
    pairs.push({ how: "stood", a: { d: b.d, sha: b.sha, h: b.h, line: b.line, when: b.when }, b: { d: s.id, sha: bs, h: s.h, line: "main", when: "" }, alike: +v.toFixed(2), same: false, base: bs });
  }
}
// sessions naming a branch as where they ran (in their record's prose), and Knowledge naming a file
const words: Record<string, string[]> = {};
for (const b of [...live, "main"]) words[b] = b === "main" ? [] : S.filter((s) => (s[2] ?? "").includes(b)).map((s) => s[0]);
const K = (await Bun.file(import.meta.dir + "/knowledge.txt").text()).split("\n");
const know: Record<string, string[]> = {};
for (const p of pairs) for (const side of [p.a, p.b]) { const f = side.d.split("#")[0]; if (know[f]) continue; know[f] = K.filter((l) => l.includes("`" + f + "`")).map((l) => l.slice(0, 600)); }
const subjects: Record<string, string> = {}; for (const p of pairs) for (const s of [p.a.sha, p.b.sha, p.base]) subjects[s] = g(["log", "-1", "--format=%s", s]);
const byHow = (h: string) => pairs.filter((p) => p.how === h).length;
console.log("live lines", live.length, "| name pairs checked", nameChecked, "independent and not copies", byHow("name"), "| kin", byHow("kin"), "| stood: compared", stoodChecked, "alike >= .85", byHow("stood"));
for (const p of pairs) console.log(p.how, p.alike, p.same ? "same" : "", p.a.d, `[${p.a.line}]`, "~", p.b.d, `[${p.b.line}]`, p.through ?? "");
await Bun.write(import.meta.dir + "/heart3.json", JSON.stringify({ pairs, words, know, subjects, live }));
