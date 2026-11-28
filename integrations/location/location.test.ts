// The location's past: each commit known by its own hash, so an address come back to is a
// commit of its own and every head before it still reads, and each commit keeping only
// what it changed.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { beforeAll, expect, test } from "bun:test";
import type { Head, Store, Version } from "../../stores/store.ts";
import startLocation from "./machine.ts";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

const decoder = new TextDecoder();
const read = async (store: Store, head: Head, question: Parameters<Store["read"]>[1]) =>
  decoder
    .decode(await store.read(head, question))
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));

test("an address come back to is a commit of its own, every head before it still read, and each commit keeps only what it changed", async () => {
  history.replaceState(null, "", "/?q=A");
  const store = await startLocation({ scope: "page" });
  const heads: Head[] = [];
  const stop = await store.subscribe((head) => void (head && heads.at(-1) !== head && heads.push(head)));
  const go = async (to: string) => {
    const before = heads.length;
    history.pushState(null, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
    for (let tries = 0; heads.length === before; tries++) {
      if (tries > 200) throw new Error("the location did not move");
      await Bun.sleep(5);
    }
  };
  await go("/?q=B");
  await go("/?q=A");
  await go("/?q=A#there");

  // Four commits, A, B, A again and its hash, each a head of its own.
  expect(heads.length).toBe(4);
  expect(new Set(heads.map(({ commit }) => commit)).size).toBe(4);
  expect(new Set(heads.map(({ act }) => act)).size).toBe(4);

  const [paramsId] = (await read(store, heads[3]!, { facts: { a: "name", v: "params" } })).map(
    ({ e }: { e: string }) => e,
  );

  // Every head still reads, as it stood: its acts from it back, and the params' versions.
  for (const [i, head] of heads.entries()) {
    expect((await read(store, head, { acts: {} })).map(({ hash }) => hash)).toEqual(
      heads
        .slice(0, i + 1)
        .map(({ act }) => act)
        .reverse(),
    );
  }
  const asked = async (head: Head) =>
    ((await read(store, head, { versions: paramsId })) as Version[]).map(({ holon }) => holon.body.q);
  expect(await asked(heads[0]!)).toEqual(["A"]);
  expect(await asked(heads[1]!)).toEqual(["B", "A"]);
  expect(await asked(heads[2]!)).toEqual(["A", "B", "A"]);
  // The hash moved and the params did not: no version of them kept again.
  expect(await asked(heads[3]!)).toEqual(["A", "B", "A"]);
  // Each version names the act that set it.
  expect(((await read(store, heads[3]!, { versions: paramsId })) as Version[]).map(({ act }) => act)).toEqual(
    heads
      .slice(0, 3)
      .map(({ act }) => act)
      .reverse(),
  );

  // Each act is known as taken, the present's alone kept.
  expect(await read(store, heads[3]!, { act: heads[2]!.act })).toEqual([{ act: heads[2]!.act, kept: false }]);
  expect(await read(store, heads[3]!, { act: heads[3]!.act })).toEqual([{ act: heads[3]!.act }]);
  stop();
});
