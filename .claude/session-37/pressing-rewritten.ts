// pressing written again from pressing.txt, kept by its id: a press holds only what was
// caught, the holon pressed, what was chosen and the point left out where there are none,
// as its type takes no null for them.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import { readFileSync } from "node:fs";

const { chassis } = await holonsHere("chassis");
const pressing = chassis!.find((h) => h.name === "pressing")!;
const type = chassis!.find((h) => h.name === "chassis" && h.mould)!;
const record = "1M7Z0CEYH385006";
const engine = await engineHere({ writes: ["chassis"] });
const glass = await found((read) => engine.read(read));

const parsed = await engine.read(applying(glass, "parse", readFileSync(new URL("./pressing.txt", import.meta.url), "utf8").trim()));
if (!("value" in parsed)) throw new Error(parsed.problem);
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const text = JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons)
  .replace(/"~1"/g, `"${pressing.id}"`)
  .replace(/"~(\d+)"/g, '"~pressing-$1"');
const written = JSON.parse(text) as Written[];
const fn = written.find(({ id }) => id === pressing.id)!;
const [caught, configured] = fn.body.input as { $ref: string }[];
written.find(({ id }) => id === caught!.$ref)!.instance = [record];
written.find(({ id }) => id === configured!.$ref)!.instance = [type.id];

const before = await engine.read(applying(glass, "whole", { $ref: pressing.id }));
if (!("value" in before)) throw new Error(before.problem);
const gone = Object.keys((before.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== pressing.id);

const done = await engine.commit({
  says: "pressing written again: a press holds only what was caught",
  at: {},
  holons: written.map((h) => (h.id === pressing.id ? { ...h, name: pressing.name, body: { says: pressing.body.says, ...h.body } } : h)),
  gone,
} as never);
console.log(JSON.stringify(done).slice(0, 160));
process.exit(0);
