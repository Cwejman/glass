import { describe, expect, test } from "bun:test";
import { partHashOf, partOf } from "./act.ts";
import { inPart, linesOf, listedNameOf, listOf } from "./listed.ts";
import type { Holon } from "./store.ts";
import { nameOf } from "./strata/storage/storage.ts";

const decoder = new TextDecoder();

const holon = (n: number): Holon => ({
  id: `1M00000000000${String(n).padStart(2, "0")}`,
  instance: [],
  name: `h${n}`,
  body: { text: `holon ${n}` },
});
const holons = [holon(3), holon(1), holon(2)];

// A listed blob keeping only some of its lines, as a store holding a part in part would.
async function holding(bytes: Uint8Array, kept: number[]) {
  const lines = linesOf(bytes);
  return inPart((await listOf(lines)).list, lines.filter((_, i) => kept.includes(i)));
}

describe("a part listed by its holons' hashes", () => {
  test("is named by its list, the hash the act names, and holds its holons in id order", async () => {
    const part = (await partOf(holons))!;
    expect(part.hash).toBe((await partHashOf(holons))!);
    expect(await nameOf(part.bytes)).toBe(part.hash);
    expect(linesOf(part.bytes).map((line) => JSON.parse(decoder.decode(line)).name)).toEqual(["h1", "h2", "h3"]);
    expect(await partHashOf([])).toBeNull();
  });

  test("keeps its name holding only some of its holons, or none", async () => {
    const part = (await partOf(holons))!;
    const some = await holding(part.bytes, [0, 2]);
    expect(linesOf(some)).toHaveLength(2);
    expect(await nameOf(some)).toBe(part.hash);
    expect(await nameOf(await holding(part.bytes, []))).toBe(part.hash);
  });

  test("is refused holding a holon its list does not name, or cut short of its list", async () => {
    const part = (await partOf(holons))!;
    const forged = await holding(part.bytes, [0]);
    forged[forged.length - 2] ^= 1;
    await expect(listedNameOf(forged)).rejects.toThrow("does not name");
    await expect(nameOf((await holding(part.bytes, [0, 1, 2])).subarray(0, 20))).rejects.toThrow("cut short");
  });
});
