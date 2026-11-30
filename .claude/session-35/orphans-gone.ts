// What the configuration before held, orphaned once it was replaced: its two layers, its
// key, and the root use the page's layer drew, with the use it was given.
import { engineHere } from "../../stores.ts";
const engine = await engineHere({ writes: ["site"] });
const done = await engine.commit({
  says: "The chassis's old layers, its key, and the root they drew let go",
  at: {},
  holons: [],
  gone: ["1M8MZ7YCGQVH004", "1M8MZ7YCGQVH005", "1M8MZ7YCGQVH006", "1M8MTWWFJVCR004", "1M8MTWWFJVCR005"],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit("landed" in done ? 0 : 1);
