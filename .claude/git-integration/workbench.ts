// Git's workbench: its state, a store of its own shipped beside git and run in a page as a
// buffer; git's type repository and its holon; the functions resolving branches, commits
// and a tree's entries for a tree; and two components made of data, Repository, the
// workbench matched to a repository, and File, matched to a file.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { engineOver, storesHere, holonsHere, open } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; mould?: unknown; body: Record<string, unknown> };
const held = (id: string) => ({ $ref: id, $holds: true });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);
const shape = { $ref: "1M75HB35AC75003" };
const component = "1M6YD90YH1TJ003";
const storeType = "1M75HB35AC75002";
const dependency = "1M75HB35AC75001";

const folder = join(import.meta.dir, "../../integrations/git/workbench/.glass");
const engine = await engineOver(await storesHere(), { writes: ["git", "workbench"] });
const language = await found((read) => engine.read(read));
const commit = async (into: string, says: string, holons: unknown[]) => {
  const done = await engine.commit({ says, at: {}, into, holons } as never);
  if (!("landed" in (done as object))) throw new Error(`${says}: ${JSON.stringify(done)}`);
  console.log("landed:", says.slice(0, 60));
  return (done as { ids: Record<string, string> }).ids;
};
const parse = async (text: string, prefix: string) => {
  const parsed = await engine.read(applying(language, "parse", text));
  if (!("value" in parsed)) throw new Error(`${text}: ${parsed.problem}`);
  const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${prefix}$1"`)) as Written[];
  return { fn: written.find(({ id }) => id === `~${prefix}1`)!, rest: written.filter(({ id }) => id !== `~${prefix}1`) };
};

// 1. The workbench's own store: what is chosen, and what is open.
if (!(await storesHere()).has("workbench")) {
mkdirSync(folder, { recursive: true });
await engine.mount("workbench", open(folder), { write: true });
await commit("workbench", "Git's workbench, its own store: what is chosen in it, run in a page as a buffer, kept only while the page is open", [
  { id: "~root", instance: [storeType], name: "workbench", body: { contents: [held("~selection")], dependencies: [held("~glass")], shape } },
  { id: "~glass", instance: [dependency], name: "glass", body: { shape } },
  {
    id: "~selection",
    instance: [],
    name: "selection",
    body: { says: "What is chosen in git's workbench: a branch, a commit and a file, and the directories open, by their keys.", branch: null, commit: null, file: null, open: {} },
  },
]);
}

// 2. Git's repository, standing on the components and the workbench.
let { git } = (await holonsHere("git")) as { git: Written[] };
const root = git.find((h) => h.name === "git" && Array.isArray(h.body.contents))!;
const types = git.find((h) => h.name === "types" && Array.isArray(h.body.holds))!;
const functions = git.find((h) => h.name === "functions" && Array.isArray(h.body.holds))!;
if (!git.some((h) => h.name === "repository")) await commit("git", "Git's repository, a type and its holon, what git's workbench is matched to; git standing on the components and on its workbench", [
  { id: "~repository-type", instance: [], name: "repository", body: { says: "A git repository as a whole: what its workbench is drawn for." }, mould: { says: { says: "What it is.", shape: "string", optional: true } } },
  { id: "~repository", instance: ["~repository-type"], name: "repository", body: { says: "This repository, as git gives it: its branches, its commits and every tree they record." } },
  { id: "~components", instance: [dependency], name: "components", body: { shape } },
  { id: "~workbench", instance: [dependency], name: "workbench", body: { shape } },
  { ...types, body: { ...types.body, holds: [...(types.body.holds as unknown[]), held("~repository-type")] } },
  { ...root, body: { ...root.body, contents: [held("~repository"), ...(root.body.contents as unknown[])], dependencies: [...(root.body.dependencies as unknown[]), held("~components"), held("~workbench")] } },
]);

