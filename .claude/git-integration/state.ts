// Git's workbench with one state for each tree: Tree takes its state as one record, what is
// selected and what is open, proposed back whole; the workbench's selection holds one such
// record for each of its trees; Repository and File written again upon them.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const held = (id: string, optional = false) => ({ $ref: id, $holds: true, ...(optional && { $optional: true }) });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);
const record = "1M7Z0CEYH385006";

const { components, git, workbench } = (await holonsHere("components", "git", "workbench")) as Record<string, Written[]>;
const tree = components!.find((h) => h.name === "Tree" && h.body.realized)!;
const [roots, resolve, selected, open, theme] = refs(tree.body.input).length === 5 ? refs(tree.body.input) : [undefined, undefined, undefined, undefined, undefined];
const selection = workbench!.find((h) => h.name === "selection")!;
const engine = await engineOver(await storesHere(), { writes: ["components", "git", "workbench"] });
const language = await found((read) => engine.read(read));
const commit = async (into: string, says: string, holons: unknown[], gone: string[] = []) => {
  const done = await engine.commit({ says, at: {}, into, holons, gone } as never);
  if (!("landed" in (done as object))) throw new Error(`${says}: ${JSON.stringify(done)}`);
  console.log("landed:", says.slice(0, 60));
};

if (selected && open) await commit("components", "Tree takes its state as one record, what is selected and what is open, proposed back whole", [
  { ...tree, body: { ...tree.body, input: [held(roots!), held(resolve!), held("~state", true), held(theme!, true)] } },
  { id: "~state", instance: [record], name: "state", body: {} },
], [selected!, open!]);
if (selected && open) await commit("workbench", "The workbench's selection: a state for each of its trees, the branches, the commits and the files", [
  { ...selection, body: { says: "What is chosen in git's workbench: for each of its trees, the branches, the commits and the files, what is selected and what is open.", branches: { open: {} }, commits: { open: {} }, files: { open: {} } } },
]);

const at = "@workbench:selection";
const branchOr = `else(${at}.branches.selected, @git:git/head)`;
const commitShown = `else(${at}.commits.selected, get(${branchOr}, "commit"))`;
const bodies: Record<string, string> = {
  Repository: `(repository) => List([
      List([
        Tree(@git:git/branches.holds, branchNode, ${at}.branches),
        Tree(take(ancestors(get(${branchOr}, "commit")), 120), commitNode, ${at}.commits)
      ]),
      Tree(get(get(${commitShown}, "tree"), "entries"), entry, ${at}.files),
      else(${at}.files.selected, ${commitShown})
    ], @glass:interface/row, {each: [{fixed: 280}, {fixed: 260}, {grow: 1}]})`,
  File: `(file) => List([
      {path: file.path, size: file.size, versions: size(versions(file))},
      Code(if(${at}.commits.selected, get(get(first(filter(versions(file), v => has(ancestors(${at}.commits.selected), get(v.body, "commit")))), "body"), "content"), file.content), last(split(file.path, "."))),
      Tree(versions(file), versionNode, ${at}.commits)
    ])`,
};
for (const [name, text] of Object.entries(bodies).filter(([name]) => process.argv.slice(2).includes(name))) {
  const component = git!.find((h) => h.name === name && h.body.input)!;
  const read = await engine.read(applying(language, "whole", { $ref: component.id }));
  if (!("value" in read)) throw new Error(read.problem);
  const placeholder = refs(component.body.input)[0]!;
  const before = Object.keys((read.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== component.id && id !== placeholder);
  const parsed = await engine.read(applying(language, "parse", text));
  if (!("value" in parsed)) throw new Error(`${name}: ${parsed.problem}`);
  const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${name}$1"`)) as Written[];
  const fn = written.find(({ id }) => id === `~${name}1`)!;
  const own = refs(fn.body.input)[0]!;
  // The new body names the component's own placeholder, kept, in place of the one parsed.
  const swapped = JSON.parse(JSON.stringify(written.filter(({ id }) => id !== fn.id && id !== own)).replaceAll(`"${own}"`, `"${placeholder}"`)) as Written[];
  const body = JSON.parse(JSON.stringify(fn.body.body).replaceAll(`"${own}"`, `"${placeholder}"`));
  await commit("git", `${name} written again upon each tree's one state`, [...swapped, { ...component, body: { ...component.body, body } }], before);
}
process.exit(0);
