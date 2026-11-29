import { expect, test } from "bun:test";
import { variablesOf } from "./theming.ts";

test("a theme's numbers as the look's variables, in the web's unit for the kind its type gives each", () => {
  const theme = { body: { s3: 12, ratio: 1.3, measure: 40, quick: 0.25, over: { $ref: "x" }, gone: Number.NaN } };
  const moulds = [
    { s3: { unit: "length" }, measure: { unit: "size" }, quick: { unit: "duration" }, ratio: { says: "no unit" } },
  ];

  expect(variablesOf(theme, moulds)).toEqual({ "--s3": "12px", "--ratio": "1.3", "--measure": "40rem", "--quick": "0.25s" });
  expect(variablesOf(null, null)).toEqual({});
});
