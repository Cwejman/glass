// The page's entry, on the engine. It starts the engine and each store in a Worker of
// its own, mounts the stores, finds what glass ships for it, gives the chassis the
// components the field realizes on the web, and draws its root read,
// written in the language: Reader, given what the address asks, its param q, as the
// location projects it (integrations/location/location.ts), the page drawn with the
// reader's own theme by the document (integrations/document/document.ts).
//
// The site's stores are listed here, in its code. Each published store is the reader's
// clone of it: its blobs fetched from the site, the whole once it opens, and kept in OPFS,
// and written to here, its head then the clone's own; where the site takes writes, as the
// host on this machine does, each move is sent to it too, so an edit lands in the store on
// disk (stores/strata/storage/browser.ts). The home is the reader's own, kept only in this
// browser; it and the location are written to too.

import type { Engine, Read } from "../engine/engine.ts";

import { askingByKey } from "../components/web/asking.ts";
import { applying, found, type Glass } from "../language/shipped.ts";
import { draw } from "../chassis/web/chassis.ts";
import { working } from "./busy.ts";
import { placing } from "./place.tsx";
import { overlays } from "../chassis/web/overlay.ts";
import { keyed } from "../chassis/web/keys.ts";
import { begun as documentBegun, documentStore, documented } from "../integrations/document/document.ts";
import { buffer } from "../stores/buffer/buffer.ts";
import { begun } from "../stores/buffer/string.ts";
import { isRecord } from "../engine/read/values.ts";
import { realizedOn } from "../chassis/web/realized.ts";
import { sameThread, workers } from "../runtime/runtime.ts";
import { portChannel } from "../wire/port.ts";
import { objectServedOn, serveObject } from "../wire/wire.ts";
import type { Store } from "../stores/store.ts";

const page = document.getElementById("glass")!;

// Each started from its own file; the build writes each beside the page.
const engineCode = new URL("../engine/browser.ts", import.meta.url);
const strataCode = new URL("../stores/strata/browser.ts", import.meta.url);
const locationCode = new URL("../integrations/location/browser.ts", import.meta.url);

// What the page draws: Reader, given what the address asks.
const root = 'Reader(get(@location:params, "q"))';

// Each kept whole: once opened, what it holds is fetched in the background, its index first
// and then its commits from the newest back, behind any read waiting, so moving within the
// field soon waits on nothing fetched.
const published = (name: string) => ({
  folder: name,
  from: new URL(`/strata/${name}/`, location.origin).href,
  whole: true,
});

