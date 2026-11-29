// Strata against SQLite holding the same history: every commit of a store replayed into
// SQLite as strata's index lays it, each version of a holon and each key a fact or word
// makes stamped with its commit's number, so SQLite too answers as of any head, the newest
// entry at or before it for each key. Both are asked the same questions, at the latest
// head and at one halfway back. On this machine:
// `bun stores/strata/storage/bench/history.ts [store …]`.

import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { open, storeFolder } from "../../../../stores.ts";
import type { Head, Holon, Question } from "../../../store.ts";
import { factChanges, heldBy, partsOf, prefixOf, trees, wordsOf, factsOf } from "../../entries.ts";
import { commitAt, headAt, latestCommit, type Commit } from "../../head.ts";
import { folderStorages } from "../folder.ts";
import { linesOf } from "../../../listed.ts";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const at = mkdtempSync(join(tmpdir(), "glass-history-"));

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

// Every commit, oldest first, with the holons of its part.
async function commitsOf(folder: string) {
  const { history } = folderStorages(folder);
  const commits: { name: string; commit: Commit }[] = [];
  for (let name = await latestCommit(history); name; ) {
    const commit = await commitAt(history, name);
    commits.push({ name, commit });
    name = commit.predecessors[0] ?? null;
  }
  commits.reverse();
  const withHolons = [];
  for (const { name, commit } of commits) {
    const part = commit.act.parts.find(([store]) => store === commit.own)?.[1];
    const holons = part
      ? linesOf(await history.read(part)).map((line) => JSON.parse(decoder.decode(line)) as Holon)
      : [];
    withHolons.push({ name, commit, holons });
  }
  return withHolons;
}

