// The document started in a browser, on the page's own thread, where the document is: it
// comes with its own store, as the site publishes it, read by strata in a worker of its
// own.

import { workers } from "../../runtime/runtime.ts";
import type { Store } from "../../stores/store.ts";
import { documentStore } from "./document.ts";

const strataCode = new URL("../../stores/strata/browser.ts", import.meta.url);

export default async () =>
  documentStore(
    await workers().run<Store>(strataCode, {
      folder: "document",
      from: new URL("/strata/document/", globalThis.location.origin).href,
      whole: true,
    }),
  );
