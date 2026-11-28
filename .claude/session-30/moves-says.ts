// Moves says truly what it draws: each move a link to where it went, paired with what the
// address asked by the commit that set it.
import { holonsHere, engineHere } from "../../stores.ts";

const { components } = await holonsHere("components");
const moves = components!.find((h) => h.name === "Moves")!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Moves says it leads where each move went, paired with what the address asked by the commit that set it",
  at: {},
  holons: [
    {
      ...moves,
      body: {
        ...moves.body,
        says: 'The moves made through the field, newest first, each what it said and when, a link to where it went: given log("location") and versions(@location:params), each version paired with its move by the commit that set it.',
      },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
