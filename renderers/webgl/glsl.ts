// The GLSL the WebGL renderer holds for the functions it realizes that GLSL has not: each a
// file beside it, named by its path from the repository's root, as the holon of the
// function it realizes names it, so the code lives with the program that runs it.

import fbm from "./glsl/fbm.glsl" with { type: "text" };
import hash from "./glsl/hash.glsl" with { type: "text" };
import noise from "./glsl/noise.glsl" with { type: "text" };

const held: Record<string, string> = {
  "renderers/webgl/glsl/fbm.glsl": fbm,
  "renderers/webgl/glsl/hash.glsl": hash,
  "renderers/webgl/glsl/noise.glsl": noise,
};

// The GLSL at a path, or nothing where the renderer holds none there.
export const glslAt = (path: string): string | undefined => held[path];
