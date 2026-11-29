// The site's own store, site/.glass: what the site is mounted as, in the field. Its root
// use, Reader over what the address asks, offering the site's theme beneath it; the site's
// theme, holding nothing of its own and lying over the components', so what is turned on
// it is the site's; and the keys the page answers, moved here from the components.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere, open } from "../../stores.ts";

const { glass, components, location } = await holonsHere("glass", "components", "location");
const named = (holons: typeof glass, name: string) => holons!.find((h) => h.name === name)!;
const storeType = glass!.find((h) => h.name === "store" && h.mould !== undefined)!.id;
const dependencyType = "1M75HB35AC75001";
const shape = { $ref: "1M75HB35AC75003" };
const useType = glass!.find((h) => h.name === "use" && h.mould !== undefined)!.id;
const get = glass!.find((h) => h.name === "get" && h.body.native === "get")!.id;
const reader = named(components, "Reader").id;
const theme = components!.find((h) => h.name === "Theme" && h.instance.length > 0)!;
const keys = named(components, "Keys");
const params = named(location, "params").id;
const componentsRoot = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const held = (id: string) => ({ $ref: id, $holds: true });

const folder = join(import.meta.dir, "../../site/.glass");
mkdirSync(folder, { recursive: true });
const engine = await engineHere({ writes: ["components"] });
await engine.mount("site", open(folder), { write: true });

const begun = await engine.commit({
  says: "The site's own store: its root use offering the site's theme, the theme lying over the components', and the keys the page answers",
  at: {},
  into: "site",
  holons: [
    {
      id: "~site",
      instance: [storeType],
      name: "site",
      body: {
        contents: [held("~root"), held("~theme"), held("~keys")],
        dependencies: [held("~glass"), held("~components"), held("~location")],
        shape,
      },
    },
    { id: "~glass", instance: [dependencyType], name: "glass", body: { shape } },
    { id: "~components", instance: [dependencyType], name: "components", body: { shape } },
    { id: "~location", instance: [dependencyType], name: "location", body: { shape } },
    {
      id: "~root",
      instance: [useType],
      name: "root",
      body: { fn: { $ref: reader }, args: [held("~asks")], offer: [{ $ref: "~theme" }] },
    },
    { id: "~asks", instance: [useType], body: { fn: { $ref: get }, args: [{ $ref: params }, "q"] } },
    { id: "~theme", instance: [...theme.instance], name: "theme", body: { over: { $ref: theme.id } } },
    { id: "~keys", instance: [], name: "Keys", body: { ...keys.body } },
  ],
} as never);
console.log(JSON.stringify(begun).slice(0, 160));
if ("refused" in begun) process.exit(1);

const moved = await engine.commit({
  says: "The keys the page answers moved to the site's own store",
  at: {},
  holons: [
    {
      ...componentsRoot,
      body: {
        ...componentsRoot.body,
        contents: (componentsRoot.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== keys.id),
      },
    },
  ],
  gone: [keys.id],
} as never);
console.log(JSON.stringify(moved).slice(0, 160));
process.exit("refused" in moved ? 1 : 0);
