// The component Estate, into the components store: a value given a space and filled with
// what it holds, each holon referred to drawn within as an estate of its own. Found by
// name, so it may be run again over whatever other sessions committed meanwhile.
import { holonsHere, engineHere } from "../../stores.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const kinds = { value: "1M7Z0CEYH385001", number: "1M7Z0CEYH385002", theme: "1M8MH8RV1NCX000", component: "1M6YD90YH1TJ003" };

const { components } = await holonsHere("components");
if (components!.some((h) => h.name === "Estate")) {
  console.log("Estate is already in the components store.");
  process.exit(0);
}
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
const placeholder = (id: string, name: string, kind: string) => ({ id, instance: [kind], name, body: {} });

const engine = await engineHere({ writes: ["components"] });
const said = await engine.commit({
  says: "Estate: a value given a space and filled with what it holds, each holon referred to drawn within as an estate of its own, with less room, so the field can be looked at whole from its roots",
  at: {},
  holons: [
    {
      id: "~estate",
      instance: [kinds.component],
      name: "Estate",
      body: {
        says: "A value given a space and filled with what it holds: a holon a tile of its fields, each holon a field refers to drawn there as an estate of its own, one only pointed at within a chrome saying where it lives; each within given less room, and one given none drawn at its least.",
        input: [held("~estate-value"), optional("~estate-degree"), optional("~estate-theme")],
        realized: { web: "components/web/estate.tsx" },
      },
    },
    placeholder("~estate-value", "value", kinds.value),
    placeholder("~estate-degree", "degree", kinds.number),
    placeholder("~estate-theme", "theme", kinds.theme),
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~estate")] } },
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 400));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
