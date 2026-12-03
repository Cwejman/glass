// Measure: a git commit read as the holons it wrote in the field's stores, beside the code it changed.
import { execFileSync, spawnSync } from "node:child_process";
const top = "/Users/jcwejman/git/glass/.claude/worktrees/git-integration-54c8cf";
const out = process.argv[2] ?? "/tmp/x.json";
const git = (args: string[]) => execFileSync("git", args, { cwd: top, maxBuffer: 1 << 30 }).toString();
const tryGit = (args: string[]) => { const r = spawnSync("git", args, { cwd: top, maxBuffer: 1 << 30 }); return r.status === 0 ? r.stdout.toString() : null; };

const log = git(["log", "--all", "--format=@@%H%x09%P%x09%aI%x09%s", "--name-only"]);
type C = { sha: string; parents: string[]; when: string; subject: string; paths: string[] };
const commits: C[] = [];
for (const block of log.split("@@").filter(Boolean)) {
  const [head, ...rest] = block.split("\n");
  const [sha, parents, when, subject] = head!.split("\t");
  commits.push({ sha: sha!, parents: parents ? parents.split(" ") : [], when: when!, subject: subject!, paths: rest.filter(Boolean) });
}
const isCode = (p: string) => /\.(ts|tsx)$/.test(p) && !p.startsWith(".claude/") && !p.includes("node_modules");
const storeOf = (p: string) => (p.endsWith(".glass/head") ? p.replace(/\/?\.glass\/head$/, "") || "." : null);

// blob reader across history
const blobCache = new Map<string, string | null>();
function blob(store: string, name: string, at: string): string | null {
  const k = store + "/" + name;
  if (blobCache.has(k)) return blobCache.get(k)!;
  let t: string | null = null;
  try { t = require("node:fs").readFileSync(`${top}/${store}/.glass/blobs/${name}`, "utf8"); } catch {}
  if (t === null) t = tryGit(["show", `${at}:${store}/.glass/blobs/${name}`]);
  if (t === null) for (const r of ["--all"]) { const sha = tryGit(["log", r, "-1", "--format=%H", "--", `${store}/.glass/blobs/${name}`]); if (sha?.trim()) t = tryGit(["show", `${sha.trim()}:${store}/.glass/blobs/${name}`]); }
  blobCache.set(k, t);
  return t;
}
const headAt = (sha: string, store: string) => tryGit(["show", `${sha}:${store}/.glass/head`])?.split("\n")[0]?.trim() ?? null;

// child paragraph -> named holder, learned from every part seen
const holder = new Map<string, string>();
const names = new Map<string, string>();
type Written = { id: string; name: string | null; held: string[] };
function partHolons(text: string): Written[] {
  const res: Written[] = [];
  for (const line of text.split("\n")) {
    if (!line.startsWith("{")) continue;
    let h: any; try { h = JSON.parse(line); } catch { continue; }
    if (!h.id) continue;
    const refs: string[] = [];
    const walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") { if (v.$ref && v.$holds) refs.push(v.$ref); else Object.values(v).forEach(walk); } };
    walk(h.body);
    if (h.name) { names.set(h.id, h.name); for (const r of refs) holder.set(r, h.id); }
    res.push({ id: h.id, name: h.name ?? null, held: refs });
  }
  return res;
}

const result: any[] = [];
for (const c of commits) {
  const code = c.paths.filter(isCode);
  const stores = c.paths.map(storeOf).filter(Boolean) as string[];
  const entry: any = { sha: c.sha, when: c.when, subject: c.subject, code, stores: {}, merge: c.parents.length > 1 };
  if (c.parents.length <= 1) for (const s of stores) {
    const now = headAt(c.sha, s); const before = c.parents[0] ? headAt(c.parents[0], s) : null;
    const acts: any[] = []; let at = now; let guard = 0;
    while (at && at !== before && guard++ < 400) {
      const b = blob(s, at, c.sha); if (!b) { acts.push({ missing: at }); break; }
      const cm = JSON.parse(b);
      const own = (cm.act.parts as [string, string | null][]).find(([r]) => r === cm.own)?.[1];
      const written = own ? partHolons(blob(s, own, c.sha) ?? "") : [];
      acts.push({ says: cm.act.says, ids: written.map((w) => w.id), gone: cm.act.gone ?? [] });
      at = cm.predecessors?.[0] ?? null;
    }
    entry.stores[s] = acts;
  }
  result.push(entry);
}
// name each written id by itself or its holder
for (const e of result) for (const s in e.stores) for (const a of e.stores[s]) if (a.ids) a.named = [...new Set(a.ids.map((id: string) => names.has(id) ? names.get(id) : holder.has(id) ? names.get(holder.get(id)!) : "?" + id))];
await Bun.write(out, JSON.stringify(result));
console.log(result.length, "commits");
