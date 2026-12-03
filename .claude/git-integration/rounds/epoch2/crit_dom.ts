import ts from "/Users/jcwejman/git/glass/node_modules/typescript/lib/typescript.js";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const isTest = (f: string) => /\.test\.tsx?$|\/bench\/|fixture/.test(f);
const files = execFileSync("git", ["ls-tree","-r","--name-only","HEAD"], {cwd: top}).toString().split("\n").filter(p => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules"));
const fset = new Set(files);
const strict = process.argv[2] === "strict";
const nodes: string[] = []; const idx = new Map<string,number>(); const edgesL: [string,string][] = [];
for (const p of files) {
  if (isTest(p)) continue;
  const text = require("fs").readFileSync(top+"/"+p,"utf8");
  const sf = ts.createSourceFile(p, text, ts.ScriptTarget.Latest, true, p.endsWith("x")?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const imported = new Map<string,string>(); const own = new Map<string,ts.Node>();
  for (const s of sf.statements) {
    if (ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text.startsWith(".") && s.importClause) {
      const f = join(p,"..",s.moduleSpecifier.text).replace(/^\.\//,""); if (!fset.has(f)) continue;
      const nb = s.importClause.namedBindings; if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) imported.set(e.name.text, f+"#"+(e.propertyName??e.name).text);
      if (s.importClause.name) imported.set(s.importClause.name.text, f+"#default");
    }
    const add = (n: string) => { const k = p+"#"+n; if (!idx.has(k)) { idx.set(k, nodes.length); nodes.push(k); } own.set(n, s); };
    if ((ts.isFunctionDeclaration(s)||ts.isClassDeclaration(s)) && s.name) add(s.name.text);
    else if (ts.isTypeAliasDeclaration(s)||ts.isInterfaceDeclaration(s)) add(s.name.text);
    else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) { if (ts.isIdentifier(d.name)) add(d.name.text); }
    else if (ts.isExportAssignment(s)) add("default");
  }
  for (const [name, s] of own) {
    if (!strict) {} 
    const found = new Set<string>();
    const walk = (n: ts.Node) => { if (ts.isIdentifier(n)) { const par: any = n.parent; const isProp = par && ((ts.isPropertyAccessExpression(par) && par.name===n) || (ts.isPropertyAssignment(par)&&par.name===n) || (ts.isPropertySignature(par)&&par.name===n) || (ts.isMethodDeclaration(par)&&par.name===n) || (ts.isPropertyDeclaration(par)&&par.name===n) || (ts.isJsxAttribute(par)&&par.name===n));
      if (!(strict && isProp)) { const t = n.text; if (t !== name && own.has(t)) found.add(p+"#"+t); else if (imported.has(t)) found.add(imported.get(t)!); } }
      n.forEachChild(walk); };
    s.forEachChild(walk);
    for (const f of found) edgesL.push([p+"#"+name, f]);
  }
}
const N = nodes.length; const succ:number[][] = nodes.map(()=>[]), pred:number[][] = nodes.map(()=>[]); let E=0;
for (const [a,b] of edgesL) { const x = idx.get(a)!, y = idx.get(b); if (y===undefined||x===y||succ[x].includes(y)) continue; succ[x].push(y); pred[y].push(x); E++; }
const R=N, S=[...succ.map(s=>[...s]),[]], P=[...pred.map(s=>[...s]),[]];
for (let i=0;i<N;i++) if (!pred[i].length) { S[R].push(i); P[i].push(R); }
const reach = () => { const seen=new Set([R]); const st=[R]; while(st.length){const v=st.pop()!; for(const w of S[v]) if(!seen.has(w)){seen.add(w);st.push(w);}} return seen; };
let seen=reach(); for (let i=0;i<N;i++) if(!seen.has(i)){S[R].push(i);P[i].push(R);seen=reach();}
const order:number[]=[]; const vis=new Set<number>(); const dfs=(v:number)=>{vis.add(v);for(const w of S[v]) if(!vis.has(w)) dfs(w); order.push(v);}; dfs(R);
const rpo=order.reverse(); const num=new Map(rpo.map((v,i)=>[v,i])); const idom=new Map([[R,R]]);
const inter=(a:number,b:number)=>{while(a!==b){while(num.get(a)!>num.get(b)!)a=idom.get(a)!;while(num.get(b)!>num.get(a)!)b=idom.get(b)!;}return a;};
let ch=true; while(ch){ch=false; for(const v of rpo){ if(v===R)continue; let nd:number|undefined; for(const p of P[v]) if(idom.has(p)) nd=nd===undefined?p:inter(p,nd); if(nd!==undefined&&idom.get(v)!==nd){idom.set(v,nd);ch=true;}}}
const top1=(f:string)=>f.split("/")[0]; let held=0, oF=0, oD=0; const dirEx:string[]=[]; const out:Record<string,string> = {};
for (let i=0;i<N;i++){const h=idom.get(i)!; out[nodes[i]] = h===R?"":nodes[h]; if(h===R)continue; held++; const fi=nodes[i].split("#")[0], fh=nodes[h].split("#")[0]; if(fi!==fh)oF++; if(top1(fi)!==top1(fh)){oD++; dirEx.push(nodes[i]+" <= "+nodes[h]);}}
console.log({strict, N, E, entries: pred.filter(p=>!p.length).length, held, top: N-held, otherFile:oF, otherDir:oD});
await Bun.write(strict?"crit_idom_strict.json":"crit_idom_loose.json", JSON.stringify(out));
if (strict) console.log(dirEx.join("\n"));
