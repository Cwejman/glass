// What is pressed, typed: the chassis ships the type pressed, a whole holding each press the
// chassis lands, and its whole pressed is one, so it is seen and used as the location's
// history is.
import { holonsHere, engineHere } from "../../stores.ts";

const engine = await engineHere({ writes: ["chassis"] });
const { chassis } = await holonsHere("chassis");
const root = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
const pressed = chassis!.find((h) => h.name === "pressed" && h.mould === undefined)!;
const press = chassis!.find((h) => h.name === "press" && h.mould !== undefined)!;
const done = await engine.commit({
  says: "What is pressed typed: a whole holding each press the chassis lands, in the order landed",
  at: {},
  holons: [
    {
      id: "~presses",
      instance: [],
      name: "presses",
      body: { says: "What is pressed: a whole holding each press a chassis lands, in the order landed, until what it opened is closed." },
      mould: { holds: { holds: true, says: "Each press, as the chassis caught it.", shape: { list: "ref" } } },
    },
    { ...pressed, instance: ["~presses"] },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as object[]), { $ref: "~presses", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 200), press.id);
process.exit("landed" in done ? 0 : 1);
