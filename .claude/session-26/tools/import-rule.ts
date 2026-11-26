// Brings the rule into Knowledge beneath "Knowledge under the rule", unchanged, level by
// level through author/rewrite.ts, one commit for each depth; and the recipe for a
// session's brief beneath "Keeping the field". bun .claude/session-26/tools/import-rule.ts
import { $ } from "bun";
const dir = ".claude/session-26/tools/";
const tree = await Bun.file(dir + "rule-tree.json").json();
const underRule = "1M7JND1XQPFA0QX", keeping = "1M7JND1XQPFA0RP", elevationBrief = "1M89HWGQBHKC009";

const holon = async (id: string) => JSON.parse(await $`bun engine/ask.ts ${`holon(@${id})`} --json`.quiet().text());
const partNamed = async (parent: string, name: string) => {
  for (const r of (await holon(parent)).body.parts ?? []) if ((await holon(r.$ref)).name === name) return r.$ref as string;
  throw new Error(`no ${name} under ${parent}`);
};
const run = async (patch: any[], file: string) => {
  await Bun.write(dir + file, JSON.stringify(patch, null, 1));
  console.log((await $`bun author/rewrite.ts ${dir + file}`.quiet().text()).slice(0, 200));
};

const recipe = (await Bun.file(".claude/session-26/briefs/recipe.md").text()).split(/\n\s*\n/).slice(1).map((p) => p.replace(/\n/g, " ").trim()).filter(Boolean);
await run([
  { id: underRule, flow: [{ keep: 0, change: [["its principles are read there, not here.", "it is carried beneath this brief unchanged, and a session that writes reads it whole first."]] }, { keep: 1 }, { keep: 2 }, { keep: 3 }, { keep: 4 }, { keep: 5 }] },
  { new: tree.name, under: underRule, flow: ["*Carried unchanged from the rule's own home, `github.com/Cwejman/the-rule`, at its commit 7ce05e8 of 2026-11-01, and replaced whole from there, never edited here. Its images, and its links into its own repository, are left out.*", ...tree.flow] },
  { new: "A session's brief", under: keeping, after: elevationBrief, flow: ["*Unratified: written by the twenty-sixth session, not yet read by the author.*", ...recipe] },
  { says: "The rule carried into Knowledge unchanged beneath Knowledge under the rule, and the recipe for a session's brief beneath Keeping the field" },
], "import-0.json");

// Then each depth: the parts of every brief placed at the last.
let level: { id: string; brief: any }[] = [{ id: await partNamed(underRule, tree.name), brief: tree }];
let depth = 1;
while (level.some((l) => l.brief.parts.length)) {
  const patch: any[] = [];
  for (const { id, brief } of level) {
    // A new brief is placed first among its parts, so each level is placed from its last.
    for (const part of [...brief.parts].reverse()) patch.push({ new: part.name, under: id, flow: part.flow.length ? part.flow : [""] });
  }
  patch.push({ says: `The rule carried into Knowledge, its briefs at depth ${depth}` });
  await run(patch, `import-${depth}.json`);
  const next: { id: string; brief: any }[] = [];
  for (const { id, brief } of level) for (const part of brief.parts) next.push({ id: await partNamed(id, part.name), brief: part });
  level = next;
  depth++;
}
process.exit(0);