// 3. The resolvers a tree is given, written in the language.
const resolvers: [string, string, string][] = [
  ["entry", "A tree's entry for a tree: its name, its icon where it is a file, the entries it holds where it is a directory, and what pressing it selects, the file or the directory's tree.", `(e) => {label: e.name, icon: if(e.file, icon(e.name), null), holds: if(e.tree, get(e.tree, "entries"), null), value: else(e.file, e.tree)}`],
  ["branchNode", "A branch for a tree: its name.", `(b) => {label: b.name, icon: {glyph: "BR", hue: 140}}`],
  ["commitNode", "A commit for a tree: the first line of its message.", `(c) => {label: first(split(c.message, "\\n")), icon: if(lt(1, size(c.parents)), {glyph: "MRG", hue: 290}, null)}`],
  ["versionNode", "A file's version for a tree: the first line of the message of the commit that left it, pressing it choosing that commit.", `(v) => {label: first(split(get(get(v.body, "commit"), "message"), "\\n")), value: get(v.body, "commit")}`],
];
const added: string[] = [];
for (const [name, says, text] of resolvers) {
  if (git.some((h) => h.name === name)) continue;
  const { fn, rest } = await parse(text, name);
  ({ git } = (await holonsHere("git")) as { git: Written[] });
  const whole = git.find((h) => h.id === functions.id)!;
  const ids = await commit("git", `${name}, a function of git's workbench: ${says}`, [
    ...rest,
    { ...fn, name, body: { says, ...fn.body } },
    { ...whole, body: { ...whole.body, holds: [...(whole.body.holds as unknown[]), held(fn.id)] } },
  ]);
  added.push(ids[fn.id]!);
}

// 4. The components, made of data.
const chosen = (key: string) => `get(@workbench:selection, "${key}")`;
const branchOr = `else(${chosen("branch")}, @git:git/head)`;
const commitShown = `else(${chosen("commit")}, get(${branchOr}, "commit"))`;
const components: [string, string, string, string][] = [
  [
    "Repository",
    "Git's workbench: the branches, the commits of the branch chosen, the tree of the commit chosen, and the file or commit chosen, side by side; what is chosen kept in the workbench's own store.",
    "repository",
    `(repository) => List([
      Tree(@git:git/branches.holds, branchNode, ${chosen("branch")}),
      Tree(take(ancestors(get(${branchOr}, "commit")), 120), commitNode, ${chosen("commit")}),
      Tree(get(get(${commitShown}, "tree"), "entries"), entry, ${chosen("file")}, ${chosen("open")}),
      else(${chosen("file")}, ${commitShown})
    ], @glass:interface/row, {each: [{fixed: 200}, {fixed: 300}, {fixed: 280}, {grow: 1}]})`,
  ],
  [
    "File",
    "A file: its path and size, its content as code, as the commit chosen in the workbench left it or as it stands, and its versions, pressing one choosing its commit.",
    "file",
    `(file) => List([
      {path: file.path, size: file.size, versions: size(versions(file))},
      Code(if(${chosen("commit")}, get(get(first(filter(versions(file), v => has(ancestors(${chosen("commit")}), get(v.body, "commit")))), "body"), "content"), file.content), last(split(file.path, "."))),
      Tree(versions(file), versionNode, ${chosen("commit")})
    ])`,
  ],
];
({ git } = (await holonsHere("git")) as { git: Written[] });
const rootNow = git.find((h) => h.id === root.id)!;
const typeOf = (name: string) => git.find((h) => h.name === name && h.mould && refs(git.find((t) => t.id === types.id)!.body.holds).includes(h.id))!.id;
const made: unknown[] = [];
const names: string[] = [];
for (const [name, says, takes, text] of components) {
  const { fn, rest } = await parse(text, name);
  const placeholder = refs(fn.body.input)[0]!;
  made.push(
    ...rest.map((h) => (h.id === placeholder ? { ...h, instance: [typeOf(takes)] } : h)),
    { id: fn.id, instance: [component], name, body: { says, input: fn.body.input, body: fn.body.body } },
  );
  names.push(fn.id);
}
await commit("git", "Repository and File, git's components made of data: the workbench matched to a repository, and a file drawn as its code and its versions", [
  ...made,
  { ...rootNow, body: { ...rootNow.body, contents: [...(rootNow.body.contents as unknown[]), ...names.map(held)] } },
]);
process.exit(0);
