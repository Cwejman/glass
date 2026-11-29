// A head kept in a browser as a log: each head a storage moves to is laid after the last
// and none is written over, as strata lays its commits. Rewriting a file whole in OPFS
// costs some milliseconds, the browser writing a copy and swapping it in; laying a few
// bytes at the end of one kept open costs a tenth of one (measured in Chromium).
//
// Each record is its length, a hash of its bytes, and its bytes. The log is read from
// the start: a record whole is one whose bytes are all there and hash to what it says,
// and the head is the last whole one. A record cut short, as by a power cut mid-write,
// is no record: the head is the one before it, and the next head is laid over it. An
// empty record says no head is kept here: a published store follows the site's again.
//
// Moves are laid under the storage's Web Lock, which every tab and worker shares; reading
// takes no lock, since a record half laid reads as not there yet. Nothing is flushed as
// a head moves: the bytes are the system's at once, and every reader sees them, but
// whether they have reached the disk is the system's to say until a flush a moment
// later, so a power cut can lose the last moves, never break the log. Since what a head
// names may have been lost with it, the log checks as it opens that the head reaches what
// it needs, and, where it does not, steps back to the last head that does and lays it anew.
//
// Once the log outgrows a few pages it is laid again as its last record alone. A head
// kept before the log, as a file of its own, is read until the first move.
//
// In a worker the log is kept open through a synchronous handle that others may open at
// once; where no such handle is offered, as on a page or in a browser without that mode,
// it is read as a File and each head written whole by a writable, as before the log, at
// the cost it had: some milliseconds a move.

type Folder = FileSystemDirectoryHandle;

export type HeadLog = {
  // The head kept here, or undefined where none is, or it was let go.
  last(): Promise<string | undefined>;
  // Lays a head after the last, or, empty, lets the head here go. Called under the lock.
  lay(text: string): Promise<void>;
};

// What a head needs to stand: the blobs it reaches, each to be kept.
export type Stands = (head: string) => Promise<boolean>;

// Past this the log is laid again as its last record.
const most = 16 * 1024;
// So long after a move the log is flushed.
const settle = 1000;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function headLog(kept: Folder, lock: string, stands: Stands): Promise<HeadLog> {
  const file = (await opened(await kept.getFileHandle("heads", { create: true }))) ?? writable(kept);
  let before = await (await kept.getFileHandle("head").catch(() => null))?.getFile();
  let flushing: ReturnType<typeof setTimeout> | undefined;

  const latest = async () => {
    const { texts } = recordsOf(await file.bytes());
    return texts.length || !before ? texts : [await before.text()];
  };

  const lay = async (text: string) => {
    const { end } = recordsOf(await file.bytes());
    const record = recordOf(text);
    if (end + record.length > most) await file.replace(record);
    else await file.write(end, record);
    clearTimeout(flushing);
    flushing = setTimeout(() => void file.flush(), settle);
    if (before) await kept.removeEntry("head").catch(() => {});
    before = undefined;
  };

  // On opening, any head that does not stand is stepped back over, under the lock, so no
  // move is laid over it meanwhile.
  await navigator.locks.request(lock, async () => {
    const texts = await latest();
    let at = texts.length - 1;
    while (at >= 0 && texts[at] !== "" && !(await stands(texts[at]!))) at--;
    if (at === texts.length - 1) return;
    // With no head before it that stands, the head is left as it is, for reads to say
    // what they miss, never as a store written to and then emptied.
    if (at < 0)
      return console.warn("the head kept here reaches blobs not kept, and no head before it stands");
    console.warn(`a head kept here reached blobs not kept; stepped back ${texts.length - 1 - at}`);
    await lay(texts[at]!);
  });

  return {
    async last() {
      const text = (await latest()).at(-1);
      return text === undefined || text === "" ? undefined : text;
    },
    lay,
  };
}

// ---- Records

// A record: its length and the hash of its bytes, four bytes each, then the bytes.
function recordOf(text: string) {
  const bytes = encoder.encode(text);
  const record = new Uint8Array(8 + bytes.length);
  const view = new DataView(record.buffer);
  view.setUint32(0, bytes.length);
  view.setUint32(4, fnv(bytes));
  record.set(bytes, 8);
  return record;
}

// The whole records from the start, and where the last of them ends.
function recordsOf(log: Uint8Array) {
  const view = new DataView(log.buffer, log.byteOffset, log.byteLength);
  const texts: string[] = [];
  let end = 0;
  while (end + 8 <= log.length) {
    const length = view.getUint32(end);
    const bytes = log.subarray(end + 8, end + 8 + length);
    if (bytes.length < length || fnv(bytes) !== view.getUint32(end + 4)) break;
    texts.push(decoder.decode(bytes));
    end += 8 + length;
  }
  return { texts, end };
}

// FNV-1a, 32 bits.
function fnv(bytes: Uint8Array) {
  let hash = 0x811c9dc5;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return hash;
}

// ---- The file

type LogFile = {
  bytes(): Promise<Uint8Array>;
  // Lays bytes at an offset and ends the file after them.
  write(at: number, bytes: Uint8Array): Promise<void>;
  // The file laid again as these bytes alone, whole before it is read so.
  replace(bytes: Uint8Array): Promise<void>;
  flush(): Promise<void>;
};

type SyncAccess = {
  mode?: string;
  getSize(): number;
  read(buffer: Uint8Array, options: { at: number }): number;
  write(buffer: Uint8Array, options: { at: number }): number;
  truncate(size: number): void;
  flush(): void;
  close(): void;
};

// Kept open in a worker, by a handle others may hold at once; null where no such handle
// is offered, as a browser that ignores the mode would give one held alone.
async function opened(handle: FileSystemFileHandle): Promise<LogFile | null> {
  const open = (handle as unknown as { createSyncAccessHandle?(o: object): Promise<SyncAccess> })
    .createSyncAccessHandle;
  if (!open) return null;
  const access = await open.call(handle, { mode: "readwrite-unsafe" }).catch(() => null);
  if (!access) return null;
  if (access.mode !== "readwrite-unsafe") {
    access.close();
    return null;
  }

  return {
    async bytes() {
      const bytes = new Uint8Array(access.getSize());
      return bytes.subarray(0, access.read(bytes, { at: 0 }));
    },
    async write(at, bytes) {
      access.write(bytes, { at });
      if (access.getSize() > at + bytes.length) access.truncate(at + bytes.length);
    },
    // The last record laid first at the start, the rest still whole after it, flushed,
    // then the rest cut off: a reader between reads the same head either way.
    async replace(bytes) {
      access.flush();
      access.write(bytes, { at: 0 });
      access.flush();
      access.truncate(bytes.length);
      access.flush();
    },
    async flush() {
      access.flush();
    },
  };
}

// Read as a File and laid by a writable, which writes the file anew and swaps it in whole
// as it closes, on the disk once closed. Since it writes the whole file whatever is laid,
// each head is laid as the log's one record, as the head was kept before the log.
function writable(kept: Folder): LogFile {
  const handle = () => kept.getFileHandle("heads", { create: true });
  const replace = async (bytes: Uint8Array) => {
    const stream = await (await handle()).createWritable();
    await stream.write(bytes as BufferSource);
    await stream.close();
  };
  return {
    async bytes() {
      return new Uint8Array(await (await (await handle()).getFile()).arrayBuffer());
    },
    write: (_at, bytes) => replace(bytes),
    replace,
    async flush() {},
  };
}
