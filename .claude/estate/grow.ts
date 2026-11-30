// Growing in the field: what is grown at each place, a holon of the site's reading, grown,
// its body holding, by the place and key, whether that slot is grown; and the component
// Grow, which draws what a slot says of itself as a press that grows or contracts it,
// proposing the change back through get, as the reader's bar is opened. Found by name, so
// it may be run again over what other sessions commit.
import { holonsHere, engineHere } from "../../stores.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const kinds = { boolean: "1M7Z0CEYH385004", string: "1M7Z0CEYH385003", theme: "1M8MH8RV1NCX000", component: "1M6YD90YH1TJ003" };

const { components, reading } = await holonsHere("components", "reading");
if (components!.some((h) => h.name === "Grow")) {
  console.log("Grow is already in the components store.");
  process.exit(0);
}
const componentsRoot = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const readingRoot = reading!.find((h) => h.name === "reading" && Array.isArray(h.body.contents))!;
const placeholder = (id: string, name: string, kind: string) => ({ id, instance: [kind], name, body: {} });

const engine = await engineHere({ writes: ["components", "reading"] });
const said = await engine.commit({
  says: "Growing in the field: grown, what is grown at each place, in the site's reading; and Grow, what a slot says of itself drawn as a press that grows or contracts it, proposed back through get",
  at: {},
  holons: [
    { id: "~grown", instance: [], name: "grown", body: {} },
    { ...readingRoot, body: { ...readingRoot.body, contents: [...(readingRoot.body.contents as object[]), held("~grown")] } },
    {
      id: "~grow",
      instance: [kinds.component],
      name: "Grow",
      body: {
        says: "What a slot says of itself, drawn as a press that grows it or contracts it: whether it is grown, proposed back as its opposite.",
        input: [held("~grow-grown"), held("~grow-said"), optional("~grow-theme")],
        realized: { web: "components/web/grow.tsx" },
      },
    },
    placeholder("~grow-grown", "grown", kinds.boolean),
    placeholder("~grow-said", "said", kinds.string),
    placeholder("~grow-theme", "theme", kinds.theme),
    { ...componentsRoot, body: { ...componentsRoot.body, contents: [...(componentsRoot.body.contents as object[]), held("~grow")] } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 400));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
