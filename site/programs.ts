// The programs this machine runs for a page that cannot run them itself, as git is: each
// served over the wire, on a WebSocket at a set address, so a page finds them there
// wherever it was served from, this machine's host or the published site. Until the
// engine runs programs itself.

import { servingSockets } from "../wire/websocket.ts";

export const programsAt = "ws://127.0.0.1:4329";

// Serves each program at its name, as programsAt/<name>, and nothing else.
export function servePrograms(programs: Record<string, object>, port = Number(new URL(programsAt).port)) {
  const server = Bun.serve({
    port,
    hostname: "127.0.0.1",
    websocket: servingSockets,
    fetch(request, server) {
      const name = new URL(request.url).pathname.slice(1);
      if (!Object.hasOwn(programs, name))
        return new Response(`no program here is called ${name}`, { status: 404 });
      return server.upgrade(request, { data: { object: programs[name]! } })
        ? undefined
        : new Response("a program is reached by a WebSocket", { status: 400 });
    },
  });
  return { url: `ws://127.0.0.1:${server.port}`, stop: () => server.stop(true) };
}
