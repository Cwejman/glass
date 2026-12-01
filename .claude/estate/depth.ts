// Estate told how deep it is to unfold: an optional number after its hue, the depth what
// holds it gives it, each holon grown one level less than what holds it.
import { holonsHere, engineHere } from "../../stores.ts";

const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const number = "1M7Z0CEYH385002";

const { components } = await holonsHere("components");
const estate = components!.find((h) => h.name === "Estate" && h.body.realized)!;
const input = estate.body.input as { $ref: string }[];
if (input.some(({ $ref }) => components!.find((h) => h.id === $ref)?.name === "depth")) {
  console.log("Estate already takes its depth.");
  process.exit(0);
}
const [value, hue, theme] = input;
const engine = await engineHere({ writes: ["components"] });
const said = await engine.commit({
  says: "Estate told how deep it is to unfold, by what holds it",
  at: {},
  holons: [
    { id: "~estate-depth", instance: [number], name: "depth", body: {} },
    { ...estate, body: { ...estate.body, input: [value, hue, optional("~estate-depth"), theme] } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 200));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
