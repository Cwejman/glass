// Serves the storage bench: `bun stores/strata/storage/bench/serve.ts`, then open
// http://127.0.0.1:4391/. The page runs each kind in a worker of its own and lays out
// the times; window.results holds them once done.

import { join } from "node:path";

const here = import.meta.dir;
const sqlite = join(here, "../../../../node_modules/@sqlite.org/sqlite-wasm/dist");

const page = `<!doctype html><meta charset="utf-8"><title>storage bench</title>
<style>body{font:14px system-ui;margin:2rem}td,th{padding:.2rem .8rem;text-align:left;border-bottom:1px solid #ddd}</style>
<h1>Where strata's bytes could rest</h1><p id="state">running…</p><table id="out"></table>
<script type="module">
const params = new URLSearchParams(location.search);
const sizes = { blobs: +(params.get("blobs") ?? 48), blobSize: +(params.get("size") ?? 1048576), reads: +(params.get("reads") ?? 5000) };
const kinds = params.has("heads") ? ["heads"] : (params.get("kinds") ?? "opfs,idbPages,idbBlobs,sqlite").split(",");
const results = [];
for (const kind of kinds) {
  document.getElementById("state").textContent = "running " + kind + "…";
  const worker = new Worker("/worker.js", { type: "module" });
  const answer = await new Promise((done) => { worker.onmessage = ({ data }) => done(data); worker.postMessage(kind === "heads" ? { heads: +params.get("heads") || 500 } : { kind, sizes }); });
  worker.terminate();
  results.push(answer.ok ?? { kind, failed: answer.failed });
  const rows = [...new Set(results.flatMap(Object.keys))];
  document.getElementById("out").innerHTML = rows.map((row) => "<tr><th>" + row + "</th>" + results.map((r) => "<td>" + (r[row] ?? "") + "</td>").join("") + "</tr>").join("");
}
window.results = results;
document.getElementById("state").textContent = "done: " + JSON.stringify(sizes);
</script>`;

const built = await Bun.build({ entrypoints: [join(here, "worker.ts")], target: "browser" });
const worker = await built.outputs[0]!.text();
const headsBuilt = await Bun.build({
  entrypoints: [join(here, "heads.check.ts")],
  target: "browser",
  format: "esm",
});
const headsCheck = await headsBuilt.outputs[0]!.text();

// The checks of the log of heads, on the page and in workers, and its timing.
const headsPage = `<!doctype html><meta charset="utf-8"><title>heads</title>
<style>body{font:14px system-ui;margin:2rem}td,th{padding:.2rem .8rem;text-align:left;border-bottom:1px solid #ddd}</style>
<h1>The log of heads</h1><p id="state">checking…</p><table id="out"></table>
<script type="module">
import { checks, timing } from "/heads.js";
const ask = (message) => new Promise((done) => {
  const worker = new Worker("/heads.js", { type: "module" });
  worker.onmessage = ({ data }) => (worker.terminate(), done(data));
  worker.postMessage(message);
});
const said = [...(await checks("page")), ...(await ask({ checks: true }))];
await ask({ clear: "check-race" });
const lost = await Promise.all([ask({ race: "check-race", moves: 200 }), ask({ race: "check-race", moves: 200 })]);
const final = await ask({ head: "check-race" });
said.push({ check: "two workers racing, 200 moves each, every move kept", ok: final === "400", says: "head " + final + "; each lost the swap " + lost.join(" and ") + " times" });
const times = { worker: await ask({ timing: "check-timing-w", moves: 500 }), page: await timing("check-timing-p", 200) };
window.checks = { said, times };
document.getElementById("out").innerHTML = said.map((s) => "<tr><td>" + (s.ok ? "✓" : "✗") + "</td><td>" + s.check + "</td><td>" + (s.says ?? "") + "</td></tr>").join("");
document.getElementById("state").textContent = "a move takes " + times.worker.toFixed(3) + " ms in a worker, " + times.page.toFixed(3) + " ms on the page";
</script>`;

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4391),
  hostname: "127.0.0.1",
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/") return new Response(page, { headers: { "content-type": "text/html" } });
    if (pathname === "/heads") return new Response(headsPage, { headers: { "content-type": "text/html" } });
    if (pathname === "/heads.js")
      return new Response(headsCheck, { headers: { "content-type": "text/javascript" } });
    if (pathname === "/worker.js")
      return new Response(worker, { headers: { "content-type": "text/javascript" } });
    if (pathname.startsWith("/sqlite/")) {
      const file = Bun.file(join(sqlite, pathname.slice("/sqlite/".length)));
      if (await file.exists()) return new Response(file);
    }
    return new Response("not here", { status: 404 });
  },
});

console.log(`storage bench at ${server.url}`);
