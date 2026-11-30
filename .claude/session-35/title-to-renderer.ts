// The title is the surface's, the renderer's to say: the chassis's configuration names it,
// a use, and the root is Layers, offering the site's theme. Page, which said the title as it
// drew, goes.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const engine = await engineHere({ writes: ["glass", "components", "site"] });
const language = await found((read) => engine.read(read));
const holonOf = async (id: string) => {
  const said = await engine.read(applying(language, "holon", { $ref: id }));
  if (!("value" in said)) throw new Error(said.problem);
  return said.value as unknown as Holon;
};
const { glass, components, site } = await holonsHere("glass", "components", "site");
const chassisType = glass!.find((h) => h.name === "chassis" && h.mould !== undefined)!;
const chassis = site!.find((h) => h.name === "chassis")!;
const page = components!.find((h) => h.name === "Page" && h.instance.length > 0)!;
const componentsRoot = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const root = await holonOf((chassis.body.root as { $ref: string }).$ref);
const [titled, layered] = root.body.args as { $ref: string }[];
const layers = await holonOf(layered!.$ref);
const placeholders = (page.body.input as { $ref: string }[]).map(({ $ref }) => $ref);

const done = await engine.commit({
  says: "The title the surface's, named by the chassis's configuration for the renderer to say; the root Layers, offering the site's theme; Page let go",
  at: {},
  holons: [
    {
      ...chassisType,
      mould: {
        ...(chassisType.mould as object),
        title: { holds: true, optional: true, says: "The use giving the surface's title, which the renderer says.", shape: "ref" },
      },
    },
    { ...layers, name: "root", body: { ...layers.body, offer: root.body.offer } },
    { ...chassis, body: { ...chassis.body, root: held(layers.id), title: held(titled!.$ref) } },
    {
      ...componentsRoot,
      body: { ...componentsRoot.body, contents: (componentsRoot.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== page.id) },
    },
  ],
  gone: [root.id, page.id, ...placeholders],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in done ? 0 : 1);
