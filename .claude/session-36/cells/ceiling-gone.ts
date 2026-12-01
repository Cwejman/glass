// ceiling, ceil written by hand upon floor, goes, now that ceil is glass's own.
import { holonsHere, engineHere } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";
const { airlock } = await holonsHere("airlock");
const ceiling = airlock!.find((h) => h.name === "ceiling" && h.body.input)!;
const root = airlock!.find((h) => h.name === "airlock" && Array.isArray(h.body.contents))!;
const engine = await engineHere({ writes: ["airlock"] });
const glass = await found((read) => engine.read(read));
const held = await engine.read(applying(glass, "whole", { $ref: ceiling.id }));
if (!("value" in held)) throw new Error(held.problem);
const done = await engine.commit({
  says: "ceiling goes, ceil being glass's own",
  at: {},
  holons: [{ ...root, body: { ...root.body, contents: (root.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== ceiling.id) } }],
  gone: Object.keys((held.value as { holons: Record<string, unknown> }).holons),
} as never);
console.log(JSON.stringify(done).slice(0, 150));
process.exit(0);
