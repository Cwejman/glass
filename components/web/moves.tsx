// The moves made through the field, newest first: each what it said and when, a link to
// where it went, so the history of navigation is itself navigated. Given the location's
// commits and the versions of what its address asked: log("location") and
// versions(@location:params). A version is known by the commit that set it, by hash, and
// a move that changed nothing asked went where the one before it left the address.
// Following one is the browser's own move, which the location commits in turn; nothing is
// kept here.

import { h } from "./jsx.ts";
import { isRecord } from "../../engine/read/values.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { hrefAsking } from "./link.ts";

export const moves: Realization = ([events = null, asked = null]) => {
  const said = Array.isArray(events) ? events.filter(isRecord) : [];
  if (!said.length) return <p class="note">No move made yet.</p>;
  const set = new Map(
    (Array.isArray(asked) ? asked.filter(isRecord) : []).map((version) => [version.hash, version.body]),
  );
  // Where each went, from the oldest move on, carried where one set nothing asked.
  let params: Record<string, string> = {};
  const went = said
    .toReversed()
    .map((event) => {
      const body = set.get(event.hash);
      if (isRecord(body)) params = body as Record<string, string>;
      return params;
    })
    .toReversed();
  return (
    <ol class="moves">
      {said.map((event, i) => {
        const when = typeof event.when === "string" ? new Date(event.when) : undefined;
        return (
          <li class={i === 0 ? "here" : undefined}>
            <a href={hrefAsking(went[i]!)}>{String(event.says ?? "")}</a>
            {when && <time datetime={when.toISOString()}>{when.toLocaleTimeString()}</time>}
          </li>
        );
      })}
    </ol>
  );
};

export default moves;
