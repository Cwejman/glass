// The fallback let go from the chassis: what nothing takes is drawn as the function the site
// offers says, Value, so neither the chassis's archetype nor the site's configuration names one.
import { holonsHere, engineHere } from "../../stores.ts";

const { chassis, site } = await holonsHere("chassis", "site");
const type = chassis!.find((h) => h.name === "chassis" && h.mould)!;
const web = site!.find((h) => h.name === "web")!;
const without = (record: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => key !== "fallback"));

const engine = await engineHere({ writes: ["chassis", "site"] });
const done = await engine.commit({
  says: "The fallback let go from the chassis: what nothing takes is drawn as the function the site offers says",
  at: {},
  holons: [
    {
      ...type,
      mould: without(type.mould as Record<string, unknown>),
      body: {
        ...type.body,
        says: "What a chassis is given: the root use it draws, the components it draws for its own cases, the chooser whose picks are the person's and the problem, the inputs it reserves, and where what is pressed of them lands.",
      },
    },
    { ...web, body: without(web.body) },
  ],
} as never);
console.log(JSON.stringify(done).slice(0, 300));
process.exit(0);
