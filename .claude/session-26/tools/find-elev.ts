import { holonsHere } from "../../../stores.ts";
const { wiki } = await holonsHere("wiki");
const by = new Map(wiki!.map((h: any) => [h.id, h]));
const said = (id: string): string => { const h = by.get(id); if (!h) return ""; const t = h.body.text; return Array.isArray(t) ? t.map((r: any) => typeof r === "string" ? r : said(r.$ref)).join("") : typeof t === "string" ? t : ""; };
const out: any[] = [];
const seen = new Set<string>();
const walk = (id: string) => { if (seen.has(id)) return; seen.add(id); const b = by.get(id); if (!b || b.name === "Sessions") return;
  (b.body.prose ?? []).forEach((r: any, i: number) => { const h = by.get(r.$ref); if (!h) return; if (Array.isArray(h.body.parts) || h.body.prose) { walk(r.$ref); return; }
    const s = said(r.$ref); const items = Array.isArray(h.body.items) ? h.body.items.map((x: any) => said(x.$ref)) : null;
    const text = items ? items.join(" || ") : s; if (/elevation/i.test(text)) out.push({ brief: b.id, name: b.name, i, list: !!items, text }); });
  (b.body.parts ?? []).forEach((r: any) => walk(r.$ref)); };
walk(wiki!.find((h: any) => h.name === "Knowledge" && h.body.prose && h.id === "1M78WP0TEMPG4YR")!.id);
for (const o of out) console.log(JSON.stringify({ ...o, text: o.text.slice(0, 400) }));
process.exit(0);
