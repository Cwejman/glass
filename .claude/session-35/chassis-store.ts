// The store of what the chassis catches, named as the chassis's own: its root, input once,
// named chassis, and where presses land and / sets said there.
import { holonsHere, engineHere } from "../../stores.ts";

const engine = await engineHere({ writes: ["input", "site"] });
const { input, site } = await holonsHere("input", "site");
const root = input!.find((h) => h.name === "input")!;
const chassis = site!.find((h) => h.name === "chassis")!;
const slash = site!.find((h) => h.name === "the bar")!;
const done = await engine.commit({
  says: "What the chassis catches, its own store, named chassis",
  at: {},
  holons: [
    { ...root, name: "chassis" },
    { ...chassis, body: { ...chassis.body, lands: "@chassis:pressed" } },
    { ...slash, body: { ...slash.body, sets: "@chassis:bar" } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in done ? 0 : 1);
