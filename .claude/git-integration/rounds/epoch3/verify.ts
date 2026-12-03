// Checks each sentence the sketch tells: "their common ancestor held neither" (name, kin), and
// "stood on main where this line left it" (stood), over every pair.
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const H = await Bun.file(import.meta.dir + "/heart3.json").json();
const show = (rev: string, f: string) => { try { return execFileSync("git", ["show", `${rev}:${f}`], { cwd: top, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch { return ""; } };
const has = (rev: string, d: string) => { const [f, n] = d.split("#"); return new RegExp(`^(export\\s+)?(async\\s+)?(function|const|let|var|type|interface|class|enum)\\s+${n.replace(/~\d+$/, "")}\\b`, "m").test(show(rev, f)); };
let ok = 0, bad: string[] = [];
for (const p of H.pairs) {
  const good = p.how === "stood" ? has(p.base, p.b.d) && !has(p.base, p.a.d) : !has(p.base, p.a.d) && !has(p.base, p.b.d);
  if (good) ok++; else bad.push(`${p.how} ${p.a.d} ~ ${p.b.d} base ${p.base.slice(0, 8)}`);
}
console.log("pairs", H.pairs.length, "true", ok); console.log(bad.join("\n"));
console.log("live:", H.live.join(", ")); console.log("named by a session record:", Object.entries(H.words).filter(([, v]: any) => v.length).map(([k]) => k).join(", "));
