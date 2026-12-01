// Fidelity told the degree it follows where none is held of its own: an optional record,
// otherwise, before its theme, so a degree proposed, a number, fits only the degree.
import { holonsHere, engineHere } from "../../stores.ts";

const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const record = "1M7Z0CEYH385006";

const { components } = await holonsHere("components");
const fidelity = components!.find((h) => h.name === "Fidelity" && h.body.realized)!;
const input = fidelity.body.input as { $ref: string }[];
if (components!.some((h) => h.name === "about" && input.some(({ $ref }) => $ref === h.id))) {
  console.log("Fidelity already takes what it follows.");
  process.exit(0);
}
const engine = await engineHere({ writes: ["components"] });
const said = await engine.commit({
  says: "Fidelity told the degree it follows where none is held of its own",
  at: {},
  holons: [
    { id: "~fidelity-about", instance: [record], name: "about", body: {} },
    { ...fidelity, body: { ...fidelity.body, input: [...input.slice(0, -1), optional("~fidelity-about"), input.at(-1)] } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 200));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
