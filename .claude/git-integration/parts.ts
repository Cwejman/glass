// Tree and Pane as layout as data: six primitives realized on the web, each with one job,
// Press, Text, Badge, Inset, Frame and Scroll, and the types part, what a primitive holds
// and draws, and next, a state proposed when pressed; then Pane, Tree and Node written in
// the field upon them, Tree and Pane keeping their ids so whatever names them follows.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

type Written = { id: string; instance: string[]; name?: string; mould?: unknown; body: Record<string, unknown> };
const held = (id: string, optional = false) => ({ $ref: id, $holds: true, ...(optional && { $optional: true }) });
const refs = (list: unknown) => (Array.isArray(list) ? list.map((r: { $ref: string }) => r.$ref) : []);
const component = "1M6YD90YH1TJ003";
const kind = { value: "1M7Z0CEYH385001", number: "1M7Z0CEYH385002", string: "1M7Z0CEYH385003", boolean: "1M7Z0CEYH385004", list: "1M7Z0CEYH385005", record: "1M7Z0CEYH385006", function: "1M6YD90YH1TJ000" };

const engine = await engineOver(new Map([...(await storesHere())].filter(([n]) => n !== "git")), { writes: ["components"] });
const language = await found((read) => engine.read(read));
const read = async (expression: unknown) => {
  const answer = await engine.read(expression as never);
  if (!("value" in answer)) throw new Error(answer.problem);
  return answer.value as never;
};
const commit = async (says: string, holons: unknown[], gone: string[] = []) => {
  const done = await engine.commit({ says, at: {}, into: "components", holons, gone } as never);
  if (!("landed" in (done as object))) throw new Error(`${says}: ${JSON.stringify(done)}`);
  console.log("landed:", says.slice(0, 70));
  return (done as { ids: Record<string, string> }).ids;
};
const now = async () => ((await holonsHere("components")) as Record<string, Written[]>).components!;
const rootOf = (all: Written[]) => all.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;

// 1. The types and the primitives.
let all = await now();
if (!all.some((h) => h.name === "Press")) {
  const p = (id: string, instance: string, name: string) => ({ id, instance: [instance], name, body: {} });
  const prim = (id: string, name: string, says: string, input: unknown[], file: string) => ({
    id, instance: [component], name, body: { says, input, realized: { web: `components/web/${file}.tsx` } },
  });
  await commit("Six primitives realized on the web, each with one job, and the types part and next, so Tree and Pane may be written in the field upon them", [
    { id: "~part", instance: [], name: "part", body: { says: "What a primitive holds and draws, whatever draws it; never what a value proposed walks back to." }, mould: {} },
    { id: "~next", instance: [], name: "next", body: { says: "A state proposed when something is pressed, in place of the state it was given." }, mould: {} },
    prim("~press", "Press", "What it holds, made pressable: pressed, it proposes the next state in place of the state it was given; marked on, it is shown so.", [held("~p-holds"), held("~p-state"), held("~p-next"), held("~p-on", true)], "press"),
    p("~p-holds", "~part", "holds"), p("~p-state", kind.record, "state"), p("~p-next", "~next", "next"), p("~p-on", kind.boolean, "on"),
    prim("~text", "Text", "Words, as a role says them: a title, a label, a note, or a turn; without words, nothing.", [held("~t-words"), held("~t-role", true)], "text"),
    p("~t-words", kind.value, "words"), p("~t-role", kind.string, "role"),
    prim("~badge", "Badge", "A glyph of a few letters, tinted by a hue, or grey without one, as wide for every glyph.", [held("~b-glyph"), held("~b-hue", true)], "badge"),
    p("~b-glyph", kind.value, "glyph"), p("~b-hue", kind.number, "hue"),
    prim("~inset", "Inset", "What it holds, set in by so many steps, as a level of a tree is.", [held("~i-holds"), held("~i-depth")], "inset"),
    p("~i-holds", "~part", "holds"), p("~i-depth", kind.number, "depth"),
    prim("~frame", "Frame", "What it holds, within a border, raised, filling the room it is given.", [held("~f-holds")], "frame"),
    p("~f-holds", "~part", "holds"),
    prim("~scroll", "Scroll", "What it holds, scrolling within the room it is given where it is longer.", [held("~s-holds")], "scroll"),
    p("~s-holds", "~part", "holds"),
    { ...rootOf(all), body: { ...rootOf(all).body, contents: [...(rootOf(all).body.contents as unknown[]), ...["~part", "~next", "~press", "~text", "~badge", "~inset", "~frame", "~scroll"].map((id) => held(id))] } },
  ]);
}

