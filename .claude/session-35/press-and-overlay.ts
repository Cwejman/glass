// The chassis's configuration as the renderer and chassis are now drawn: a root use, the
// components for its own cases, the inputs it reserves and where presses land. What a press
// opens is the site's, as data: the root is Page over Layers, the reader on the ground and
// Overlay above it, given each press as Opened draws it.
//
// 1. The input store, site/input/.glass: what is pressed, and what an overlay's reader asks,
//    shipped so a buffer begun from it keeps their ids.
// 2. glass: the types press and reservation, and chassis as it now is; the components Page,
//    Layers, Overlay, Floating and Place, realized on the web, and Editing, made of data.
// 3. The site: the configuration before let go, the bindings with it; the new one written.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere, open } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const shape = { $ref: "1M75HB35AC75003" };
const dependency = "1M75HB35AC75001";
const kinds = {
  value: "1M7Z0CEYH385001",
  string: "1M7Z0CEYH385003",
  list: "1M7Z0CEYH385005",
  holon: "1M7Z0CEYH385007",
  theme: "1M8MH8RV1NCX000",
  component: "1M6YD90YH1TJ003",
};
const step = process.argv[2];
const done = (said: unknown) => {
  console.log(JSON.stringify(said).slice(0, 300));
  if (!said || typeof said !== "object" || !("landed" in said)) process.exit(1);
};

