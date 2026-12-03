// Tree's state required: the way back walks to a proposal's place by position only where
// no optional placeholder comes at or before it, and a tree always keeps its state.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";
type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
const { components } = (await holonsHere("components")) as Record<string, Written[]>;
const tree = components!.find((h) => h.name === "Tree" && h.body.realized)!;
const input = (tree.body.input as { $ref: string; $optional?: boolean }[]).map((link, i) => (i === 2 ? { $ref: link.$ref, $holds: true } : link));
const engine = await engineOver(new Map([...(await storesHere())].filter(([n]) => n !== "git")), { writes: ["components"] });
const done = await engine.commit({ says: "Tree's state required, so what it proposes walks back to it by its place", at: {}, into: "components", holons: [{ ...tree, body: { ...tree.body, input } }] } as never);
console.log(JSON.stringify(done).slice(0, 80));
process.exit(0);
