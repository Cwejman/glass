// A bench of where strata's bytes could rest in a browser, run in a worker as strata is.
// Each kind keeps the same blobs and is asked the same reads: pages of 4 KB at random
// offsets one at a time, the same many at once, stretches of pages, and moves of a head.
// OPFS is what strata keeps today; IndexedDB is the browser's database, tried with each
// page a record and with each blob a Blob; SQLite runs in WebAssembly over OPFS.

type Kind = {
  name: string;
  open(): Promise<void>;
  put(name: string, bytes: Uint8Array): Promise<void>;
  read(name: string, offset: number, length: number): Promise<Uint8Array> | Uint8Array;
  reopen(): Promise<void>;
  moveHead(before: string | null, to: string): Promise<boolean> | boolean;
  clear(): Promise<void>;
};

const page = 4096;

// ---- OPFS, as strata keeps it: a file a blob, read through a synchronous handle.

function opfs(): Kind {
  let folder: FileSystemDirectoryHandle;
  const opened = new Map<string, any>();
  return {
    name: "OPFS (strata today)",
    async open() {
      const root = await navigator.storage.getDirectory();
      folder = await root.getDirectoryHandle("bench-opfs", { create: true });
    },
    async put(name, bytes) {
      const beside = await folder.getFileHandle(`${name}.new`, { create: true });
      const writable = await beside.createWritable();
      await writable.write(bytes as BufferSource);
      await writable.close();
      await (beside as any).move(name);
    },
    read(name, offset, length) {
      const access = opened.get(name);
      if (access) return readAt(access, offset, length);
      return (async () => {
        const handle = await folder.getFileHandle(name);
        const made = await (handle as any).createSyncAccessHandle({ mode: "read-only" });
        opened.set(name, made);
        return readAt(made, offset, length);
      })();
    },
    async reopen() {
      for (const each of opened.values()) each.close();
      opened.clear();
    },
    async moveHead(before, to) {
      const now = await folder
        .getFileHandle("head")
        .then((h) => h.getFile())
        .then((f) => f.text())
        .catch(() => null);
      if ((now || null) !== before) return false;
      const handle = await folder.getFileHandle("head", { create: true });
      const writable = await handle.createWritable();
      await writable.write(to);
      await writable.close();
      return true;
    },
    async clear() {
      await this.reopen();
      const root = await navigator.storage.getDirectory();
      await root.removeEntry("bench-opfs", { recursive: true }).catch(() => {});
    },
  };
}

function readAt(access: any, offset: number, length: number) {
  const bytes = new Uint8Array(length);
  return bytes.subarray(0, access.read(bytes, { at: offset }));
}

// ---- IndexedDB

function request<T>(asked: IDBRequest<T>) {
  return new Promise<T>((done, failed) => {
    asked.onsuccess = () => done(asked.result);
    asked.onerror = () => failed(asked.error);
  });
}

function finished(transaction: IDBTransaction) {
  return new Promise<void>((done, failed) => {
    transaction.oncomplete = () => done();
    transaction.onerror = transaction.onabort = () => failed(transaction.error);
  });
}

async function database(name: string, stores: string[]) {
  const opening = indexedDB.open(name, 1);
  opening.onupgradeneeded = () => stores.forEach((each) => opening.result.createObjectStore(each));
  return request(opening);
}

// Each 4 KB page a record, keyed [blob, page], as the pool asks for them.
function idbPages(): Kind {
  let db: IDBDatabase;
  return {
    name: "IndexedDB, a record a page",
    async open() {
      db = await database("bench-idb-pages", ["pages", "head"]);
    },
    async put(name, bytes) {
      const transaction = db.transaction("pages", "readwrite", { durability: "relaxed" } as any);
      const pages = transaction.objectStore("pages");
      for (let at = 0, number = 0; at < bytes.length; at += page, number++)
        pages.put(bytes.slice(at, at + page).buffer, [name, number]);
      await finished(transaction);
    },
    async read(name, offset, length) {
      const first = Math.floor(offset / page);
      const last = Math.floor((offset + length - 1) / page);
      const pages = db.transaction("pages", "readonly").objectStore("pages");
      const found: ArrayBuffer[] =
        first === last
          ? [await request(pages.get([name, first]))]
          : await request(pages.getAll(IDBKeyRange.bound([name, first], [name, last])));
      const bytes = new Uint8Array(length);
      let filled = 0;
      for (const [i, each] of found.entries()) {
        const start = i === 0 ? offset - first * page : 0;
        const part = new Uint8Array(each, start, Math.min(each.byteLength - start, length - filled));
        bytes.set(part, filled);
        filled += part.length;
      }
      return bytes;
    },
    async reopen() {
      db.close();
      db = await database("bench-idb-pages", ["pages", "head"]);
    },
    moveHead: (before, to) => idbMoveHead(db, before, to),
    async clear() {
      db?.close();
      await request(indexedDB.deleteDatabase("bench-idb-pages"));
    },
  };
}

