import { join } from "node:path";
import { runningHere, storesHere } from "../stores.ts";
import { host } from "./host.ts";
import { servePrograms } from "./programs.ts";

// Serves the site on this machine: the page and its modules from what was built, and
// each store live from its own folder, so a page opened reads what the field holds now;
// and each program this machine runs in place of what it keeps, git among them, at the
// address a page looks for them (programs.ts).

const stores: Record<string, string> = {};
for (const [name, { folder }] of await storesHere()) stores[name] = folder;

const programs: Record<string, object> = {};
for (const [name, start] of Object.entries(runningHere)) programs[name] = await start();

const hosted = host({ port: Number(process.env.PORT ?? 4330), stores, site: join(import.meta.dir, "dist") });
const reached = servePrograms(programs);

console.log(`glass at ${hosted.url}, its programs at ${reached.url}`);
