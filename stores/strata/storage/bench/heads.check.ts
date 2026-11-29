// Checks of the log of heads in a browser, run by serve.ts at /heads: in a worker, where
// the log is kept open, and on the page, where it is read as a File; and two workers
// racing for one head. Each check says what it found; window.checks holds them.

import { browserStorage } from "../browser.ts";

type Said = { check: string; ok: boolean; says?: string };

const encoder = new TextEncoder();

async function folderOf(name: string) {
  let at = await navigator.storage.getDirectory();
  for (const each of ["glass", name]) at = await at.getDirectoryHandle(each, { create: true });
  return at;
}

async function cleared(name: string) {
  const glass = await (await navigator.storage.getDirectory()).getDirectoryHandle("glass", { create: true });
  await glass.removeEntry(name, { recursive: true }).catch(() => {});
}

// The log's bytes, and bytes laid at its end, as another tab would: through a handle
// opened beside the storage's own where a worker has them, else as a File.
async function opened(name: string) {
  const handle = await (await folderOf(name)).getFileHandle("heads");
  const open = (handle as any).createSyncAccessHandle;
  return open ? await open.call(handle, { mode: "readwrite-unsafe" }) : null;
}

async function heads(name: string) {
  const access = await opened(name);
  if (!access) {
    const file = await (await (await folderOf(name)).getFileHandle("heads")).getFile();
    return new Uint8Array(await file.arrayBuffer());
  }
  const bytes = new Uint8Array(access.getSize());
  access.read(bytes, { at: 0 });
  access.close();
  return bytes;
}

async function appended(name: string, bytes: Uint8Array) {
  const access = await opened(name);
  if (access) {
    access.write(bytes, { at: access.getSize() });
    access.flush();
    return access.close();
  }
  const handle = await (await folderOf(name)).getFileHandle("heads");
  const stream = await handle.createWritable({ keepExistingData: true });
  await stream.write({ type: "write", position: (await handle.getFile()).size, data: bytes as BufferSource });
  await stream.close();
}

export async function checks(where: string): Promise<Said[]> {
  const said: Said[] = [];
  const check = async (what: string, work: () => Promise<string | boolean>) => {
    try {
      const found = await work();
      said.push({
        check: `${where}: ${what}`,
        ok: found === true,
        says: found === true ? undefined : String(found),
      });
    } catch (failed) {
      said.push({ check: `${where}: ${what}`, ok: false, says: String((failed as Error)?.stack ?? failed) });
    }
  };
  const fresh = async (name: string, keeping = {}) => {
    await cleared(name);
    return browserStorage({ folder: name }, keeping);
  };

  await check("a head moves only from what it holds", async () => {
    const storage = await fresh(`check-${where}-moves`);
    if ((await storage.head()) !== null) return "a new storage has a head";
    if (!(await storage.moveHead(null, "a"))) return "the first move failed";
    if (await storage.moveHead(null, "b")) return "a stale move was taken";
    if ((await storage.head()) !== "a") return `head is ${await storage.head()}`;
    if (!(await storage.moveHead("a", "b"))) return "the second move failed";
    const again = await browserStorage({ folder: `check-${where}-moves` });
    return (await again.head()) === "b" || `opened again, head is ${await again.head()}`;
  });

  await check("a long log is laid again as its last head", async () => {
    const name = `check-${where}-long`;
    const storage = await fresh(name);
    let head: string | null = null;
    for (let i = 0; i < 300; i++) {
      const to = `${i} ${"r".repeat(150)}`;
      if (!(await storage.moveHead(head, to))) return `move ${i} failed`;
      head = to;
    }
    const size = (await heads(name)).length;
    if (size > 16 * 1024) return `the log is ${size} bytes`;
    const again = await browserStorage({ folder: name });
    return (await again.head()) === head || `head is ${(await again.head())?.slice(0, 20)}`;
  });

  await check("a head cut short reads as the one before, and is laid over", async () => {
    const name = `check-${where}-torn`;
    const storage = await fresh(name);
    await storage.moveHead(null, "whole");
    // A record begun and cut off: its length and hash, and part of its bytes.
    const torn = new Uint8Array([0, 0, 0, 40, 1, 2, 3, 4, ...encoder.encode("cut sho")]);
    await appended(name, torn);
    const again = await browserStorage({ folder: name });
    if ((await again.head()) !== "whole") return `head is ${await again.head()}`;
    if (!(await again.moveHead("whole", "next"))) return "the move over it failed";
    const last = await browserStorage({ folder: name });
    return (await last.head()) === "next" || `head is ${await last.head()}`;
  });

  await check("a head reaching a blob not kept steps back to one that stands", async () => {
    const name = `check-${where}-lost`;
    const keeping = { reaches: (head: string) => [head] };
    const storage = await fresh(name, keeping);
    const kept = await storage.put(encoder.encode("a commit"));
    await storage.moveHead(null, kept);
    const lost = await storage.put(encoder.encode("a commit the disk lost"));
    await storage.moveHead(kept, lost);
    await (await (await folderOf(name)).getDirectoryHandle("blobs")).removeEntry(lost);
    const again = await browserStorage({ folder: name }, keeping);
    // On the page each head is written whole, and none before it is kept to step back to.
    const want = where === "page" ? lost : kept;
    return (await again.head()) === want || `head is ${await again.head()}`;
  });

  await check("a head kept before the log is read, then laid in it", async () => {
    const name = `check-${where}-before`;
    await cleared(name);
    const folder = await folderOf(name);
    const stream = await (await folder.getFileHandle("head", { create: true })).createWritable();
    await stream.write("from before");
    await stream.close();
    const storage = await browserStorage({ folder: name });
    if ((await storage.head()) !== "from before") return `head is ${await storage.head()}`;
    if (!(await storage.moveHead("from before", "after"))) return "the move failed";
    const left = await folder.getFileHandle("head").then(
      () => true,
      () => false,
    );
    if (left) return "the head from before is left";
    return (await (await browserStorage({ folder: name })).head()) === "after";
  });

  await check("moves told to others on the channel", async () => {
    const storage = await fresh(`check-${where}-told`);
    const told = new Promise<string | null>((done) => {
      const stop = storage.watchHead((head) => (stop(), done(head)));
    });
    await storage.moveHead(null, "told");
    return (await told) === "told";
  });

  return said;
}

// A head moved by many at once: each read and moved by one, again until it moves.
export async function race(name: string, moves: number) {
  const storage = await browserStorage({ folder: name });
  let lost = 0;
  for (let done = 0; done < moves; ) {
    const head = await storage.head();
    if (await storage.moveHead(head, String(Number(head ?? 0) + 1))) done++;
    else lost++;
  }
  return lost;
}

// How long a move takes, each with a stale one refused.
export async function timing(name: string, moves: number) {
  await cleared(name);
  const storage = await browserStorage({ folder: name });
  let head: string | null = null;
  const start = performance.now();
  for (let i = 0; i < moves; i++) {
    const to = `${i} ${"r".repeat(200)}`;
    await storage.moveHead(head, to);
    await storage.moveHead("stale", "never");
    head = to;
  }
  return (performance.now() - start) / moves;
}

if (typeof WorkerGlobalScope !== "undefined")
  self.onmessage = async ({ data }) => {
    if (data.checks) postMessage(await checks("worker"));
    if (data.race) postMessage(await race(data.race, data.moves));
    if (data.timing) postMessage(await timing(data.timing, data.moves));
    if (data.clear) postMessage(await cleared(data.clear));
    if (data.head) postMessage(await (await browserStorage({ folder: data.head })).head());
  };
