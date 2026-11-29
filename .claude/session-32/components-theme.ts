// Every component with code taking a theme, offered it from above, to set on its own root.
import { holonsHere, engineHere } from "../../stores.ts";
const { components } = await holonsHere("components");
const theme = components!.find((h) => h.name === "theme" && h.mould !== undefined)!;
const taking = components!.filter(
  (h) =>
    h.body.realized &&
    Array.isArray(h.body.input) &&
    !(h.body.input as { $ref: string }[]).some(({ $ref }) => components!.find((p) => p.id === $ref)?.instance.includes(theme.id)),
);
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Every component with code taking a theme offered from above, to set on its own root",
  at: {},
  holons: taking.flatMap((component, i) => [
    { id: `~theme${i}`, instance: [theme.id], name: "theme", body: {} },
    {
      ...component,
      body: { ...component.body, input: [...(component.body.input as unknown[]), { $ref: `~theme${i}`, $holds: true, $optional: true }] },
    },
  ]),
} as never);
console.log(taking.map((h) => h.name).join(", "), JSON.stringify(done).slice(0, 100));
process.exit("refused" in done ? 1 : 0);
