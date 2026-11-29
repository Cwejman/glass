// The theme: a type whose mould gives each of the look's numbers, with its unit; the
// theme the components ship, its numbers the look's own; and Themed, which draws what it
// is given with a theme's numbers set on the page.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components } = await holonsHere("glass", "components");
const component = glass!.find((h) => h.name === "component" && h.mould !== undefined)!.id;
const kind = (name: string) =>
  glass!.find((h) => h.name === name && h.mould !== undefined && !Object.keys(h.mould).length)!.id;
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
if (components!.some((h) => h.name === "Theme" || h.name === "Themed")) throw new Error("already written");

// Each number: its name on the page, what it is, its unit, and what the look gives it.
const numbers: [string, string, string, number][] = [
  ["s1", "The spacing scale's first step, the least gap.", "px", 4],
  ["s2", "The spacing scale's second step.", "px", 8],
  ["s3", "The spacing scale's third step.", "px", 12],
  ["s4", "The spacing scale's fourth step.", "px", 16],
  ["s5", "The spacing scale's fifth step, between items of a list.", "px", 24],
  ["s6", "The spacing scale's sixth step.", "px", 32],
  ["s7", "The spacing scale's seventh step, the widest gap.", "px", 48],
  ["gutter-wide", "The gutter at the page's edges, on a wide page.", "px", 32],
  ["gutter-narrow", "The gutter at the page's edges, on a phone.", "px", 16],
  ["measure", "How wide prose runs at most.", "rem", 42],
  ["radius", "How round a card's corners are.", "px", 10],
  ["control", "How tall the bar's controls stand.", "px", 28],
  ["bar-top", "How far the bar stands from the top.", "px", 16],
  ["title-gap", "How far a page's title stands below the bar.", "px", 64],
  ["fade-top", "How long what scrolls takes to fade in below the bar.", "px", 64],
  ["fade-bottom", "How long what scrolls takes to fade out at the foot.", "px", 64],
  ["size-small", "The size of what is said about something: keys, the bar.", "rem", 0.8125],
  ["size-body", "The size of the body, everything read.", "rem", 1],
  ["size-up", "A step above the body: a card's title.", "rem", 1.125],
  ["size-title", "A title's size where it is not a heading.", "rem", 1.25],
  ["ratio-wide", "How much bigger each heading is than the one below it, on a wide page.", "", 1.35],
  ["ratio-narrow", "How much bigger each heading is than the one below it, on a phone.", "", 1.25],
  ["quick", "How long a quick change takes.", "s", 0.25],
  ["slow", "How long a slow change takes.", "s", 0.6],
];

const held = (id: string) => ({ $ref: id, $holds: true });
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "The theme: the look's numbers given in the field, each with its unit, the components' own theme, and Themed drawing with one",
  at: {},
  into: "components",
  holons: [
    {
      id: "~theme",
      instance: [],
      name: "theme",
      mould: Object.fromEntries(
        numbers.map(([key, says, unit]) => [key, { says, shape: "number", optional: true, ...(unit && { unit }) }]),
      ),
      body: { says: "The look's numbers: spacing, sizes, the gutter, how round, how quick; each a number in its unit." },
    },
    {
      id: "~default",
      instance: ["~theme"],
      name: "Theme",
      body: Object.fromEntries(numbers.map(([key, , , value]) => [key, value])),
    },
    { id: "~themeOf", instance: ["~theme"], name: "theme", body: {} },
    { id: "~content", instance: [kind("value")], name: "content", body: {} },
    {
      id: "~themed",
      instance: [component],
      name: "Themed",
      body: {
        says: "What it is given, drawn with a theme's numbers set on the page, each in the unit its type gives it.",
        input: [held("~themeOf"), held("~content")],
        realized: { web: "components/web/themed.tsx" },
      },
    },
    {
      ...root,
      body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~theme"), held("~default"), held("~themed")] },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
