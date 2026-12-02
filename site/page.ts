// The page's entry, on the engine. It starts the engine and each store in a Worker of its
// own, and the location, the chassis's own store and the site's reading on the page's own
// thread, and mounts them; then it starts the chassis as the site's own store configures it
// for the web (site/.glass), drawing by the renderer on this document. Nothing else: what the page shows, and what a press
// opens, are the field's.
//
// The site's stores are listed here, in its code. Each published store is the reader's
// clone of it: its blobs fetched from the site, the whole once it opens, and kept in OPFS,
// and written to here, its head then the clone's own; where the site takes writes, as the
// host on this machine does, each move is sent to it too, so an edit lands in the store on
// disk (stores/strata/storage/browser.ts). The home is the reader's own, kept only in this
// browser. The location, the chassis's own store, what it catches, and the site's reading are
// written to too, the last two kept only while the page is open. Git is read from the
// program running on the machine that serves the page, over the wire, where one does, as
// the host on this machine does; elsewhere its store as kept, which says it is not read.

import type { Engine } from "../engine/engine.ts";
import { started } from "../renderers/dom/start.ts";
import { dom } from "../renderers/dom/surface.ts";
import { sameThread, workers } from "../runtime/runtime.ts";
import { portChannel } from "../wire/port.ts";
import { objectServedOn, serveObject } from "../wire/wire.ts";
import { webSocketChannel } from "../wire/websocket.ts";
import type { Store } from "../stores/store.ts";

const page = document.getElementById("glass")!;

// Each started from its own file; the build writes each beside the page.
const engineCode = new URL("../engine/browser.ts", import.meta.url);
const strataCode = new URL("../stores/strata/browser.ts", import.meta.url);
const locationCode = new URL("../integrations/location/browser.ts", import.meta.url);
const bufferCode = new URL("../stores/buffer/browser.ts", import.meta.url);

// Each kept whole: once opened, what it holds is fetched in the background, its index first
// and then its commits from the newest back, behind any read waiting, so moving within the
// field soon waits on nothing fetched.
const published = (name: string) => ({
  folder: name,
  from: new URL(`/strata/${name}/`, location.origin).href,
  whole: true,
});

// A store on the page's own thread, served to the engine over the wire.
const served = (store: Store) => {
  const { port1, port2 } = new MessageChannel();
  serveObject(portChannel(port2), store);
  return objectServedOn<Store>(portChannel(port1));
};

try {
  const runtime = workers();
  const engine = await runtime.run<Engine>(engineCode);
  const mount = (name: string, store: Store) => engine.mount(name, store, { write: true });

  for (const name of ["glass", "components", "site", "wiki", "author", "paper", "paper-readings", "airlock"])
    await mount(name, await runtime.run<Store>(strataCode, published(name)));
  await mount("home", await runtime.run<Store>(strataCode, { folder: "home" }));
  const wire = new URL("/wire/git", location.origin);
  wire.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const git = objectServedOn<Store>(webSocketChannel(wire.href));
  const relayed: Store = {
    read: (...asked) => git.read(...asked),
    offer: (act) => git.offer(act),
    subscribe: (heard) => git.subscribe(heard),
  };
  await mount("git", served(relayed)).catch(async () =>
    mount("git", await runtime.run<Store>(strataCode, published("git"))),
  );
  // The location takes every path of the origin, as a single-page app: the site serves
  // this page at each.
  await mount("location", served(await sameThread().run<Store>(locationCode, { scope: "origin" })));
  // What the chassis catches, its own store, and the site's reading, the reader's bar and what
  // an overlay's reader asks: each a buffer begun as it ships, on the page's thread.
  for (const name of ["chassis", "reading"])
    await mount(name, served(await sameThread().run<Store>(bufferCode, { name })));

  await started(page, "@site:web", {
    engine,
    // Each component's code as built at its path (build.ts).
    load: (path) => import(`/${path.replace(/\.tsx?$/, ".js")}`).then((module) => module.default),
    renderer: dom(document),
  });
} catch (problem) {
  // The page could not be opened: said as a line, there being no chassis to draw it.
  const said = document.createElement("p");
  said.className = "note";
  said.textContent = problem instanceof Error ? problem.message : String(problem);
  page.replaceChildren(said);
} finally {
  document.body.classList.remove("opening");
}
