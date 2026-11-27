// Lets go of the elevation work from the field, its history keeping it: the Elevation
// topic and all it holds, the types topic and statement, between and what it holds.
import { holonsHere } from "../../../stores.ts";
import { commitOf } from "../../../author/field.ts";
const { wiki, author } = await holonsHere("wiki", "author");
const all = new Map([...wiki!, ...author!].map((h: any) => [h.id, h]));
const gone = new Set<string>();
const refs = (v: any): string[] => v === null || typeof v !== "object" ? [] : Array.isArray(v) ? v.flatMap(refs) : typeof v.$ref === "string" && v.$holds ? [v.$ref] : Object.values(v).flatMap(refs);
const take = (id: string) => { if (gone.has(id) || !all.has(id)) return; gone.add(id); for (const r of refs(all.get(id).body)) take(r); };
const root = wiki!.find((h: any) => h.name === "raised" && !h.mould)!;
take(root.id);
const wroot = wiki!.find((h: any) => h.name === "wiki" && Array.isArray(h.body.contents))!;
const aroot = author!.find((h: any) => h.name === "author" && Array.isArray(h.body.contents))!;
const strip = (v: any): any => v === null || typeof v !== "object" ? v : Array.isArray(v) ? v.filter((r: any) => !(r && typeof r.$ref === "string" && gone.has(r.$ref))).map(strip) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, strip(x)]));
const without = (h: any) => ({ ...h, body: strip(h.body) });
const types = wiki!.find((h: any) => h.name === "types" && !h.mould && JSON.stringify(h.body).includes("$ref"))!;
// Anything outside still pointing in?
const left = [...all.values()].filter((h: any) => !gone.has(h.id) && h.id !== wroot.id && h.id !== aroot.id && h.id !== types.id && JSON.stringify(h.body).match(/"\$ref":"([0-9A-Z]{15})"/g)?.some((m: string) => gone.has(m.slice(8, -1))));
console.log({ gone: gone.size, pointingIn: left.map((h: any) => `${h.id} ${h.name ?? ""}`) });
if (process.argv.includes("--dry")) process.exit(0);
console.log(await commitOf({ holons: [without(wroot), without(aroot), without(types), ...left.map(without)] as any, gone: [...gone], says: "Raised, the threads, let go from the field, superseded by the briefs of every session in Knowledge, its history keeping it" }));
process.exit(0);
