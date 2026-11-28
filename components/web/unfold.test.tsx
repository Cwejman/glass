// Unfolding, over the field as this repository holds it: the page's read offering what the
// address holds unfolded, a brief found by type for what is asked, and a face in it
// unfolded in place and folded again, each a step in the address the location holds.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { join } from "node:path";
import type { Engine, Read } from "../../engine/engine.ts";
import type { Ref } from "../../engine/read/values.ts";
import startLocation from "../../integrations/location/machine.ts";
import { applying, found, offered } from "../../language/shipped.ts";
import { draw } from "../../chassis/web/chassis.ts";
import { realizedOn } from "../../chassis/web/realized.ts";
import { engineOver, storesHere } from "../../stores.ts";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

let engine: Engine | undefined;
// Once what was drawn has let its reads go, the location is let go too.
afterAll(async () => {
  await Bun.sleep(300);
  await engine?.unmount("location");
});

const settled = async (test: () => unknown, within = 8000) => {
  for (const start = performance.now(); !(await test()); await Bun.sleep(10))
    if (performance.now() - start > within) throw new Error("it did not settle");
};

const repo = join(import.meta.dir, "../..");
const load = (path: string) => import(join(repo, path)).then((module) => module.default);

test("a face, and a card in a list, unfolds in place and folds again, what is unfolded held in the address, its history the way back", async () => {
  // Every store as it is kept, read only, but the location, running over the browser.
  const kept = new Map([...(await storesHere())].filter(([name]) => name !== "location"));
  engine = await engineOver(kept);
  const glass = await found((read) => engine!.read(read));

  const parsed = async (text: string) => {
    const answer = await engine!.read(applying(glass, "parse", text));
    if (!("value" in answer)) throw new Error(answer.problem);
    return answer.value as unknown as Read;
  };
  const foundation = await engine.read(await parsed('holon(@Knowledge/"The design"/"The foundation")'));
  if (!("value" in foundation)) throw new Error(foundation.problem);
  const { id } = foundation.value as unknown as { id: string };
  // The address set before the location starts, which follows the browser from then on.
  history.replaceState(null, "", `/?q=@${id}`);
  await engine.mount("location", await startLocation({ scope: "page" }), { write: true });

  // The page's read: Reader, given what the address asks, offering what it holds unfolded.
  const unfolded = (await parsed("@location:unfolded")).gives as Ref;
  const root = offered(await parsed('Reader(get(@location:params, "q"))'), [unfolded]);
  const told = await realizedOn((read) => engine!.read(read), glass, "web", load, {
    choose: "components:Choose",
    fallback: "components:Value",
    problem: "components:Problem",
  });
  const into = document.createElement("main");
  document.body.replaceChildren(into);
  const stop = await draw(into, root, { engine, glass, ...told });

  const unfold = () => into.querySelector<HTMLButtonElement>(".brief .face > .unfold");
  await settled(() => unfold());
  const label = unfold()!.getAttribute("aria-label")!;
  expect(label).toStartWith("Unfold ");
  expect(into.querySelector(".face.unfolded")).toBeNull();
  const steps = history.length;

  // Unfolded: the address holds it, a step in the history, and the brief is drawn in place.
  unfold()!.click();
  await settled(() => into.querySelector(".face.unfolded .brief h1"));
  const opened = new URLSearchParams(location.search).get("unfold")!;
  expect(opened).toMatch(/^[0-9A-Z]{15}$/);
  expect(history.length).toBe(steps + 1);
  expect(into.querySelector(".face.unfolded .brief h1")!.textContent).toBe(label.slice("Unfold ".length));
  expect(into.querySelector("[data-fixed]")).toBeNull();

  // The move is an event in the field: the location's newest commit says what it did.
  const logged = async () => {
    const answer = await engine!.read(await parsed('log("location")'));
    return "value" in answer ? (answer.value as { says: string }[]).map(({ says }) => says) : [];
  };
  expect((await logged())[0]).toBe(`unfolded ${label.slice("Unfold ".length)}`);
  // Made by the component that proposed it, Brief, as its holon names it.
  const made = await engine.read(await parsed('log("location") | map(e => e.by)'));
  const brief = await engine.read(await parsed("holon(@components:Brief)"));
  expect((made as unknown as { value: string[] }).value[0]).toBe(
    (brief as unknown as { value: { id: string } }).value.id,
  );

  // Folded again: the address no longer holds it, and the card leads to it once more.
  into.querySelector<HTMLButtonElement>(".face.unfolded > .unfold")!.click();
  await settled(() => !into.querySelector(".face.unfolded"));
  expect(new URLSearchParams(location.search).get("unfold")).toBeNull();
  expect(history.length).toBe(steps + 2);
  expect((await logged()).slice(0, 2)).toEqual([
    `folded ${label.slice("Unfold ".length)}`,
    `unfolded ${label.slice("Unfold ".length)}`,
  ]);

  // What is unfolded is the address alone: written there, the brief unfolds again.
  history.pushState(null, "", `/?q=@${id}&unfold=${opened}`);
  window.dispatchEvent(new PopStateEvent("popstate"));
  await settled(() => into.querySelector(".face.unfolded .brief h1"));
  // The browser's own move is an event too, saying where it went.
  expect((await logged())[0]).toStartWith("moved to /?q=");
  // Made by the location, which holds the browser in the field.
  const moved = await engine.read(await parsed('log("location") | map(e => e.by)'));
  const integration = await engine.read(await parsed("holon(@location:location)"));
  expect((moved as unknown as { value: string[] }).value[0]).toBe(
    (integration as unknown as { value: { id: string } }).value.id,
  );

  // The moves are navigable: Moves draws each, newest first, a link back to the address
  // it left, read from the location's past by versions.
  const trail = await engine.read(await parsed("versions(@location:params) | map(p => p.unfold)"));
  expect((trail as unknown as { value: (string | null)[] }).value.slice(0, 3)).toEqual([
    opened,
    null,
    opened,
  ]);
  const movesInto = document.createElement("section");
  const stopMoves = await draw(
    movesInto,
    await parsed('Moves(log("location"), versions(@location:params))'),
    {
      engine,
      glass,
      ...told,
    },
  );
  await settled(() => movesInto.querySelectorAll(".moves li").length >= 4);
  const links = [...movesInto.querySelectorAll<HTMLAnchorElement>(".moves a")];
  expect(links[1]!.textContent).toBe(`folded ${label.slice("Unfold ".length)}`);
  expect(new URL(links[2]!.href).searchParams.get("unfold")).toBe(opened);
  stopMoves();

  // A card in a list unfolds the same way: the wiki's store, its contents as cards, one
  // drawn in place across the list by the component its type finds.
  const wiki = await engine.read(await parsed('find(?s, [?s, "name", "wiki"], [?s, "store", "wiki"])'));
  const [store] = (wiki as { value: Ref[] }).value;
  history.pushState(null, "", `/?q=@${store!.$ref}`);
  window.dispatchEvent(new PopStateEvent("popstate"));
  const card = () => into.querySelector<HTMLButtonElement>(".rows > li > .unfold");
  await settled(() => card());
  card()!.click();
  await settled(() => into.querySelector(".rows > li.unfolded [data-component]"));
  expect(new URLSearchParams(location.search).get("unfold")).toMatch(/^[0-9A-Z]{15}$/);
  into.querySelector<HTMLButtonElement>(".rows > li.unfolded > .unfold")!.click();
  await settled(() => !into.querySelector(".rows > li.unfolded"));
  expect(new URLSearchParams(location.search).get("unfold")).toBeNull();
  stop();
}, 30000);
