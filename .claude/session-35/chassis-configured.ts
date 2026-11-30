// The chassis given its configuration in the field, and the tab's title given by a binding.
//
// glass:interface gains three types: chassis, what a chassis is given to draw, its layers,
// the components it draws for its own cases, and the keys it answers; layer, one of them,
// drawing a use, or, drawing none, holding what is opened in it; and key, a key with the
// expression it opens. The document gains title, its tab's title. The site's store holds
// its chassis, the root use now drawn by its first layer, the keys as keys, and a second
// binding, the document's title given by what the address asks.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

const { glass, components, site, document } = await holonsHere("glass", "components", "site", "document");
const named = (holons: typeof glass, name: string, typed = true) =>
  holons!.find((h) => h.name === name && (!typed || h.instance.length > 0 || h.mould))!;
const held = (id: string) => ({ $ref: id, $holds: true });

const iface = glass!.find((h) => h.name === "interface" && Array.isArray(h.body.holds))!;
const siteRoot = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
const root = named(site, "root");
const keys = named(site, "Keys", false);
const bindings = named(site, "bindings", false);
const docRoot = document!.find((h) => h.name === "document" && Array.isArray(h.body.contents))!;
const docTypes = named(document, "types", false);
const own = (name: string) => components!.find((h) => h.name === name && h.instance.length > 0)!.id;

const engine = await engineHere({ writes: ["glass", "site", "document"] });
const language = await found((read) => engine.read(read));

// The tab's title: what the address asks, then the site's name; the name alone where
// nothing is asked.
const title = await engine.read(
  applying(
    language,
    "parse",
    'if(eq(else(get(@location:params, "q"), ""), ""), "Glass", join([get(@location:params, "q"), "Glass"], " · "))',
  ),
);
if (!("value" in title)) throw new Error(title.problem);
const titled = title.value as unknown as { gives: { $ref: string }; holons: { id: string }[] };
const renamed = (id: string) => id.replace(/^~/, "~title-");
const titleUses = JSON.parse(JSON.stringify(titled.holons).replace(/"~(\d+)"/g, '"~title-$1"'));

const done = await engine.commit({
  says: "The chassis given its configuration in the field: its layers, the components it draws for its own cases, and the keys it answers; and the tab's title given by a binding through the document",
  at: {},
  holons: [
    // glass:interface: chassis, layer, key.
    {
      id: "~chassis-type",
      instance: [],
      name: "chassis",
      body: {
        says: "What a chassis is given to draw: its layers, bottom first, the components it draws for its own cases, and the keys it answers wherever they are pressed.",
      },
      mould: {
        layers: {
          holds: true,
          says: "Its layers, bottom first, each standing above those before it.",
          shape: { list: "ref" },
        },
        choose: { says: "The component drawn where several could draw a value, given them and the value.", shape: "ref" },
        fallback: { says: "The component drawing what no component takes by a type of the field.", shape: "ref" },
        problem: { says: "The component drawn in place of a drawing that failed, given the problem.", shape: "ref" },
        keys: {
          holds: true,
          optional: true,
          says: "The keys it answers wherever they are pressed.",
          shape: { list: "ref" },
        },
      },
    },
    {
      id: "~layer-type",
      instance: [],
      name: "layer",
      body: {
        says: "One of a chassis's layers: it draws a use, or, drawing none, holds what is opened above the layers beneath it, a place's menu or what a key opens.",
      },
      mould: {
        draws: { holds: true, optional: true, says: "The use it draws.", shape: "ref" },
      },
    },
    {
      id: "~key-type",
      instance: [],
      name: "key",
      body: { says: "A key a chassis answers, and what it opens in the topmost layer that draws nothing." },
      mould: {
        keys: {
          says: "The key, with mod for the command key on a Mac and control elsewhere, shift and alt, joined by +, as mod+k.",
          shape: "string",
        },
        opens: { says: "The expression it opens.", shape: "expression" },
      },
    },
    {
      ...iface,
      body: {
        ...iface.body,
        holds: [...(iface.body.holds as unknown[]), held("~chassis-type"), held("~layer-type"), held("~key-type")],
      },
    },

    // The document's title.
    {
      id: "~title-type",
      instance: [],
      name: "title",
      body: { says: "The document's title, as its tab says it." },
      mould: { text: { says: "What the tab says.", shape: "string" } },
    },
    { id: "~title", instance: ["~title-type"], name: "title", body: { text: "" } },
    { ...docTypes, body: { ...docTypes.body, holds: [...(docTypes.body.holds as unknown[]), held("~title-type")] } },
    { ...docRoot, body: { ...docRoot.body, contents: [...(docRoot.body.contents as unknown[]), held("~title")] } },

    // The site's chassis: the page's layer drawing the root, the overlays above it.
    {
      id: "~chassis",
      instance: ["~chassis-type"],
      name: "chassis",
      body: {
        layers: [held("~page"), held("~overlays")],
        choose: { $ref: own("Choose") },
        fallback: { $ref: own("Value") },
        problem: { $ref: own("Problem") },
        keys: [held("~reader-key")],
      },
    },
    { id: "~page", instance: ["~layer-type"], name: "page", body: { draws: held(root.id) } },
    { id: "~overlays", instance: ["~layer-type"], name: "overlays", body: {} },
    {
      id: "~reader-key",
      instance: ["~key-type"],
      name: "the reader",
      body: { keys: "mod+k", opens: keys.body["mod+k"] as string },
    },

    // The tab's title, a second binding.
    ...titleUses,
    {
      id: "~titled",
      instance: [],
      name: "title of the tab",
      body: { from: held(renamed(titled.gives.$ref)), to: { $ref: "~title" }, key: "text" },
    },
    { ...bindings, body: { ...bindings.body, holds: [...(bindings.body.holds as unknown[]), held("~titled")] } },

    // The root drawn by the page's layer, the keys by the chassis.
    {
      ...siteRoot,
      body: {
        ...siteRoot.body,
        contents: [
          held("~chassis"),
          ...(siteRoot.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== root.id && $ref !== keys.id),
        ],
      },
    },
  ],
  gone: [keys.id],
} as never);
console.log(JSON.stringify(done).slice(0, 400));
process.exit("refused" in done ? 1 : 0);
