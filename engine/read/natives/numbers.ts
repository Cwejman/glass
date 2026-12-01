// The natives of numbers: arithmetic, and what shapes a number, worked out as the GPU works
// them out, so a function means the same wherever it runs. Each works on numbers, or on
// lists of numbers item by item, a number spread across a list as wide as the others, as
// GLSL does with a vector. Every one is total: given what it cannot use, lists of two
// lengths, or what gives no number, it gives null, never fails.

import type { Value } from "../values.ts";

type Numbers = (...given: number[]) => number;

// A native over numbers, made to work item by item on lists of them.
function pointwise(fn: Numbers): (given: Value[]) => Value {
  return (given) => {
    const lists = given.filter(Array.isArray) as Value[][];
    if (lists.length === 0) {
      if (!given.every((value) => typeof value === "number")) return null;
      const got = fn(...(given as number[]));
      return Number.isFinite(got) ? got : null;
    }
    const width = lists[0]!.length;
    if (lists.some((each) => each.length !== width)) return null;
    const items: number[] = [];
    for (let i = 0; i < width; i++) {
      const at = given.map((value) => (Array.isArray(value) ? value[i] : value));
      if (!at.every((value) => typeof value === "number")) return null;
      const got = fn(...(at as number[]));
      if (!Number.isFinite(got)) return null;
      items.push(got);
    }
    return items;
  };
}

const clamped = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

export const numbers: Record<string, (given: Value[]) => Value> = {
  add: pointwise((a, b) => a + b),
  sub: pointwise((a, b) => a - b),
  mul: pointwise((a, b) => a * b),
  div: pointwise((a, b) => a / b),
  min: pointwise((a, b) => Math.min(a, b)),
  max: pointwise((a, b) => Math.max(a, b)),
  clamp: pointwise(clamped),
  mix: pointwise((from, to, amount) => from + (to - from) * amount),
  smoothstep: pointwise((low, high, value) => {
    const t = clamped((value - low) / (high - low), 0, 1);
    return t * t * (3 - 2 * t);
  }),
  floor: pointwise(Math.floor),
  ceil: pointwise(Math.ceil),
  round: pointwise(Math.round),
  fract: pointwise((value) => value - Math.floor(value)),
  abs: pointwise(Math.abs),
  sin: pointwise(Math.sin),
  cos: pointwise(Math.cos),
  exp: pointwise(Math.exp),
  pow: pointwise(Math.pow),
  ln: pointwise(Math.log),
};
