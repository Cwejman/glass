// The host on this machine: it serves the built site, as a static host would, its
// 404.html at any path holding nothing, and each
// store live from its folder at strata/<name>/, as the build lays it out, so a page
// opened after a commit reads the store as it stands, whoever wrote it. Its history's
// head and blobs, and its index's within at index/; a blob, named by its hash and never
// changed, gzipped as the build writes it, a head read fresh each time. The page starts
// its own engine over what it is served, so the host runs none.
//
// It takes writes, as a published site does not, and says so with a history's head: a
// page's clone of a store sends it each move of its history's head (stores/strata/
// storage/browser.ts), the blobs written first, each kept only where its bytes match its
// name, then the head, moved only if it still holds what the page last read, as strata
// moves any head. So an edit made in a page served here lands in the store on disk. A
// store's index is derived, and its store on disk catches it up from its history.
//
// It serves too the programs running on this machine that a page cannot run, as git is,
// each over the wire on a WebSocket at wire/<name>, which a page mounts as it mounts any
// store; a static host has none, and a page then mounts the program's store as kept.

import { join, normalize } from "node:path";
import { folderStorage } from "../stores/strata/storage/folder.ts";
import { nameOf } from "../stores/strata/storage/storage.ts";
import { served } from "../wire/websocket.ts";
import { serveObject } from "../wire/wire.ts";

type Hosting = {
  port: number;
  // Each store by the name it is served by, and the folder that keeps it.
  stores: Record<string, string>;
  // Each program running here by its name, served over the wire.
  programs?: Record<string, object>;
  site: string;
};

const blobName = /^[0-9a-f]{64}$/;

// A socket upgraded to reach a program, and its end of the wire once open.
type Upgraded = Parameters<typeof served>[0] & { data: { program: object; end?: ReturnType<typeof served> } };

export function host({ port, stores, programs = {}, site }: Hosting) {
  const headers = { "access-control-allow-origin": "*", "cache-control": "no-cache" };

  // A store's file as the page asks for it: a head, or a blob, gzipped; none else.
  async function storeFile(folder: string, rest: string[]): Promise<Response | null> {
    const [first, second, third] = rest;
    const within = first === "index" ? join(folder, "index") : folder;
    const [kind, name] = first === "index" ? [second, third] : [first, second];
    const more = first === "index" ? rest.length > 3 : rest.length > 2;
    if (more) return null;

    if (kind === "head" && name === undefined) {
      const file = Bun.file(join(within, "head"));
      const said = first === "index" ? headers : { ...headers, "x-glass-writes": "yes" };
      return (await file.exists())
        ? new Response(file, { headers: said })
        : new Response("", { status: 404, headers: said });
    }
    if (kind === "blobs" && name && blobName.test(name)) {
      const file = Bun.file(join(within, "blobs", name));
      if (!(await file.exists())) return null;
      return new Response(Bun.gzipSync(new Uint8Array(await file.arrayBuffer())), {
        headers: { ...headers, "cache-control": "max-age=31536000, immutable" },
      });
    }
    return null;
  }

  // A write a page sends a store's history: a blob, kept where its bytes match its name, or
  // the head, moved only if it still holds what the page read.
  async function storeWrite(folder: string, rest: string[], request: Request): Promise<Response | null> {
    const [kind, name, more] = rest;
    if (more !== undefined) return null;
    const history = folderStorage(folder);
    if (request.method === "PUT" && kind === "blobs" && name && blobName.test(name)) {
      const bytes = new Uint8Array(await request.arrayBuffer());
      if ((await nameOf(bytes)) !== name)
        return new Response("its bytes are not its name", { status: 400, headers });
      await history.put(bytes);
      return new Response(null, { status: 204, headers });
    }
    if (request.method === "POST" && kind === "head" && name === undefined) {
      const { from, to } = (await request.json()) as { from: string | null; to: string };
      if (typeof to !== "string" || !blobName.test(to))
        return new Response("no head", { status: 400, headers });
      return Response.json({ moved: await history.moveHead(from ?? null, to) }, { headers });
    }
    return null;
  }

  const server = Bun.serve({
    port,
    hostname: "127.0.0.1",

    // Each socket upgraded at wire/<name> serves that program until it closes.
    websocket: {
      open(socket: Upgraded) {
        socket.data.end = served(socket);
        serveObject(socket.data.end.channel, socket.data.program);
      },
      message: (socket: Upgraded, data: Uint8Array | string) => socket.data.end?.heard(data),
      close: (socket: Upgraded) => socket.data.end?.ended(),
    },

    async fetch(request, server) {
      const path = normalize(decodeURIComponent(new URL(request.url).pathname));
      if (!path.startsWith("/") || path.includes("..")) return new Response("not here", { status: 404 });

      const [, first, name, ...rest] = path.split("/");
      if (first === "wire" && name && Object.hasOwn(programs, name) && !rest.length)
        return server.upgrade(request, { data: { program: programs[name]! } })
          ? undefined
          : new Response("a program is reached by a WebSocket", { status: 400 });
      if (first === "strata" && name && Object.hasOwn(stores, name)) {
        const answer =
          request.method === "GET" || request.method === "HEAD"
            ? await storeFile(stores[name]!, rest)
            : await storeWrite(stores[name]!, rest, request);
        return answer ?? new Response("not here", { status: 404 });
      }

      const file = Bun.file(join(site, path.endsWith("/") ? `${path}index.html` : path));
      if (await file.exists()) return new Response(file, { headers });
      // A path holding nothing is the page's own, as a static host serves 404.html there.
      const page = Bun.file(join(site, "404.html"));
      if (await page.exists())
        return new Response(page, { status: 404, headers: { ...headers, "content-type": "text/html" } });
      return new Response("not here", { status: 404 });
    },
  });

  return {
    url: `http://127.0.0.1:${server.port}/`,
    stop: () => server.stop(true),
  };
}
