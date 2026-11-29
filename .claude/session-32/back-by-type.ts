// The native back given what is proposed alone, its place found by type: its input the
// uses walked to and the value, the placeholder for a place let go.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const back = glass!.find((h) => h.name === "back" && h.body.native === "back")!;
const input = back.body.input as { $ref: string }[];
const place = glass!.find((h) => h.id === input[1]!.$ref)!;
if (place.name !== "place") throw new Error(`expected the placeholder place, found ${place.name}`);

const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The way back given what is proposed alone, finding its placeholder by the type it fits, never by position",
  at: {},
  holons: [
    {
      ...back,
      body: {
        ...back.body,
        says: "The way back: the change that would make the drawing standing at the uses given be given the value, at the one placeholder of its input whose type it fits, or null where there is none.",
        input: [input[0], input[2]],
      },
    },
  ],
  gone: [place.id],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
