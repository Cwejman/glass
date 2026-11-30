// The page's entry, on the engine. It starts the engine and each store in a Worker of its
// own, and the location and the document on the page's own thread, where they are, mounts
// them, keeps the site's bindings, and starts the chassis as the site's own store holds it
// (site/.glass): its layers, the components for its own cases, and its keys. What the page
// adds is its own: the place menu, the gesture the root reserves, and the bar showing it
// busy.
//
// The site's stores are listed here, in its code. Each published store is the reader's
// clone of it: its blobs fetched from the site, the whole once it opens, and kept in OPFS,
// and written to here, its head then the clone's own; where the site takes writes, as the
// host on this machine does, each move is sent to it too, so an edit lands in the store on
// disk (stores/strata/storage/browser.ts). The home is the reader's own, kept only in this
// browser; it, the location, the document and what an overlay's reader asks are written to
// too.

import type { Engine } from "../engine/engine.ts";
import { askingByKey } from "../components/web/asking.ts";
import { found } from "../language/shipped.ts";
import { started } from "../chassis/web/start.ts";
import { reading } from "./busy.ts";
import { placing } from "./place.tsx";
import { binding } from "./binding.ts";
import { buffer } from "../stores/buffer/buffer.ts";
import { begun } from "../stores/buffer/string.ts";
import { sameThread, workers } from "../runtime/runtime.ts";
import { portChannel } from "../wire/port.ts";
import { objectServedOn, serveObject } from "../wire/wire.ts";
import type { Store } from "../stores/store.ts";

const page = document.getElementById("glass")!;

// Each started from its own file; the build writes each beside the page.
const engineCode = new URL("../engine/browser.ts", import.meta.url);
const strataCode = new URL("../stores/strata/browser.ts", import.meta.url);
const locationCode = new URL("../integrations/location/browser.ts", import.meta.url);
const documentCode = new URL("../integrations/document/browser.ts", import.meta.url);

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

  for (const name of ["glass", "components", "site", "wiki", "author", "paper", "paper-readings"])
    await mount(name, await runtime.run<Store>(strataCode, published(name)));
  await mount("home", await runtime.run<Store>(strataCode, { folder: "home" }));
  // The location takes every path of the origin, as a single-page app: the site serves
  // this page at each.
  await mount("location", served(await sameThread().run<Store>(locationCode, { scope: "origin" })));
  await mount("document", served(await sameThread().run<Store>(documentCode)));
  // What an overlay's reader asks, kept apart from the address.
  const glass = await found((read) => engine.read(read));
  await mount("asking", served(buffer()));
  await engine.commit(begun("asking", glass));

  await binding(engine, glass, "@site:bindings");
  await started(page, "@site:chassis", {
    engine,
    glass,
    // Each component's code as built at its path (build.ts).
    load: (path) => import(`/${path.replace(/\.tsx?$/, ".js")}`).then((module) => module.default),
    gestures: [placing],
    reading,
  });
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
