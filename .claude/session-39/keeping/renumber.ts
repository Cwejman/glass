// The session kept as the thirty-eighth is the thirty-ninth: main already keeps a Session 38,
// kept since this branch was cut. Its name and its voice's name say so.
import { holonsHere, engineHere } from "../../../stores.ts";
const { author } = await holonsHere("author");
const session = author!.find((h) => h.name?.startsWith("A thirty-eighth session: the thirty-sixth taken up again"))!;
const engine = await engineHere({ writes: ["author"] });
const done = await engine.commit({
  says: "The session kept as the thirty-eighth named the thirty-ninth, main keeping its own Session 38 since this branch was cut",
  at: {},
  holons: [{ ...session, name: session.name!.replace("A thirty-eighth session", "A thirty-ninth session") }],
} as never);
console.log(JSON.stringify(done).slice(0, 150));
process.exit(0);
