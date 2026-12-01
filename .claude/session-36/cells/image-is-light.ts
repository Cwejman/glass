// An image is light, not paint: what it says of itself, so a surface draws it so.
import { holonsHere, engineHere } from "../../../stores.ts";
const { components } = await holonsHere("components");
const image = components!.find((h) => h.name === "image" && h.mould)!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "An image is light, not paint: where it is black nothing is drawn, and what lies beneath shows through",
  at: {},
  holons: [{ ...image, body: { says: "A function of a point, a frame and a time, giving a colour of light, three numbers from 0 to 1: what a surface shows at each point, at each moment. It is light, not paint: where it is black nothing is drawn, and what lies beneath shows through. It is pure: the same at the same point and time." } }],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(0);
