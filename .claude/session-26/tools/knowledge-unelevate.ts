import { holonsHere } from "../../../stores.ts";
import { $ } from "bun";
const { wiki } = await holonsHere("wiki");
const by = new Map(wiki!.map((h: any) => [h.id, h]));
const said = (id: string): string => { const h = by.get(id); if (!h) return ""; const t = h.body.text; return Array.isArray(t) ? t.map((r: any) => typeof r === "string" ? r : said(r.$ref)).join("") : ""; };
const E = " once the elevation is done (23/152)";
const changes: Record<string, Record<number, [string, string][]>> = {
  "1M78WP0TEMPG4YR": { 0: [[E, ""], ["as current.*", "as current. The elevation was set aside and the threads let go: each session is lifted instead as a brief of its own, under Sessions.*"]], 8: [[" The elevation's statuses, under How we work, are these marks, with closed beside them.", ""]] },
  "1M7JND1XQPFA000": { 0: [[E, ""]] }, "1M7JND1XQPFA008": { 0: [[E, ""]] }, "1M7JND1XQPFA009": { 0: [[E, ""]] }, "1M7JND1XQPFA00A": { 0: [[E, ""]] },
  "1M7JND1XQPFA0RP": { 0: [[E, ""]], 1: [["What matters in it is lifted into the elevation, below.", "What it came to is lifted as its brief, under Sessions, as A session's brief says."]] },
  "1M7JND1XQPFA082": { 0: [[" (how it is to hold the elevation's statements is open, under Elevation)", ""]] },
  "1M7Z36D2Q5RS17D": { 1: [["measures are to go with the elevation, on the session's list, which he did not contest (23/111)", "measures were to go with the elevation, on the session's list, which he did not contest (23/111), before it was set aside"]] },
  "1M8AB1PXTCMG000": { 1: [["Questions held as threads in the field, until the elevation replaces them, are asked of it: `find(?t, [?t, \"instance\", @wiki:types/thread]) | map(t => {name: t.name, stands: t.stands})`.", "What each session left to do stands in its brief, under Sessions; the threads that once held questions were let go."]] },
};
const lists: Record<string, Record<number, Record<number, string | null>>> = {
  "1M7JND1XQPFA0QH": { 2: { 0: "**The elevation, set aside:** drawn in the twenty-fourth and twenty-fifth sessions and let go in the twenty-sixth, with the threads; each session is lifted instead as a brief of its own, under Sessions." } },
  "1M86DQSKWR12007": { 0: { 3: "**statement:** a commit as its maker's act: what was chosen, kept with what had been read." } },
  "1M7JND1XQPFA0W6": { 0: {
    16: "**thread:** a question once held open in the field; let go with the elevation, what each session left to do now standing in its brief.",
    17: "**path:** a direction a session opened, kept with the session that noted it.",
    19: "**cycle:** a stretch of a session with one purpose, marked and condensed in the earlier sessions.",
    20: "**elevation:** what was to lift what was said into statements and topics, between the sessions and Knowledge; set aside, each session lifted instead as a brief under Sessions.",
    21: "**statement:** a commit as its maker's act, as under What glass is.",
    22: null, 23: null } },
};
const patch: any[] = [];
for (const id of new Set([...Object.keys(changes), ...Object.keys(lists)])) {
  const prose = by.get(id).body.prose as any[];
  patch.push({ id, flow: prose.map((r: any, i: number) => {
    const l = lists[id]?.[i];
    if (l) return { list: by.get(r.$ref).body.items.map((x: any, k: number) => (k in l ? l[k] : said(x.$ref))).filter((x: any) => x !== null) };
    const c = changes[id]?.[i]; return c ? { keep: i, change: c } : { keep: i };
  }) });
}
patch.push({ says: "Knowledge no longer speaks of the elevation as to come: its banners, its marks, prose, keeping the field, what comes next and its words say it was set aside and the threads let go, each session lifted as a brief under Sessions" });
await Bun.write(".claude/session-26/tools/knowledge-unelevate.json", JSON.stringify(patch, null, 1));
console.log((await $`bun author/rewrite.ts .claude/session-26/tools/knowledge-unelevate.json`.nothrow().text()).slice(-400));
process.exit(0);
