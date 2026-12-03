// Epoch 3's extract: every TypeScript declaration as a holon through time, over every branch.
// For each commit that is not a merge, each declaration it changed, with the version before
// (its first parent's) and after, each version kept whole and split into its words (leading
// comment), its signature and its body. At HEAD: each file's text, its declarations, and what
// each top-level name in it resolves to (its own declarations and what it imports), for go-to.
import ts from "/Users/jcwejman/git/glass/node_modules/typescript/lib/typescript.js";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, dirname, normalize } from "node:path";

const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const git = (a: string[]) => { try { return execFileSync("git", a, { cwd: top, maxBuffer: 1 << 28 }).toString(); } catch { return ""; } };
const code = (p: string) => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules");
const hash = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 12);

type V = { kind: string; text: string; words: string; sig: string; body: string; start: number; end: number; exported: boolean };
const vtext: Record<string, { k: string; w: string; s: string; b: string; t?: string }> = {};
const recon = (k: string, s: string, b: string) => (b ? s + " " + b : s);
const keep = (v: V) => { const h = hash(v.kind + "\0" + v.words + "\0" + v.sig + "\0" + v.body); if (!vtext[h]) { vtext[h] = { k: v.kind, w: v.words, s: v.sig, b: v.body }; if (recon(v.kind, v.sig, v.body) !== v.text) vtext[h].t = v.text; } return h; };

function parse(path: string, text: string) {
  const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const line = (p: number) => sf.getLineAndCharacterOfPosition(p).line + 1;
  const out = new Map<string, V>();
  const sl = (a: number, b: number) => text.slice(a, b).trim();
  for (const n of sf.statements) {
    const exported = !!(ts.getCombinedModifierFlags(n as any) & ts.ModifierFlags.Export) || ts.isExportAssignment(n);
    const words = (ts.getLeadingCommentRanges(text, n.getFullStart()) ?? []).map((r) => text.slice(r.pos, r.end)).join("\n");
    const s0 = n.getStart(), e0 = n.getEnd();
    const add = (name: string, kind: string, sig: string, body: string) => {
      let k = name; let i = 2; while (out.has(k)) k = `${name}~${i++}`;
      out.set(k, { kind, text: text.slice(s0, e0), words, sig, body, start: line(s0), end: line(e0), exported });
    };
    if (ts.isFunctionDeclaration(n) && n.name) add(n.name.text, "function", n.body ? sl(s0, n.body.getStart()) : sl(s0, e0), n.body ? n.body.getText() : "");
    else if (ts.isClassDeclaration(n) && n.name) {
      const open = text.indexOf("{", n.name.getEnd());
      const members = n.members.map((m: any) => m.body ? sl(m.getStart(), m.body.getStart()) : (m.initializer ? sl(m.getStart(), m.initializer.getStart()).replace(/=\s*$/, "") : m.getText()));
      add(n.name.text, "class", sl(s0, open) + " {\n  " + members.join("\n  ") + "\n}", n.members.map((m: any) => m.body?.getText() ?? m.initializer?.getText() ?? "").join("\n"));
    }
    else if (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isEnumDeclaration(n)) add(n.name.text, ts.isEnumDeclaration(n) ? "enum" : "type", sl(s0, e0), "");
    else if (ts.isVariableStatement(n)) {
      for (const d of n.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) continue;
        const init = d.initializer;
        const fn = init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init));
        const head = sl(s0, d.getStart()) + " ";
        if (fn) add(d.name.text, "function", head + sl(d.getStart(), (init as any).body.getStart()), (init as any).body.getText());
        else if (init) add(d.name.text, "const", head + sl(d.getStart(), init.getStart()).replace(/=\s*$/, "").trim(), init.getText());
        else add(d.name.text, "const", head + d.getText(), "");
      }
    }
    else if (ts.isExportAssignment(n)) add("default", "export", "export default", n.expression.getText());
  }
  return { decls: out, sf };
}

// What each top-level name in a file resolves to: its own declarations and its relative imports.
function links(path: string, sf: ts.SourceFile, own: Iterable<string>, files: Set<string>) {
  const m: Record<string, string> = {};
  for (const n of own) if (!n.includes("~")) m[n] = `${path}#${n}`;
  for (const s of sf.statements) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier) || !s.importClause) continue;
    const spec = s.moduleSpecifier.text; if (!spec.startsWith(".")) continue;
    const base = normalize(join(dirname(path), spec));
    const file = [base, base + ".ts", base + ".tsx", base + "/index.ts"].find((f) => files.has(f)); if (!file) continue;
    const nb = s.importClause.namedBindings;
    if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) m[e.name.text] = `${file}#${(e.propertyName ?? e.name).text}`;
    if (nb && ts.isNamespaceImport(nb)) m[nb.name.text] = `${file}#`;
    if (s.importClause.name) m[s.importClause.name.text] = `${file}#default`;
  }
  return m;
}

