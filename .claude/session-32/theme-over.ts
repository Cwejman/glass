// The theme type allowing over: a theme may lie over another, holding only what it changes.
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "A theme may lie over another, holding only what it changes",
  at: {},
  holons: [
    {
      ...theme,
      mould: {
        ...theme.mould!,
        over: { says: "The theme it lies over: every number it does not hold is as that one gives it.", shape: "ref", optional: true },
      },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
