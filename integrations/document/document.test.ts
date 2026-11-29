import { expect, test } from "bun:test";
import { variablesOf } from "./document.ts";

test("a theme's numbers as the look's variables, each in the unit its type gives it", () => {
  const theme = { body: { s3: 12, ratio: 1.3, measure: 40, says: "words", gone: Number.NaN } };
  const moulds = [{ s3: { unit: "px" }, measure: { unit: "rem" }, ratio: { says: "no unit" } }];
  expect(variablesOf(theme, moulds)).toEqual({ "--s3": "12px", "--ratio": "1.3", "--measure": "40rem" });
  expect(variablesOf(null, null)).toEqual({});
});
