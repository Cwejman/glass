import { describe, expect, test } from "bun:test";
import { printed, Waiting, type Holon, type Types } from "./print.ts";
import { reached } from "./gather.ts";

const types: Types = { use: "use", get: "get", point: "point", frame: "frame", time: "time" };
const files: Record<string, string> = { "hash.glsl": "float hash(vec3 p){ return p.x; }", "noise.glsl": "float noise(vec3 p){ return hash(p); }" };
const glsl = (path: string) => files[path];

// A small field, by hand: natives realized on webgl, a look, and functions over them.
const holons: Holon[] = [
  { id: "get", instance: [], name: "get", body: { native: "get" } },
  { id: "add", instance: [], name: "add", body: { native: "add", realized: { webgl: { operator: "+" } } } },
  { id: "mix", instance: [], name: "mix", body: { realized: { webgl: { call: "mix" } } } },
  { id: "hash", instance: [], name: "hash", body: { realized: { webgl: { call: "hash", takes: ["vec3"], gives: "float", source: "hash.glsl" } } } },
  { id: "noise", instance: [], name: "noise", body: { realized: { webgl: { call: "noise", takes: ["vec3"], gives: "float", source: "noise.glsl", needs: [{ $ref: "hash" }] } } } },
  { id: "count", instance: [], name: "count", body: { native: "count" } },
  { id: "size", instance: [], name: "size", body: { native: "size" } },
  { id: "look", instance: [], name: "a look", body: { hue: 0.3 } },
  // grey = (x) => mix([0, 0, 0], [1, 1, 1], x)
  { id: "grey", instance: [], name: "grey", body: { input: [{ $ref: "grey.x", $holds: true }], body: { $ref: "grey.use", $holds: true } } },
  { id: "grey.x", instance: [], name: "x", body: {} },
  { id: "grey.use", instance: ["use"], body: { fn: { $ref: "mix" }, args: [[0, 0, 0], [1, 1, 1], { $ref: "grey.x" }] } },
];
const image = (id: string, body: unknown, more: Holon[] = []): Map<string, Holon> =>
  new Map(
    [
      ...holons,
      { id, instance: [], name: id, body: { input: [{ $ref: `${id}.point` }, { $ref: `${id}.frame` }, { $ref: `${id}.time` }], body } },
      { id: `${id}.point`, instance: ["point"], name: "point", body: {} },
      { id: `${id}.frame`, instance: ["frame"], name: "frame", body: {} },
      { id: `${id}.time`, instance: ["time"], name: "time", body: {} },
      ...more,
    ].map((h) => [h.id, h]),
  );
const use = (id: string, fn: string, args: unknown[]): Holon => ({ id, instance: ["use"], body: { fn: { $ref: fn }, args } });
const print = (field: Map<string, Holon>, at = "i", asked: (id: string) => unknown = () => undefined) =>
  printed(at, (id) => field.get(id), types, glsl, asked as never);

