// The document's own store, integrations/document/.glass, as the location ships its own:
// its root, standing on glass; the type style; and the holon style, the variables set on
// the document's root, which the document serves as it runs.
import { join } from "node:path";
import { holonsHere, engineHere, open } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const storeType = glass!.find((h) => h.name === "store" && h.mould !== undefined)!.id;
const shape = { $ref: "1M75HB35AC75003" };
const held = (id: string) => ({ $ref: id, $holds: true });

const engine = await engineHere();
await engine.mount("document", open(join(import.meta.dir, "../../integrations/document/.glass")), { write: true });
const done = await engine.commit({
  says: "The document's own store: the type style, and the style set on the document's root",
  at: {},
  into: "document",
  holons: [
    {
      id: "~root",
      instance: [storeType],
      name: "document",
      body: { contents: [held("~style"), held("~types")], dependencies: [held("~glass")], shape },
    },
    { id: "~glass", instance: ["1M75HB35AC75001"], name: "glass", body: { shape } },
    { id: "~types", instance: [], name: "types", body: { holds: [held("~styleType")] } },
    {
      id: "~styleType",
      instance: [],
      name: "style",
      mould: {},
      body: { says: "What is set on the document's root: each key a variable, each value as the web says it." },
    },
    { id: "~style", instance: ["~styleType"], name: "style", body: {} },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
