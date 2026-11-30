// A buffer in a browser, begun as a store the site publishes ships it: its holons fetched
// once, read by strata in a worker of its own, and kept only in memory from then on, while
// the page is open, so what names them by id or address finds them.

import { workers } from "../../runtime/runtime.ts";
import { buffer, shipped } from "./buffer.ts";
import type { Store } from "../store.ts";

const strataCode = new URL("../strata/browser.ts", import.meta.url);

export default async ({ name }: { name: string }): Promise<Store> =>
  buffer(
    await shipped(
      await workers().run<Store>(strataCode, {
        folder: name,
        from: new URL(`/strata/${name}/`, globalThis.location.origin).href,
        whole: true,
      }),
    ),
  );
