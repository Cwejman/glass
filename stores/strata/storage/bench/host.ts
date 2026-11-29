// The same bench on a machine: strata's folder storage beside SQLite as Bun ships it,
// asked the same pages. `bun stores/strata/storage/bench/host.ts`.

import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { folderStorage } from "../folder.ts";

const page = 4096;
const sizes = { blobs: 48, blobSize: 1024 * 1024, reads: 5000 };

let seed = 7;
const random = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
const blobs = Array.from({ length: sizes.blobs }, () =>
  crypto.getRandomValues(new Uint8Array(sizes.blobSize)),
);
const pagesEach = sizes.blobSize / page;
const picks = Array.from({ length: sizes.reads }, () => ({
  blob: Math.floor(random() * sizes.blobs),
  offset: Math.floor(random() * pagesEach) * page,
}));

async function time(label: string, count: number, work: () => Promise<unknown> | unknown) {
  const start = performance.now();
  await work();
  const ms = performance.now() - start;
  console.log(`  ${label}: ${ms.toFixed(0)} ms (${((ms * 1000) / count).toFixed(1)} µs each)`);
}

const at = mkdtempSync(join(tmpdir(), "glass-bench-"));

console.log("folder (strata today)");
const folder = folderStorage(join(at, "folder"));
const names: string[] = [];
await time("write", sizes.blobs, async () => {
  for (const bytes of blobs) names.push(await folder.put(bytes));
});
await time("pages one at a time", sizes.reads, async () => {
  for (const { blob, offset } of picks) await folder.read(names[blob]!, offset, page);
});
await time("pages one at a time, opened", sizes.reads, async () => {
  for (const { blob, offset } of picks) await folder.read(names[blob]!, offset, page);
});
await time("pages 64 at once", sizes.reads, async () => {
  for (let i = 0; i < picks.length; i += 64)
    await Promise.all(
      picks.slice(i, i + 64).map(({ blob, offset }) => folder.read(names[blob]!, offset, page)),
    );
});
let head: string | null = null;
await time("head moves", 500, async () => {
  for (let i = 0; i < 500; i++) {
    await folder.moveHead(head, `commit-${i}`);
    head = `commit-${i}`;
  }
});

console.log("bun:sqlite");
const db = new Database(join(at, "bench.db"));
db.exec(`pragma journal_mode = wal; pragma synchronous = normal;
  create table pages (name text, page integer, bytes blob, primary key (name, page)) without rowid;
  create table head (one integer primary key, value text);`);
const insert = db.prepare("insert or ignore into pages values (?, ?, ?)");
const select = db.prepare("select bytes from pages where name = ? and page = ?");
await time("write", sizes.blobs, () => {
  for (const [i, bytes] of blobs.entries())
    db.transaction(() => {
      for (let p = 0; p < pagesEach; p++) insert.run(names[i]!, p, bytes.subarray(p * page, (p + 1) * page));
    })();
});
await time("pages one at a time", sizes.reads, () => {
  for (const { blob, offset } of picks) select.get(names[blob]!, offset / page);
});
await time("pages one at a time, again", sizes.reads, () => {
  for (const { blob, offset } of picks) select.get(names[blob]!, offset / page);
});
const now = db.prepare("select value from head where one = 1");
const set = db.prepare("insert or replace into head values (1, ?)");
head = null;
await time("head moves", 500, () => {
  for (let i = 0; i < 500; i++)
    db.transaction(() => {
      const found = (now.get() as { value: string } | null)?.value ?? null;
      if (found !== head) throw new Error("moved under us");
      set.run(`commit-${i}`);
      head = `commit-${i}`;
    }).immediate();
});

db.close();
rmSync(at, { recursive: true, force: true });
