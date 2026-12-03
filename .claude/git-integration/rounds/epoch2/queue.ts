const src = await Bun.file("/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf/.claude/git-integration/moodboard/code.js").text();
const CODE = JSON.parse(src.replace(/^window.CODE = /, "").replace(/;\s*$/, ""));
const D = await Bun.file("dom.json").json(); const idx = new Map<string, number>(D.nodes.map((n: string, i: number) => [n, i]));
const topOf = (i: number) => { while (D.idom[i] !== -1) i = D.idom[i]; return i; };
for (const since of ["2026-11-22", "2026-11-29"]) { const s = new Set<number>(); let commits = 0; for (const c of CODE.changes) { if (c.when < since) continue; commits++; for (const t of c.touched) { const i = idx.get(t.file + "#" + t.decl); if (i !== undefined) s.add(i); } } const tops = new Set([...s].map(topOf)); console.log(since, "commits", commits, "decls changed (alive now)", s.size, "top holders", tops.size, "of", D.nodes.length); }
console.log("oldest change in code.js", CODE.changes.at(-1).when);
