// A style holds its variables under one field, declared by its type, so it is judged as any
// holon is; and the site's binding gives that key alone.
import { join } from "node:path";
import { holonsHere, engineHere } from "../../stores.ts";

const { document, site } = await holonsHere("document", "site");
const type = document!.find((h) => h.name === "style" && h.mould !== undefined)!;
const style = document!.find((h) => h.name === "style" && h.instance.length > 0)!;
const themed = site!.find((h) => h.name === "theme to the document")!;
const engine = await engineHere({ writes: ["document", "site"] });
const done = await engine.commit({
  says: "A style holds its variables under variables, and the site's binding gives that key alone",
  at: {},
  holons: [
    {
      ...type,
      mould: {
        variables: { says: "Each variable set on the document's root, by its name, its value as the web says it.", shape: "json" },
      },
    },
    { ...style, body: { variables: {} } },
    { ...themed, body: { ...themed.body, key: "variables" } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 160));
process.exit("refused" in done || Object.keys((done as { missed?: object }).missed ?? {}).length ? 1 : 0);
