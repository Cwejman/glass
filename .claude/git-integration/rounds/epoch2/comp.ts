const src = await Bun.file("/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf/.claude/git-integration/moodboard/code.js").text();
const CODE = JSON.parse(src.replace(/^window.CODE = /, "").replace(/;\s*$/, ""));
const comps = "Search Value List Brief Reader Answer ExpressionInput Pill Choose Problem Editor Field Tuning styles Layers Overlay Floating Place Editing Canvas".split(" ");
for (const c of comps) { const hits: string[] = []; for (const [f, x] of Object.entries<any>(CODE.head)) for (const d of x.decls) if (d.name === c) hits.push(f); console.log(c, hits.join(" ")); }
