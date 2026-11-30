// What the chassis catches, its own store, as it runs in a browser: begun as it ships it, the
// .glass beside it, so what names its holons finds them, and kept only while the page is open,
// a buffer: pressed, each press the chassis lands; bar, whether the reader's bar is open; and
// asking, what an overlay's reader asks. Whoever starts the chassis mounts it, as the
// location is mounted; the chassis commits to it through the engine like anyone.

import { workers } from "../../runtime/runtime.ts";
import { buffer, shipped } from "../../stores/buffer/buffer.ts";
import type { Store } from "../../stores/store.ts";

const strataCode = new URL("../../stores/strata/browser.ts", import.meta.url);

export default async (): Promise<Store> =>
  buffer(
    await shipped(
      await workers().run<Store>(strataCode, {
        folder: "chassis",
        from: new URL("/strata/chassis/", globalThis.location.origin).href,
        whole: true,
      }),
    ),
  );
