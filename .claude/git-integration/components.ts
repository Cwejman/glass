// Two components realized on the web, Tree and Code, and the icon package, written into
// the components store: icons, each kind of file by its endings, its glyph and hue; and
// icon, the function giving a file's by its name.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const held = (id: string, optional = false) => ({ $ref: id, $holds: true, ...(optional && { $optional: true }) });
const component = "1M6YD90YH1TJ003";
const kind = { function: "1M6YD90YH1TJ000", string: "1M7Z0CEYH385003", list: "1M7Z0CEYH385005", record: "1M7Z0CEYH385006", holon: "1M7Z0CEYH385007", theme: "1M8MH8RV1NCX000" };

const { components } = (await holonsHere("components")) as { components: Written[] };
const root = components.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const engine = await engineOver(new Map([...(await storesHere())].filter(([n]) => n !== "git")), { writes: ["components"] });
const language = await found((read) => engine.read(read));
const commit = async (says: string, holons: unknown[]) => {
  const done = await engine.commit({ says, at: {}, into: "components", holons } as never);
  if (!("landed" in (done as object))) throw new Error(JSON.stringify(done));
  return (done as { ids: Record<string, string> }).ids;
};

const icons = [
  { endings: ["ts", "mts"], glyph: "TS", hue: 210 },
  { endings: ["tsx", "jsx"], glyph: "TSX", hue: 195 },
  { endings: ["js", "mjs", "cjs"], glyph: "JS", hue: 50 },
  { endings: ["json"], glyph: "{ }", hue: 40 },
  { endings: ["md"], glyph: "MD", hue: 0 },
  { endings: ["css"], glyph: "CSS", hue: 280 },
  { endings: ["html"], glyph: "HTM", hue: 15 },
  { endings: ["glsl", "frag", "vert"], glyph: "GL", hue: 320 },
  { endings: ["yml", "yaml"], glyph: "YML", hue: 350 },
  { endings: ["sh"], glyph: "SH", hue: 120 },
  { endings: ["lock"], glyph: "LCK", hue: 30 },
  { endings: ["png", "jpg", "jpeg", "svg", "gif"], glyph: "IMG", hue: 160 },
  { endings: ["woff2", "woff", "ttf"], glyph: "FNT", hue: 260 },
  { endings: ["gitignore", "prettierignore"], glyph: "IGN", hue: 25 },
];

const ids = await commit("Tree and Code, components realized on the web, and the icons files are shown by", [
  {
    id: "~tree",
    instance: [component],
    name: "Tree",
    body: {
      says: "Nodes as a tree, each resolved by the function it is given into its label, its icon, what it holds and what pressing it selects; a node holding others opens in place, any other is selected; what is open and what is selected proposed back where they were given from. Roots holding nothing make a list.",
      input: [held("~roots"), held("~resolve"), held("~selected", true), held("~open", true), held("~tree-theme", true)],
      realized: { web: "components/web/tree.tsx" },
    },
  },
  { id: "~roots", instance: [kind.list], name: "roots", body: {} },
  { id: "~resolve", instance: [kind.function], name: "resolve", body: {} },
  { id: "~selected", instance: [kind.holon], name: "selected", body: {} },
  { id: "~open", instance: [kind.record], name: "open", body: {} },
  { id: "~tree-theme", instance: [kind.theme], name: "theme", body: {} },
  {
    id: "~code",
    instance: [component],
    name: "Code",
    body: {
      says: "A text as code, each line numbered, its words coloured by what they are in the language given, by a file's ending or a language's name.",
      input: [held("~text"), held("~language", true), held("~code-theme", true)],
      realized: { web: "components/web/code.tsx" },
    },
  },
  { id: "~text", instance: [kind.string], name: "text", body: {} },
  { id: "~language", instance: [kind.string], name: "language", body: {} },
  { id: "~code-theme", instance: [kind.theme], name: "theme", body: {} },
  { id: "~icons", instance: [], name: "icons", body: { says: "What a file is shown by: each kind of file by its endings, its glyph and its hue, a turn of the colour wheel.", each: icons } },
  { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~tree"), held("~code"), held("~icons")] } },
]);
console.log("Tree, Code, icons", ids["~tree"], ids["~code"], ids["~icons"]);

const parsed = await engine.read(applying(language, "parse", `(name) => else(first(filter(@components:icons.each, i => has(i.endings, last(split(name, "."))))), {glyph: "·", hue: 40})`));
if (!("value" in parsed)) throw new Error(parsed.problem);
const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~i$1"')) as Written[];
const fn = written.find(({ id }) => id === "~i1")!;
const { components: now } = (await holonsHere("components")) as { components: Written[] };
const rootNow = now.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
await commit("icon, a function: the icon a file is shown by, by the ending of its name, from icons", [
  ...written.filter(({ id }) => id !== fn.id),
  { ...fn, name: "icon", body: { says: "The icon a file is shown by, by the ending of its name, as icons gives it; a dot where none is given.", ...fn.body } },
  { ...rootNow, body: { ...rootNow.body, contents: [...(rootNow.body.contents as unknown[]), held(fn.id)] } },
]);
console.log("icon landed");
process.exit(0);
