// The moves made through the field, newest first: each what it said and when, a link back
// to the address it left, so the history of navigation is itself navigated. Given the
// location's commits and the versions of what its address asked, each as that commit left
// it: log("location") and versions(@location:params). Following one is the browser's own
// move, which the location commits in turn; nothing is kept here.

import { h } from "./jsx.ts";
import { isRecord, type Value } from "../../engine/read/values.ts";
import type { Realization } from "../../chassis/web/chassis.ts";
import { href } from "../../integrations/location/location.ts";

export const moves: Realization = ([events = null, asked = null]) => {
  const said = Array.isArray(events) ? events.filter(isRecord) : [];
  const where = Array.isArray(asked) ? asked : [];
  if (!said.length) return <p class="note">No move made yet.</p>;
  return (
    <ol class="moves">
      {said.map((event, i) => {
        const params = isRecord(where[i]) ? (where[i] as Record<string, string>) : {};
        const when = typeof event.when === "string" ? new Date(event.when) : undefined;
        return (
          <li class={i === 0 ? "here" : undefined}>
            <a href={href(params, "/")}>{String(event.says ?? "")}</a>
            {when && <time datetime={when.toISOString()}>{when.toLocaleTimeString()}</time>}
          </li>
        );
      })}
    </ol>
  );
};

export default moves;
