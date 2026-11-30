// picks typed, so what it holds is judged as any body is: picks, the component the person
// picked to draw each use, by the use.
import { holonsHere, engineHere } from "../../stores.ts";

const { chassis } = await holonsHere("chassis");
const picks = chassis!.find((h) => h.name === "picks" && !h.mould)!;
const store = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
const engine = await engineHere({ writes: ["chassis"] });
const done = await engine.commit({
  says: "picks typed: the component the person picked to draw each use, by the use",
  at: {},
  holons: [
    {
      id: "~picks-type",
      instance: [],
      name: "chosen",
      body: { says: "The component the person picked to draw each use, by the use." },
      mould: { chosen: { says: "Each use's id, the component picked for it.", shape: "json" } },
    },
    { ...picks, instance: ["~picks-type"] },
    { ...store, body: { ...store.body, contents: [...(store.body.contents as unknown[]), { $ref: "~picks-type", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 160));
process.exit(0);