describe("an image printed for the GPU", () => {
  test("a function written in the field is worked out once, its input bound to a name", () => {
    const field = image("i", { $ref: "u1" }, [use("u1", "grey", [{ $ref: "u2" }]), use("u2", "add", [{ $ref: "i.time" }, 0.5])]);
    const { shader } = print(field);
    expect(shader).toContain("float v0 = (uTime + 0.5);");
    expect(shader).toContain("vec3 v1 = mix(vec3(0.0, 0.0, 0.0), vec3(1.0, 1.0, 1.0), vec3(v0));");
    expect(shader).toContain("vec3 light = v1;");
    expect(shader).toContain("fragColor = vec4(light, max(light.r, max(light.g, light.b)));");
  });

  test("a use reached twice is worked out once", () => {
    const field = image("i", { $ref: "u1" }, [
      use("u1", "grey", [{ $ref: "u2" }]),
      use("u2", "add", [{ $ref: "u3" }, { $ref: "u3" }]),
      use("u3", "noise", [[1, 2, 3]]),
    ]);
    expect(print(field).shader.match(/= noise\(/g)).toHaveLength(1);
  });

  test("a holon's number is a uniform, read by key", () => {
    const field = image("i", { $ref: "u1" }, [use("u1", "grey", [{ $ref: "u2" }]), use("u2", "get", [{ $ref: "look" }, "hue"])]);
    const { shader, uniforms } = print(field);
    expect(uniforms).toEqual([{ name: "u_look_hue", holon: "look", key: "hue" }]);
    expect(shader).toContain("uniform float u_look_hue;");
  });

  test("a native's GLSL is defined once, what it calls before it", () => {
    const field = image("i", { $ref: "u1" }, [
      use("u1", "grey", [{ $ref: "u2" }]),
      use("u2", "add", [{ $ref: "u3" }, { $ref: "u4" }]),
      use("u3", "noise", [[1, 2, 3]]),
      use("u4", "noise", [[4, 5, 6]]),
    ]);
    const { shader } = print(field);
    expect(shader.match(/float noise\(/g)).toHaveLength(1);
    expect(shader.indexOf("float hash(")).toBeLessThan(shader.indexOf("float noise("));
  });

  test("a record's values are read by key, a point's by its axis", () => {
    const field = image("i", { $ref: "u1" }, [
      use("u1", "grey", [{ $ref: "u2" }]),
      use("u2", "get", [{ a: { $ref: "u3" } }, "a"]),
      use("u3", "get", [{ $ref: "i.point" }, "x"]),
    ]);
    expect(print(field).shader).toContain("vec3(point.x)");
  });

  test("a number never prints as GLSL cannot read it", () => {
    const field = image("i", { $ref: "u1" }, [use("u1", "grey", [{ $ref: "u2" }]), use("u2", "add", [-1e21, 1e-13])]);
    expect(print(field).shader).toContain("((-1000000000000000000000.0) + 0.0)");
  });

  describe("what cannot be printed says so, naming the function", () => {
    const refused = (more: Holon[], said: string) => expect(() => print(image("i", { $ref: "u1" }, more))).toThrow(said);
    test("a function not written for the GPU, on what the surface gives", () =>
      refused([use("u1", "count", [{ $ref: "i.point" }])], "count is not written for the GPU"));
    test("an image giving no colour", () => refused([use("u1", "add", [1, 2])], "gives a float, where an image gives a colour"));
    test("vectors of two widths", () => refused([use("u1", "mix", [{ $ref: "i.point" }, [1, 1, 1], 0.5])], "mix is given a vec2 and a vec3"));
    test("a native given the wrong kind", () =>
      refused([use("u1", "grey", [{ $ref: "u2" }]), use("u2", "noise", [[1, 2]])], "noise takes a vec3, and is given a vec2"));
    test("an operator given one", () => refused([use("u1", "add", [1])], "add takes two, and is given 1"));
    test("an axis a value does not hold", () =>
      refused([use("u1", "grey", [{ $ref: "u2" }]), use("u2", "get", [{ $ref: "i.time" }, "x"])], "a float holds no x"));
    test("a law reaching itself", () =>
      refused(
        [
          { id: "loop", instance: [], name: "loop", body: { input: [{ $ref: "loop.x" }], body: { $ref: "loop.use" } } },
          { id: "loop.x", instance: [], name: "x", body: {} },
          use("loop.use", "loop", [{ $ref: "loop.x" }]),
          use("u1", "loop", [{ $ref: "i.time" }]),
        ],
        "loop reaches itself",
      ));
  });

  describe("what the GPU cannot work out, and stands on nothing the surface gives, is asked of the engine", () => {
    test("and waits until it answers", () => {
      const field = image("i", { $ref: "u1" }, [use("u1", "grey", [{ $ref: "u2" }]), use("u2", "count", [[1, 2]])]);
      expect(() => print(field)).toThrow(Waiting);
    });

    test("a number as a uniform", () => {
      const field = image("i", { $ref: "u1" }, [
        use("u1", "grey", [{ $ref: "u3" }]),
        use("u3", "add", [{ $ref: "u2" }, { $ref: "i.time" }]),
        use("u2", "count", [[1, 2]]),
      ]);
      const { shader, given } = print(field, "i", (id) => (id === "u2" ? 2 : undefined));
      expect(given).toEqual({ a_u2: 2 });
      expect(shader).toContain("uniform float a_u2;");
      expect(shader).toContain("(a_u2 + uTime)");
    });

    test("a list of records as a table, read by place and field; its size the engine's too", () => {
      const records = [{ b: 1, a: true, name: "x" }, { b: 3, a: false, name: "y" }];
      const field = image("i", { $ref: "u1" }, [
        use("u1", "grey", [{ $ref: "u2" }]),
        use("u2", "add", [{ $ref: "u3" }, { $ref: "u5" }]),
        use("u3", "get", [{ $ref: "u4" }, "b"]),
        use("u4", "get", [{ $ref: "u6" }, { $ref: "u7" }]),
        use("u5", "size", [{ $ref: "u6" }]),
        use("u6", "count", [[1, 2]]),
        use("u7", "get", [{ $ref: "i.point" }, "x"]),
      ]);
      const { shader, given, tables } = print(field, "i", (id) => (id === "u6" ? records : id === "u5" ? 2 : undefined));
      expect(tables).toEqual({ t_u6: { width: 2, height: 2, numbers: [1, 0, 1, 3] } });
      expect(given).toEqual({ a_u5: 2 });
      expect(shader).toContain("uniform highp sampler2D t_u6;");
      expect(shader).toContain("texelFetch(t_u6, ivec2(clamp(int(point.x), 0, textureSize(t_u6, 0).x - 1), 1), 0).r");
    });
  });

  describe("what the engine answers, in every shape it gives", () => {
    const table = [
      use("u1", "grey", [{ $ref: "u3" }]),
      use("u3", "get", [{ $ref: "u4" }, "b"]),
      use("u4", "get", [{ $ref: "u6" }, { $ref: "u7" }]),
      use("u6", "count", [[1, 2]]),
      use("u7", "get", [{ $ref: "i.point" }, "x"]),
    ];
    test("a table's fields from every record, a missing one 0", () => {
      const { tables } = print(image("i", { $ref: "u1" }, table), "i", () => [{ a: 1 }, { b: 2, a: 3 }]);
      expect(tables).toEqual({ t_u6: { width: 2, height: 2, numbers: [1, 3, 0, 2] } });
    });
    test("nothing answered says so, naming the function", () => {
      expect(() => print(image("i", { $ref: "u1" }, table), "i", () => null)).toThrow("count gives nothing here");
    });
    test("every ask made at once, waiting until all answer", () => {
      const field = image("i", { $ref: "u1" }, [
        use("u1", "grey", [{ $ref: "u2" }]),
        use("u2", "add", [{ $ref: "u3" }, { $ref: "u4" }]),
        use("u3", "count", [[1]]),
        use("u4", "count", [[2]]),
      ]);
      const asked: string[] = [];
      expect(() => print(field, "i", (id) => void asked.push(id))).toThrow(Waiting);
      expect(asked.sort()).toEqual(["u3", "u4"]);
    });
    test("what the GPU runs is printed though what it is given is the engine's", () => {
      const field = image("i", { $ref: "u1" }, [
        use("u1", "grey", [{ $ref: "u2" }]),
        use("u2", "add", [{ $ref: "u3" }, { $ref: "u4" }]),
        use("u3", "noise", [[1, 2, 3]]),
        use("u4", "count", [[2]]),
      ]);
      const asked: string[] = [];
      const { shader } = print(field, "i", (id) => (asked.push(id), 2));
      expect(asked).toEqual(["u4"]);
      expect(shader).toContain("noise(vec3(1.0, 2.0, 3.0))");
    });
  });

  test("an image takes only what a surface gives", () => {
    const field = new Map(holons.map((h) => [h.id, h]));
    field.set("bad", { id: "bad", instance: [], name: "bad", body: { input: [{ $ref: "grey.x" }], body: 1 } });
    expect(() => print(field, "bad")).toThrow("none of what a surface gives");
  });
});

describe("reached", () => {
  // A whole read: the holon and what it holds, as ids beneath it are held here.
  const field = image("i", { $ref: "u1" }, [use("u1", "grey", [{ $ref: "u2" }]), use("u2", "noise", [[1, 2, 3]])]);
  const whole = (id: string) => {
    const held = [...field.values()].filter((h) => h.id === id || h.id.startsWith(`${id}.`) || (id === "i" && /^u\d/.test(h.id)));
    return Object.fromEntries(held.map((h) => [h.id, h]));
  };

  test("reads the image and every holon it reaches, each once", () => {
    const asked: string[] = [];
    const { holons, complete } = reached("i", (id) => (asked.push(id), whole(id)));
    expect(complete).toBe(true);
    expect(new Set(asked).size).toBe(asked.length);
    expect(holons.has("hash")).toBe(true);
    expect(() => printed("i", (id) => holons.get(id), types, glsl)).not.toThrow();
  });

  test("is not complete while a read has not answered", () => {
    expect(reached("i", (id) => (id === "hash" ? undefined : whole(id))).complete).toBe(false);
  });
});