if (step === "1") {
  const { glass, components } = await holonsHere("glass", "components");
  const storeType = glass!.find((h) => h.name === "store" && h.mould !== undefined)!.id;
  const iface = glass!.find((h) => h.name === "interface" && Array.isArray(h.body.holds))!;
  const chassisType = glass!.find((h) => h.name === "chassis" && h.mould !== undefined)!;
  const componentsRoot = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;

  const folder = join(import.meta.dir, "../../site/input/.glass");
  mkdirSync(folder, { recursive: true });
  const engine = await engineHere({ writes: ["glass", "components"] });
  await engine.mount("input", open(folder), { write: true });

  done(
    await engine.commit({
      says: "The input store: what is pressed, and what an overlay's reader asks, shipped so a buffer begun from it keeps their ids",
      at: {},
      into: "input",
      holons: [
        {
          id: "~input",
          instance: [storeType],
          name: "input",
          body: { contents: [held("~pressed"), held("~asking")], dependencies: [held("~glass")], shape },
        },
        { id: "~glass", instance: [dependency], name: "glass", body: { shape } },
        { id: "~pressed", instance: [], name: "pressed", body: { holds: [] } },
        { id: "~asking", instance: [], name: "asking", body: { text: "" } },
      ],
    } as never),
  );

  const language = await found((read) => engine.read(read));
  const parsed = async (text: string, prefix: string) => {
    const answer = await engine.read(applying(language, "parse", text));
    if (!("value" in answer)) throw new Error(answer.problem);
    const read = answer.value as unknown as { gives: { $ref: string }; holons: Holon[] };
    const renamed = (json: unknown) => JSON.parse(JSON.stringify(json).replace(/"~(\d+)"/g, `"~${prefix}-$1"`));
    return { gives: renamed(read.gives).$ref as string, holons: renamed(read.holons) as Holon[] };
  };
  // Editing, made of data from a lambda: its placeholder a holon, its body the lambda's.
  const editing = await parsed(
    'h => Editor(h, map(concat(["name"], keys(holon(h).body)), k => {key: k, value: Field(get(h, k))}))',
    "editing",
  );
  const lambda = editing.holons.find((h) => h.id === editing.gives)!;
  const [hole] = lambda.body.input as { $ref: string }[];

  const component = (id: string, name: string, says: string, input: object[], code: string) => ({
    id,
    instance: [kinds.component],
    name,
    body: { says, input, realized: { web: `components/web/${code}` } },
  });
  const placeholder = (id: string, name: string, kind: string) => ({ id, instance: [kind], name, body: {} });

  done(
    await engine.commit({
      says: "What a chassis is given, a press and a reservation; the components Page, Layers, Overlay, Floating and Place, and Editing, made of data",
      at: {},
      holons: [
        {
          ...chassisType,
          body: {
            says: "What a chassis is given: the root use it draws, the components it draws for its own cases, the inputs it reserves, and where what is pressed of them lands.",
          },
          mould: {
            root: { holds: true, says: "The use it draws.", shape: "ref" },
            choose: { says: "The component drawn where several could draw a value, given them and the value.", shape: "ref" },
            fallback: { says: "The component drawing what no component takes by a type of the field.", shape: "ref" },
            problem: { says: "The component drawn in place of a drawing that failed, given the problem.", shape: "ref" },
            reservations: { holds: true, optional: true, says: "The inputs it reserves, caught before any component sees them.", shape: { list: "ref" } },
            lands: { optional: true, says: "Where what is pressed lands: a whole, by its route, holding each press.", shape: "expression" },
          },
        },
        {
          id: "~reservation-type",
          instance: [],
          name: "reservation",
          body: { says: "An input a chassis reserves, caught before any component sees it, and landed as a press." },
          mould: {
            input: {
              says: "The input: secondary, a press with the other button; or a key, with mod for the command key on a Mac and control elsewhere, shift and alt, joined by +, as mod+k.",
              shape: "string",
            },
          },
        },
        {
          id: "~press-type",
          instance: [],
          name: "press",
          body: { says: "An input a chassis reserved, as it was caught: the input, and where it landed, the uses walked from the root to the drawing there, the holon within it, and the point pressed." },
          mould: {
            input: { says: "The input caught, as its reservation names it.", shape: "string" },
            at: { says: "The uses walked from the root to the drawing it landed on, outermost first.", shape: { list: "ref" } },
            holon: { optional: true, says: "The holon within that drawing it landed on.", shape: "ref" },
            chosen: { optional: true, says: "The level of where it landed chosen, a use or the holon.", shape: "ref" },
            x: { optional: true, says: "Where in the window it was pressed, across.", shape: "number" },
            y: { optional: true, says: "Where in the window it was pressed, down.", shape: "number" },
          },
        },
        {
          ...iface,
          body: { ...iface.body, holds: [...(iface.body.holds as unknown[]), held("~reservation-type"), held("~press-type")] },
        },

        component(
          "~page",
          "Page",
          "The root of what is drawn on a surface: what it holds, drawn as the page, and the title it gives the page.",
          [held("~page-title"), held("~page-held"), optional("~page-theme")],
          "page.tsx",
        ),
        placeholder("~page-title", "title", kinds.string),
        placeholder("~page-held", "held", kinds.value),
        placeholder("~page-theme", "theme", kinds.theme),
        component(
          "~layers",
          "Layers",
          "What it holds stacked, each above the one before: the first the ground, each after it over the whole surface, letting a press through wherever it draws nothing.",
          [held("~layers-held")],
          "layers.tsx",
        ),
        placeholder("~layers-held", "layers", kinds.list),
        component(
          "~overlay",
          "Overlay",
          "What is opened above the page, each drawn by what draws it, the last above the others; one closed by proposing what is opened without it.",
          [held("~overlay-opened")],
          "overlay.tsx",
        ),
        placeholder("~overlay-opened", "opened", kinds.list),
        component(
          "~floating",
          "Floating",
          "What it is given drawn in a box above the page, placed by its anchor: a point, or the top.",
          [held("~floating-anchor"), held("~floating-content"), optional("~floating-theme")],
          "floating.tsx",
        ),
        placeholder("~floating-anchor", "anchor", kinds.value),
        placeholder("~floating-content", "content", kinds.value),
        placeholder("~floating-theme", "theme", kinds.theme),
        component(
          "~place",
          "Place",
          "A place pressed: its levels as crumbs, from the root down, each use it was reached through, then the holon pressed; a crumb pressed chooses its level.",
          [held("~place-press"), held("~place-chosen"), optional("~place-theme")],
          "place.tsx",
        ),
        placeholder("~place-press", "press", "~press-type"),
        placeholder("~place-chosen", "chosen", kinds.holon),
        placeholder("~place-theme", "theme", kinds.theme),

        ...editing.holons
          .filter((h) => h.id !== editing.gives)
          .map((h) => (h.id === hole!.$ref ? { ...h, instance: [kinds.holon], name: "holon" } : h)),
        {
          id: "~editing",
          instance: [kinds.component],
          name: "Editing",
          body: {
            says: "A holon to be edited where it is shown: Editor given it and, for its name and each key of its body, Field given what the holon holds there.",
            input: lambda.body.input,
            body: lambda.body.body,
          },
        },
        {
          ...componentsRoot,
          body: {
            ...componentsRoot.body,
            contents: [
              ...(componentsRoot.body.contents as unknown[]),
              ...["~page", "~layers", "~overlay", "~floating", "~place", "~editing"].map(held),
            ],
          },
        },
      ],
    } as never),
  );
}

