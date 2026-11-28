// The natives of history: a store's commits, newest first, each with when, what it says,
// its content hash, who made it, the heads its maker had read, by store root, and which
// holons it took out; and a holon's versions, newest first, each the body it had and the
// hash of the act that set it, as the log names acts; so what
// follows from history can be written in the language upon it.

import type { Calling, Native } from "./natives.ts";
import { isRef, type Value } from "../values.ts";

export function history({ field }: Calling): Record<string, Native> {
  return {
    log: async ([store]) =>
      (await field.log(String(store))).map(({ hash, when, says, by, at, gone }) => ({
        when,
        says,
        hash,
        by: by ?? null,
        at: (at ?? []).map(([root, head]) => ({ store: { $ref: root }, head: head as never })),
        gone,
      })),
    // A holon's versions, newest first, each its body as it stood and the act that set
    // it, as far as whatever holds it keeps its past, so every point in its time can be
    // read, and each known by the commit the log gives.
    versions: async ([holon]) => {
      const id = isRef(holon) ? holon.$ref : null;
      return id
        ? (await field.versions(id)).map(({ act, holon }) => ({ hash: act, body: holon.body as Value }))
        : null;
    },
  };
}
