// What a press changes, the chassis's own, pressing, in its store: given what the renderer
// caught, the input and where it landed, and the chassis's configuration, the change to
// commit. Where the input's reservation sets a holon, that holon with its key set; else the
// press, landed in the whole presses land in, after those held there. The renderer only
// commits what it gives. Its text is pressing.txt beside this.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import { readFileSync } from "node:fs";

const { chassis } = await holonsHere("chassis");
const type = chassis!.find((h) => h.name === "chassis" && h.mould)!;
const store = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
const record = "1M7Z0CEYH385006";

const engine = await engineHere({ writes: ["chassis"] });
const glass = await found((read) => engine.read(read));
const text = readFileSync(new URL("./pressing.txt", import.meta.url), "utf8").trim();
const parsed = await engine.read(applying(glass, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const written = JSON.parse(
  JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~pressing-$1"'),
) as Written[];
const pressing = written.find(({ id }) => id === "~pressing-1")!;
const [caught, configured] = pressing.body.input as { $ref: string; $holds: boolean }[];
pressing.name = "pressing";
pressing.body = {
  says: "What a press changes, given what the renderer caught, the input and the uses from the root to where it landed, the holon there and the point, and the chassis's configuration: where the input's reservation sets a holon, that holon with its key set; else the press, held by the whole presses land in, after those held there.",
  ...pressing.body,
};
written.find(({ id }) => id === caught!.$ref)!.instance = [record];
written.find(({ id }) => id === configured!.$ref)!.instance = [type.id];

const done = await engine.commit({
  says: "What a press changes, the chassis's own, pressing, written in the language",
  at: {},
  holons: [
    ...written,
    { ...store, body: { ...store.body, contents: [...(store.body.contents as unknown[]), { $ref: pressing.id, $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(0);
