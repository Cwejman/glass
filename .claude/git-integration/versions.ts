// The native versions declared in glass's store, beside log: a holon's versions, newest
// first, each its name and body as it was, from whichever store keeps it.
import { engineOver, storesHere, holonsHere } from "../../stores.ts";

const { glass } = await holonsHere("glass");
const functions = glass!.find((h) => h.id === "1M6ZXAZFQ20K002")!;
const engine = await engineOver(new Map([...(await storesHere())].filter(([n]) => n !== "git")), { writes: ["glass"] });
const done = await engine.commit({
  says: "versions, a native of history: a holon's versions, newest first, each its name and body as it was, from whichever store keeps it",
  at: {},
  into: "glass",
  holons: [
    { id: "~holon", instance: ["1M7Z0CEYH385007"], name: "holon", body: {} },
    {
      id: "~versions",
      instance: ["1M6YD90YH1TJ000"],
      name: "versions",
      body: {
        input: [{ $ref: "~holon", $holds: true }],
        native: "versions",
        says: "A holon's versions, newest first, each its name and body as it was, as the first store keeping it gives them: a git file's, each as a commit changed it.",
      },
    },
    { ...functions, body: { ...functions.body, holds: [...(functions.body.holds as unknown[]), { $ref: "~versions", $holds: true }] } },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 200));
process.exit("landed" in (done as object) ? 0 : 1);
