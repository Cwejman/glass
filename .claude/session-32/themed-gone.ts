// Themed let go: the document applies the theme now (integrations/document/document.ts).
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const themed = components!.find((h) => h.name === "Themed")!;
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const placeholders = (themed.body.input as { $ref: string }[]).map(({ $ref }) => $ref);
const contents = (root.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== themed.id);
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Themed let go: the document applies the theme the page is drawn with",
  at: {},
  holons: [{ ...root, body: { ...root.body, contents } }],
  gone: [themed.id, ...placeholders],
} as never);
console.log(JSON.stringify(done).slice(0, 120));
process.exit("refused" in done ? 1 : 0);
