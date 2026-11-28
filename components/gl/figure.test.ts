// The figure of a brief, over the field as this repository holds it: drawn in light beside
// the brief Reader shows, a lobe for each brief it holds, and a face pressed in it unfolded
// as the brief's own control unfolds it, the one state the address holds, so the page and
// the figure change together. The page here has no WebGL, so what is checked is the frame
// as data and the regions laid over the canvas.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { join } from "node:path";
import type { Engine, Read } from "../../engine/engine.ts";
import type { Ref } from "../../engine/read/values.ts";
import startLocation from "../../integrations/location/machine.ts";
import { applying, found, offered } from "../../language/shipped.ts";
import { draw } from "../../chassis/web/chassis.ts";
import { hosted } from "../../chassis/gl/gl.ts";
import { realizedOn } from "../../chassis/web/realized.ts";
import { engineOver, storesHere } from "../../stores.ts";
import { birthOf, frameOf, type Lobe } from "./figure.ts";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

let engine: Engine | undefined;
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

test("a frame is data: a lobe for each brief, lit where it is read through or unfolded, each face a region", () => {
  const lobe = (id: string, face: boolean, lit: boolean, angle: number): Lobe => ({
    id,
    name: id,
    measure: 100,
    face,
    angle,
    span: 1,
    from: 0.14,
    reach: 0.1,
    depth: 0,
    lit,
    birth: birthOf(id),
  });
  const toggled: string[] = [];
  const unfolding = { open: new Set(["1M7JND1XQPFA000"]), toggle: async (id: string) => !!toggled.push(id) };
  const frame = frameOf(
    [
      lobe("1M7JND1XQPFA000", true, true, 0.5),
      lobe("1M7JND1XQPFA008", true, false, 1.5),
      lobe("1M8E3RXDGRWN001", false, true, 3),
    ],
    unfolding,
  );
  expect(frame.uniforms.u_count).toBe(3);
  const light = frame.uniforms.u_light as number[];
  expect([light[0], light[4], light[8]]).toEqual([1, 0, 1]);
  // The newest born is the brightest.
  expect(light[9]).toBe(1);
  expect(frame.regions!.map(({ label }) => label)).toEqual([
    "Fold 1M7JND1XQPFA000",
    "Unfold 1M7JND1XQPFA008",
  ]);
  void frame.regions![1]!.press!();
  expect(toggled).toEqual(["1M7JND1XQPFA008"]);
});

test("the figure stands beside the brief read, and a face pressed in it unfolds on the page as in the address", async () => {
  const kept = new Map([...(await storesHere())].filter(([name]) => name !== "location"));
  engine = await engineOver(kept);
  const glass = await found((read) => engine!.read(read));
  const parsed = async (text: string) => {
    const answer = await engine!.read(applying(glass, "parse", text));
    if (!("value" in answer)) throw new Error(answer.problem);
    return answer.value as unknown as Read;
  };
  history.replaceState(null, "", `/?q=@Knowledge`);
  await engine.mount("location", await startLocation({ scope: "page" }), { write: true });

  const unfolded = (await parsed("@location:unfolded")).gives as Ref;
  const root = offered(await parsed('Reader(get(@location:params, "q"))'), [unfolded]);
  const told = await realizedOn(
    (read) => engine!.read(read),
    glass,
    "web",
    load,
    { choose: "components:Choose", fallback: "components:Value", problem: "components:Problem" },
    { gl: hosted },
  );
  const into = document.createElement("main");
  document.body.replaceChildren(into);
  const stop = await draw(into, root, { engine, glass, ...told });

  const region = (name: string) =>
    into.querySelector<HTMLButtonElement>(`.lit .regions button[title$=" ${name}"]`);
  await settled(() => region("The design") && into.querySelector(".brief h1"));
  const figure = into.querySelector(".lit")!;
  expect(figure.querySelector("canvas")!.getAttribute("aria-label")).toStartWith(
    "The figure of what is read: 6 briefs",
  );
  expect(region("The design")!.getAttribute("aria-label")).toBe("Unfold The design");
  expect(into.querySelector(".face.unfolded")).toBeNull();

  // Pressed in the figure: unfolded in the address, on the page, and lit in the figure.
  region("The design")!.click();
  await settled(() => into.querySelector(".face.unfolded .brief h1"));
  expect(into.querySelector(".face.unfolded .brief h1")!.textContent).toBe("The design");
  expect(new URLSearchParams(location.search).get("unfold")).toMatch(/^[0-9A-Z]{15}$/);
  await settled(() => region("The design")?.getAttribute("aria-pressed") === "true");
  expect(region("The design")!.getAttribute("aria-label")).toBe("Fold The design");
  // Its own briefs open as a ring beyond it.
  const says = () => figure.querySelector("canvas")!.getAttribute("aria-label")!;
  await settled(() => /The design unfolded, [1-9]\d* beyond/.test(says()));

  // Folded from the page's own control: the figure follows, one state.
  into.querySelector<HTMLButtonElement>(".face.unfolded > .unfold")!.click();
  await settled(
    () =>
      region("The design")?.getAttribute("aria-pressed") === "false" && !into.querySelector(".face.unfolded"),
  );
  expect(new URLSearchParams(location.search).get("unfold")).toBeNull();
  stop();
}, 20000);
