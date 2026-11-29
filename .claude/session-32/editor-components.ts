// Editor and Field, components realized on the web, written into the components' store:
// each with its placeholders, held in its input, and held in the store's root.
import { holonsHere, engineHere } from "../../stores.ts";

const { glass, components } = await holonsHere("glass", "components");
const named = (name: string, among = glass!) => among.find((h) => h.name === name && h.mould !== undefined)!;
const component = named("component").id;
// A kind is known by its name and an empty mould (engine/read/input.ts).
const kind = (name: string) =>
  glass!.find((h) => h.name === name && h.mould !== undefined && !Object.keys(h.mould).length)!.id;
const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
if (components!.some((h) => h.name === "Editor" || h.name === "Field")) throw new Error("already written");

const held = (id: string) => ({ $ref: id, $holds: true });
const placeholder = (handle: string, name: string, type: string) => ({ id: handle, instance: [type], name, body: {} });

const engine = await engineHere({ writes: ["components"] });
const done = await engine.commit({
  says: "Editor and Field: a holon edited where it is shown, each field proposed back to it",
  at: {},
  into: "components",
  holons: [
    placeholder("~editing", "holon", kind("holon")),
    placeholder("~fields", "fields", kind("list")),
    {
      id: "~editor",
      instance: [component],
      name: "Editor",
      body: {
        says: "A holon, to be edited where it is shown: what it is an instance of, and each of its fields under its key, the name first, each drawn by what draws it.",
        input: [held("~editing"), held("~fields")],
        realized: { web: "components/web/editor.tsx" },
      },
    },
    placeholder("~valued", "value", kind("value")),
    {
      id: "~field",
      instance: [component],
      name: "Field",
      body: {
        says: "One value, edited where it is shown, as what it is: words, a number, a truth, or JSON; proposed back as what it is given once it is done with.",
        input: [held("~valued")],
        realized: { web: "components/web/field.tsx" },
      },
    },
    { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held("~editor"), held("~field")] } },
  ],
} as never);
console.log(JSON.stringify(done));
process.exit("refused" in done ? 1 : 0);
