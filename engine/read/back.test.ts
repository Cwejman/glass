// The way back: a value proposed where a drawing stands, walked back to a change, over a
// store holding the language and a holon of text, and uses the read carries.

import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contentOf, hashOf, partHashOf } from "../../stores/act.ts";
import type { Act, Holon } from "../../stores/store.ts";
import { folderStorages } from "../../stores/strata/storage/folder.ts";
import { strata } from "../../stores/strata/strata.ts";
import { evaluate } from "./evaluate.ts";
import type { Value } from "./values.ts";

const made: string[] = [];
afterAll(() => made.forEach((at) => rmSync(at, { recursive: true, force: true })));

const id = (n: number) => String(n).padStart(15, "0");
const declared = { says: "", shape: "json", optional: true };

const natives = ["back", "get", "add", "parse", "print", "each", "steps", "chain", "quote"];
const fn = (name: string) => ({ $ref: id(10 + natives.indexOf(name)) });
const text = id(100);

const language: Holon[] = [
  { id: id(1), instance: [], name: "function", mould: { input: declared }, body: {} },
  { id: id(2), instance: [], name: "use", mould: { fn: declared, args: declared }, body: {} },
  { id: id(3), instance: [], name: "component", mould: { input: declared }, body: {} },
  { id: id(4), instance: [], name: "string", mould: {}, body: {} },
  { id: id(5), instance: [], name: "list", mould: {}, body: {} },
  { id: id(6), instance: [], name: "holon", mould: {}, body: {} },
  ...natives.map((name) => ({ id: fn(name).$ref, instance: [id(1)], name, body: { native: name } })),
  { id: text, instance: [], name: "text", body: { text: "[3]", kept: true, texts: ["[1]", "[2]"] } },
  { id: id(101), instance: [], name: "unfolded", mould: { holons: declared }, body: {} },
  { id: id(102), instance: [id(101)], name: "unfolded", body: { holons: [], kept: true } },
];

// Parse and print as a pair, each naming the other its reverse.
language.find(({ name }) => name === "parse")!.body.reverse = fn("print");
language.find(({ name }) => name === "print")!.body.reverse = fn("parse");
language.find(({ name }) => name === "steps")!.body.reverse = fn("chain");
language.find(({ name }) => name === "chain")!.body.reverse = fn("steps");

async function field() {
  const folder = mkdtempSync(join(tmpdir(), "glass-back-"));
  made.push(folder);
  const store = strata(folderStorages(folder));

  const said = {
    when: "2026-11-18T00:00:00.000Z",
    at: [] as Act["at"],
    says: "a test",
    gone: [],
    parts: [["glass", await partHashOf(language)]] as Act["parts"],
  };
  const reply = await store.offer({
    ...said,
    hash: await hashOf(contentOf(said)),
    own: "glass",
    holons: language,
    born: language.map((holon) => holon.id),
    over: null,
    touches: { ids: language.map((holon) => holon.id), addresses: [] },
  });
  if (!("accepted" in reply)) throw new Error(JSON.stringify(reply));

  const stores = new Map([["glass", { store }]]);
  return (gives: unknown, holons: Holon[]) =>
    evaluate({ gives, holons }, stores, { glass: reply.accepted }) as Promise<{
      value?: Value;
      problem?: string;
    }>;
}

// Uses and components a read carries, each under a handle named as given.
function carried() {
  const holons: Holon[] = [];
  const use = (handle: string, applying: { $ref: string }, ...args: unknown[]) => {
    holons.push({ id: handle, instance: [id(2)], body: { fn: applying, args } });
    return { $ref: handle, $holds: true };
  };
  const component = (handle: string, input: string[] = [], body?: unknown) => {
    for (const each of input) holons.push({ id: each, instance: [], body: {} });
    holons.push({
      id: handle,
      instance: [id(3)],
      body: { input: input.map(($ref) => ({ $ref, $holds: true })), ...(body !== undefined && { body }) },
    });
    return { $ref: handle };
  };
  return { holons, use, component };
}

// The read asking the way back from a place: what it gives, and the uses it carries, the
// value quoted, so the references within it stay its own.
const proposed = (at: string[], value: Value, bound?: Record<string, Value>) => ({
  gives: { $ref: "~back", $holds: true },
  holons: [
    {
      id: "~back",
      instance: [id(2)],
      body: { fn: fn("back"), args: [at, { $ref: "~value", $holds: true }, ...(bound ? [bound] : [])] },
    },
    { id: "~value", instance: [id(2)], body: { fn: fn("quote"), args: [value] } },
  ] as Holon[],
});

