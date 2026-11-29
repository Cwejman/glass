// The theme's second step of spacing put back to 8: a knob had turned it below nothing,
// which collapsed every gap built on it.
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const theme = components!.find((h) => h.name === "Theme" && typeof h.body.s2 === "number")!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({ says: "s2 of Theme put back to 8, from below nothing", at: {}, holons: [{ ...theme, body: { ...theme.body, s2: 8 } }] } as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
