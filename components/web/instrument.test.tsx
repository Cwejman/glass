// The knob and the being, each drawn alone over an io the test gives: what a knob shows of
// where a parameter stands, live while turned; a drag held as turning and proposed once
// let go; a key a step proposed; and a being drawing its light's data and a place for
// each parameter.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { beforeAll, describe, expect, test } from "bun:test";
import type { IO } from "../../chassis/web/chassis.ts";
import type { Value } from "../../engine/read/values.ts";
import { textOf, type Expression } from "../../language/shipped.ts";
import being from "./being.tsx";
import knob from "./knob.tsx";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

// An io over holons by id: holon() and get() read them, a value being turned is the
// test's, and what is turned and proposed is kept to be seen.
function ioOver(holons: Record<string, { name: string; body: Record<string, Value> }>) {
  const seen = { turned: [] as Value[], proposed: [] as Value[], drawn: [] as Value[] };
  let turning: { of: string; value: Value } | undefined;
  const io: IO = {
    read(asked) {
      const { values } = asked as Expression;
      const text = textOf(asked as Expression);
      const of = holons[(values[0] as { $ref: string }).$ref];
      if (text.includes("holon(")) return of ? { ...of, id: (values[0] as { $ref: string }).$ref } : null;
      if (text.includes('"parameters"')) return of?.body.parameters ?? null;
      return undefined;
    },
    ask: async () => ({ value: null }),
    draw(value) {
      seen.drawn.push(value);
      return document.createComment("");
    },
    propose: async (value) => (seen.proposed.push(value), true),
    remove: async () => false,
    pick: () => {},
    turn: (value) => void seen.turned.push(value),
    turning: (holon) =>
      turning && (holon as { $ref: string }).$ref === turning.of ? turning.value : undefined,
  };
  const turnedTo = (of: string, value: Value) => void (turning = { of, value });
  return { io, seen, turnedTo };
}

const ember = { name: "Ember", body: { value: 0.25, low: 0, high: 1 } };

describe("a knob", () => {
  test("shows a parameter's name and where it stands, as a turn between its least and most", () => {
    const { io } = ioOver({ p: ember });
    const node = knob([{ $ref: "p" }], io) as HTMLElement;
    expect(node.getAttribute("role")).toBe("slider");
    expect(node.getAttribute("aria-label")).toBe("Ember");
    expect(node.getAttribute("aria-valuenow")).toBe("0.25");
    expect(node.querySelector(".knob-name")!.textContent).toBe("Ember");
    expect(node.querySelector(".knob-figure")!.textContent).toBe("0.25");
    // The meter's arc runs a quarter of the way round its three quarters.
    expect(node.querySelector("path.value")!.getAttribute("d")).toBe("M 9.39 30.61 A 15 15 0 0 1 6.14 14.26");
  });

  test("while turned, it shows the value held live, not the one committed", () => {
    const { io, turnedTo } = ioOver({ p: ember });
    turnedTo("p", 0.8);
    const node = knob([{ $ref: "p" }], io) as HTMLElement;
    expect(node.getAttribute("aria-valuenow")).toBe("0.8");
  });

  test("dragged up or to the right, each move is held as turning, and let go, where it stands is proposed and the turning let go", async () => {
    const { io, seen } = ioOver({ p: ember });
    const node = knob([{ $ref: "p" }], io) as HTMLElement;
    document.body.replaceChildren(node);
    node.setPointerCapture ??= () => {};
    const at = (type: string, clientX: number, clientY: number) =>
      node.dispatchEvent(
        new PointerEvent(type, { button: 0, clientX, clientY, pointerId: 1, bubbles: true }),
      );

    at("pointerdown", 100, 300);
    at("pointermove", 100, 270);
    at("pointermove", 145, 255);
    at("pointerup", 145, 255);
    await Bun.sleep(0);

    expect(seen.turned.slice(0, 2)).toEqual([0.45, 0.85]);
    expect(seen.proposed).toEqual([{ value: 0.85 }]);
    expect(seen.turned.at(-1)).toBeNull();
  });

  test("an arrow key steps it a hundredth, Shift a tenth, each proposed; it never passes its most", () => {
    const { io, seen } = ioOver({ p: { name: "Ember", body: { value: 0.95 } } });
    const node = knob([{ $ref: "p" }], io) as HTMLElement;
    node.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    node.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", shiftKey: true }));
    expect((seen.proposed[0] as { value: number }).value).toBeCloseTo(0.94);
    expect(seen.proposed[1]).toEqual({ value: 1 });
  });
});

describe("a being", () => {
  test("gives its rosette where each parameter stands, live, and draws each parameter beneath it", () => {
    const { io, seen, turnedTo } = ioOver({
      b: { name: "A being", body: { parameters: [{ $ref: "p" }, { $ref: "q" }] } },
      p: ember,
      q: { name: "Tide", body: { value: 4, low: 0, high: 8 } },
    });
    turnedTo("q", 6);
    const node = being([{ $ref: "b" }], io) as HTMLElement;
    const light = node.querySelector("canvas.being-light")!;
    expect(light.getAttribute("data-shares")).toBe("0.2500 0.7500");
    expect(light.getAttribute("aria-label")).toBe("Ember, its fold, 25%; Tide, its depth, 75%");
    expect(seen.drawn).toEqual([{ $ref: "p" }, { $ref: "q" }]);
  });
});
