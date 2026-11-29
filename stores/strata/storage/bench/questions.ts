// Strata against SQLite, asked the same questions of the same holons on this machine.
// Each store here is read whole from strata and laid into SQLite with an index for each
// question strata answers: a holon by id, the facts by attribute and value, the words of
// its text, what each holds. Both answer as strata does, lines of JSON, one a holon.
// `bun stores/strata/storage/bench/questions.ts [store …]`.

import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { holonsOf, open, storeFolder, storesHere } from "../../../../stores.ts";
import type { Head, Holon, Question } from "../../../store.ts";
import { factsOf, heldBy, wordsOf } from "../../entries.ts";
import { commitAt, headAt, latestCommit } from "../../head.ts";
import { folderStorages } from "../folder.ts";

const encoder = new TextEncoder();
const at = mkdtempSync(join(tmpdir(), "glass-questions-"));

// The median of a few runs, after one to warm.
async function timed(work: () => unknown, runs = 7) {
  await work();
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    await work();
    times.push(performance.now() - start);
  }
  return times.sort((a, b) => a - b)[Math.floor(runs / 2)]!;
}

const show = (ms: number) => (ms < 1 ? `${(ms * 1000).toFixed(1)} µs` : `${ms.toFixed(2)} ms`);

function sqliteOf(name: string, holons: Holon[]) {
  const db = new Database(join(at, `${name}.db`));
  db.exec(`pragma journal_mode = wal; pragma synchronous = normal;
    create table holons (id text primary key, line text) without rowid;
    create table facts (e text, a text, v text);
    create index facts_av on facts (a, v, e);
    create index facts_ea on facts (e, a);
    create table held (whole text, place integer, part text, primary key (whole, place)) without rowid;
    create table words (a text, word text, e text, primary key (a, word, e)) without rowid;
    create virtual table texts using fts5 (e unindexed, a unindexed, text);`);
  const putHolon = db.prepare("insert into holons values (?, ?)");
  const putFact = db.prepare("insert into facts values (?, ?, ?)");
  const putHeld = db.prepare("insert into held values (?, ?, ?)");
  const putWord = db.prepare("insert or ignore into words values (?, ?, ?)");
  const putText = db.prepare("insert into texts values (?, ?, ?)");
  db.transaction(() => {
    for (const holon of holons) {
      putHolon.run(holon.id, JSON.stringify(holon));
      for (const { e, a, v } of factsOf(holon)) {
        putFact.run(e, a, JSON.stringify(v));
        if (typeof v === "string") {
          for (const word of wordsOf(v)) putWord.run(a, word, e);
          putText.run(e, a, v);
        }
      }
      heldBy(holon).forEach((part, place) => putHeld.run(holon.id, place, part));
    }
  })();
  return db;
}

async function bench(name: string) {
  const folder = await storeFolder(name);
  const holons = await holonsOf(folder);
  const history = folderStorages(folder).history;
  const head: Head = await headAt(history, (await latestCommit(history))!);
  const { own: root } = await commitAt(history, (await latestCommit(history))!);
  const store = open(folder);
  const ask = (question: Question) => store.read(head, question);

  const db = sqliteOf(name, holons);
  const lines = (rows: { line: string }[]) => encoder.encode(rows.map((row) => row.line).join("\n"));

  // What is asked: ids at random, the biggest whole beneath the root, the commonest type
  // and attribute, and a word said often.
  let seed = 7;
  const random = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
  const ids = Array.from({ length: 2000 }, () => holons[Math.floor(random() * holons.length)]!.id);
  const count = <T>(items: T[]) => {
    const counts = new Map<T, number>();
    for (const each of items) counts.set(each, (counts.get(each) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]);
  };
  const type = count(holons.flatMap((holon) => holon.instance))[0]![0];
  const words = count(
    holons.flatMap((holon) =>
      factsOf(holon).flatMap(({ a, v }) => (typeof v === "string" ? wordsOf(v).map((w) => `${a} ${w}`) : [])),
    ),
  );
  const [a, word] = words.find(([key]) => key.split(" ")[1]!.length > 4)![0].split(" ") as [string, string];
  const wholeId =
    holons.find((holon) => holon.name === "Knowledge")?.id ??
    count(holons.flatMap((holon) => heldBy(holon)))[0]?.[0] ??
    root;

  const byId = db.prepare("select line from holons where id = ?");
  const manyIds = (n: number) =>
    db.prepare(`select line from holons where id in (${Array(n).fill("?").join(",")})`);
  const instances = db.prepare("select e, a, v from facts where a = 'instance' and v = ?");
  const said = db.prepare("select e from words where a = ? and word = ?");
  const fts = db.prepare("select e from texts where texts match ?");
  const whole = db.prepare(`with recursive within(id, down) as (
      select ?, 0 union select held.part, down + 1 from held join within on held.whole = within.id)
    select line from holons join (select distinct id from within) using (id)`);

  const sizes: Record<string, string> = {};
  const row = async (
    label: string,
    strataWork: () => Promise<Uint8Array>,
    sqliteWork: () => unknown,
    each = 1,
  ) => {
    const s = await timed(strataWork);
    const q = await timed(sqliteWork);
    const got = (await strataWork()).length;
    console.log(
      `  ${label.padEnd(44)} strata ${show(s / each).padStart(10)}   sqlite ${show(q / each).padStart(10)}   ${(s / q).toFixed(1)}×  (${got} bytes)`,
    );
  };

  console.log(`\n${name}: ${holons.length} holons`);
  await row(
    "a holon by id, one at a time (each)",
    async () => {
      let bytes: Uint8Array = new Uint8Array();
      for (const id of ids) bytes = await ask({ holon: id });
      return bytes;
    },
    () => {
      for (const id of ids) encoder.encode((byId.get(id) as { line: string }).line);
    },
    ids.length,
  );
  const unique = [...new Set(ids)];
  const many = manyIds(unique.length);
  await row(
    `${unique.length} holons by id at once`,
    () => ask({ holons: unique }),
    () => lines(many.all(...unique) as { line: string }[]),
  );
  await row(
    `the whole ${holons.find((h) => h.id === wholeId)?.name ?? wholeId}`,
    () => ask({ whole: { id: wholeId } }),
    () => lines(whole.all(wholeId) as { line: string }[]),
  );
  await row(
    `the whole store from its root`,
    () => ask({ whole: { id: root } }),
    () => lines(whole.all(root) as { line: string }[]),
  );
  await row(
    `instances of the commonest type`,
    () => ask({ facts: { a: "instance", v: { $ref: type } } }),
    () =>
      encoder.encode(
        (instances.all(JSON.stringify({ $ref: type })) as object[]).map((f) => JSON.stringify(f)).join("\n"),
      ),
  );
  await row(
    `said "${word}" under ${a}`,
    () => ask({ said: { a, word } }),
    () =>
      encoder.encode(
        (said.all(a, word) as { e: string }[]).map(({ e }) => JSON.stringify({ e, a, v: word })).join("\n"),
      ),
  );
  console.log(
    `  ${"  (FTS5 for the same word, any attribute)".padEnd(44)} ${"".padStart(17)}   sqlite ${show(await timed(() => fts.all(word))).padStart(10)}`,
  );
  db.close();
}

const names = process.argv.slice(2);
for (const name of names.length ? names : [...(await storesHere()).keys()]) await bench(name);
rmSync(at, { recursive: true, force: true });
