// Canvas: an image drawn on a surface of its own within the page, at every point and every
// moment, on the GPU. It is given the image as it is, a function of the field, and reads
// what the image reaches as any component reads, live; once all of it has answered, the
// image is printed for the GPU (renderers/webgl/print.ts) and run (renderers/webgl/run.ts).
// What the GPU cannot work out, and stands on nothing the surface gives, as a session's
// statistic, the engine is asked for, as any component asks it, and the image reads what
// it answers: a number, or a list of records as a table.
// When the field moves, what was read answers again and the image is printed again, which
// is cheap; the GPU is given a new program only where the printed text differs, and
// otherwise only the numbers the image reads, as a look's, the clock going on.
//
// It keeps its node, the canvas, for the GPU keeps what it draws there.

import { h } from "./jsx.ts";
import { isRef, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { Drawn, Realization } from "../../renderers/dom/draw.ts";
import { reached } from "../../renderers/webgl/gather.ts";
import { glslAt } from "../../renderers/webgl/glsl.ts";
import { printed, Waiting, type Holon, type Types } from "../../renderers/webgl/print.ts";
import { run, type Running } from "../../renderers/webgl/run.ts";

export const canvas: Realization = ([image = null], io): Drawn => {
  const node = (<canvas class="canvas" />) as HTMLCanvasElement;
  const began = performance.now();
  let shader = "";
  let running: Running | undefined;

  function drawn(image: Value) {
    if (!isRef(image)) throw new Error("Canvas is given no image");
    // What a printer meets by identity: a use, get, and what a surface gives.
    const met = io.read(q`[@glass:language/use, @glass:functions/get, @components:point, @components:frame, @components:time]`);
    const whole = (id: string) =>
      (io.read(q`whole(${{ $ref: id }})`) as { holons: Record<string, Holon> } | undefined)?.holons;
    const { holons, complete } = reached(image.$ref, whole);
    if (!Array.isArray(met) || !complete) return;
    const [use, get, point, frame, time] = met.map((type) => (isRef(type) ? type.$ref : ""));
    const types: Types = { use: use!, get: get!, point: point!, frame: frame!, time: time! };
    let now;
    try {
      now = printed(image.$ref, (id) => holons.get(id), types, glslAt, (use) => io.read({ gives: { $ref: use } }));
    } catch (waiting) {
      if (waiting instanceof Waiting) return;
      throw waiting;
    }
    if (now.shader !== shader) {
      running?.stop();
      running = undefined;
      // Not tried again until the image is written otherwise.
      shader = now.shader;
      running = run(node, now.shader, began);
    }
    running?.given(
      {
        ...now.given,
        ...Object.fromEntries(
          now.uniforms.map(({ name, holon, key }) => {
            const value = holons.get(holon)?.body[key];
            if (typeof value !== "number") throw new Error(`${holons.get(holon)?.name ?? holon} says no number for ${key}`);
            return [name, value];
          }),
        ),
      },
      now.tables,
    );
  }

  drawn(image);
  return {
    node,
    update([image = null]) {
      drawn(image);
    },
    dispose() {
      running?.stop();
    },
  };
};

export default canvas;
