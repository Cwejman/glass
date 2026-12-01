import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contentOf, hashOf, partHashOf } from "../act.ts";
import type { Act, Head, Holon, Store } from "../store.ts";
import { Conflict, merge, merged } from "./merge.ts";
import { folderStorages } from "./storage/folder.ts";
import { strata } from "./strata.ts";

const made: string[] = [];
afterAll(() => made.forEach((at) => rmSync(at, { recursive: true, force: true })));

const id = (n: number) => String(n).padStart(15, "0");
const ref = (n: number) => ({ $ref: id(n), $holds: true });
let acts = 0;

async function act(over: Head | null, holons: Holon[], gone: string[] = []): Promise<Act> {
  const said = {
    when: new Date(acts++).toISOString(),
    at: [] as Act["at"],
    says: "a test",
    gone,
    parts: [["here", await partHashOf(holons)]] as Act["parts"],
  };
  return {
    ...said,
    hash: await hashOf(contentOf(said)),
    own: "here",
    holons,
    born: [],
    over,
    touches: { ids: [...holons.map((holon) => holon.id), ...gone], addresses: [] },
  };
}

async function offered(store: Store, head: Head | null, holons: Holon[], gone: string[] = []) {
  const reply = await store.offer(await act(head, holons, gone));
  if (!("accepted" in reply)) throw new Error(JSON.stringify(reply));
  return reply.accepted;
}

async function holon(folder: string, head: string, n: number) {
  const store = strata(folderStorages(folder));
  const commit = { act: "", commit: head };
  const text = new TextDecoder().decode(await store.read(commit, { holon: id(n) }));
  return text ? JSON.parse(text.split("\n")[0]!) : null;
}

const sessions = (...items: object[]) => ({ id: id(1), instance: [id(100)], name: "Sessions", body: { prose: items } });
const brief = (n: number, text: string) => ({ id: id(n), instance: [id(101)], name: `Session ${n}`, body: { text } });

// A store with Sessions holding one brief, copied into two folders that each go on alone,
// as two branches do; their blobs then lie together in ours, as git lays them.
async function branched() {
  const base = mkdtempSync(join(tmpdir(), "glass-merge-"));
  made.push(base);
  const store = strata(folderStorages(base));
  let head = await offered(store, null, [sessions(ref(10)), brief(10, "the tenth")]);
  head = await offered(store, head, [brief(20, "a page"), { ...brief(21, "a note"), name: "Note" }]);

  const [ours, theirs] = ["ours", "theirs"].map((side) => {
    const folder = `${base}-${side}`;
    made.push(folder);
    cpSync(base, folder, { recursive: true });
    return folder;
  });
  return { ours: ours!, theirs: theirs!, head };
}

function together(ours: string, theirs: string) {
  for (const blob of readdirSync(join(theirs, "blobs"))) cpSync(join(theirs, "blobs", blob), join(ours, "blobs", blob));
}

describe("merging a store's histories", () => {
  test("two sessions each adding their brief to Sessions keep both, and all else either wrote", async () => {
    const { ours, theirs, head } = await branched();
    const o = strata(folderStorages(ours));
    let ourHead = await offered(o, head, [brief(11, "ours"), sessions(ref(11), ref(10))]);
    ourHead = await offered(o, ourHead, [{ ...brief(20, "a page"), body: { text: "a page, ours" } }]);

    const t = strata(folderStorages(theirs));
    let theirHead = await offered(t, head, [brief(12, "theirs"), sessions(ref(12), ref(10))]);
    theirHead = await offered(t, theirHead, [{ ...brief(20, "a page"), name: "Page" }, { ...brief(21, "a note"), body: { text: "a note, theirs" } }]);

    together(ours, theirs);
    const heads = await merge([{ folder: ours, ours: ourHead.commit, theirs: theirHead.commit }]);
    const now = heads.get(ours)!;

    expect((await holon(ours, now, 1)).body.prose).toEqual([ref(12), ref(11), ref(10)]);
    expect(await holon(ours, now, 11)).toEqual(brief(11, "ours"));
    expect(await holon(ours, now, 12)).toEqual(brief(12, "theirs"));
    expect(await holon(ours, now, 20)).toEqual({ ...brief(20, "a page"), name: "Page", body: { text: "a page, ours" } });
    expect((await holon(ours, now, 21)).body.text).toBe("a note, theirs");
  });

  test("theirs laid over ours untouched keeps their acts as they were", async () => {
    const { ours, theirs, head } = await branched();
    const ourHead = await offered(strata(folderStorages(ours)), head, [brief(11, "ours")]);
    const theirHead = await offered(strata(folderStorages(theirs)), head, [brief(12, "theirs")]);

    together(ours, theirs);
    const now = (await merge([{ folder: ours, ours: ourHead.commit, theirs: theirHead.commit }])).get(ours)!;
    const store = strata(folderStorages(ours));
    const latest = await new Promise<Head | null>((told) => store.subscribe(told));
    expect(latest!.commit).toBe(now);
    expect(latest!.act).toBe(theirHead.act);
    expect(await holon(ours, now, 11)).toEqual(brief(11, "ours"));
  });

  test("one value both changed is not merged, and nothing is written", async () => {
    const { ours, theirs, head } = await branched();
    const ourHead = await offered(strata(folderStorages(ours)), head, [brief(20, "ours")]);
    const theirHead = await offered(strata(folderStorages(theirs)), head, [brief(20, "theirs")]);

    together(ours, theirs);
    const blobs = readdirSync(join(ours, "blobs")).length;
    await expect(merge([{ folder: ours, ours: ourHead.commit, theirs: theirHead.commit }])).rejects.toThrow(Conflict);
    expect(readdirSync(join(ours, "blobs")).length).toBe(blobs);
  });

  test("a holon one side removed and the other changed is not merged", async () => {
    const { ours, theirs, head } = await branched();
    const ourHead = await offered(strata(folderStorages(ours)), head, [], [id(21)]);
    const theirHead = await offered(strata(folderStorages(theirs)), head, [brief(21, "changed")]);

    together(ours, theirs);
    await expect(merge([{ folder: ours, ours: ourHead.commit, theirs: theirHead.commit }])).rejects.toThrow(Conflict);
  });

  test("lists: removals and additions laid over ours; a moved item refused", () => {
    expect(merged(["a", "b", "c"], ["x", "a", "b", "c"], ["a", "c", "y"], "l")).toEqual(["x", "a", "c", "y"]);
    expect(() => merged(["a", "b"], ["a", "b", "x"], ["b", "a"], "l")).toThrow(Conflict);
  });
});
