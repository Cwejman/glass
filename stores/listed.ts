// A listed blob: lines named by the hash of the list of their hashes, rather than by the
// hash of their bytes. So a blob may hold all of its lines or only some, and is named and
// checked the same: every line it holds is hashed and found in the list, and the list is
// hashed and found to be its name. A store keeping a share whole holds every line; one
// keeping it in part, as a store read from another at less fidelity, or one whose holons
// went elsewhere, holds some, under the same name.
//
// Kept whole, the list follows from the lines, so it is not written: the bytes are
// "whole\n" and then the lines, joined by newlines. Kept in part, the list is written,
// since the lines missing cannot give it: "listed\n", how many lines it names as four
// bytes, big-endian, the SHA-256 of each line, 32 bytes each, in the lines' order, and
// then the lines it holds. A line holds no newline.

const encoder = new TextEncoder();
const wholeMark = encoder.encode("whole\n");
const listedMark = encoder.encode("listed\n");
const newline = 10;

const sha = async (bytes: Uint8Array) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as BufferSource));

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const marked = (bytes: Uint8Array, mark: Uint8Array) =>
  bytes.length >= mark.length && mark.every((byte, i) => bytes[i] === byte);

const joined = (head: Uint8Array, lines: Uint8Array[]) => {
  const body = lines.reduce((size, line) => size + line.length, Math.max(0, lines.length - 1));
  const bytes = new Uint8Array(head.length + body);
  bytes.set(head, 0);
  let at = head.length;
  for (const [i, line] of lines.entries()) {
    if (i) bytes[at++] = newline;
    bytes.set(line, at);
    at += line.length;
  }
  return bytes;
};

// The list of some lines' hashes, and its name.
export async function listOf(lines: Uint8Array[]) {
  const list = new Uint8Array(32 * lines.length);
  for (const [i, line] of lines.entries()) list.set(await sha(line), 32 * i);
  return { list, name: hex(await sha(list)) };
}

// A listed blob kept whole, and its name.
export async function whole(lines: Uint8Array[]): Promise<{ bytes: Uint8Array; name: string }> {
  return { bytes: joined(wholeMark, lines), name: (await listOf(lines)).name };
}

// A listed blob kept in part: the list of every line, and the lines it holds.
export function inPart(list: Uint8Array, lines: Uint8Array[]): Uint8Array {
  const head = new Uint8Array(listedMark.length + 4 + list.length);
  head.set(listedMark, 0);
  new DataView(head.buffer).setUint32(listedMark.length, list.length / 32);
  head.set(list, listedMark.length + 4);
  return joined(head, lines);
}

export const isListed = (bytes: Uint8Array) =>
  marked(bytes, wholeMark) || (marked(bytes, listedMark) && bytes.length >= listedMark.length + 4);

// Where a listed blob's lines begin.
export function linesStart(bytes: Uint8Array): number {
  if (marked(bytes, wholeMark)) return wholeMark.length;
  return listedMark.length + 4 + 32 * new DataView(bytes.buffer, bytes.byteOffset).getUint32(listedMark.length);
}

// Where the lines begin in a listed blob kept whole.
export const wholeStart = wholeMark.length;

// The lines a listed blob holds, as bytes.
export function linesOf(bytes: Uint8Array): Uint8Array[] {
  const held = bytes.subarray(Math.min(linesStart(bytes), bytes.length));
  if (!held.length) return [];

  const lines: Uint8Array[] = [];
  for (let from = 0, i = 0; i <= held.length; i++)
    if (i === held.length || held[i] === newline) {
      lines.push(held.subarray(from, i));
      from = i + 1;
    }
  return lines;
}

// A listed blob's name, the hash of its list: worked out from its lines when it is kept
// whole; when kept in part, once every line it holds is found in its list. It throws
// where one is not, or where the blob is cut short of its list.
export async function listedNameOf(bytes: Uint8Array): Promise<string> {
  if (marked(bytes, wholeMark)) return (await listOf(linesOf(bytes))).name;

  const start = linesStart(bytes);
  if (bytes.length < start) throw new Error("a listed blob cut short of its list");
  const list = bytes.subarray(listedMark.length + 4, start);
  const named = new Set<string>();
  for (let i = 0; i < list.length; i += 32) named.add(hex(list.subarray(i, i + 32)));
  for (const line of linesOf(bytes))
    if (!named.has(hex(await sha(line)))) throw new Error("a listed blob holds a line its list does not name");

  return hex(await sha(list));
}
