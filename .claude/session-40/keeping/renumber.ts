// The session kept as the thirty-ninth is the fortieth: main keeps its own Session 39, kept
// while this one worked. Its record's name, and its brief in Knowledge, name, flow and the
// citations within, say so; each brief keeps its id, its old flow in its history.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere } from "../../../stores.ts";

const here = import.meta.dir;
const { author, wiki } = await holonsHere("author", "wiki");
const session = author!.find((h) => h.name?.startsWith("A thirty-ninth session: the thirty-sixth taken up again"))!;
const engine = await engineHere({ writes: ["author"] });
const renamed = await engine.commit({
  says: "The session kept as the thirty-ninth named the fortieth, main keeping its own Session 39",
  at: {},
  holons: [{ ...session, name: session.name!.replace("A thirty-ninth session", "A fortieth session") }],
} as never);
console.log(JSON.stringify(renamed).slice(0, 120));

type Flow = (string | { list: string[] })[];
const flowOf = (body: string): Flow =>
  body.split(/\n\n+/).map((b) => b.trim()).filter(Boolean).map((b) =>
    b.startsWith("- ") ? { list: b.split(/\n(?=- )/).map((l) => l.slice(2).replace(/\s+/g, " ").trim()) } : b.replace(/\s+/g, " "),
  );
const text = readFileSync(join(here, "brief.md"), "utf8");
const [top, ...matterTexts] = text.split(/^#### /m);
const briefs: { title: string; flow: Flow; under: string }[] = [{ title: "Session 40", flow: flowOf(top!.replace(/^### .*$/m, "")), under: "" }];
for (const part of matterTexts) {
  const [own, ...nested] = part.split(/^##### /m);
  const [title, ...rest] = own!.split("\n");
  briefs.push({ title: title!.trim(), flow: flowOf(rest.join("\n")), under: "Session 40" });
  for (const n of nested) {
    const [name, ...body] = n.split("\n");
    briefs.push({ title: name!.trim(), flow: flowOf(body.join("\n")), under: title!.trim() });
  }
}
const ours = wiki!.find((h) => h.name === "Session 39" && Array.isArray(h.body.prose) && JSON.stringify(h).includes("airlock"))
  ?? wiki!.find((h) => h.name === "Session 39")!;
const childrenOf = (holon: { body: Record<string, unknown> }) =>
  [...((holon.body.parts as { $ref: string }[]) ?? []), ...((holon.body.prose as { $ref: string }[]) ?? [])].map(({ $ref }) => $ref);
const ids: Record<string, string> = { "Session 40": ours.id };
for (const brief of briefs.slice(1)) {
  const parent = wiki!.find((h) => h.id === ids[brief.under])!;
  const found = wiki!.find((h) => h.name === brief.title && childrenOf(parent).includes(h.id))!;
  ids[brief.title] = found.id;
}
const keeps = (id: string) => {
  const holon = wiki!.find((h) => h.id === id)!;
  // what the flow mounts, the briefs placed in it as breaks, stays mounted
  return ((holon.body.prose as { $ref: string }[]) ?? []).filter(({ $ref }) => wiki!.find((h) => h.id === $ref)?.name !== undefined && briefs.some((b) => ids[b.title] === $ref)).map(({ $ref }) => ({ mount: $ref }));
};
const patch: unknown[] = briefs.map(({ title, flow }) => ({
  id: ids[title],
  ...(title === "Session 40" ? { name: "Session 40" } : {}),
  flow: [...flow, ...keeps(ids[title]!)],
}));
patch.push({ says: "Session 39, of this session's keeping, named Session 40, main keeping its own Session 39; its citations the fortieth session's, and its brief saying it was brought onto main" });
const file = join(here, "patch-renumber.json");
writeFileSync(file, JSON.stringify(patch, null, 1));
const run = Bun.spawnSync(["bun", join(here, "../../../author/rewrite.ts"), file], { stdout: "pipe", stderr: "pipe" });
console.log((run.stdout.toString() + run.stderr.toString()).slice(-300));
process.exit(run.exitCode ?? 0);
