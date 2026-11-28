// glass's function type may say what a function gives: a type, so a use of it, pointed at,
// fits a placeholder of that type, as an offer does.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const fn = glass!.find((h) => h.name === "function" && h.mould?.input)!;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "A function may say what it gives, a type, so a use of it fits a placeholder of that type",
  at: {},
  holons: [
    {
      ...fn,
      mould: {
        ...fn.mould,
        gives: {
          optional: true,
          says: "The type of what it gives, so a use of it, pointed at, fits a placeholder of that type, as an offer does.",
          shape: "ref",
        },
      },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
