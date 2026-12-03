const F = await Bun.file(import.meta.dir + "/field3.json").json();
for (const id of process.argv.slice(2)) {
  for (const c of F.commits) for (const x of c.changes) if (x.d === id && x.a) { const v = F.vtext[x.a]; console.log("==", id, c.sha.slice(0,8), c.when.slice(0,16), c.on.filter((b:string)=>!b.startsWith("backup")).slice(0,3).join(","), x.b ? "changed" : "born", "sig:"+x.sig, "body:"+x.body, "words:"+x.words); console.log(v.w); console.log(v.s, v.b.slice(0, 600)); }
}
