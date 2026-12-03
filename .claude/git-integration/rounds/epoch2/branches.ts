import ts from "/Users/jcwejman/git/glass/node_modules/typescript/lib/typescript.js";
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const git = (a: string[]) => { try { return execFileSync("git", a, { cwd: top, maxBuffer: 1 << 28 }).toString(); } catch { return ""; } };
const code = (p: string) => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules") && !/\.test\./.test(p);
function decls(path: string, text: string) { const s = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS); const line = (p: number) => s.getLineAndCharacterOfPosition(p).line + 1; const out: any[] = []; for (const n of s.statements) { const add = (name: string) => out.push({ name, start: line(n.getStart()), end: line(n.getEnd()) }); if ((ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)) && n.name) add(n.name.text); else if (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)) add(n.name.text); else if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) { if (ts.isIdentifier(d.name)) add(d.name.text); } else if (ts.isExportAssignment(n)) add("default"); } return out; }
const branches = git(["for-each-ref", "--format=%(refname:short) %(committerdate:short)", "refs/heads"]).trim().split("\n").map(l => l.split(" ")).filter(([b, d]) => d >= "2026-11-28" && !b.startsWith("backup/") && b !== "main");
const result: Record<string, { files: Set<string>; decls: Set<string>; ahead: number }> = {};
for (const [b] of branches) {
  const base = git(["merge-base", "origin/main", b]).trim(); const ahead = Number(git(["rev-list", "--count", `origin/main..${b}`]).trim());
  if (!ahead) continue;
  const files = git(["diff", "--name-only", base, b]).split("\n").filter(code);
  const ds = new Set<string>();
  for (const f of files) { const diff = git(["diff", "-U0", base, b, "--", f]); const after = decls(f, git(["show", `${b}:${f}`])); const before = decls(f, git(["show", `${base}:${f}`]));
    for (const m of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) { const [os, oc, ns, nc] = [+m[1], m[2] === undefined ? 1 : +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
      for (let l = ns; l < ns + nc; l++) ds.add(f + "#" + (after.find(d => l >= d.start && l <= d.end)?.name ?? "(module)"));
      for (let l = os; l < os + oc; l++) ds.add(f + "#" + (before.find(d => l >= d.start && l <= d.end)?.name ?? "(module)")); } }
  result[b] = { files: new Set(files), decls: ds, ahead };
}
const names = Object.keys(result); console.log(names.map(n => `${n}: ahead ${result[n].ahead}, files ${result[n].files.size}, decls ${result[n].decls.size}`).join("\n"));
let fp = 0, dp = 0; const ex: string[] = [];
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = result[names[i]], b = result[names[j]]; const fo = [...a.files].filter(f => b.files.has(f)); const dov = [...a.decls].filter(d => b.decls.has(d) && !d.endsWith("(module)")); if (fo.length) fp++; if (dov.length) dp++; if (fo.length) ex.push(`${names[i]} x ${names[j]}: files ${fo.length} decls ${dov.length} ${dov.slice(0,6).join(" ")}`); }
console.log("pairs", names.length * (names.length - 1) / 2, "sharing a file", fp, "sharing a declaration", dp); console.log(ex.join("\n"));
await Bun.write("branches.json", JSON.stringify(Object.fromEntries(names.map(n => [n, { ahead: result[n].ahead, files: [...result[n].files], decls: [...result[n].decls] }]))));
