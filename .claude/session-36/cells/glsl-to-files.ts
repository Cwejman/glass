// The GLSL of hash, noise, fbm and hsv leaves glass's store for files beside the program
// that runs it, renderers/webgl/glsl/, as a component's code lives beside the renderer that
// draws it; each holon names its file, as List names list.tsx.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere } from "../../../stores.ts";
const root = join(import.meta.dir, "../../..");
const { glass } = await holonsHere("glass");
const fns = glass!.filter((h) => typeof (h.body.realized as { webgl?: { source?: string } })?.webgl?.source === "string");
const changed = fns.map((h) => {
  const realized = h.body.realized as { webgl: Record<string, unknown> };
  const path = `renderers/webgl/glsl/${h.name}.glsl`;
  writeFileSync(join(root, path), `// ${h.name}, as the GPU writes it: ${h.body.says}\n${realized.webgl.source}\n`);
  return { ...h, body: { ...h.body, realized: { ...realized, webgl: { ...realized.webgl, source: path } } } };
});
const functionType = glass!.find((h) => h.name === "function" && h.mould)!;
const mould = functionType.mould as Record<string, Record<string, unknown>>;
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({
  says: "The GLSL of hash, noise, fbm and hsv leaves glass's store for files beside the WebGL renderer, each holon naming its file",
  at: {},
  holons: [
    ...changed,
    {
      ...functionType,
      mould: {
        ...mould,
        realized: {
          ...mould.realized,
          says: "How it is written on runners beside the engine, by runner. On webgl, for the GPU: an operator, or a call, with the kinds it takes and gives where they are not alike, and, for a GLSL function of glass's own, the path of its file beside the renderer, with the functions it calls under needs.",
        },
      },
    },
  ],
} as never);
console.log(changed.map((h) => h.name), JSON.stringify(done).slice(0, 120));
process.exit(0);