// Each blob one record, a Blob, which the browser keeps as a file of its own; a Blob read
// once is kept, as a file is kept open, and sliced.
function idbBlobs(): Kind {
  let db: IDBDatabase;
  const opened = new Map<string, Blob>();
  return {
    name: "IndexedDB, a Blob a blob",
    async open() {
      db = await database("bench-idb-blobs", ["blobs", "head"]);
    },
    async put(name, bytes) {
      const transaction = db.transaction("blobs", "readwrite", { durability: "relaxed" } as any);
      transaction.objectStore("blobs").put(new Blob([bytes as BufferSource]), name);
      await finished(transaction);
    },
    async read(name, offset, length) {
      let blob = opened.get(name);
      if (!blob) {
        blob = await request<Blob>(db.transaction("blobs", "readonly").objectStore("blobs").get(name));
        opened.set(name, blob);
      }
      return new Uint8Array(await blob.slice(offset, offset + length).arrayBuffer());
    },
    async reopen() {
      opened.clear();
      db.close();
      db = await database("bench-idb-blobs", ["blobs", "head"]);
    },
    moveHead: (before, to) => idbMoveHead(db, before, to),
    async clear() {
      opened.clear();
      db?.close();
      await request(indexedDB.deleteDatabase("bench-idb-blobs"));
    },
  };
}

// A head moved in one readwrite transaction, which IndexedDB runs alone among those that
// touch its store, in every tab: the compare and the swap cannot be split.
async function idbMoveHead(db: IDBDatabase, before: string | null, to: string) {
  const transaction = db.transaction("head", "readwrite");
  const head = transaction.objectStore("head");
  const now = (await request(head.get("head"))) ?? null;
  if (now !== before) return false;
  head.put(to, "head");
  await finished(transaction);
  return true;
}

// ---- SQLite in WebAssembly, over OPFS through its pool of synchronous handles, which
// needs no cross-origin isolation, but holds its files alone: one tab at a time.

function sqlite(): Kind {
  let db: any;
  let poolUtil: any;
  let select: any;
  let insert: any;
  let range: any;
  let headNow: any;
  let headSet: any;
  return {
    name: "SQLite (wasm, OPFS SAH pool)",
    async open() {
      const from = "/sqlite/index.mjs";
      const { default: init } = await import(/* @vite-ignore */ from);
      const sqlite3 = await init();
      poolUtil = await sqlite3.installOpfsSAHPoolVfs({ name: "bench-sahpool", directory: "bench-sqlite" });
      db = new poolUtil.OpfsSAHPoolDb("/bench.db");
      db.exec(`
        pragma journal_mode = wal; pragma synchronous = normal;
        create table if not exists pages (name text, page integer, bytes blob, primary key (name, page)) without rowid;
        create table if not exists head (one integer primary key, value text);`);
      select = db.prepare("select bytes from pages where name = ? and page = ?");
      range = db.prepare("select bytes from pages where name = ? and page between ? and ? order by page");
      insert = db.prepare("insert or ignore into pages values (?, ?, ?)");
      headNow = db.prepare("select value from head where one = 1");
      headSet = db.prepare("insert or replace into head values (1, ?)");
    },
    async put(name, bytes) {
      db.exec("begin");
      for (let at = 0, number = 0; at < bytes.length; at += page, number++)
        insert.bind([name, number, bytes.subarray(at, at + page)]).stepReset();
      db.exec("commit");
    },
    read(name, offset, length) {
      const first = Math.floor(offset / page);
      const last = Math.floor((offset + length - 1) / page);
      const found: Uint8Array[] = [];
      if (first === last) {
        select.bind([name, first]);
        if (select.step()) found.push(select.get(0));
        select.reset();
      } else {
        range.bind([name, first, last]);
        while (range.step()) found.push(range.get(0));
        range.reset();
      }
      const bytes = new Uint8Array(length);
      let filled = 0;
      for (const [i, each] of found.entries()) {
        const start = i === 0 ? offset - first * page : 0;
        const part = each.subarray(start, start + length - filled);
        bytes.set(part, filled);
        filled += part.length;
      }
      return bytes;
    },
    async reopen() {},
    moveHead(before, to) {
      db.exec("begin immediate");
      try {
        const now = headNow.step() ? headNow.get(0) : null;
        headNow.reset();
        if (now !== before) return false;
        headSet.bind([to]).stepReset();
        return true;
      } finally {
        db.exec("commit");
      }
    },
    async clear() {
      for (const each of [select, range, insert, headNow, headSet]) each?.finalize();
      db?.close();
      await poolUtil?.removeVfs().catch(() => {});
      const root = await navigator.storage.getDirectory();
      await root.removeEntry("bench-sqlite", { recursive: true }).catch(() => {});
    },
  };
}

