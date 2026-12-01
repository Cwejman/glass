// Fidelity told apart, for the one holon or all alike: its own degree a number, what holons
// alike share a record, { degree }, so a press proposing either fits only its own place;
// and the degree it stands at now as a list, [degree], which nothing proposed fits.
import { holonsHere, engineHere } from "../../stores.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const kinds = { record: "1M7Z0CEYH385006", list: "1M7Z0CEYH385005" };

const { components } = await holonsHere("components");
const fidelity = components!.find((h) => h.name === "Fidelity" && h.body.realized)!;
const input = fidelity.body.input as { $ref: string }[];
const named = (id: string) => components!.find((h) => h.id === id)!;
if (input.some(({ $ref }) => named($ref)?.name === "alike")) {
  console.log("Fidelity already tells one from all alike.");
  process.exit(0);
}
const [degree, said, , theme] = input;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Fidelity told apart for the one holon or all alike: alike a record, now a list",
  at: {},
  holons: [
    { id: "~fidelity-alike", instance: [kinds.record], name: "alike", body: {} },
    { id: "~fidelity-now", instance: [kinds.list], name: "now", body: {} },
    {
      ...fidelity,
      body: {
        ...fidelity.body,
        says: "A key's or a holon's title, drawn as a press on the degree what it holds is drawn at: pressed, one more for all holons alike; with option, for this one alone; with shift, one less.",
        input: [degree, said, held("~fidelity-alike"), optional("~fidelity-now"), theme],
      },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit(done && typeof done === "object" && "landed" in done ? 0 : 1);
