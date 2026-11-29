// The theme's units said as no surface's: a length, a size against the body's, a duration;
// the web realization says them as pixels, rems and seconds (components/web/theming.ts).
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const agnostic: Record<string, string> = { px: "length", rem: "size", s: "duration" };
const mould = Object.fromEntries(
  Object.entries(theme.mould!).map(([key, field]) => {
    const unit = (field as { unit?: string }).unit;
    return [key, unit && agnostic[unit] ? { ...field, unit: agnostic[unit] } : field];
  }),
);
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({ says: "The theme's units said as no surface's: a length, a size, a duration", at: {}, holons: [{ ...theme, mould: mould as never }] } as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
