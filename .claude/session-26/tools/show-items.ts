import { holonsHere } from "../../../stores.ts";
const { wiki } = await holonsHere("wiki");
const by = new Map(wiki!.map((h: any) => [h.id, h]));
const said = (id: string): string => { const h = by.get(id); if (!h) return ""; const t = h.body.text; return Array.isArray(t) ? t.map((r: any) => typeof r === "string" ? r : said(r.$ref)).join("") : ""; };
for (const [b, i] of process.argv.slice(2).map((x) => x.split(":"))) {
  const r = by.get(b).body.prose[Number(i)]; const h = by.get(r.$ref);
  if (Array.isArray(h.body.items)) h.body.items.forEach((x: any, k: number) => /elevation|statement|topic|span|thread|path|cycle/i.test(said(x.$ref)) && console.log(`${b}:${i}:${k} ${said(x.$ref)}`));
  else console.log(`${b}:${i} ${said(r.$ref).split(/(?<=\.) /).filter((s) => /elevation/i.test(s)).join(" ")}`);
}
process.exit(0);
