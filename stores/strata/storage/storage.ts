import { isListed, listedNameOf } from "../../listed.ts";

// Where strata's bytes rest, in whatever place it runs: the one thing that differs
// between a machine and a browser. A storage knows nothing of holons or acts. It keeps
// blobs, each named by the SHA-256 of its bytes and never changed once written, and one
// head: a short text, which only moves.
//
// The head moves only if it still holds what the writer last saw, so of writers racing,
// one wins and the others read the new head and try again. Blobs can be read in part,
// at an offset, so strata reads the page it needs, not the whole blob.
//
// A strata store keeps two storages. Its history holds the commits and the shares, and
// its head names the latest commit: the record, which nothing derives. Its index holds the
// runs, and its head names the commit the index is up to and the runs that make it: all
// of it worked out from the history, so it can be lost and built again. Kept in git, a
// store keeps its history and leaves its index to be rebuilt.
//
// folder.ts keeps a storage in a folder on a machine.

export type Storages = { history: Storage; index: Storage };

export type Storage = {
  // Writes a blob and returns its name. Writing a blob that exists already does nothing.
  put(bytes: Uint8Array): Promise<string>;
  // Reads a blob, or length bytes of it from offset; a blob not kept throws Missing.
  read(name: string, offset?: number, length?: number): Promise<Uint8Array>;
  // Removes a blob that no head reaches any more, such as one written by a writer that
  // lost the race for the head.
  remove(name: string): Promise<void>;
  // The text the head holds, or null for a storage never written.
  head(): Promise<string | null>;
  // Sets the head to a text, only if it still holds from. Returns whether it moved.
  moveHead(from: string | null, to: string): Promise<boolean>;
  // Calls the listener with each new head, moved by this process or another. Returns
  // the function that stops it.
  watchHead(listener: (head: string | null) => void): () => void;
};

// What a storage throws when asked for a blob it does not keep, as when compaction
// removed a run a read was about to reach, so the read can begin again from the head.
export class Missing extends Error {
  constructor(name: string) {
    super(`the blob ${name} is not kept here`);
  }
}

// A blob's name: the hex SHA-256 of its bytes, by Web Crypto, in a browser or on a machine;
// or, for a listed blob, the hash of its list, once every line it holds is found there.
export async function nameOf(bytes: Uint8Array): Promise<string> {
  if (isListed(bytes)) return listedNameOf(bytes);
  const digest = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