// 2. A component or function made of data, written anew where it stands, its id and its
// placeholders kept, or made where it does not.
async function define(name: string, says: string, text: string, as: { component?: true; takes?: string[] } = {}) {
  all = await now();
  const existing = all.find((h) => h.name === name && (h.body.input || h.body.realized) && refs(rootOf(all).body.contents).includes(h.id));
  const parsed = (await read(applying(language, "parse", text))) as { holons: Written[] };
  const written = JSON.parse(JSON.stringify(parsed.holons).replace(/"~(\d+)"/g, `"~${name}$1"`)) as Written[];
  const fn = written.find(({ id }) => id === `~${name}1`)!;
  let rest = written.filter(({ id }) => id !== fn.id);
  let body = fn.body.body;
  let input = fn.body.input as { $ref: string }[];
  // Each placeholder of the parsed input given the type its place takes.
  rest = rest.map((h) => {
    const at = refs(input).indexOf(h.id);
    return at >= 0 && as.takes?.[at] ? { ...h, instance: [as.takes[at]!] } : h;
  });
  let gone: string[] = [];
  if (existing) {
    const before = Object.keys(((await read(applying(language, "whole", { $ref: existing.id }))) as { holons: Record<string, unknown> }).holons);
    const keptInput = refs(existing.body.input);
    // Its own placeholders kept, the parsed ones' references moved onto them.
    const swap = new Map(refs(input).map((id, i) => [id, keptInput[i] ?? id]));
    const moved = (value: unknown) => JSON.parse([...swap].reduce((t, [from, to]) => t.replaceAll(`"${from}"`, `"${to}"`), JSON.stringify(value)));
    rest = moved(rest.filter((h) => !swap.has(h.id) || swap.get(h.id) === h.id));
    body = moved(body);
    input = existing.body.input as { $ref: string }[];
    gone = before.filter((id) => id !== existing.id && !keptInput.includes(id));
  }
  const { realized: _, ...kept } = (existing?.body ?? {}) as Record<string, unknown>;
  const holon = existing
    ? { ...existing, body: { ...kept, says, input, body } }
    : { id: fn.id, instance: as.component ? [component] : fn.instance, name, body: { says, input, body } };
  const holons: unknown[] = [...rest, holon];
  if (!existing) holons.push({ ...rootOf(all), body: { ...rootOf(all).body, contents: [...(rootOf(all).body.contents as unknown[]), held(fn.id)] } });
  await commit(`${name} ${existing ? "written again" : "made"} as data: ${says}`, holons, gone);
}

const row = "@glass:interface/row";
const open = (state: string) => `eq(get(get(${state}, "open"), item.key), true)`;
all = await now();
const misnamed = all.find((h) => h.name === "said" && refs(rootOf(all).body.contents).includes(h.id));
if (misnamed) await commit("said renamed resolved, said being glass's own word for a pattern", [{ ...misnamed, name: "resolved" }]);
await define("resolved", "What a resolver says of a node, made whole: its label, icon, note and what it holds, the value pressing it selects, the node itself where none is said, and the key it is kept open by.", `(resolve, node) => put(put(apply(resolve, node), "value", else(get(apply(resolve, node), "value"), node)), "key", get(else(get(apply(resolve, node), "value"), node), "id"))`);
// Node, first plainly, so its name stands for the body that names it.
if (!(await now()).some((h) => h.name === "Node")) await define("Node", "A node of a tree.", `(item, resolve, state, depth) => Text(item.label, "label")`, { component: true, takes: [kind.record, kind.function, kind.record, kind.number] });
await define(
  "Node",
  "A node of a tree, as said of it: a press holding its row, set in by its depth, a turn where it holds others, its badge, its label and its note; pressed, it opens or closes where it holds others and is selected or let go where it does not; open, the nodes it holds beneath it.",
  `(item, resolve, state, depth) => List(concat([
     Press(
       Inset(List([
         Text(if(item.holds, if(${open("state")}, "⌄", "›"), ""), "turn"),
         Badge(get(item.icon, "glyph"), get(item.icon, "hue")),
         Text(item.label, "label"),
         Text(else(item.note, ""), "note")
       ], ${row}, {each: [{fixed: 12}, {fit: true}, {grow: 1}, {fit: true}]}), depth),
       state,
       if(item.holds, put(state, "open", put(else(get(state, "open"), {}), item.key, if(${open("state")}, false, true))), put(state, "selected", if(eq(get(state, "selected"), item.value), null, item.value))),
       eq(get(state, "selected"), item.value)
     )
   ], if(if(item.holds, ${open("state")}, false), map(item.holds, c => Node(resolved(resolve, c), resolve, state, add(depth, 1))), [])), {each: []})`,
  { component: true },
);
await define(
  "Tree",
  "Nodes as a tree, each said by the function it is given: a label, an icon, a note and what it holds, a node opened in place or selected by pressing it, its one state proposed back whole; roots holding nothing make a list.",
  `(roots, resolve, state) => List(map(roots, n => Node(resolved(resolve, n), resolve, state, 0)), {each: []})`,
  { component: true },
);
await define(
  "Pane",
  "A region of a layout: a frame holding a row of its title and note above what it holds, which scrolls within it.",
  `(title, holds, note) => Frame(List([
     List([Text(title, "title"), Text(else(note, ""), "note")], ${row}, {each: [{grow: 1}, {fit: true}]}),
     Scroll(holds)
   ], {each: [{fit: true}, {grow: 1}]}))`,
  { component: true },
);
process.exit(0);
