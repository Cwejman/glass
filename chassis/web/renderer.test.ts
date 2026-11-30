import { expect, test } from "bun:test";
import { matches } from "./renderer.ts";

const pressed = (key: string, held: Partial<KeyboardEvent> = {}) =>
  ({ key, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...held }) as KeyboardEvent;

test("a key as a binding names it, mod the command key on a Mac and control elsewhere", () => {
  expect(matches("mod+k", pressed("k", { metaKey: true }), true)).toBe(true);
  expect(matches("mod+k", pressed("k", { ctrlKey: true }), false)).toBe(true);
  expect(matches("mod+k", pressed("k", { ctrlKey: true }), true)).toBe(false);
  expect(matches("mod+shift+K", pressed("K", { metaKey: true, shiftKey: true }), true)).toBe(true);
  expect(matches("mod+k", pressed("k", { metaKey: true, shiftKey: true }), true)).toBe(false);
});
