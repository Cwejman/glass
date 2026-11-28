// Value takes what is unfolded by an optional placeholder of glass's type unfolded, as
// Brief does, so a card in a list it draws unfolds in place.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components } = await holonsHere("glass", "components");
const type = glass!.find((h) => h.name === "unfolded" && h.mould)!;
const value = components!.find((h) => h.name === "Value" && Array.isArray(h.body.input))!;
const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Value takes what is unfolded by an optional placeholder, so a card in a list it draws unfolds in place",
  at: {},
  holons: [
    { id: "~placeholder", instance: [type.id], name: "unfolded", body: {} },
    {
      ...value,
      body: {
        ...value.body,
        input: [...value.body.input, { $ref: "~placeholder", $holds: true, $optional: true }],
      },
    },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