// HEAD.
const head = git(["rev-parse", "HEAD"]).trim();
const branchName = git(["rev-parse", "--abbrev-ref", "HEAD"]).trim();
const headFiles = git(["ls-tree", "-r", "--name-only", head]).split("\n").filter(code);
const headSet = new Set(headFiles);
const files: Record<string, { decls: [string, string, number, number, boolean][]; links: Record<string, string> }> = {};
const texts: Record<string, string> = {};
for (const p of headFiles) {
  const t = git(["show", `${head}:${p}`]);
  texts[p] = t;
  const { decls, sf } = parse(p, t);
  files[p] = { decls: [...decls].map(([n, v]) => [n, v.kind, v.start, v.end, v.exported]), links: links(p, sf, decls.keys(), headSet) };
}

// Branches and what each holds.
const refs = git(["for-each-ref", "--format=%(refname:short) %(objectname) %(committerdate:iso-strict)", "refs/heads"]).trim().split("\n").map((l) => l.split(" "));
const branches: Record<string, { tip: string; when: string; base: string; ahead: number }> = {};
const holds: Record<string, Set<string>> = {};
for (const [b, tip, when] of refs) {
  holds[b] = new Set(git(["rev-list", b]).trim().split("\n"));
  const base = b === "main" ? tip : git(["merge-base", "main", b]).trim();
  branches[b] = { tip, when, base, ahead: Number(git(["rev-list", "--count", `main..${b}`]).trim()) };
}

// Every commit on any branch that is not a merge and changes code, oldest first.
const log = git(["log", "--all", "--no-merges", "--topo-order", "--reverse", "--format=%H%x1f%P%x1f%aI%x1f%s%x1e"]).split("\x1e").map((r) => r.trim()).filter(Boolean);
type Change = { d: string; b: string | null; a: string | null; sig: boolean; body: boolean; words: boolean; moved?: string };
const commits: { sha: string; parent: string; when: string; subject: string; on: string[]; changes: Change[] }[] = [];
for (const r of log) {
  const [sha, parents, when, subject] = r.split("\x1f");
  const parent = parents.split(" ")[0] ?? "";
  const paths = (parent ? git(["diff-tree", "--no-commit-id", "-r", "--name-only", "--no-renames", parent, sha]) : git(["ls-tree", "-r", "--name-only", sha])).split("\n").filter(code);
  if (!paths.length) continue;
  const changes: Change[] = [];
  for (const p of paths) {
    const before = parent ? parse(p, git(["show", `${parent}:${p}`])).decls : new Map<string, V>();
    const after = parse(p, git(["show", `${sha}:${p}`])).decls;
    for (const name of new Set([...before.keys(), ...after.keys()])) {
      const x = before.get(name), y = after.get(name);
      const hb = x ? keep(x) : null, ha = y ? keep(y) : null;
      if (hb === ha) continue;
      changes.push({ d: `${p}#${name}`, b: hb, a: ha, sig: !x || !y || x.sig !== y.sig, body: !x || !y || x.body !== y.body, words: !x || !y || x.words !== y.words });
    }
  }
  // A declaration gone from one file and born in another in the same commit has moved.
  const gone = changes.filter((c) => !c.a), born = changes.filter((c) => !c.b);
  for (const g of born) { const n = g.d.split("#")[1]; const f = gone.find((x) => x.d.split("#")[1] === n); if (f) { g.moved = f.d; f.moved = g.d; } }
  if (!changes.length) continue;
  commits.push({ sha, parent, when, subject, on: Object.keys(holds).filter((b) => holds[b].has(sha)), changes });
}

const out = { head, branch: branchName, files, texts, vtext, commits, branches };
await Bun.write(join(import.meta.dir, "field3.json"), JSON.stringify(out));
const nd = new Set(commits.flatMap((c) => c.changes.map((x) => x.d)));
console.log(headFiles.length, "files at HEAD,", Object.values(files).reduce((n, f) => n + f.decls.length, 0), "declarations at HEAD;", commits.length, "commits;", nd.size, "declarations through time;", Object.keys(vtext).length, "versions");
