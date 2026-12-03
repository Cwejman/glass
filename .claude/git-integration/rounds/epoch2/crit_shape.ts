const H: Record<string,string> = await Bun.file("crit_idom_loose.json").json();
const ks = Object.keys(H); const kids: Record<string,string[]> = {}; for (const k of ks) if (H[k]) (kids[H[k]] ??= []).push(k);
const size = (k:string):number => (kids[k]??[]).reduce((s,c)=>s+1+size(c),0);
const tops = ks.filter(k=>!H[k]); const sz = tops.map(t=>[t,size(t)] as const).sort((a,b)=>b[1]-a[1]);
console.log("tops", tops.length, "leaf tops", sz.filter(x=>x[1]===0).length, "tops holding >=5", sz.filter(x=>x[1]>=5).length);
console.log(sz.slice(0,12));
const depth = (k:string):number => H[k]?1+depth(H[k]):0; const ds = ks.map(depth); const hist:Record<number,number>={}; ds.forEach(d=>hist[d]=(hist[d]??0)+1); console.log("depth hist", hist);
// held in same file as holder
const sameFile = ks.filter(k=>H[k] && H[k].split("#")[0]===k.split("#")[0]).length; console.log("held same file", sameFile, "of", ks.filter(k=>H[k]).length);
// tops kinds: types?
const CODE = JSON.parse((await Bun.file("/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf/.claude/git-integration/moodboard/code.js").text()).replace(/^window.CODE = /,"").replace(/;\s*$/,""));
const kind: Record<string,string> = {}; for (const [f,x] of Object.entries<any>(CODE.head)) for (const d of x.decls) kind[f+"#"+d.name]=d.kind;
const kc: Record<string,number> = {}; for (const t of tops) kc[kind[t]] = (kc[kind[t]]??0)+1; console.log("top kinds", kc);
const allk: Record<string,number> = {}; for (const k of ks) allk[kind[k]] = (allk[kind[k]]??0)+1; console.log("all kinds", allk);
// worker.ts default
const w = ks.find(k=>k.endsWith("worker.ts#default")); console.log(w, (kids[w!]??[]).length, "direct kids");
for (const n of ["language/shipped.ts#filled","renderers/dom/draw.ts#readsOf","stores/strata/compact.ts#compact"]) console.log(n, "<=", H[n]);
