// The keys the page answers, in the field: each key with what it opens in an overlay,
// an expression; the reader, asking of its own buffer, first.
import { holonsHere, engineHere } from "../../stores.ts";

const { components } = await holonsHere("components");
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
if (components!.some((h) => h.name === "Keys")) throw new Error("already written");

const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "The keys the page answers: mod+k opens the reader in an overlay, asking of its own",
  at: {},
  into: "components",
  holons: [
    {
      id: "~keys",
      instance: [],
      name: "Keys",
      body: {
        says: "The keys the page answers wherever they are pressed, each with the expression it opens in an overlay.",
        "mod+k": 'Reader(get(@asking:text, "text"))',
      },
    },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), { $ref: "~keys", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
