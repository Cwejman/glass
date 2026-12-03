// Git started in a page. A page cannot run git, so where the machine serving the page runs
// git, the page reaches it over the wire at wire/<name> and hands it on to the engine,
// which opens it again from its own thread; where nothing runs it, as on a host serving
// only files, its own store is read as kept, by strata in a worker of its own, saying that
// git is not read.

import { workers } from "../../runtime/runtime.ts";
import type { Store } from "../../stores/store.ts";
import { webSocketChannel } from "../../wire/websocket.ts";
import { objectServedOn } from "../../wire/wire.ts";

const strataCode = new URL("../../stores/strata/browser.ts", import.meta.url);

export default async (): Promise<Store> => {
  const wire = new URL("/wire/git", location.origin);
  wire.protocol = location.protocol === "https:" ? "wss:" : "ws:";

  const running = objectServedOn<Store>(webSocketChannel(wire.href));
  try {
    (await running.subscribe(() => {}))();
    return running;
  } catch {
    return workers().run<Store>(strataCode, {
      folder: "git",
      from: new URL("/strata/git/", location.origin).href,
      whole: true,
    });
  }
};
