// Session 40 placed first in Sessions' flow, newest first, the merge having laid it among
// those main brought.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { holonsHere } from "../../../stores.ts";
const sessions = "1M8E3RXDGRWN001";
const { wiki } = await holonsHere("wiki");
const whole = wiki!.find((h) => h.id === sessions)!;
const prose = (whole.body.prose as { $ref: string }[]).map(({ $ref }) => $ref);
const forty = wiki!.find((h) => h.name === "Session 40" && prose.includes(h.id))!.id;
const file = join(import.meta.dir, "patch-first.json");
writeFileSync(file, JSON.stringify([
  { id: sessions, flow: [{ keep: 0 }, { mount: forty }, ...prose.slice(1).filter((id) => id !== forty).map((id) => ({ mount: id }))] },
  { says: "Session 40 placed first in Sessions' flow, newest first, above Session 39" },
], null, 1));
const run = Bun.spawnSync(["bun", join(import.meta.dir, "../../../author/rewrite.ts"), file], { stdout: "pipe", stderr: "pipe" });
console.log((run.stdout.toString() + run.stderr.toString()).slice(-200));
process.exit(run.exitCode ?? 0);