describe("the way back", () => {
  test("from a use of get, a change setting that key of the holon, the rest kept", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    use("~input", component("~view", ["~shown"]), use("~text", fn("get"), { $ref: text }, "text"));
    const asked = proposed(["~input"], "[4]");

    expect((await read(asked.gives, [...holons, ...asked.holons])).value).toEqual({
      holons: [
        { id: text, instance: [], name: "text", body: { text: "[4]", kept: true, texts: ["[1]", "[2]"] } },
      ],
      says: "text of text set",
      at: {},
    });
  });

  test("through a placeholder, to the use one step out", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    const framing = component("~framing", ["~framed"], use("~inner", view, { $ref: "~framed" }));
    use("~root", framing, use("~text", fn("get"), { $ref: text }, "text"));
    const asked = proposed(["~root", "~inner"], "typed");

    const { value } = await read(asked.gives, [...holons, ...asked.holons]);
    expect((value as { holons: Holon[] }).holons[0]!.body.text).toBe("typed");
  });

  test("through a function naming its reverse, the value given the reverse", async () => {
    const read = await field();
    const parsed = (
      await read({ $ref: "~p", $holds: true }, [
        { id: "~p", instance: [id(2)], body: { fn: fn("parse"), args: ["[1, 2]"] } },
      ])
    ).value;

    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    use("~input", view, use("~parsed", fn("parse"), use("~text", fn("get"), { $ref: text }, "text")));
    const asked = proposed(["~input"], parsed!);

    const { value } = await read(asked.gives, [...holons, ...asked.holons]);
    expect((value as { holons: Holon[] }).holons[0]!.body.text).toBe("[1, 2]");
  });

  test("anything else has no way back", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    use("~written", view, "fixed");
    use("~added", view, use("~sum", fn("add"), 1, 2));
    use("~kept", view, use("~own", fn("get"), { $ref: text }, "id"));
    use("~loose", view, { $ref: "~shown" });

    for (const at of [["~written"], ["~added"], ["~kept"], ["~loose"], [id(999)]]) {
      const asked = proposed(at, "x");
      expect((await read(asked.gives, [...holons, ...asked.holons])).value).toBeNull();
    }
  });

  test("past an optional placeholder, what is taken depends on what fits, so there is no way back", async () => {
    const read = await field();
    const { holons, use } = carried();
    holons.push(
      { id: "~maybe", instance: [id(4)], body: {} },
      { id: "~shown", instance: [id(5)], body: {} },
      {
        id: "~view",
        instance: [id(3)],
        body: {
          input: [
            { $ref: "~maybe", $holds: true, $optional: true },
            { $ref: "~shown", $holds: true },
          ],
        },
      },
    );
    use("~input", { $ref: "~view" }, use("~text", fn("get"), { $ref: text }, "text"));
    const asked = proposed(["~input"], "x");

    expect((await read(asked.gives, [...holons, ...asked.holons])).value).toBeNull();
  });

  test("from a use of get of the name, the holon named so; never of its other own keys", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    use("~named", view, use("~name", fn("get"), { $ref: text }, "name"));
    use("~typed", view, use("~types", fn("get"), { $ref: text }, "instance"));

    const named = proposed(["~named"], "words");
    expect((await read(named.gives, [...holons, ...named.holons])).value).toMatchObject({
      holons: [{ id: text, name: "words", body: { text: "[3]" } }],
      says: "text named words",
    });
    for (const asked of [proposed(["~named"], ""), proposed(["~typed"], [])])
      expect((await read(asked.gives, [...holons, ...asked.holons])).value).toBeNull();
  });

  test("through a get of what a lambda bound, the holon and key it was bound to", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    holons.push({ id: "~h", instance: [], body: {} }, { id: "~k", instance: [], body: {} });
    use("~input", view, use("~got", fn("get"), { $ref: "~h" }, { $ref: "~k" }));

    const bound = proposed(["~input"], "set by key", { "~h": { $ref: text }, "~k": "text" });
    const { value } = await read(bound.gives, [...holons, ...bound.holons]);
    expect((value as { holons: Holon[] }).holons[0]).toMatchObject({ id: text, body: { text: "set by key" } });

    const unbound = proposed(["~input"], "x");
    expect((await read(unbound.gives, [...holons, ...unbound.holons])).value).toBeNull();
  });

  test("to the one placeholder whose type the value fits, never by position", async () => {
    const read = await field();
    const { holons, use } = carried();
    holons.push(
      { id: id(101), instance: [], name: "many", body: { items: ["a"] } },
      { id: "~words", instance: [id(4)], body: {} },
      { id: "~many", instance: [id(5)], body: {} },
      {
        id: "~view",
        instance: [id(3)],
        body: { input: [{ $ref: "~words", $holds: true }, { $ref: "~many", $holds: true }] },
      },
    );
    use(
      "~input",
      { $ref: "~view" },
      use("~text", fn("get"), { $ref: text }, "text"),
      use("~items", fn("get"), { $ref: id(101) }, "items"),
    );

    const listed = proposed(["~input"], ["b", "c"]);
    const { value } = await read(listed.gives, [...holons, ...listed.holons]);
    expect((value as { holons: Holon[] }).holons[0]).toMatchObject({ id: id(101), body: { items: ["b", "c"] } });

    const typed = proposed(["~input"], "typed");
    const words = await read(typed.gives, [...holons, ...typed.holons]);
    expect((words.value as { holons: Holon[] }).holons[0]).toMatchObject({ id: text, body: { text: "typed" } });
  });

  test("past an optional placeholder, where the use gives every placeholder, each its own", async () => {
    const read = await field();
    const { holons, use } = carried();
    holons.push(
      { id: "~maybe", instance: [id(5)], body: {} },
      { id: "~shown", instance: [id(4)], body: {} },
      {
        id: "~view",
        instance: [id(3)],
        body: {
          input: [
            { $ref: "~maybe", $holds: true, $optional: true },
            { $ref: "~shown", $holds: true },
          ],
        },
      },
    );
    use("~input", { $ref: "~view" }, ["a"], use("~text", fn("get"), { $ref: text }, "text"));
    const asked = proposed(["~input"], "x");

    const { value } = await read(asked.gives, [...holons, ...asked.holons]);
    expect((value as { holons: Holon[] }).holons[0]!.body.text).toBe("x");
  });

  test("where more than one placeholder fits, there is no way back", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~one", "~other"]);
    use("~input", view, use("~text", fn("get"), { $ref: text }, "text"), "fixed");
    const asked = proposed(["~input"], "x");

    expect((await read(asked.gives, [...holons, ...asked.holons])).value).toBeNull();
  });

  test("through each, a drawing of the component given back what it was given first", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const pill = component("~pill", ["~step"]);
    const listed = component("~list", ["~items"]);
    const typed = use("~text", fn("get"), { $ref: text }, "text");
    use(
      "~pills",
      listed,
      use("~each", fn("each"), use("~steps", fn("steps"), use("~parsed", fn("parse"), typed)), pill),
    );
    const drawn = (step: Value) => ({ $draw: pill, given: [step], at: [] });

    const steps = (
      await read({ $ref: "~s", $holds: true }, [
        { id: "~s", instance: [id(2)], body: { fn: fn("steps"), args: [{ $ref: "~p", $holds: true }] } },
        { id: "~p", instance: [id(2)], body: { fn: fn("parse"), args: ["1 | add(2) | add(3)"] } },
      ])
    ).value as Value[];
    expect(steps).toHaveLength(3);

    // The second step taken out: the chain closes over it.
    const asked = proposed(["~pills"], [drawn(steps[0]!), drawn(steps[2]!)]);
    const { value } = await read(asked.gives, [...holons, ...asked.holons]);
    expect((value as { holons: Holon[] }).holons[0]!.body.text).toBe("add(1, 3)");

    // An item drawn by another component has no way back.
    const stranger = proposed(["~pills"], [{ $draw: { $ref: "~list" }, given: [steps[0]!], at: [] }]);
    expect((await read(stranger.gives, [...holons, ...stranger.holons])).value).toBeNull();
  });

  test("through each of a function naming its reverse, each item given the reverse", async () => {
    const read = await field();
    const { holons, use, component } = carried();
    const view = component("~view", ["~shown"]);
    use(
      "~input",
      view,
      use("~each", fn("each"), use("~texts", fn("get"), { $ref: text }, "texts"), fn("parse")),
    );
    const parsed = (
      await read({ $ref: "~p", $holds: true }, [
        { id: "~p", instance: [id(2)], body: { fn: fn("parse"), args: ["[5]"] } },
      ])
    ).value!;

    const asked = proposed(["~input"], [parsed]);
    const { value } = await read(asked.gives, [...holons, ...asked.holons]);
    expect((value as { holons: Holon[] }).holons[0]!.body.texts).toEqual(["[5]"]);
  });

  test("to an optional placeholder an offer filled, a change to the offered holon, its body holding the value's keys", async () => {
    const read = await field();
    const { holons, use } = carried();
    holons.push(
      { id: "~shown", instance: [id(6)], body: {} },
      { id: "~unfolding", instance: [id(101)], body: {} },
      {
        id: "~view",
        instance: [id(3)],
        body: {
          input: [
            { $ref: "~shown", $holds: true },
            { $ref: "~unfolding", $holds: true, $optional: true },
          ],
        },
      },
    );
    // As the chassis applies a component within offers: what it was given quoted, the
    // offers on the use.
    use("~asked", { $ref: "~view" }, use("~quoted", fn("quote"), { $ref: text }));
    holons.find(({ id }) => id === "~asked")!.body.offer = [{ $ref: id(102) }];

    const asked = proposed(["~asked"], { holons: [{ $ref: text }] });
    expect((await read(asked.gives, [...holons, ...asked.holons])).value).toEqual({
      holons: [
        { id: id(102), instance: [id(101)], name: "unfolded", body: { holons: [{ $ref: text }], kept: true } },
      ],
      says: "holons of unfolded set",
      at: {},
    });

    // What was given still walks back as it was written: a quote has no way back.
    const given = proposed(["~asked"], "x");
    expect((await read(given.gives, [...holons, ...given.holons])).value).toBeNull();

    // Where no offer of its type stands, there is no way back.
    holons.find(({ id }) => id === "~asked")!.body.offer = [{ $ref: text }];
    const unoffered = proposed(["~asked"], { holons: [] });
    expect((await read(unoffered.gives, [...holons, ...unoffered.holons])).value).toBeNull();
  });
});
