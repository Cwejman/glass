// Prints each named brief's id and the start of each paragraph in its flow, by index.
import { holonsHere } from "../../stores.ts";
const { wiki } = await holonsHere("wiki");
const byId = new Map(wiki!.map((h) => [h.id, h]));
const refs = (l: any) => (Array.isArray(l) ? l.map((r: any) => r.$ref) : []);
const textOf = (id: string) => {
  const h = byId.get(id);
  const t = h?.body.text;
  return typeof t === "string" ? t : JSON.stringify(t ?? h?.body).slice(0, 200);
};
const root = wiki!.find((h) => h.name === "Knowledge" && !h.mould)!;
const at = (path: string[]) =>
  path.reduce(
    (h, n) =>
      byId.get(
        refs(h.body.parts)
          .concat(refs(h.body.prose))
          .find((id: string) => byId.get(id)?.name === n)!,
      )!,
    root,
  );
for (const path of process.argv.slice(2).map((p) => p.split("/").filter(Boolean))) {
  const h = at(path);
  console.log(`\n## ${path.join("/")} ${h.id}`);
  refs(h.body.prose).forEach((id: string, i: number) => console.log(i, id, String(textOf(id)).slice(0, 110)));
  console.log(
    "parts:",
    refs(h.body.parts)
      .map((id: string) => `${id} ${byId.get(id)?.name}`)
      .join(" | "),
  );
}
process.exit(0);
