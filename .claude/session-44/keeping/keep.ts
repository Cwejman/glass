// The brief, brief.md, brought into Knowledge through author/rewrite.ts, in four steps, each
// naming what the one before brought in:
//   1. Session 44, its first paragraph, under Sessions;
//   2. its matters, each under it, written last first, since each comes first;
//   3. the briefs nested in a matter, under it, as cards;
//   4. Sessions' flow again, Session 44 placed as a face first, above Session 43.
// Usage: bun keep.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { holonsHere } from "../../../stores.ts";

const here = import.meta.dir;
const sessions = "1M8E3RXDGRWN001";
const text = readFileSync(join(here, "brief.md"), "utf8");

type Flow = (string | { list: string[] })[];
const flowOf = (body: string): Flow =>
  body
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.startsWith("- ")
        ? { list: block.split(/\n(?=- )/).map((line) => line.slice(2).replace(/\s+/g, " ").trim()) }
        : block.replace(/\s+/g, " "),
    );

// The brief's parts: its first paragraph, its matters by heading, and within each the
// briefs nested in it.
const [top, ...matterTexts] = text.split(/^#### /m);
const head = flowOf(top!.replace(/^### .*$/m, ""));
const matters = matterTexts.map((part) => {
  const [own, ...nestedTexts] = part.split(/^##### /m);
  const [title, ...rest] = own!.split("\n");
  return {
    title: title!.trim(),
    flow: flowOf(rest.join("\n")),
    nested: nestedTexts.map((nested) => {
      const [name, ...body] = nested.split("\n");
      return { title: name!.trim(), flow: flowOf(body.join("\n")) };
    }),
  };
});

async function rewrite(step: string, patch: unknown[]) {
  const file = join(here, `patch${step}.json`);
  writeFileSync(file, JSON.stringify(patch, null, 1));
  const run = Bun.spawnSync(["bun", join(here, "../../../author/rewrite.ts"), file], { stdout: "pipe", stderr: "pipe" });
  const said = run.stdout.toString() + run.stderr.toString();
  console.log(step, said.slice(0, 200));
  if (run.exitCode !== 0) throw new Error(said);
}
const wiki = async () => (await holonsHere("wiki")).wiki!;
const named = async (name: string, under: string) => {
  const holons = await wiki();
  const whole = holons.find((h) => h.id === under)!;
  const ids = new Set(
    [...((whole.body.parts as { $ref: string }[]) ?? []), ...((whole.body.prose as { $ref: string }[]) ?? [])].map(({ $ref }) => $ref),
  );
  const found = holons.find((h) => h.name === name && ids.has(h.id));
  if (!found) throw new Error(`${name} is not under ${under}`);
  return found.id;
};

await rewrite("1", [{ new: "Session 44", under: sessions, flow: head }, { says: "Session 44, the brief of the forty-fourth session, brought in under Sessions" }]);
const session = await named("Session 44", sessions);
await rewrite("2", [
  ...[...matters].reverse().map(({ title, flow }) => ({ new: title, under: session, flow })),
  { says: "The matters of Session 44, the forty-fourth session's brief, beneath it" },
]);
for (const { title, nested } of matters) {
  if (nested.length === 0) continue;
  const matter = await named(title, session);
  await rewrite(`3-${title.replace(/\W+/g, "-")}`, [
    ...[...nested].reverse().map(({ title, flow }) => ({ new: title, under: matter, flow })),
    { says: `The briefs nested in ${title}, a matter of Session 44, as cards beneath it` },
  ]);
}
const whole = (await wiki()).find((h) => h.id === sessions)!;
const prose = (whole.body.prose as { $ref: string }[]).map(({ $ref }) => $ref);
await rewrite("4", [
  { id: sessions, flow: [{ keep: 0 }, { mount: session }, ...prose.slice(1).filter((id) => id !== session).map((id) => ({ mount: id }))] },
  { says: "Session 44 placed in Sessions' flow as a face, newest first, above those before it" },
]);
process.exit(0);
