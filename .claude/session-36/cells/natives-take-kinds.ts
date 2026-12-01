// The natives written as GLSL functions say what kind each takes, as they give one: a
// point of three numbers, so the printer says so where it is given another, not the GPU.
import { holonsHere, engineHere } from "../../../stores.ts";
const { glass } = await holonsHere("glass");
const takes: Record<string, string> = { hash: "vec3", noise: "vec3", fbm: "vec3", hsv: "vec3" };
const changed = glass!
  .filter((h) => h.name! in takes && (h.body.realized as { webgl?: unknown } | undefined)?.webgl)
  .map((h) => {
    const realized = h.body.realized as { webgl: Record<string, unknown> };
    return { ...h, body: { ...h.body, realized: { ...realized, webgl: { ...realized.webgl, takes: [takes[h.name!]] } } } };
  });
const engine = await engineHere({ writes: ["glass"] });
const done = await engine.commit({ says: "hash, noise, fbm and hsv say the kind they take for the GPU: a point of three numbers", at: {}, holons: changed } as never);
console.log(changed.length, JSON.stringify(done).slice(0, 150));
process.exit(0);