// ---- The bench

const kinds = { opfs, idbPages, idbBlobs, sqlite };

// A random source seeded, so every kind is asked the same.
function seeded(seed: number) {
  return () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
}

async function bench(
  kindName: keyof typeof kinds,
  sizes: { blobs: number; blobSize: number; reads: number },
) {
  const kind = kinds[kindName]();
  const log: Record<string, string> = { kind: kind.name };
  const time = async (label: string, count: number, work: () => Promise<unknown>) => {
    const start = performance.now();
    await work();
    const ms = performance.now() - start;
    log[label] = `${ms.toFixed(0)} ms (${((ms * 1000) / count).toFixed(1)} µs each)`;
  };

  await kind.clear();
  await kind.open();

  const random = seeded(7);
  const names = Array.from({ length: sizes.blobs }, (_, i) => `blob-${i}`);
  const blobs = names.map(() => {
    const bytes = new Uint8Array(sizes.blobSize);
    for (let at = 0; at < bytes.length; at += 65536) crypto.getRandomValues(bytes.subarray(at, at + 65536));
    return bytes;
  });
  const pagesEach = sizes.blobSize / page;
  const asks = Array.from({ length: sizes.reads }, () => ({
    name: names[Math.floor(random() * names.length)]!,
    offset: Math.floor(random() * pagesEach) * page,
  }));

  await time(`write ${sizes.blobs} × ${sizes.blobSize / 1024} KB`, sizes.blobs, async () => {
    for (const [i, name] of names.entries()) await kind.put(name, blobs[i]!);
  });

  await kind.reopen();
  await time(`${sizes.reads} pages, one at a time, first open`, sizes.reads, async () => {
    for (const { name, offset } of asks) await kind.read(name, offset, page);
  });
  await time(`${sizes.reads} pages, one at a time, opened`, sizes.reads, async () => {
    for (const { name, offset } of asks) await kind.read(name, offset, page);
  });
  await time(`${sizes.reads} pages, 64 at once`, sizes.reads, async () => {
    for (let at = 0; at < asks.length; at += 64)
      await Promise.all(asks.slice(at, at + 64).map(({ name, offset }) => kind.read(name, offset, page)));
  });
  const stretches = Math.floor(sizes.reads / 32);
  await time(`${stretches} stretches of 32 pages`, stretches, async () => {
    for (let i = 0; i < stretches; i++) {
      const { name } = asks[i]!;
      const first = Math.floor(random() * (pagesEach - 32)) * page;
      await kind.read(name, first, 32 * page);
    }
  });

  // Every read checked against what was written.
  for (const { name, offset } of asks.slice(0, 200)) {
    const got = await kind.read(name, offset, page);
    const want = blobs[names.indexOf(name)]!.subarray(offset, offset + page);
    if (got.length !== page || got.some((byte, i) => byte !== want[i]))
      throw new Error(`${kind.name} read wrong`);
  }

  await time("500 head moves", 500, async () => {
    let head: string | null = null;
    for (let i = 0; i < 500; i++) {
      const to = `commit-${i}`;
      if (!(await kind.moveHead(head, to))) throw new Error(`${kind.name} head did not move`);
      if (await kind.moveHead(head, "stale")) throw new Error(`${kind.name} moved a stale head`);
      head = to;
    }
  });

  await kind.clear();
  return log;
}

