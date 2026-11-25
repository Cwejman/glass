// Knowledge as it stood at a wiki commit, against Knowledge now: which holons differ.
// bun .claude/session-26/tools/knowledge-then.ts <wiki commit hash>
import { open } from "../../../stores.ts";
import { headAt, latestCommit } from "../../../stores/strata/head.ts";
import { folderStorages } from "../../../stores/strata/storage/folder.ts";

const folder = "wiki/.glass";
const { history } = folderStorages(folder);
const store = open(folder);
const lines = (bytes: unknown) =>
  (typeof bytes === "string" ? bytes : new TextDecoder().decode(bytes as Uint8Array))
    .split("\n").filter(Boolean).map((l) => JSON.parse(l));
const wholeAt = async (commit: string, id: string) => {
  const head = await headAt(history, commit);
  return lines(await store.read(head, { whole: { id } })) as any[];
};
const knowledge = "1M78WP0TEMPG4YR";
const then = await wholeAt(process.argv[2]!, knowledge);
const now = await wholeAt((await latestCommit(history))!, knowledge);
const byId = (hs: any[]) => new Map(hs.map((h) => [h.id, h]));
const T = byId(then), N = byId(now);
const changed = [...T.keys()].filter((id) => N.has(id) && JSON.stringify(T.get(id)) !== JSON.stringify(N.get(id)));
const goneSince = [...T.keys()].filter((id) => !N.has(id));
const newSince = [...N.keys()].filter((id) => !T.has(id));
console.log({ then: T.size, now: N.size, changed: changed.length, goneSince: goneSince.length, newSince: newSince.length });
const briefs = (ids: string[], M: Map<string, any>) => ids.map((id) => M.get(id)).filter((h) => h.name).map((h) => `${h.id} ${h.name}`);
console.log("changed named:", briefs(changed, N));
console.log("new named:", briefs(newSince, N));
console.log("gone named:", briefs(goneSince, T));
await Bun.write(".claude/session-26/tools/knowledge-then.json", JSON.stringify({ then, changed, goneSince, newSince }));
process.exit(0);
