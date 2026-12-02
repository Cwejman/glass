// Serves the moodboard, and Airlock's reference frames beside it, on this machine only.
import { join } from "node:path";
const here = import.meta.dir;
const refs = "/Users/jcwejman/git/glass/instruments/sounding/reference";
Bun.serve({
  port: Number(process.env.PORT ?? 4333),
  hostname: "127.0.0.1",
  fetch(request) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/ref/")) return new Response(Bun.file(join(refs, path.slice(5).replace(/\.\./g, ""))));
    const file = Bun.file(join(here, path === "/" ? "index.html" : path.replace(/\.\./g, "")));
    return new Response(file);
  },
});
console.log("moodboard at http://127.0.0.1:4333/");
