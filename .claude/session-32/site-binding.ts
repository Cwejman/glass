// The site's bindings: the document's style given by the components' theme, as the web
// sets it, so a change to that theme reaches the page at once.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components, site, document } = await holonsHere("glass", "components", "site", "document");
const useType = glass!.find((h) => h.name === "use" && h.mould !== undefined)!.id;
const styles = components!.find((h) => h.name === "styles" && h.body.input)!.id;
const theme = components!.find((h) => h.name === "Theme" && h.instance.length > 0)!.id;
const style = document!.find((h) => h.name === "style" && h.instance.length > 0)!.id;
const root = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
const held = (id: string) => ({ $ref: id, $holds: true });

const engine = await engineHere({ writes: ["site"] });
const done = await engine.commit({
  says: "The site's bindings: the document's style given by the components' theme, as the web sets it",
  at: {},
  holons: [
    { id: "~bindings", instance: [], name: "bindings", body: { holds: [held("~themed")] } },
    {
      id: "~themed",
      instance: [],
      name: "theme to the document",
      body: { from: held("~styles"), to: { $ref: style } },
    },
    { id: "~styles", instance: [useType], body: { fn: { $ref: styles }, args: [{ $ref: theme }] } },
    { id: "~document", instance: ["1M75HB35AC75001"], name: "document", body: { shape: { $ref: "1M75HB35AC75003" } } },
    {
      ...root,
      body: {
        ...root.body,
        contents: [...(root.body.contents as unknown[]), held("~bindings")],
        dependencies: [...(root.body.dependencies as unknown[]), held("~document")],
      },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