try {
  const runtime = workers();
  const engine = await runtime.run<Engine>(engineCode);

  for (const name of ["glass", "components", "wiki", "author", "paper", "paper-readings"])
    await engine.mount(name, await runtime.run<Store>(strataCode, published(name)), { write: true });

  await engine.mount("home", await runtime.run<Store>(strataCode, { folder: "home" }), { write: true });

  const glass = await found((read) => engine.read(read));
  await homeTheme(engine, glass);

  // The browser's address and history, projected by the location on the page's own
  // thread, where they are, and served to the engine over the wire. It takes every path
  // of the origin, as a single-page app: the site serves this page at each.
  const { port1, port2 } = new MessageChannel();
  serveObject(portChannel(port2), await sameThread().run<Store>(locationCode, { scope: "origin" }));
  await engine.mount("location", objectServedOn<Store>(portChannel(port1)), { write: true });

  // The document, followed by a program of its own over a store on the page's thread: the
  // page drawn with the reader's own theme, which lies over the components' (homeTheme),
  // and the tab saying what is asked (integrations/document/document.ts).
  const home = await engine.read(applying(glass, "parse", "@home:theme"));
  const theme = "value" in home ? await engine.read(home.value as unknown as Read) : home;
  if ("value" in theme && theme.value && typeof theme.value === "object" && "$ref" in theme.value) {
    const held = new MessageChannel();
    serveObject(portChannel(held.port2), documentStore());
    await engine.mount("document", objectServedOn<Store>(portChannel(held.port1)), { write: true });
    await engine.commit(
      documentBegun("document", glass, {
        theme: theme.value as { $ref: string },
        asks: 'get(@location:params, "q")',
        name: "Glass",
      }),
    );
    await documented(engine, glass, "@document:document");
  }

  const read = await engine.read(applying(glass, "parse", root));
  if (!("value" in read)) throw new Error(`the page's read does not read: ${read.problem}`);

  // The chassis, given the components the field realizes on the web, each loaded as built
  // at its path (build.ts), and those it draws for its own cases.
  const components = await realizedOn(
    (read) => engine.read(read),
    glass,
    "web",
    (path) => import(`/${path.replace(/\.tsx?$/, ".js")}`).then((module) => module.default),
    { choose: "components:Choose", fallback: "components:Value", problem: "components:Problem" },
  );
  // What the page shows waiting on reads shows the page working.
  let done = () => {};
  const reading = (busy: boolean) => (busy ? (done = working()) : done());
  await draw(page, read.value as unknown as Read, { engine, glass, ...components, reading });
  // Overlays drawn by the same components, above the page; the place under the pointer
  // outlined with the command key held, and a place pressed with the other button opened
  // in one, its levels to the root, each to be edited.
  const drawer = { engine, glass, ...components };
  const layered = overlays(drawer);
  placing(page, { drawer, overlays: layered, root: read.value as unknown as Read });

  // What an overlay's reader asks, kept apart from the address: a string buffer of its
  // own, on the page's thread, served to the engine over the wire as the location is.
  const asking = new MessageChannel();
  serveObject(portChannel(asking.port2), buffer());
  await engine.mount("asking", objectServedOn<Store>(portChannel(asking.port1)), { write: true });
  await engine.commit(begun("asking", glass));

  // The keys the page answers, as the field holds them (components:Keys): each opens the
  // expression it is given in an overlay, near the top of the window.
  const bound = await engine.read(applying(glass, "parse", "holon(@components:Keys)"));
  const said = "value" in bound ? await engine.read(bound.value as unknown as Read) : bound;
  const body = "value" in said && isRecord(said.value) ? (said.value as Record<string, unknown>).body : null;
  const bindings = isRecord(body as never) ? Object.entries(body as Record<string, unknown>) : [];
  keyed(
    bindings
      .filter((binding): binding is [string, string] => typeof binding[1] === "string" && binding[0] !== "says")
      .map(([keys, text]) => ({
        keys,
        act: async () => {
          const opened = await engine.read(applying(glass, "parse", text));
          if ("value" in opened && isRecord(opened.value))
            layered.open(opened.value as unknown as Read, { x: Math.max(32, innerWidth / 2 - 352), y: innerHeight / 10 });
        },
      })),
  );
  askingByKey(document);
} catch (problem) {
  // The page could not be opened: said as a line, there being no chassis to draw it.
  const said = document.createElement("p");
  said.className = "note";
  said.textContent = problem instanceof Error ? problem.message : String(problem);
  page.replaceChildren(said);
} finally {
  document.body.classList.remove("opening");
}

// The reader's own theme, in the home, kept only in this browser: made the first time the
// page opens, lying over the theme the components ship and holding nothing of its own, so
// what is turned there is the reader's alone and everything else follows the components'.
async function homeTheme(engine: Engine, glass: Glass) {
  const valueOf = async (text: string) => {
    const parsed = await engine.read(applying(glass, "parse", text));
    if (!("value" in parsed)) return undefined;
    const answer = await engine.read(parsed.value as unknown as Read);
    return "value" in answer ? answer.value : undefined;
  };
  if ((await valueOf("@home:theme")) != null) return;

  const shipped = (await valueOf("@components:Theme")) as { $ref: string } | undefined;
  const types = (await valueOf('get(@components:Theme, "instance")')) as { $ref: string }[] | undefined;
  if (!shipped || !types?.length) return;
  const theme = { id: "~theme", instance: types.map(({ $ref }) => $ref), name: "theme", body: { over: shipped } };
  const roots = (await valueOf(`find(?s, [?s, "instance", @${glass.store}], [?s, "store", "home"])`)) as
    | { $ref: string }[]
    | undefined;
  const held = { $ref: "~theme", $holds: true };
  if (roots?.length) {
    const root = (await valueOf(`holon(@${roots[0]!.$ref})`)) as { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
    const contents = Array.isArray(root.body.contents) ? root.body.contents : [];
    await engine.commit({
      holons: [theme, { id: root.id, instance: root.instance, ...(root.name && { name: root.name }), body: { ...root.body, contents: [...contents, held] } }],
      says: "the reader's own theme, over the components'",
      into: "home",
      at: {},
    } as never);
    return;
  }
  await engine.commit({
    holons: [
      { id: "~home", instance: [glass.store], name: "home", body: { shape: { $ref: "~shape" }, contents: [held] } },
      theme,
      { id: "~shape", instance: [glass.shape], name: "home's own", body: {} },
    ],
    says: "the home begun, with the reader's own theme over the components'",
    into: "home",
    at: {},
  } as never);
}
