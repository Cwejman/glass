// The field carries only what its laws pass on, how much light and its tint; and the look
// says each number's reach once, its words agreeing with its least and most.
import { holonsHere, engineHere } from "../../../stores.ts";
const { airlock } = await holonsHere("airlock");
const field = airlock!.find((h) => h.name === "field" && h.mould)!;
const look = airlock!.find((h) => h.name === "look" && h.mould)!;
const mould = look.mould as Record<string, Record<string, unknown>>;
const engine = await engineHere({ writes: ["airlock"] });
const done = await engine.commit({
  says: "The field carries how much light and its tint, what its laws pass on; the look's gap and stretch said as they are",
  at: {},
  holons: [
    {
      ...field,
      body: { says: "What one law passes the next at a point: how much light there is, and where on the run of colour it lies." },
      mould: { amount: (field.mould as Record<string, unknown>).amount, tint: (field.mould as Record<string, unknown>).tint },
    },
    {
      ...look,
      mould: {
        ...mould,
        gap: { ...mould.gap, says: "How wide the black at each side of a lane is, as a share of the lane." },
        stretch: { ...mould.stretch, says: "How fine the matter's grain is down a lane: more, and its bands are closer." },
      },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 150));
process.exit(0);
