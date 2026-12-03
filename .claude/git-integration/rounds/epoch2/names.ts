const src = await Bun.file("/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf/.claude/git-integration/moodboard/code.js").text();
const CODE = JSON.parse(src.replace(/^window.CODE = /, "").replace(/;\s*$/, ""));
const K = (await Bun.file("knowledge.txt").text()).split(/\n\s*\n/).map(s => s.trim()).filter(p => p && !p.startsWith("#"));
const S = await Bun.file("sessions.txt").text();
const utt: { s: number; n: number; text: string }[] = [];
let sess = 0; const ord = ["fifth","second","","","","third","fourth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth"];
let cur: any = null;
for (const line of S.split("\n")) {
  const m1 = line.match(/^# (.*)\(session\)/); if (m1) { cur = null; sess++; continue; }
  const m2 = line.match(/^## (\d+)\. (typed|spoken) \(utterance\)/); if (m2) { cur = { s: sess, n: +m2[1], text: "" }; utt.push(cur); continue; }
  if (line.startsWith("## ") || line.startsWith("### ")) { cur = null; continue; }
  if (cur) cur.text += line + "\n";
}
const decls: { file: string; name: string; kind: string; exported: boolean; says: string }[] = [];
for (const [file, f] of Object.entries<any>(CODE.head)) for (const d of f.decls) decls.push({ file, ...d });
const byName: Record<string, number> = {}; for (const d of decls) byName[d.name] = (byName[d.name] ?? 0) + 1;
console.log("files", Object.keys(CODE.head).length, "decls", decls.length, "unique names", decls.filter(d => byName[d.name] === 1).length, "with says", decls.filter(d=>d.says).length, "exported", decls.filter(d=>d.exported).length, "exported with says", decls.filter(d=>d.exported && d.says).length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// backticked mentions in Knowledge
let named = 0; const fan: number[] = []; const hits: any[] = [];
for (const d of decls) {
  const re = new RegExp("`[^`]*\\b" + esc(d.name) + "\\b[^`]*`");
  const ps = K.filter(p => re.test(p));
  if (ps.length) { named++; fan.push(ps.length); hits.push([d.file + "#" + d.name, ps.length]); }
}
const q = (xs: number[]) => { const s = [...xs].sort((a,b)=>a-b); return { n: s.length, med: s[Math.floor(s.length/2)], p90: s[Math.floor(s.length*.9)], max: s.at(-1) }; };
console.log("Knowledge paragraphs", K.length, "| decls named in backticks", named, q(fan));
console.log(hits.sort((a,b)=>b[1]-a[1]).slice(0,12));
// file paths in Knowledge
const files = Object.keys(CODE.head);
const fileHits = files.map(f => [f, K.filter(p => p.includes(f)).length] as const).filter(x => x[1] > 0);
console.log("files named by path in Knowledge", fileHits.length, "of", files.length, q(fileHits.map(x=>x[1])));
// utterances naming files or unique decls (exported, unique, len>=6)
const cand = decls.filter(d => byName[d.name] === 1 && d.name.length >= 6 && /[A-Z_]|^[a-z]+[A-Z]/.test(d.name) );
const uFile = utt.filter(u => files.some(f => u.text.includes(f.split("/").pop()!)));
const uDecl = utt.filter(u => cand.some(d => new RegExp("\\b" + esc(d.name) + "\\b").test(u.text)));
console.log("author utterances", utt.length, "naming a code file", uFile.length, "naming a distinctive decl", uDecl.length);
// commit subjects naming a touched decl
let subj = 0, subjAny = 0; const ch = CODE.changes;
for (const c of ch) { const t = c.touched.filter((x: any) => x.decl !== "(module)"); const hit = t.filter((x: any) => x.decl.length >= 4 && new RegExp("\\b" + esc(x.decl) + "\\b").test(c.subject)); if (hit.length) subj++; }
console.log("commits (code.js)", ch.length, "whose subject names a declaration it touched", subj);
const tq = q(ch.map((c: any) => c.touched.length)); console.log("decls touched per commit", tq);
const fq = q(ch.map((c: any) => new Set(c.touched.map((x:any)=>x.file)).size)); console.log("files per commit", fq);
console.log("---- refined: unique names length>=5");
const uniq = decls.filter(d => byName[d.name] === 1 && d.name.length >= 5 && !d.file.includes(".test."));
let n2 = 0; const f2: number[] = []; const ex: any[] = [];
for (const d of uniq) { const re = new RegExp("`[^`]*\\b" + esc(d.name) + "\\b[^`]*`"); const ps = K.filter(p => re.test(p)); if (ps.length) { n2++; f2.push(ps.length); ex.push(d.file+"#"+d.name+" "+ps.length); } }
console.log("unique non-test decls", uniq.length, "named in Knowledge backticks", n2, q(f2)); console.log(ex.slice(0,40).join(" | "));
let s2 = 0; const sx: string[] = [];
for (const c of ch) { const t = c.touched.filter((x: any) => byName[x.decl] === 1 && x.decl.length >= 5); const hit = t.filter((x: any) => new RegExp("\\b" + esc(x.decl) + "\\b").test(c.subject)); if (hit.length) { s2++; sx.push(hit.map((h:any)=>h.decl).join(",") + " :: " + c.subject.slice(0,90)); } }
console.log("commit subjects naming a unique touched decl", s2); console.log(sx.slice(0,15).join("\n"));
