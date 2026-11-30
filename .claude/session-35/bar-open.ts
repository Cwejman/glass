// Whether the reader's bar is open, in the field: a holon of the input store, bar, given to
// the page's Reader, which gives it to Search and Answer, Search to ExpressionInput; the
// input proposes it closed, the trail open. / is reserved, setting it open.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const optional = (id: string) => ({ $ref: id, $holds: true, $optional: true });
const boolean = "1M7Z0CEYH385004";
const step = process.argv[2];
const done = (said: unknown) => {
  console.log(JSON.stringify(said).slice(0, 300));
  if (!said || typeof said !== "object" || !("landed" in said)) process.exit(1);
};
const engine = await engineHere({ writes: ["glass", "components", "site", "input"] });
const language = await found((read) => engine.read(read));
const holonOf = async (id: string) => {
  const answer = await engine.read(applying(language, "holon", { $ref: id }));
  if (!("value" in answer)) throw new Error(answer.problem);
  return answer.value as unknown as Holon;
};

if (step === "1") {
  const { glass, components, input } = await holonsHere("glass", "components", "input");
  const named = (name: string) => components!.find((h) => h.name === name && h.instance.length > 0)!;
  const [reader, search, answer, typing] = ["Reader", "Search", "Answer", "ExpressionInput"].map(named);
  const inputRoot = input!.find((h) => h.name === "input")!;
  const reservation = glass!.find((h) => h.name === "reservation" && h.mould !== undefined)!;
  // The uses within Reader's and Search's layouts that are given the bar.
  const [toSearch, toAnswer, toTyping] = await Promise.all(["1M7Z0CP5X2T0009", "1M7Z0CP5X2T000A", "1M7Z0CP5X2T0006"].map(holonOf));
  const placeholder = (id: string) => ({ id, instance: [boolean], name: "open", body: {} });
  // An optional placeholder put before the theme, the last a component takes.
  const opened = (component: Holon, hole: string) => {
    const input = component.body.input as object[];
    return { ...component, body: { ...component.body, input: [...input.slice(0, -1), optional(hole), input.at(-1)] } };
  };
  const added = (use: Holon, ref: string) => ({ ...use, body: { ...use.body, args: [...(use.body.args as object[]), { $ref: ref }] } });

  done(
    await engine.commit({
      says: "Whether the reader's bar is open, given down from Reader: Search to ExpressionInput, which proposes it closed, and Answer, whose trail proposes it open; a reservation may set a value",
      at: {},
      holons: [
        placeholder("~reader-open"),
        placeholder("~search-open"),
        placeholder("~answer-open"),
        placeholder("~typing-open"),
        { ...reader, body: { ...reader.body, input: [...(reader.body.input as object[]), optional("~reader-open")] } },
        { ...search, body: { ...search.body, input: [...(search.body.input as object[]), optional("~search-open")] } },
        opened(answer, "~answer-open"),
        opened(typing, "~typing-open"),
        added(toSearch!, "~reader-open"),
        added(toAnswer!, "~reader-open"),
        added(toTyping!, "~search-open"),
        { id: "~bar", instance: [], name: "bar", body: { open: false } },
        { ...inputRoot, body: { ...inputRoot.body, contents: [...(inputRoot.body.contents as object[]), held("~bar")] } },
        {
          ...reservation,
          body: { says: "An input a chassis reserves, caught before any component sees it: landed as a press, or, where it says so, setting a value." },
          mould: {
            ...(reservation.mould as object),
            sets: { optional: true, says: "The holon it sets, by its route, in place of landing a press.", shape: "expression" },
            key: { optional: true, says: "The key of that holon it sets.", shape: "string" },
            to: { optional: true, says: "What it sets it to.", shape: "json" },
          },
        },
      ],
    } as never),
  );
}

if (step === "2") {
  const { glass, site } = await holonsHere("glass", "site");
  const chassis = site!.find((h) => h.name === "chassis")!;
  const reservationType = glass!.find((h) => h.name === "reservation" && h.mould !== undefined)!.id;
  // The page's Reader: within the root, Page given Layers, given the reader first.
  const root = await holonOf((chassis.body.root as { $ref: string }).$ref);
  const layers = await holonOf(((root.body.args as { $ref: string }[])[1]!).$ref);
  const readerUse = await holonOf((((layers.body.args as unknown[])[0] as { $ref: string }[])[0]!).$ref);
  const answer = await engine.read(applying(language, "parse", 'get(@input:bar, "open")'));
  if (!("value" in answer)) throw new Error(answer.problem);
  const read = answer.value as unknown as { gives: { $ref: string }; holons: Holon[] };
  const renamed = JSON.parse(JSON.stringify(read).replace(/"~(\d+)"/g, '"~bar-$1"'));

  done(
    await engine.commit({
      says: "The page's reader given whether its bar is open; / reserved, setting it open",
      at: {},
      holons: [
        ...renamed.holons,
        { ...readerUse, body: { ...readerUse.body, args: [...(readerUse.body.args as object[]), held(renamed.gives.$ref)] } },
        { id: "~slash", instance: [reservationType], name: "the bar", body: { input: "/", sets: "@input:bar", key: "open", to: true } },
        { ...chassis, body: { ...chassis.body, reservations: [...(chassis.body.reservations as object[]), held("~slash")] } },
      ],
    } as never),
  );
}
process.exit(0);
