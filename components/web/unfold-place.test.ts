// Unfolding proposes by position (unfold.tsx, a debt owed to the thread Propose by type,
// not position): the place it proposes at must be where the unfolded placeholder stands in
// every component unfolding, so the debt fails here before it fails silently on the page.

import { expect, test } from "bun:test";
import { holonsHere } from "../../stores.ts";

test("Brief and Value take what is unfolded at the place unfolding proposes at", async () => {
  const { components, glass } = await holonsHere("components", "glass");
  const unfolded = glass!.find((holon) => holon.name === "unfolded")!;
  const held = new Map([...components!, ...glass!].map((holon) => [holon.id, holon]));
  for (const name of ["Brief", "Value"]) {
    const input = components!.find((holon) => holon.name === name)!.body.input as { $ref: string }[];
    const place = input.findIndex(({ $ref }) => held.get($ref)?.instance.includes(unfolded.id));
    expect({ name, place }).toEqual({ name, place: 1 });
  }
});
