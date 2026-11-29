import { expect, test } from "bun:test";
import { aboutOf } from "./field.tsx";

test("what a value is told of itself, as its type's mould says it, and nothing else", () => {
  expect(aboutOf({ least: 0, most: 32, unit: "px", says: "How round.", shape: "number" })).toEqual({
    least: 0,
    most: 32,
    unit: "px",
    says: "How round.",
  });
  expect(aboutOf({ unit: "", least: "x" })).toEqual({});
  expect(aboutOf(null)).toEqual({});
});
