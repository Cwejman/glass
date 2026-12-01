import { describe, expect, test } from "bun:test";
import { numbers } from "./numbers.ts";

describe("the natives of numbers", () => {
  test("work on numbers as GLSL does", () => {
    expect(numbers.mix!([0, 10, 0.25])).toBe(2.5);
    expect(numbers.smoothstep!([0, 1, 0.5])).toBe(0.5);
    expect(numbers.smoothstep!([0, 1, 2])).toBe(1);
    expect(numbers.fract!([-0.25])).toBe(0.75);
    expect(numbers.clamp!([5, 0, 1])).toBe(1);
  });

  test("work on lists item by item, a number spread across a list", () => {
    expect(numbers.add!([[1, 2], [3, 4]])).toEqual([4, 6]);
    expect(numbers.mul!([[1, 2, 3], 2])).toEqual([2, 4, 6]);
    expect(numbers.mix!([[0, 0], [10, 20], 0.5])).toEqual([5, 10]);
  });

  test("give null for what they cannot use, never fail", () => {
    expect(numbers.add!([[1, 2], [3]])).toBeNull();
    expect(numbers.add!(["a", 1])).toBeNull();
    expect(numbers.add!([[1, "a"], 1])).toBeNull();
    expect(numbers.div!([1, 0])).toBeNull();
    expect(numbers.ln!([0])).toBeNull();
  });
});