if (step === "2") {
  const { glass, site } = await holonsHere("glass", "site");
  const byId = new Map(site!.map((h) => [h.id, h]));
  const siteRoot = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
  const chassis = site!.find((h) => h.name === "chassis")!;
  const bindings = site!.find((h) => h.name === "bindings")!;
  const documented = site!.find((h) => h.name === "document" && h.instance.includes(dependency))!;
  // Everything a holon holds, itself among it.
  const holding = (id: string, into = new Set<string>()): Set<string> => {
    if (into.has(id) || !byId.has(id)) return into;
    into.add(id);
    for (const [, ref] of JSON.stringify(byId.get(id)!.body).matchAll(/\{"\$holds":true,"\$ref":"(\w+)"/g)) holding(ref!, into);
    for (const [, ref] of JSON.stringify(byId.get(id)!.body).matchAll(/\{"\$ref":"(\w+)","\$holds":true/g)) holding(ref!, into);
    return into;
  };
  const types = glass!.filter((h) => (h.name === "layer" || h.name === "key") && h.mould !== undefined);
  // The bindings, the document they wrote to, and every layer and key, with all they hold.
  const gone = new Set([...holding(bindings.id), documented.id]);
  for (const h of site!) if (h.instance.some((type) => types.some((t) => t.id === type))) holding(h.id, gone);
  const iface = glass!.find((h) => h.name === "interface" && Array.isArray(h.body.holds))!;

  const engine = await engineHere({ writes: ["glass", "site"] });
  done(
    await engine.commit({
      says: "The chassis's layers and keys let go, and the site's bindings with them: what the page shows and what a press opens are drawn, nothing kept in step",
      at: {},
      holons: [
        {
          ...siteRoot,
          body: {
            ...siteRoot.body,
            contents: (siteRoot.body.contents as { $ref: string }[]).filter(({ $ref }) => !gone.has($ref)),
            dependencies: (siteRoot.body.dependencies as { $ref: string }[]).filter(({ $ref }) => !gone.has($ref)),
          },
        },
      ],
      gone: [...gone],
    } as never),
  );
  // The types last, once nothing is of them.
  done(
    await engine.commit({
      says: "The types layer and key let go, nothing being of them",
      at: {},
      holons: [
        { ...iface, body: { ...iface.body, holds: (iface.body.holds as { $ref: string }[]).filter(({ $ref }) => !types.some((t) => t.id === $ref)) } },
      ],
      gone: types.map((t) => t.id),
    } as never),
  );
}

if (step === "3") {
  const { glass, site, components } = await holonsHere("glass", "site", "components");
  const siteRoot = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
  const chassis = site!.find((h) => h.name === "chassis")!;
  const theme = site!.find((h) => h.name === "theme")!;
  const pressType = glass!.find((h) => h.name === "press" && h.mould !== undefined)!.id;
  const reservationType = glass!.find((h) => h.name === "reservation" && h.mould !== undefined)!.id;
  const own = (name: string) => ({ $ref: components!.find((h) => h.name === name && h.instance.length > 0)!.id });

  const engine = await engineHere({ writes: ["site"] });
  const language = await found((read) => engine.read(read));
  const parsed = async (text: string, prefix: string) => {
    const answer = await engine.read(applying(language, "parse", text));
    if (!("value" in answer)) throw new Error(answer.problem);
    const read = answer.value as unknown as { gives: { $ref: string }; holons: Holon[] };
    const renamed = (json: unknown) => JSON.parse(JSON.stringify(json).replace(/"~(\d+)"/g, `"~${prefix}-$1"`));
    return { gives: renamed(read.gives).$ref as string, holons: renamed(read.holons) as Holon[] };
  };

  // What a press opens: a place pressed, its levels and the level chosen edited; a key, the
  // reader over what the input asks; anything else, said as it is.
  const opened = await parsed(
    `p => case(get(p, "input"), {
      secondary: Floating({x: get(p, "x"), y: get(p, "y")}, List([Place(p, get(p, "chosen")), Editing(get(p, "chosen"))])),
      "mod+k": Floating("top", Reader(get(@input:asking, "text")))
    }, Floating("top", Value(p)))`,
    "opened",
  );
  const lambda = opened.holons.find((h) => h.id === opened.gives)!;
  const [hole] = lambda.body.input as { $ref: string }[];
  // Opened written, the root that names it is parsed.
  done(
    await engine.commit({
      says: "Opened: what a press opens, as the site has it",
      at: {},
      holons: [
        ...opened.holons
          .filter((h) => h.id !== opened.gives)
          .map((h) => (h.id === hole!.$ref ? { ...h, instance: [pressType], name: "press" } : h)),
        {
          id: "~opened",
          instance: [kinds.component],
          name: "Opened",
          body: {
            says: "What a press opens, as the site has it: a place pressed, its levels and the level chosen edited; mod+k, the reader over what the input asks.",
            input: lambda.body.input,
            body: lambda.body.body,
          },
        },
        { ...siteRoot, body: { ...siteRoot.body, contents: [...(siteRoot.body.contents as unknown[]), held("~opened")] } },
      ],
    } as never),
  );
  // The page: its title what the address asks, then the site's name; the reader on the
  // ground, and above it what is pressed, each as Opened draws it.
  const page = await parsed(
    `Page(
      if(eq(else(get(@location:params, "q"), ""), ""), "Glass", join([get(@location:params, "q"), "Glass"], " · ")),
      Layers([Reader(get(@location:params, "q")), Overlay(each(get(@input:pressed, "holds"), Opened))])
    )`,
    "root",
  );
  const used = page.holons.find((h) => h.id === page.gives)!;
  done(
    await engine.commit({
      says: "The site's chassis: the page, the reader on the ground and what is pressed above it, the components for its own cases, the inputs it reserves, and where presses land",
      at: {},
      holons: [
        ...page.holons.map((h) => (h.id === page.gives ? { ...used, name: "root", body: { ...used.body, offer: [{ $ref: theme.id }] } } : h)),
        { id: "~secondary", instance: [reservationType], name: "secondary", body: { input: "secondary" } },
        { id: "~reader", instance: [reservationType], name: "the reader", body: { input: "mod+k" } },
        {
          ...chassis,
          body: {
            root: held(page.gives),
            choose: own("Choose"),
            fallback: own("Value"),
            problem: own("Problem"),
            reservations: [held("~secondary"), held("~reader")],
            lands: "@input:pressed",
          },
        },
      ],
    } as never),
  );
}
process.exit(0);
