// The primitives Tree, Pane and the rest are written upon, each on a page of its own:
// a press proposing the next state it is given, marked when on; words in their roles; a
// badge tinted by its hue or grey; and code numbered and coloured line by line.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { beforeAll, expect, test } from "bun:test";
import type { Value } from "../../engine/read/values.ts";
import type { IO } from "../../renderers/dom/draw.ts";
import { badge } from "./badge.tsx";
import { code } from "./code.tsx";
import { press } from "./press.tsx";
import { text } from "./text.tsx";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

// What the chassis gives a primitive: what it draws within, a mark of it; what it proposes, kept.
function io() {
  const proposed: Value[] = [];
  const given: IO = {
    read: () => undefined,
    ask: async () => ({ value: null }),
    draw: (value) => Object.assign(document.createElement("i"), { textContent: JSON.stringify(value) }),
    propose: async (value) => (proposed.push(value), true),
    remove: async () => false,
    pick: () => {},
    outline: () => {},
  };
  return { io: given, proposed };
}

test("a press draws what it holds, and pressed proposes the next state it was given", () => {
  const { io: given, proposed } = io();
  const pressed = press(["a row", { open: {} }, { open: { a: true } }], given) as HTMLElement;
  expect(pressed.textContent).toBe('"a row"');
  pressed.click();
  expect(proposed).toEqual([{ open: { a: true } }]);
});

test("a press marked on is shown so", () => {
  const on = press(["a row", {}, {}, true], io().io) as HTMLElement;
  expect(on.classList.contains("on")).toBe(true);
  expect(on.getAttribute("aria-pressed")).toBe("true");
  expect((press(["a row", {}, {}], io().io) as HTMLElement).classList.contains("on")).toBe(false);
});

test("words take the role they are given; without words, nothing", () => {
  const note = text(["6eb6aea", "note"], io().io) as HTMLElement;
  expect([note.className, note.textContent]).toEqual(["text note", "6eb6aea"]);
  expect((text([null, "label"], io().io) as HTMLElement).textContent).toBe("");
});

test("a badge is tinted by its hue, or grey without one", () => {
  const tinted = badge(["TS", 210], io().io) as HTMLElement;
  expect([tinted.textContent, tinted.getAttribute("style")]).toEqual(["TS", "--hue: 210"]);
  expect((badge(["DIR"], io().io) as HTMLElement).getAttribute("style")).toBeNull();
});

test("code is drawn line by line, numbered, its words coloured by what they are", () => {
  const ts = code(['// a remark\nconst n = 1;\nlet s = "two";', "ts"], io().io) as HTMLElement;
  expect([...ts.querySelectorAll(".line .number")].map((l) => l.textContent)).toEqual(["1", "2", "3"]);
  expect(ts.querySelector(".remark")!.textContent).toBe("// a remark");
  expect([...ts.querySelectorAll(".kept")].map((k) => k.textContent)).toEqual(["const", "let"]);
  expect(ts.querySelector(".string")!.textContent).toBe('"two"');
  expect(ts.querySelector(".number-literal")!.textContent).toBe("1");
});
