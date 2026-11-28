// Moves: each move a link to where it went, paired with what its address asked by the
// commit that set it, so a move that changed nothing asked leads where the one before it
// left the address.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { beforeAll, expect, test } from "bun:test";
import type { Value } from "../../engine/read/values.ts";
import moves from "./moves.tsx";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

test("a move leads to where it went, paired by hash, a move that asked nothing new leading where the one before it left", () => {
  const when = "2026-11-28T03:00:00.000Z";
  // Newest first: a move of the hash alone, which set no params, then B, then A.
  const events = [
    { hash: "c", says: "moved to /?q=B#there", when },
    { hash: "b", says: "moved to /?q=B", when },
    { hash: "a", says: "opened to /?q=A", when },
  ];
  const versions = [
    { hash: "b", body: { q: "B" } },
    { hash: "a", body: { q: "A" } },
  ];
  const drawn = (moves as (given: Value[]) => HTMLElement)([events, versions] as never);
  const links = [...drawn.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href")]);
  expect(links).toEqual([
    ["moved to /?q=B#there", "/?q=B"],
    ["moved to /?q=B", "/?q=B"],
    ["opened to /?q=A", "/?q=A"],
  ]);
});
