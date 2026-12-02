// What the moodboard draws, read from this repository: every TypeScript file's syntax tree at
// HEAD, its top-level declarations and which call which; and, through history, which commits
// changed which declarations, each change mapped onto the syntax tree of the version it made.
import ts from "typescript";
import { join } from "node:path";
import { git, historyOf, stateOf } from "../../../integrations/git/repository.ts";

const top = join(import.meta.dir, "../../..");
const code = (p: string) => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules");

type Decl = { name: string; kind: string; start: number; end: number; exported: boolean; says: string };
function declarations(path: string, text: string): { decls: Decl[]; source: ts.SourceFile } {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const line = (pos: number) => source.getLineAndCharacterOfPosition(pos).line + 1;
  const decls: Decl[] = [];
  for (const node of source.statements) {
    const exported = !!(ts.getCombinedModifierFlags(node as ts.Declaration) & ts.ModifierFlags.Export) || ts.isExportAssignment(node);
    const comments = (ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []).map((r) => text.slice(r.pos, r.end).replace(/^\/\/ ?/gm, "").replace(/^\/\*+|\*+\/$/g, "")).join(" ").replace(/\s+/g, " ").trim();
    const add = (name: string, kind: string) => decls.push({ name, kind, start: line(node.getStart()), end: line(node.getEnd()), exported, says: comments.slice(0, 280) });
    if (ts.isFunctionDeclaration(node) && node.name) add(node.name.text, "function");
    else if (ts.isClassDeclaration(node) && node.name) add(node.name.text, "class");
    else if (ts.isTypeAliasDeclaration(node)) add(node.name.text, "type");
    else if (ts.isInterfaceDeclaration(node)) add(node.name.text, "interface");
    else if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) { if (ts.isIdentifier(d.name)) add(d.name.text, d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)) ? "function" : "const"); }
    else if (ts.isExportAssignment(node)) add("default", "export");
  }
  return { decls, source };
}

// Which top-level names each declaration uses: identifiers within it naming a declaration of
// its own file, or one it imports, resolved to that file.
function uses(path: string, source: ts.SourceFile, decls: Decl[], files: Set<string>) {
  const imported = new Map<string, { file: string; name: string }>();
  for (const s of source.statements) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier) || !s.importClause) continue;
    const spec = s.moduleSpecifier.text; if (!spec.startsWith(".")) continue;
    const file = join(path, "..", spec).replace(/^\.\//, "");
    if (!files.has(file)) continue;
    const named = s.importClause.namedBindings;
    if (named && ts.isNamedImports(named)) for (const e of named.elements) imported.set(e.name.text, { file, name: (e.propertyName ?? e.name).text });
    if (s.importClause.name) imported.set(s.importClause.name.text, { file, name: "default" });
  }
  const own = new Set(decls.map((d) => d.name));
  const out: Record<string, string[]> = {};
  for (const node of source.statements) {
    const startLine = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    const decl = decls.find((d) => d.start === startLine); if (!decl) continue;
    const found = new Set<string>();
    const walk = (n: ts.Node) => { if (ts.isIdentifier(n)) { const t = n.text; if (t !== decl.name && own.has(t)) found.add(`${path}#${t}`); else if (imported.has(t)) { const i = imported.get(t)!; found.add(`${i.file}#${i.name}`); } } n.forEachChild(walk); };
    node.forEachChild(walk);
    out[decl.name] = [...found];
  }
  return out;
}

const state = await stateOf(top);
const files = (await git(top, ["ls-tree", "-r", "--name-only", state.head.commit!])).split("\n").filter(code);
const fileSet = new Set(files);
const head: Record<string, { decls: Decl[]; uses: Record<string, string[]>; lines: number }> = {};
for (const path of files) {
  const text = await Bun.file(join(top, path)).text().catch(() => "");
  const { decls, source } = declarations(path, text);
  head[path] = { decls, uses: uses(path, source, decls, fileSet), lines: text.split("\n").length };
}

// History: for each commit changing code, the declarations its hunks fall within, in the
// version it made (lines added or changed) and the one before (lines removed).
const history = (await historyOf(top)).filter((c) => c.paths.some(code)).slice(0, 220);
const show = async (rev: string, path: string) => git(top, ["show", `${rev}:${path}`]).catch(() => "");
const changes: { sha: string; when: string; subject: string; claude: boolean; parents: number; touched: { file: string; decl: string; added: number; removed: number }[]; stores: string[] }[] = [];
for (const c of history) {
  const parent = c.parents[0];
  const touched: Record<string, { file: string; decl: string; added: number; removed: number }> = {};
  for (const path of c.paths.filter(code)) {
    const diff = parent ? await git(top, ["diff", "-U0", "--no-renames", parent, c.sha, "--", path]) : "";
    const after = declarations(path, await show(c.sha, path)).decls;
    const before = parent ? declarations(path, await show(parent, path)).decls : [];
    const within = (ds: Decl[], l: number) => ds.find((d) => l >= d.start && l <= d.end)?.name ?? "(module)";
    for (const m of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const [os, oc, ns, nc] = [Number(m[1]), m[2] === undefined ? 1 : Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      for (let l = ns; l < ns + nc; l++) { const k = `${path}#${within(after, l)}`; (touched[k] ??= { file: path, decl: within(after, l), added: 0, removed: 0 }).added++; }
      for (let l = os; l < os + oc; l++) { const k = `${path}#${within(before, l)}`; (touched[k] ??= { file: path, decl: within(before, l), added: 0, removed: 0 }).removed++; }
    }
    if (!parent) for (const d of after) touched[`${path}#${d.name}`] = { file: path, decl: d.name, added: d.end - d.start + 1, removed: 0 };
  }
  const stores = [...new Set(c.paths.filter((p) => p.endsWith(".glass/head")).map((p) => p.replace(/\/?\.glass\/head$/, "").split("/").at(-1) || "glass"))];
  changes.push({ sha: c.sha, when: c.when, subject: c.message.split("\n")[0]!, claude: /Co-Authored-By: Claude/i.test(c.message), parents: c.parents.length, touched: Object.values(touched), stores });
}
const texts: Record<string, string> = {};
for (const p of ["integrations/git/git.ts", "integrations/git/repository.ts", "engine/engine.ts", "stores.ts", "wire/wire.ts", "stores/strata/strata.ts"]) texts[p] = await Bun.file(join(top, p)).text();
await Bun.write(join(import.meta.dir, "code.js"), "window.CODE = " + JSON.stringify({ head, changes, texts, branch: state.head.branch }) + ";");
console.log(files.length, "files,", Object.values(head).reduce((n, f) => n + f.decls.length, 0), "declarations,", changes.length, "commits");