async function bench(name: string) {
  const folder = await storeFolder(name);
  const { history } = folderStorages(folder);
  const commits = await commitsOf(folder);

  // ---- SQLite, laid commit by commit.
  const file = join(at, `${name}.db`);
  const db = new Database(file);
  db.exec(`pragma journal_mode = wal; pragma synchronous = normal;
    create table versions (id text, act integer, line text, primary key (id, act)) without rowid;
    create table entries (tree integer, key text, act integer, present integer, primary key (tree, key, act)) without rowid;`);
  const putVersion = db.prepare("insert or replace into versions values (?, ?, ?)");
  const putEntry = db.prepare("insert or replace into entries values (?, ?, ?, ?)");
  const now = new Map<string, Holon>();
  let entries = 0;
  const laying = performance.now();
  db.transaction(() => {
    for (const { commit, holons } of commits) {
      const n = commit.number;
      const lay = (before: Holon | null, after: Holon | null) => {
        for (const [tree, changes] of Object.entries(factChanges(before, after)))
          for (const [key, value] of changes!) {
            putEntry.run(trees.indexOf(tree as (typeof trees)[number]), key, n, value === null ? 0 : 1);
            entries++;
          }
      };
      for (const holon of holons) {
        putVersion.run(holon.id, n, JSON.stringify(holon));
        lay(now.get(holon.id) ?? null, holon);
        now.set(holon.id, holon);
      }
      for (const id of commit.act.gone) {
        const old = now.get(id);
        if (!old) continue;
        putVersion.run(id, n, null);
        lay(old, null);
        now.delete(id);
      }
    }
  })();
  const laid = performance.now() - laying;
  db.exec("pragma wal_checkpoint(truncate)");
  const versions = (db.prepare("select count(*) as n from versions").get() as { n: number }).n;
  console.log(
    `\n${name}: ${commits.length} commits, ${now.size} holons now, ${versions} versions, ${entries} entries; ` +
      `laid into SQLite in ${(laid / 1000).toFixed(1)} s, ${(statSync(file).size / 1e6).toFixed(0)} MB`,
  );

  // ---- The questions, as of a head.
  const byId = db.prepare("select line from versions where id = ? and act <= ? order by act desc limit 1");
  const range = db.prepare(
    "select key, max(act) as act, present from entries where tree = ? and key >= ? and key < ? and act <= ? group by key",
  );
  const holonAt = (id: string, n: number) =>
    (byId.get(id, n) as { line: string | null } | null)?.line ?? null;
  const keysAt = (tree: (typeof trees)[number], [from, to]: [string, string], n: number) =>
    (range.all(trees.indexOf(tree), from, to, n) as { key: string; present: number }[])
      .filter((row) => row.present)
      .map((row) => row.key);
  const linesOf = (lines: (string | null)[]) => encoder.encode(lines.filter(Boolean).join("\n"));
  const wholeAt = (id: string, n: number) => {
    const seen = new Set<string>();
    const lines: string[] = [];
    for (let layer = [id]; layer.length; ) {
      const fresh = [...new Set(layer)].filter((each) => !seen.has(each));
      fresh.forEach((each) => seen.add(each));
      layer = [];
      for (const each of fresh) {
        const line = holonAt(each, n);
        if (!line) continue;
        lines.push(line);
        layer.push(...heldBy(JSON.parse(line) as Holon));
      }
    }
    return encoder.encode(lines.join("\n"));
  };

  const store = open(folder);
  const holons = [...now.values()];
  let seed = 7;
  const random = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
  const ids = Array.from({ length: 2000 }, () => holons[Math.floor(random() * holons.length)]!.id);
  const count = <T>(items: T[]) => {
    const counts = new Map<T, number>();
    for (const each of items) counts.set(each, (counts.get(each) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]);
  };
  const type = count(holons.flatMap((holon) => holon.instance))[0]![0];
  const said = count(
    holons.flatMap((holon) =>
      factsOf(holon).flatMap(({ a, v }) =>
        typeof v === "string" ? wordsOf(v).map((w) => `${a}\u0000${w}`) : [],
      ),
    ),
  ).find(([key]) => key.split("\u0000")[1]!.length > 4)![0];
  const [a, word] = said.split("\u0000") as [string, string];
  const latest = commits.at(-1)!;
  const wholeId = holons.find((holon) => holon.name === "Knowledge")?.id ?? latest.commit.own;

  for (const { label, point } of [
    { label: "at the latest head", point: latest },
    { label: "at a head halfway back", point: commits[Math.floor(commits.length / 2)]! },
  ]) {
    const head: Head = await headAt(history, point.name);
    const n = point.commit.number;
    const ask = (question: Question) => store.read(head, question);
    const row = async (
      what: string,
      strataWork: () => Promise<unknown>,
      sqliteWork: () => unknown,
      each = 1,
    ) => {
      const s = await timed(strataWork);
      const q = await timed(sqliteWork);
      console.log(
        `  ${what.padEnd(36)} strata ${show(s / each).padStart(10)}   sqlite ${show(q / each).padStart(10)}   ` +
          `${s > q ? `sqlite ${(s / q).toFixed(1)}× faster` : `strata ${(q / s).toFixed(1)}× faster`}`,
      );
    };

    // The answers checked alike: the same holons, the same facts, the same words.
    const strataLines = async (question: Question) =>
      decoder
        .decode(await ask(question))
        .split("\n")
        .filter(Boolean);
    const sameIds = (x: string[], y: string[]) =>
      JSON.stringify([...x].sort()) === JSON.stringify([...y].sort());
    const strataWhole = (await strataLines({ whole: { id: wholeId } })).map((line) => JSON.parse(line).id);
    const sqliteWhole = decoder
      .decode(wholeAt(wholeId, n))
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line).id);
    const strataType = (await strataLines({ facts: { a: "instance", v: { $ref: type } } })).map(
      (line) => JSON.parse(line).e,
    );
    const sqliteType = keysAt("value", prefixOf(["instance", { $ref: type }]), n).map(
      (key) => partsOf(key)[2] as string,
    );
    const strataSaid = (await strataLines({ said: { a, word } })).map((line) => JSON.parse(line).e);
    const sqliteSaid = keysAt("words", prefixOf([a, word]), n).map((key) => partsOf(key)[2] as string);
    const agree = [
      sameIds(strataWhole, sqliteWhole),
      sameIds(strataType, sqliteType),
      sameIds(strataSaid, sqliteSaid),
    ];

    console.log(` ${label} (commit ${n}); answers agree: ${agree.every(Boolean) ? "yes" : `no ${agree}`}`);
    await row(
      "a holon by id (each)",
      async () => {
        for (const id of ids) await ask({ holon: id });
      },
      () => {
        for (const id of ids) encoder.encode(holonAt(id, n) ?? "");
      },
      ids.length,
    );
    const unique = [...new Set(ids)];
    await row(
      `${unique.length} holons by id at once`,
      () => ask({ holons: unique }),
      () => linesOf(unique.map((id) => holonAt(id, n))),
    );
    await row(
      `the whole ${holons.find((h) => h.id === wholeId)?.name ?? "store"}`,
      () => ask({ whole: { id: wholeId } }),
      () => wholeAt(wholeId, n),
    );
    await row(
      "instances of the commonest type",
      () => ask({ facts: { a: "instance", v: { $ref: type } } }),
      () => keysAt("value", prefixOf(["instance", { $ref: type }]), n),
    );
    await row(
      `said "${word}" under ${a}`,
      () => ask({ said: { a, word } }),
      () => keysAt("words", prefixOf([a, word]), n),
    );
  }
  db.close();
}

const names = process.argv.slice(2);
for (const name of names.length ? names : ["wiki", "author", "glass"]) await bench(name);
rmSync(at, { recursive: true, force: true });
