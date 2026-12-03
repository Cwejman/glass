// icon's fallback grey: a file of no kind known is shown by a dot without a hue.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
import { applying, found } from "../../language/shipped.ts";
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const { components } = (await holonsHere("components")) as Record<string, Written[]>;
const icon = components!.find((h) => h.name === "icon" && h.body.input)!;
const engine = await engineOver(new Map([...(await storesHere())].filter(([n]) => n !== "git")), { writes: ["components"] });
const language = await found((read) => engine.read(read));
const whole = await engine.read(applying(language, "whole", { $ref: icon.id }));
if (!("value" in whole)) throw new Error(whole.problem);
const before = Object.keys((whole.value as { holons: Record<string, unknown> }).holons).filter((id) => id !== icon.id);
const parsed = await engine.read(applying(language, "parse", `(name) => else(first(filter(@components:icons.each, i => has(i.endings, last(split(name, "."))))), {glyph: "·"})`));
if (!("value" in parsed)) throw new Error(parsed.problem);
const written = JSON.parse(JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, '"~g$1"')) as Written[];
const fn = written.find(({ id }) => id === "~g1")!;
const done = await engine.commit({ says: "icon's fallback grey: a file of no kind known is a dot without a hue", at: {}, into: "components", holons: [...written.filter(({ id }) => id !== fn.id), { ...icon, body: { says: "The icon a file is shown by, by the ending of its name, as icons gives it; a grey dot where none is given.", input: fn.body.input, body: fn.body.body } }], gone: before } as never);
console.log(JSON.stringify(done).slice(0, 60));
process.exit(0);