// ---- Heads alone: ways to move a head in OPFS, each a compare and swap under a Web Lock
// shared by every tab, against IndexedDB's transaction, which needs no lock.

type Head = {
  name: string;
  open(): Promise<void>;
  move(before: string | null, to: string): Promise<boolean>;
  close(): void;
};

const locked = <T>(work: () => Promise<T> | T) => navigator.locks.request("bench head", work) as Promise<T>;

// As browser.ts moves it today: the file read, then written whole by createWritable.
function headWritable(): Head {
  let folder: FileSystemDirectoryHandle;
  return {
    name: "OPFS, file rewritten (today)",
    async open() {
      folder = await (
        await navigator.storage.getDirectory()
      ).getDirectoryHandle("bench-head-a", { create: true });
      await folder.removeEntry("head").catch(() => {});
    },
    move: (before, to) =>
      locked(async () => {
        const handle = await folder.getFileHandle("head", { create: true });
        if (((await (await handle.getFile()).text()) || null) !== before) return false;
        const writable = await handle.createWritable();
        await writable.write(to);
        await writable.close();
        return true;
      }),
    close() {},
  };
}

// A log of heads, laid one after another and never rewritten, as strata lays commits:
// each record its length, its bytes, its length again, so the last is read from the end,
// and one cut short by a crash reads as not there. Kept open through a synchronous handle
// in readwrite-unsafe mode, which other tabs may open too; the Web Lock orders writers.
function headLog(flush: boolean): Head {
  let access: any;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const last = () => {
    const size = access.getSize();
    if (size < 8) return null;
    const tail = new DataView(new ArrayBuffer(4));
    access.read(new Uint8Array(tail.buffer), { at: size - 4 });
    const length = tail.getUint32(0);
    const record = new Uint8Array(length + 4);
    access.read(record, { at: size - 4 - length - 4 });
    if (new DataView(record.buffer).getUint32(0) !== length) return null; // torn
    return decoder.decode(record.subarray(4));
  };
  return {
    name: `OPFS, a log of heads${flush ? ", flushed" : ""}`,
    async open() {
      const folder = await (
        await navigator.storage.getDirectory()
      ).getDirectoryHandle(`bench-head-log${flush}`, {
        create: true,
      });
      await folder.removeEntry("heads").catch(() => {});
      const handle = await folder.getFileHandle("heads", { create: true });
      access = await (handle as any).createSyncAccessHandle({ mode: "readwrite-unsafe" });
    },
    move: (before, to) =>
      locked(() => {
        if (last() !== before) return false;
        const bytes = encoder.encode(to);
        const record = new Uint8Array(bytes.length + 8);
        const view = new DataView(record.buffer);
        view.setUint32(0, bytes.length);
        record.set(bytes, 4);
        view.setUint32(bytes.length + 4, bytes.length);
        access.write(record, { at: access.getSize() });
        if (flush) access.flush();
        return true;
      }),
    close: () => access?.close(),
  };
}

function headIdb(): Head {
  let db: IDBDatabase;
  return {
    name: "IndexedDB transaction, no lock",
    async open() {
      await request(indexedDB.deleteDatabase("bench-head-idb"));
      db = await database("bench-head-idb", ["head"]);
    },
    move: (before, to) => idbMoveHead(db, before, to),
    close: () => db?.close(),
  };
}

async function heads(moves: number) {
  const log: Record<string, string> = {};
  for (const head of [headWritable(), headLog(false), headLog(true), headIdb()]) {
    await head.open();
    let now: string | null = null;
    // A head the length of an index's: a commit's name and a few runs.
    const pad = "r".repeat(200);
    const start = performance.now();
    for (let i = 0; i < moves; i++) {
      const to = `${i} ${pad}`;
      if (!(await head.move(now, to))) throw new Error(`${head.name} did not move`);
      if (await head.move("stale", "never")) throw new Error(`${head.name} moved a stale head`);
      now = to;
    }
    const ms = performance.now() - start;
    log[head.name] = `${((ms * 1000) / moves).toFixed(1)} µs a move`;
    head.close();
  }
  return log;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.heads) return postMessage({ ok: await heads(data.heads) });
    postMessage({ ok: await bench(data.kind, data.sizes) });
  } catch (failed) {
    postMessage({ failed: String((failed as Error)?.stack ?? failed) });
  }
};
