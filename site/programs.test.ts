// The programs this machine runs, served over the wire: one is reached at its name, a
// WebSocket opened there, and nothing else is.

import { afterAll, expect, test } from "bun:test";
import { webSocketChannel } from "../wire/websocket.ts";
import { disconnect, objectServedOn } from "../wire/wire.ts";
import { servePrograms } from "./programs.ts";

type Greeter = { greet(name: string): Promise<string> };
const served = servePrograms({ greeter: { greet: async (name: string) => `hello, ${name}` } }, 0);
afterAll(() => served.stop());

test("a program is reached over the wire at its name", async () => {
  const greeter = objectServedOn<Greeter>(webSocketChannel(`${served.url}/greeter`));
  expect(await greeter.greet("page")).toBe("hello, page");
  disconnect(greeter);
});

test("nothing else is served: a name no program has, or a plain request", async () => {
  expect((await fetch(`${served.url.replace(/^ws/, "http")}/elsewhere`)).status).toBe(404);
  expect((await fetch(`${served.url.replace(/^ws/, "http")}/greeter`)).status).toBe(400);
  const elsewhere = objectServedOn<Greeter>(webSocketChannel(`${served.url}/elsewhere`));
  await expect(elsewhere.greet("no one")).rejects.toThrow("it has stopped");
});
