import ts from "/Users/jcwejman/git/glass/node_modules/typescript/lib/typescript.js";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const files = execFileSync("git", ["ls-tree","-r","--name-only","HEAD"], {cwd: top}).toString().split("\n").filter(p => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules"));
const fs = new Set(files);
let rel=0, unres=0, ns=0, reexp=0, sideOnly=0, propHits=0, idHits=0, dynImp=0; const unresEx:string[]=[];
for (const p of files) {
  const text = require("fs").readFileSync(top+"/"+p,"utf8");
  const sf = ts.createSourceFile(p, text, ts.ScriptTarget.Latest, true, p.endsWith("x")?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const own = new Set<string>();
  for (const s of sf.statements) {
    if (ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text.startsWith(".")) {
      rel++; const f = join(p,"..",s.moduleSpecifier.text).replace(/^\.\//,"");
      if (!fs.has(f)) { unres++; if (unresEx.length<8) unresEx.push(p+" -> "+s.moduleSpecifier.text); }
      const nb = s.importClause?.namedBindings; if (nb && ts.isNamespaceImport(nb)) ns++;
      if (!s.importClause) sideOnly++;
    }
    if (ts.isExportDeclaration(s) && s.moduleSpecifier) reexp++;
    if ((ts.isFunctionDeclaration(s)||ts.isClassDeclaration(s)) && s.name) own.add(s.name.text);
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) own.add(d.name.text);
  }
  const walk = (n: ts.Node) => { if (ts.isIdentifier(n) && own.has(n.text)) { const par = n.parent; if (par && (ts.isPropertyAccessExpression(par) && par.name===n || ts.isPropertyAssignment(par) && par.name===n || ts.isPropertySignature(par)&&par.name===n || ts.isMethodDeclaration(par)&&par.name===n)) propHits++; else idHits++; } if (ts.isCallExpression(n) && n.expression.kind===ts.SyntaxKind.ImportKeyword) dynImp++; n.forEachChild(walk); };
  walk(sf);
}
console.log({files: files.length, rel, unres, ns, reexp, sideOnly, propHits, idHits, dynImp}); console.log(unresEx.join("\n"));
