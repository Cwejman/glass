// List taking a theme, offered it from above: it sets the theme on its own element.
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const list = components!.find((h) => h.name === "List" && Array.isArray(h.body.input))!;
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "List taking a theme, offered it from above, and setting it on its own element",
  at: {},
  holons: [
    { id: "~theme", instance: [theme.id], name: "theme", body: {} },
    { ...list, body: { ...list.body, input: [...(list.body.input as unknown[]), { $ref: "~theme", $holds: true, $optional: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
