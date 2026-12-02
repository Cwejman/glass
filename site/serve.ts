import { join } from "node:path";
import { runningHere, storesHere } from "../stores.ts";
import { host } from "./host.ts";

// Serves the site on this machine: the page and its modules from what was built, and
// each store live from its own folder, so a page opened reads what the field holds now;
// and each program this machine runs in place of what it keeps, git among them, started
// here and reached by the page over the wire.

const hosted = host({
  port: Number(process.env.PORT ?? 4330),
  stores: Object.fromEntries([...(await storesHere())].map(([name, { folder }]) => [name, folder])),
  programs: Object.fromEntries(
    await Promise.all(
      Object.entries(runningHere).map(
        async ([name, code]) => [name, await (await import(code)).default()] as const,
      ),
    ),
  ),
  site: join(import.meta.dir, "dist"),
});

console.log(`glass at ${hosted.url}`);
