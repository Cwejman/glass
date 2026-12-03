// Git's workbench written again as a product: Pane, a titled region scrolling within,
// declared in the components store; short, a commit's short hash; the resolvers with their
// notes; Commit, a component made of data matched to any commit; Repository and File on
// panes. Each named function or component is written anew where it stands, its id kept,
// or made where it does not.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; mould?: unknown; body: Record<string, unknown> };
const held = (id: string, optional = false) => ({ $ref: id, $holds: true, ...(optional && { $optional: true }) });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);
const component = "1M6YD90YH1TJ003";
const kind = { string: "1M7Z0CEYH385003", value: "1M7Z0CEYH385001", theme: "1M8MH8RV1NCX000" };

const engine = await engineOver(await storesHere(), { writes: ["components", "git"] });
const language = await found((read) => engine.read(read));
const read = async (expression: unknown) => {
  const answer = await engine.read(expression as never);
  if (!("value" in answer)) throw new Error(answer.problem);
  return answer.value as never;
};
const commit = async (into: string, says: string, holons: unknown[], gone: string[] = []) => {
  const done = await engine.commit({ says, at: {}, into, holons, gone } as never);
  if (!("landed" in (done as object))) throw new Error(`${says}: ${JSON.stringify(done)}`);
  console.log("landed:", says.slice(0, 70));
  return (done as { ids: Record<string, string> }).ids;
};

// 1. Pane, realized on the web.
if (process.argv[2] !== "again") {
let { components } = (await holonsHere("components")) as Record<string, Written[]>;
if (!components!.some((h) => h.name === "Pane" && h.body.realized)) {
  const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
  await commit("components", "Pane, a component realized on the web: a titled region, a note beside its title, what it holds scrolling within it", [
    {
      id: "~pane",
      instance: [component],
      name: "Pane",
      body: {
        says: "A region of a layout: its title, a note beside it, and what it holds below, scrolling within the pane where it is longer, so a layout of panes stands still while each is read.",
        input: [held("~title"), held("~holds"), held("~note", true), held("~pane-theme", true)],
        realized: { web: "components/web/pane.tsx" },
      },
    },
    { id: "~title", instance: [kind.string], name: "title", body: {} },
    { id: "~holds", instance: [kind.value], name: "holds", body: {} },
    { id: "~note", instance: [kind.string], name: "note", body: {} },
    { id: "~pane-theme", instance: [kind.theme], name: "theme", body: {} },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~pane")] } },
  ]);
}
}

// 2. Git's functions and components, each defined or written again where it stands.
async function define(name: string, says: string, text: string, as: { component?: string } = {}) {
  const { git } = (await holonsHere("git")) as Record<string, Written[]>;
  const types = git!.find((h) => h.name === "types" && Array.isArray(h.body.holds))!;
  const typeOf = (n: string) => git!.find((h) => h.name === n && h.mould && refs(types.body.holds).includes(h.id))!.id;
  const whole = as.component
    ? git!.find((h) => h.name === "git" && Array.isArray(h.body.contents))!
    : git!.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
  const key = as.component ? "contents" : "holds";
  const existing = git!.find((h) => h.name === name && refs(whole.body[key]).includes(h.id));

  const parsed = (await read(applying(language, "parse", text))) as { holons: Written[] };
  const written = JSON.parse(JSON.stringify(parsed.holons).replace(/"~(\d+)"/g, `"~${name}$1"`)) as Written[];
  const fn = written.find(({ id }) => id === `~${name}1`)!;
  let rest = written.filter(({ id }) => id !== fn.id);
  let input = fn.body.input as { $ref: string }[];
  let body = fn.body.body;
  const placeholder = as.component ? refs(input)[0]! : null;
  if (as.component) rest = rest.map((h) => (h.id === placeholder ? { ...h, instance: [typeOf(as.component!)] } : h));

  let gone: string[] = [];
  if (existing) {
    const before = Object.keys(((await read(applying(language, "whole", { $ref: existing.id }))) as { holons: Record<string, unknown> }).holons);
    const keptInput = refs(existing.body.input);
    // A component keeps its placeholder, so whatever matched it by type still does.
    if (as.component) {
      const own = refs(input)[0]!;
      rest = JSON.parse(JSON.stringify(rest.filter((h) => h.id !== own)).replaceAll(`"${own}"`, `"${keptInput[0]}"`));
      body = JSON.parse(JSON.stringify(body).replaceAll(`"${own}"`, `"${keptInput[0]}"`));
      input = existing.body.input as { $ref: string }[];
      gone = before.filter((id) => id !== existing.id && !keptInput.includes(id));
    } else gone = before.filter((id) => id !== existing.id);
  }
  const holon = existing
    ? { ...existing, body: { ...existing.body, says, input, body } }
    : { id: fn.id, instance: as.component ? [component] : fn.instance, name, body: { says, input, body } };
  const holons: unknown[] = [...rest, holon];
  if (!existing) holons.push({ ...whole, body: { ...whole.body, [key]: [...(whole.body[key] as unknown[]), held(fn.id)] } });
  await commit("git", `${name} ${existing ? "written again" : "made"}: ${says}`, holons, gone);
}

