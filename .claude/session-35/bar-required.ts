// Whether the bar is open, taken by Reader, Search, Answer and ExpressionInput as required,
// not optional: so the way back walks from each to the next by place, where an optional
// placeholder at or before would ask what the argument gives, which a placeholder passed on
// cannot say. The overlay's reader is given its bar open, always.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
import type { Holon } from "../../stores/store.ts";

const engine = await engineHere({ writes: ["components", "site"] });
const language = await found((read) => engine.read(read));
const { components, site } = await holonsHere("components", "site");
const required = (component: Holon) => ({
  ...component,
  body: {
    ...component.body,
    input: (component.body.input as { $ref: string; $optional?: boolean }[]).map((link) => {
      const placeholder = components!.find((h) => h.id === link.$ref);
      if (placeholder?.name !== "open") return link;
      const { $optional: _, ...kept } = link;
      return kept;
    }),
  },
});
const named = (name: string) => components!.find((h) => h.name === name && h.instance.length > 0)!;

// The overlay's reader, within Opened: the use applying Reader, given true.
const opened = site!.find((h) => h.name === "Opened")!;
const reader = named("Reader").id;
const answer = await engine.read(
  applying(language, "parse", `find(?u, [?u, "fn", @${reader}]) | filter(u => in(u, @${opened.id}))`),
);
const uses = "value" in answer ? await engine.read(answer.value as never) : answer;
console.log(JSON.stringify(uses).slice(0, 300));
const ids = ("value" in uses && Array.isArray(uses.value) ? uses.value : []) as { $ref: string }[];
const holonOf = async (id: string) => {
  const said = await engine.read(applying(language, "holon", { $ref: id }));
  if (!("value" in said)) throw new Error(said.problem);
  return said.value as unknown as Holon;
};
// Given what it asks alone: the page's reader is given its bar already.
const overlayReaders = (await Promise.all(ids.map(({ $ref }) => holonOf($ref)))).filter(
  (use) => (use.body.args as unknown[]).length === 1,
);
if (overlayReaders.length !== 1) throw new Error(`found ${overlayReaders.length} readers in Opened`);

const done = await engine.commit({
  says: "Whether the bar is open required of Reader, Search, Answer and ExpressionInput; the overlay's reader given it open",
  at: {},
  holons: [
    ...["Reader", "Search", "Answer", "ExpressionInput"].map((name) => required(named(name))),
    ...overlayReaders.map((use) => ({ ...use, body: { ...use.body, args: [...(use.body.args as unknown[]), true] } })),
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in done ? 0 : 1);
