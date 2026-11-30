// What draws a value on the web, in the field: a function the site's root offers, which
// the engine asks wherever a use names no function. Given what the use gives, it says the
// component realized on the web, in code or as data, that takes it by a type of the field;
// where several do, Choose, given them and the value; where none does, Value.
import { holonsHere, engineHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";

const { site } = await holonsHere("site");
const root = site!.find((h) => h.name === "root" && h.body.fn)!;
const siteRoot = site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;

const engine = await engineHere({ writes: ["site"] });
const glass = await found((read) => engine.read(read));

const text = `given => [taking(given, find(?c, [?c, "instance", @glass:interface/component]) | filter(c => or(c.realized.web, c.body)))] | map(found => if(eq(size(found), 1), first(found), if(eq(size(found), 0), @components:Value, {fn: @components:Choose, args: [found, first(given)]}))) | first`;
const parsed = await engine.read(applying(glass, "parse", text));
if (!("value" in parsed)) throw new Error(parsed.problem);
const { holons } = parsed.value as unknown as { holons: { id: string; name?: string; body: Record<string, unknown> }[] };
const named = (id: string) => id.replace(/^~/, "~draws-");
const written = JSON.parse(JSON.stringify(holons).replace(/"~(\d+)"/g, '"~draws-$1"')) as typeof holons;
const draws = written.find(({ id }) => id === "~draws-1")!;
draws.name = "draws on web";
draws.body = {
  says: "What draws a value on the web, given what a use naming no function gives: the component realized on the web, in code or as data, that takes it by a type of the field; where several do, Choose, given them and the value; where none does, Value.",
  ...draws.body,
};

const done = await engine.commit({
  says: "What draws a value on the web, a function in the field the site's root offers, asked by the engine wherever a use names no function",
  at: {},
  holons: [
    ...written,
    { ...root, body: { ...root.body, offer: [...((root.body.offer as unknown[]) ?? []), { $ref: draws.id }] } },
    {
      ...siteRoot,
      body: { ...siteRoot.body, contents: [...(siteRoot.body.contents as unknown[]), { $ref: draws.id, $holds: true }] },
    },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 600));
console.log(named("~1"));
process.exit(0);
