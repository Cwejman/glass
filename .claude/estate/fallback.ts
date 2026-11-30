// Estate the fallback of the site's chassis, web: what no component takes by a type is
// drawn as an estate, not as Value. Its second placeholder named degree, the fidelity it
// draws at. Found by name, so it may be run again over what other sessions commit.
import { holonsHere, engineHere } from "../../stores.ts";

const { site, components } = await holonsHere("site", "components");
const web = site!.find((h) => h.name === "web" && h.body.surface === "web")!;
const estate = components!.find((h) => h.name === "Estate" && h.body.realized)!;
const room = components!.find((h) => h.name === "room" && (estate.body.input as { $ref: string }[]).some(({ $ref }) => $ref === h.id));

const engine = await engineHere({ writes: ["site", "components"] });
const said = await engine.commit({
  says: "Estate the fallback of the site's chassis: what no component takes by a type drawn as an estate, a holon's place filled with what exists there; its second placeholder the degree it draws at",
  at: {},
  holons: [
    { ...web, body: { ...web.body, fallback: { $ref: estate.id } } },
    {
      ...estate,
      body: {
        ...estate.body,
        says: "A holon's place filled with what exists there: each aspect a slot, what is at it drawn there by what the field finds for it, a holon nothing else takes as an estate again; space given down and asked up, less said where there is less room, in three degrees: whole, within, named.",
      },
    },
    ...(room ? [{ ...room, name: "degree" }] : []),
  ],
} as never);
console.log(JSON.stringify(said).slice(0, 300));
process.exit(said && typeof said === "object" && "landed" in said ? 0 : 1);
