const R: any[] = await Bun.file("commits.json").json();
const nonmerge = R.filter(r => !r.merge);
const withCode = nonmerge.filter(r => r.code.length);
const storeKeys = (r: any) => Object.keys(r.stores);
const withWiki = nonmerge.filter(r => r.stores.wiki);
const codeWiki = withCode.filter(r => r.stores.wiki);
const codeAny = withCode.filter(r => storeKeys(r).length);
const codeAuthor = withCode.filter(r => r.stores.author);
console.log({ commits: R.length, nonmerge: nonmerge.length, withCode: withCode.length, withWiki: withWiki.length, codeWiki: codeWiki.length, codeAuthor: codeAuthor.length, codeAnyStore: codeAny.length });
const missing = nonmerge.flatMap(r => Object.values(r.stores).flat()).filter((a: any) => a.missing).length;
console.log("missing blobs", missing);
// fan-out: named wiki holons per commit with code
const q = (xs: number[]) => { const s = [...xs].sort((a,b)=>a-b); return { n: s.length, min: s[0], med: s[Math.floor(s.length/2)], p75: s[Math.floor(s.length*.75)], p90: s[Math.floor(s.length*.9)], max: s.at(-1) }; };
const namedOf = (r: any, s: string) => new Set((r.stores[s] ?? []).flatMap((a: any) => a.named ?? []).filter((n: string) => !n.startsWith("?")));
console.log("wiki sections per code+wiki commit", q(codeWiki.map(r => namedOf(r, "wiki").size)));
console.log("wiki field-acts per code+wiki commit", q(codeWiki.map(r => r.stores.wiki.length)));
console.log("unnamed ids share", codeWiki.flatMap(r => r.stores.wiki.flatMap((a:any)=>a.named??[])).filter((n:string)=>n.startsWith("?")).length);
const all = codeWiki.flatMap(r => [...namedOf(r, "wiki")]); const cnt: Record<string, number> = {}; for (const n of all) cnt[n] = (cnt[n]??0)+1;
console.log(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25));
// says of field acts equal git subject?
let same=0, tot=0; for (const r of withWiki) for (const a of r.stores.wiki) { if (!a.says) continue; tot++; if (r.subject.startsWith(a.says.slice(0,40))) same++; }
console.log("field act says == git subject", same, "/", tot);