const wb = "@workbench:selection";
const branchOr = `else(${wb}.branches.selected, @git:git/head)`;
const commitShown = `else(${wb}.commits.selected, get(${branchOr}, "commit"))`;

await define(
  "Commit",
  "A commit: what it says, who made it, when and its sha, and the files it changed, pressing one choosing it in the workbench.",
  `(commit) => List([
     Pane("Commit", {message: commit.message, by: commit.author, when: commit.when, follows: map(commit.parents, p => short(p.name))}, short(commit.name)),
     Pane("Files changed", Tree(commit.files, fileNode, ${wb}.files), join([size(commit.files), " files"], ""))
   ], {each: [{grow: 1}, {grow: 1}]})`,
  { component: "commit" },
);
if (process.argv[2] === "dir") {
  await define("entry", "A tree's entry for a tree: its name, its icon, a store's .glass in a green of its own, a hidden directory a grey DOT and any other a grey DIR, the entries it holds where it is a directory, directories first, and what pressing it selects, the file or the directory's tree.", `(e) => {label: e.name, icon: if(e.file, icon(e.name), if(eq(e.name, ".glass"), {glyph: "GLS", hue: 85}, if(eq(first(split(e.name, "")), "."), {glyph: "DOT"}, {glyph: "DIR"}))), holds: if(e.tree, sorted(get(e.tree, "entries")), null), value: else(e.file, e.tree)}`);
  process.exit(0);
}
if (process.argv[2] === "sorted") {
  await define("sorted", "A tree's entries as a reader looks for them: its directories first, then its files, each in git's order.", `(entries) => concat(filter(entries, e => e.tree), filter(entries, e => if(e.tree, false, true)))`);
  await define("entry", "A tree's entry for a tree: its name, its icon where it is a file, the entries it holds where it is a directory, directories first, and what pressing it selects, the file or the directory's tree.", `(e) => {label: e.name, icon: if(e.file, icon(e.name), null), holds: if(e.tree, sorted(get(e.tree, "entries")), null), value: else(e.file, e.tree)}`);
}
if (process.argv[2] !== "commit") await define(
  "File",
  "A file: its code, as the commit chosen in the workbench left it or as it stands, and its history, pressing a version choosing its commit.",
  `(file) => List([
     Pane(file.path, Code(if(${wb}.commits.selected, get(get(first(filter(versions(file), v => has(ancestors(${wb}.commits.selected), get(v.body, "commit")))), "body"), "content"), file.content), last(split(file.path, "."))), if(${wb}.commits.selected, join(["as at", short(${wb}.commits.selected.name)], " "), "as it stands")),
     Pane("History", Tree(versions(file), versionNode, ${wb}.commits), join([size(versions(file)), " versions"], ""))
   ], {each: [{grow: 3}, {grow: 1}]})`,
  { component: "file" },
);
if (process.argv[2] !== "commit") await define(
  "Repository",
  "Git's workbench: the branches and the chosen branch's commits, the files of the commit chosen, and the file or commit chosen, each a pane; what is chosen kept in the workbench's own store.",
  `(repository) => List([
     List([
       Pane("Branches", Tree(@git:git/branches.holds, branchNode, ${wb}.branches), join([size(@git:git/branches.holds), " branches"], "")),
       Pane("Commits", Tree(take(ancestors(get(${branchOr}, "commit")), 200), commitNode, ${wb}.commits), else(${wb}.branches.selected.name, @git:git/head.branch.name))
     ], {each: [{grow: 1}, {grow: 2}]}),
     Pane("Files", Tree(sorted(get(get(${commitShown}, "tree"), "entries")), entry, ${wb}.files), short(get(${commitShown}, "name"))),
     else(${wb}.files.selected, ${commitShown})
   ], @glass:interface/row, {each: [{fixed: 340}, {fixed: 270}, {grow: 1}]})`,
  { component: "repository" },
);
process.exit(0);
