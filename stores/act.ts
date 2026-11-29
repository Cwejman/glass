// What an act is, the same in every store it touches and for every kind of store: its
// parts, written the one way, and its content hash. The engine makes both before it offers
// the act; each store checks its own part and the hash before taking it.
//
// A part is the holons one store keeps of an act, one line of canonical JSON (RFC 8785)
// each, in the order of their ids, kept as a listed blob (listed.ts): named by the hash of
// the list of each line's hash. So the part's hash, which the act names, rests on every holon's own hash, and a store may keep a part in part, some of its
// holons held elsewhere, and still check what it keeps against the act. A part says
// nothing of the versions before, which differ from store to store, so it follows from the
// act alone.
//
// The content hash is the SHA-256 of the canonical JSON of {when, says, by, at, gone,
// parts}: what happened, what its maker had read, every store's share of it by hash, and
// nothing of where it stands in any store's history.

import { canonical } from "./canonical.ts";
import { listOf, whole } from "./listed.ts";
import type { Act, Holon } from "./store.ts";

const encoder = new TextEncoder();

// Holons in the order a part holds them, by id.
export const byId = (a: Holon, b: Holon) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// A holon's line in a part.
export const lineOf = (holon: Holon) => canonical(holon);

const linesIn = (holons: Holon[]) => [...holons].sort(byId).map((holon) => encoder.encode(lineOf(holon)));

// A part's bytes, holding every holon, and its hash; or null where a store keeps none of
// the act's holons.
export async function partOf(holons: Holon[]): Promise<{ bytes: Uint8Array; hash: string } | null> {
  if (!holons.length) return null;
  const { bytes, name } = await whole(linesIn(holons));
  return { bytes, hash: name };
}

// A part's hash, as the act names it, or null where a store keeps none of the act's
// holons.
export async function partHashOf(holons: Holon[]): Promise<string | null> {
  return holons.length ? (await listOf(linesIn(holons))).name : null;
}

// What an act says, which its content hash is the hash of.
export function contentOf({
  when,
  says,
  by,
  at,
  gone,
  parts,
}: Pick<Act, "when" | "says" | "by" | "at" | "gone" | "parts">) {
  return canonical({ when, says, by, at, gone, parts });
}

// The hex SHA-256 of bytes or text.
export async function hashOf(content: Uint8Array | string): Promise<string> {
  const bytes = typeof content === "string" ? encoder.encode(content) : content;
  const digest = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
