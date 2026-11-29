import { describe, expect, test } from "bun:test";
import { flexOf, moved, movable, sizesOf } from "./list.tsx";

describe("a list's sizes", () => {
  test("each item's size in order, fitting where none or none that reads is given", () => {
    expect(sizesOf({ each: [{ fixed: 200 }, { grow: 2 }, "x"] }, 4)).toEqual([
      { fixed: 200 },
      { grow: 2 },
      { fit: true },
      { fit: true },
    ]);
    expect(sizesOf(null, 2)).toBeUndefined();
  });

  test("laid out as the browser shares a length", () => {
    expect([{ fixed: 200 }, { grow: 2 }, { fit: true as const }].map(flexOf)).toEqual([
      "0 0 200px",
      "2 1 0",
      "0 1 auto",
    ]);
  });

  test("an edge moves where one side is fixed, or both grow", () => {
    expect(movable({ fixed: 1 }, { fit: true })).toBe(true);
    expect(movable({ grow: 1 }, { grow: 1 })).toBe(true);
    expect(movable({ grow: 1 }, { fit: true })).toBe(false);
  });

  test("a fixed item takes the length moved, the one before the edge first", () => {
    expect(moved({ fixed: 200 }, { grow: 1 }, [200, 400], 50)).toEqual([{ fixed: 250 }, { grow: 1 }]);
    expect(moved({ grow: 1 }, { fixed: 200 }, [400, 200], 50)).toEqual([{ grow: 1 }, { fixed: 150 }]);
    expect(moved({ fixed: 100 }, { fixed: 100 }, [100, 100], 20)).toEqual([{ fixed: 120 }, { fixed: 80 }]);
  });

  test("two growing share their weight as their lengths now stand, never past the least", () => {
    expect(moved({ grow: 1 }, { grow: 1, min: 10 }, [300, 300], 150)).toEqual([{ grow: 1.5 }, { grow: 0.5, min: 10 }]);
    expect(moved({ fixed: 100 }, { grow: 1 }, [100, 100], 500)).toEqual([{ fixed: 176 }, { grow: 1 }]);
  });
});
