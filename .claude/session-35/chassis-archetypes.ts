// The chassis's archetypes in its own store, chassis/.glass, as the components' are in
// theirs: press, reservation and chassis, no surface's, so every chassis shares them; glass's
// copies let go, their instances made of these. The reader's bar and what an overlay's reader
// asks leave the chassis for a store of the site's own, site/reading/.glass, the site's
// reader's state; what names them is pointed there.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere, open } from "../../stores.ts";
import type { Holon } from "../../stores/store.ts";
import { applying, found } from "../../language/shipped.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const shape = { $ref: "1M75HB35AC75003" };
const dependency = "1M75HB35AC75001";
const step = process.argv[2];
const done = (said: unknown) => {
  console.log(JSON.stringify(said).slice(0, 400));
  if (!said || typeof said !== "object" || !("landed" in said)) process.exit(1);
};

if (step === "1") {
  // The site's reading: the bar and what an overlay's reader asks, begun anew.
  const { glass } = await holonsHere("glass");
  const storeType = glass!.find((h) => h.name === "store" && h.mould !== undefined)!.id;
  const folder = join(import.meta.dir, "../../site/reading/.glass");
  mkdirSync(folder, { recursive: true });
  const engine = await engineHere();
  await engine.mount("reading", open(folder), { write: true });
  done(
    await engine.commit({
      says: "The site's reading: whether the reader's bar is open, and what an overlay's reader asks, kept only while the page is open",
      at: {},
      into: "reading",
      holons: [
        { id: "~reading", instance: [storeType], name: "reading", body: { contents: [held("~bar"), held("~asking")], dependencies: [held("~glass")], shape } },
        { id: "~glass", instance: [dependency], name: "glass", body: { shape } },
        { id: "~bar", instance: [], name: "bar", body: { open: false } },
        { id: "~asking", instance: [], name: "asking", body: { text: "" } },
      ],
    } as never),
  );
}

async function holonOf(id: string): Promise<Holon> {
  const engine = await engineHere();
  const language = await found((read) => engine.read(read));
  const said = await engine.read(applying(language, "holon", { $ref: id }));
  if (!("value" in said)) throw new Error(said.problem);
  return said.value as unknown as Holon;
}

if (step === "2") {
  const { glass, components, site, chassis, reading } = await holonsHere("glass", "components", "site", "chassis", "reading");
  const typed = (name: string) => glass!.find((h) => h.name === name && h.mould !== undefined)!;
  const old = { press: typed("press"), reservation: typed("reservation"), chassis: typed("chassis") };
  const iface = glass!.find((h) => h.name === "interface" && Array.isArray(h.body.holds))!;
  const root = chassis!.find((h) => h.name === "chassis" && Array.isArray(h.body.contents))!;
  const moved = { bar: chassis!.find((h) => h.name === "bar")!, asking: chassis!.find((h) => h.name === "asking")! };
  const now = { bar: reading!.find((h) => h.name === "bar")!.id, asking: reading!.find((h) => h.name === "asking")!.id };
  const fresh = { press: "~press", reservation: "~reservation", chassis: "~chassis-type" };

  // Every id named anew: the types by their fresh ids, the bar and asking by the reading's.
  const renamed: Record<string, string> = {
    [old.press.id]: fresh.press,
    [old.reservation.id]: fresh.reservation,
    [old.chassis.id]: fresh.chassis,
    [moved.bar.id]: now.bar,
    [moved.asking.id]: now.asking,
  };
  const rewritten = (holon: Holon): Holon | null => {
    let text = JSON.stringify(holon);
    for (const [from, to] of Object.entries(renamed)) text = text.replaceAll(`"${from}"`, `"${to}"`);
    text = text.replaceAll('"@chassis:bar"', '"@reading:bar"');
    return text === JSON.stringify(holon) ? null : (JSON.parse(text) as Holon);
  };
  // Those the walk from each root reaches, and those named by id that it does not, read whole.
  const deeper = await Promise.all((process.argv[3] ?? "").split(",").filter(Boolean).map(holonOf));
  const known = new Map([...site!, ...components!, ...deeper].map((h) => [h.id, h]));
  const changed = [...known.values()].map(rewritten).filter((h): h is Holon => h !== null);

  // The stores now standing on the chassis's, and the site on its reading too.
  const siteRoot = changed.find((h) => h.name === "site") ?? site!.find((h) => h.name === "site" && Array.isArray(h.body.contents))!;
  const componentsRoot = changed.find((h) => h.name === "components" && Array.isArray(h.body.contents)) ??
    components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
  const withDependencies = (holon: Holon, ids: string[]) => ({
    ...holon,
    body: { ...holon.body, dependencies: [...(holon.body.dependencies as object[]), ...ids.map(held)] },
  });
  const others = changed.filter((h) => h.id !== siteRoot.id && h.id !== componentsRoot.id);

  // The site's configuration of its chassis, named for the web chassis it configures, so the
  // name chassis is the store it stands on.
  const configured = changed.find((h) => h.name === "chassis" && h.instance.includes(fresh.chassis));
  if (configured) configured.name = "web";
  const archetype = (id: string, from: Holon) => ({ id, instance: [], name: from.name, body: from.body, mould: from.mould });
  const engine = await engineHere({ writes: ["glass", "components", "site", "chassis"] });
  done(
    await engine.commit({
      says: "The chassis's archetypes, press, reservation and chassis, in its own store, no surface's; their instances made of them, glass's let go; the bar and what an overlay's reader asks the site's reading's",
      at: {},
      holons: [
        archetype(fresh.press, old.press),
        archetype(fresh.reservation, old.reservation),
        archetype(fresh.chassis, old.chassis),
        {
          ...root,
          body: {
            ...root.body,
            contents: [
              ...(root.body.contents as { $ref: string }[]).filter(({ $ref }) => $ref !== moved.bar.id && $ref !== moved.asking.id),
              held(fresh.chassis),
              held(fresh.reservation),
              held(fresh.press),
            ],
          },
        },
        ...others,
        withDependencies(siteRoot, ["~on-chassis", "~on-reading"]),
        { id: "~on-chassis", instance: [dependency], name: "chassis", body: { shape } },
        { id: "~on-reading", instance: [dependency], name: "reading", body: { shape } },
        withDependencies(componentsRoot, ["~components-on-chassis"]),
        { id: "~components-on-chassis", instance: [dependency], name: "chassis", body: { shape } },
        { ...iface, body: { ...iface.body, holds: (iface.body.holds as { $ref: string }[]).filter(({ $ref }) => !(Object.values(old) as Holon[]).some((t) => t.id === $ref)) } },
      ],
      gone: [moved.bar.id, moved.asking.id, old.press.id, old.reservation.id, old.chassis.id],
    } as never),
  );
}
process.exit(0);
