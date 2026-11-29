import { describe, expect, test } from "bun:test";
import { placed } from "./overlay.ts";

const room = { width: 800, height: 600 };
const at = (x: number, y: number) => ({ left: x, top: y, right: x, bottom: y });

describe("an overlay placed by where it was opened from", () => {
  test("below and to the right of a point, where there is room", () => {
    expect(placed({ width: 200, height: 100 }, at(100, 100), room)).toEqual({ left: 100, top: 104 });
  });

  test("above where there is no room below, and more above", () => {
    expect(placed({ width: 200, height: 100 }, at(100, 560), room)).toEqual({ left: 100, top: 456 });
  });

  test("aligned to the right of what it opened from where it would pass the edge", () => {
    const button = { left: 700, top: 100, right: 780, bottom: 120 };
    expect(placed({ width: 200, height: 100 }, button, room)).toEqual({ left: 568, top: 124 });
  });

  test("never past the window's edge, its top first where it is taller", () => {
    expect(placed({ width: 900, height: 700 }, at(400, 300), room)).toEqual({ left: 32, top: 32 });
  });
});
