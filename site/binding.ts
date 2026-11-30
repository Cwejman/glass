// Bindings: what keeps one holon given by an expression. A binding is a holon of the site's,
// from, a use, to, a holon, and key, where it gives one: whatever from gives, to's body is
// made, or its key alone, again whenever it changes. It knows nothing of what it binds; the site's bindings are data, held under
// bindings in its store, as the document's style given by the components' theme.
//
// It is a program consuming the engine, started by whoever sets glass up; no integration
// reads the field, so whatever must follow the field into one is bound here.

import type { Answer, Engine, Read } from "../engine/engine.ts";
import { isRecord, isRef, type Value } from "../engine/read/values.ts";
import { applying, type Glass } from "../language/shipped.ts";
import type { Holon } from "../stores/store.ts";

type Binding = { from: string; to: string; key?: string };

// Every binding the holon named holds kept, until the function returned is called.
export async function binding(
  engine: Pick<Engine, "read" | "subscribe" | "commit">,
  glass: Glass,
  bindings: string,
): Promise<() => void> {
  const valued = (answer: Answer): Value => ("value" in answer ? (answer.value ?? null) : null);
  const holonOf = async (id: string) =>
    valued(await engine.read(applying(glass, "holon", { $ref: id }))) as Record<string, Value> | null;

  const held = await engine.read(applying(glass, "parse", `get(${bindings}, "holds")`));
  if (!("value" in held)) throw new Error(held.problem);
  const each = valued(await engine.read(held.value as unknown as Read));

  const stops: (() => void)[] = [];
  for (const { $ref } of (Array.isArray(each) ? each : []).filter(isRef)) {
    const one = await bindingOf(await holonOf($ref));
    if (!one) continue;

    // From is a use: read by itself, it gives what it applies.
    stops.push(
      await engine.subscribe({ gives: { $ref: one.from, $holds: true } } as Read, async (answer) => {
        const given = valued(answer);
        const target = await holonOf(one.to);
        // Whole, a body is given as a record; at a key, any value.
        if ("problem" in answer || !target || (one.key === undefined && !isRecord(given)))
          return console.warn(
            `a binding read nothing to give: ${"problem" in answer ? answer.problem : target ? "no record to give it" : "no holon to give it to"}`,
          );
        const now = (isRecord(target.body) ? target.body : {}) as Record<string, Value>;
        const body = one.key === undefined ? (given as Record<string, Value>) : { ...now, [one.key]: given };
        if (JSON.stringify(now) === JSON.stringify(body)) return;

        const { id, instance, name } = target as { id: string; instance: Value[]; name?: string };
        const holon: Holon = {
          id,
          instance: instance.map(String),
          ...(typeof name === "string" && { name }),
          body: body as Holon["body"],
        };
        const done = await engine.commit({ holons: [holon], says: `${name ?? id} given by its binding`, at: {} } as never);
        // Nothing fails silently: a binding that could not give its target says why.
        if (!("landed" in done) || Object.keys((done as { missed?: object }).missed ?? {}).length)
          console.warn(`the binding to ${name ?? id} did not land:`, JSON.stringify(done));
      }),
    );
  }
  return () => stops.forEach((stop) => stop());
}

// A binding as its holon holds it: what it is from, and what it gives.
async function bindingOf(holon: Record<string, Value> | null): Promise<Binding | undefined> {
  const body = holon && isRecord(holon.body) ? (holon.body as Record<string, Value>) : {};
  return isRef(body.from ?? null) && isRef(body.to ?? null)
    ? {
        from: (body.from as { $ref: string }).$ref,
        to: (body.to as { $ref: string }).$ref,
        ...(typeof body.key === "string" && { key: body.key }),
      }
    : undefined;
}
