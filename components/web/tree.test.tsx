// Tree and Code on a page of their own: a tree resolving its nodes by the function it is
// given, opening what holds others and selecting the rest, each proposed back as its one
// state; code numbered and coloured line by line.

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { beforeAll, expect, test } from "bun:test";
import type { Value } from "../../engine/read/values.ts";
import type { IO } from "../../renderers/dom/draw.ts";
import { code } from "./code.tsx";
import { tree } from "./tree.tsx";

beforeAll(() => {
  if (!globalThis.document) GlobalRegistrator.register({ url: "https://glass.test/" });
});

// What the chassis gives a component, for a tree: each node resolved by the function given,
// here a record of what each says; and what it proposes, kept.
function io(said: Record<string, Value>) {
  const proposed: Value[] = [];
  const given: IO = {
    read: (asked) => {
      const node = "values" in asked ? (asked.values[1] as { $ref: string }) : null;
      return node ? said[node.$ref]! : undefined;
    },
    ask: async () => ({ value: null }),
    draw: () => document.createComment(""),
    propose: async (value) => (proposed.push(value), true),
    remove: async () => false,
    pick: () => {},
    outline: () => {},
  };
  return { io: given, proposed };
}

const ref = ($ref: string) => ({ $ref });
const said = {
  a: { label: "src", holds: [ref("b"), ref("c")] },
  b: { label: "one.ts", icon: { glyph: "TS", hue: 210 } },
  c: { label: "two.md" },
};

test("a tree shows its roots, and what an open node holds beneath it, indented", () => {
  const closed = tree([[ref("a")], ref("resolve"), { open: {} }], io(said).io) as HTMLElement;
  expect([...closed.querySelectorAll(".node")].map((n) => n.textContent)).toEqual(["›src"]);

  const opened = tree([[ref("a")], ref("resolve"), { open: { a: true } }], io(said).io) as HTMLElement;
  const nodes = [...opened.querySelectorAll<HTMLElement>(".node")];
  expect(nodes.map((n) => n.textContent)).toEqual(["›src", "TSone.ts", "two.md"]);
  expect(nodes[0]!.getAttribute("aria-expanded")).toBe("true");
  expect(nodes[1]!.getAttribute("style")).toContain("--depth: 1");
});

test("pressing a node holding others proposes it open; pressing any other proposes it selected, the rest of the state kept", () => {
  const { io: given, proposed } = io(said);
  const drawn = tree([[ref("a")], ref("resolve"), { open: { a: true } }], given) as HTMLElement;
  const [src, one] = [...drawn.querySelectorAll<HTMLElement>(".node")];
  src!.click();
  one!.click();
  expect(proposed).toEqual([{ open: { a: false } }, { open: { a: true }, selected: ref("b") }]);
});

test("pressed again, what is selected is let go", () => {
  const { io: given, proposed } = io(said);
  const drawn = tree(
    [[ref("a")], ref("resolve"), { open: { a: true }, selected: ref("b") }],
    given,
  ) as HTMLElement;
  [...drawn.querySelectorAll<HTMLElement>(".node")][1]!.click();
  expect(proposed).toEqual([{ open: { a: true }, selected: null }]);
});

test("the node selected is marked so", () => {
  const drawn = tree(
    [[ref("a")], ref("resolve"), { open: { a: true }, selected: ref("c") }],
    io(said).io,
  ) as HTMLElement;
  expect([...drawn.querySelectorAll(".node.selected")].map((n) => n.textContent)).toEqual(["two.md"]);
});

test("code is drawn line by line, numbered, its words coloured by what they are", () => {
  const drawn = code(['// a remark\nconst n = 1;\nlet s = "two";'], io({}).io) as HTMLElement;
  const lines = [...drawn.querySelectorAll(".line")];
  expect(lines.map((l) => l.querySelector(".number")!.textContent)).toEqual(["1", "2", "3"]);
  const ts = code(['// a remark\nconst n = 1;\nlet s = "two";', "ts"], io({}).io) as HTMLElement;
  expect(ts.querySelector(".remark")!.textContent).toBe("// a remark");
  expect([...ts.querySelectorAll(".kept")].map((k) => k.textContent)).toEqual(["const", "let"]);
  expect(ts.querySelector(".string")!.textContent).toBe('"two"');
  expect(ts.querySelector(".number-literal")!.textContent).toBe("1");
});
