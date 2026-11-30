// The types layer and key let go, once nothing is of them.
import { holonsHere, engineHere } from "../../stores.ts";
const { glass } = await holonsHere("glass");
const types = glass!.filter((h) => (h.name === "layer" || h.name === "key") && h.mould !== undefined);
const iface = glass!.find((h) => h.name === "interface" && Array.isArray(h.body.holds))!;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The types layer and key let go, nothing being of them",
  at: {},
  holons: [{ ...iface, body: { ...iface.body, holds: (iface.body.holds as { $ref: string }[]).filter(({ $ref }) => !types.some((t) => t.id === $ref)) } }],
  gone: types.map((t) => t.id),
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in done ? 0 : 1);
