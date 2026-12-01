// Fidelity: the degree a key's members are drawn at, held in what is grown in the site's
// reading by the kind of holon and the key, so holons alike change together; and the
// component Fidelity, a key's title drawn as a press, one degree more, or with shift one
// less, proposed back through get. Found by name, so it may be run again.
import { holonsHere, engineHere } from "../../stores.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const kinds = { number: "1M7Z0CEYH385002", string: "1M7Z0CEYH385003", theme: "1M8MH8RV1NCX000", component: "1M6YD90YH1TJ003" };

const { components } = await holonsHere("components");
if (components!.some((h) => h.name === "Fidelity")) {
  console.log("Fidelity is already in the components store.");
  process.exit(0);
}
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const placeholder = (id: string, name: string, kind: string) => ({ id, instance: [kind], name, body: {} });

const engine = await engineHere({ writes: ["components"] });
const said = await engine.commit({
  says: "Fidelity: a key's title drawn as a press that draws what it holds one degree more, or with shift one less, proposed back through get",
  at: {},
  holons: [
    {
      id: "~fidelity",
      instance: [kinds.component],
      name: "Fidelity",
      body: {
        says: "A key's title, drawn as a press: the degree its holons are drawn at, one more when pressed, one less with shift, from counted, to names, to regions, to each grown.",
        input: [held("~fidelity-degree"), held("~fidelity-said"), optional("~fidelity-theme")],
        realized: { web: "components/web/fidelity.tsx" },
      },
    },
    placeholder("~fidelity-degree", "degree", kinds.number),
    placeholder("~fidelity-said", "said", kinds.string),
    placeholder("~fidelity-theme", "theme", kinds.theme),
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~fidelity")] } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 200));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
