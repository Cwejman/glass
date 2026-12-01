// Airlock's store, instruments/airlock/.glass, and what draws it: a patch in glass, its laws
// functions written in glass's own language over glass's natives, its look a holon.
//
// Step 1: in the components' store, what an image is drawn by: the types point, frame and
// time, a surface's own; image, a function of them giving a colour; and Canvas, drawing an
// image on the web. Airlock's store begun: its types field, phase and look, and a look.
//
// Step 2: the laws, one commit each, so each is written upon those before it.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { holonsHere, engineHere, open } from "../../../stores.ts";
import { applying, found } from "../../../language/shipped.ts";

const held = (id: string) => ({ $ref: id, $holds: true });
const shape = { $ref: "1M75HB35AC75003" };
const dependency = "1M75HB35AC75001";
const step = process.argv[2];
const done = (said: unknown) => {
  console.log(JSON.stringify(said).slice(0, 300));
  if (!said || typeof said !== "object" || !("landed" in said)) process.exit(1);
};
const folder = join(import.meta.dir, "../../../instruments/airlock/.glass");

if (step === "1") {
  const { glass, components } = await holonsHere("glass", "components");
  const typeOf = (name: string) => glass!.find((h) => h.name === name && h.mould !== undefined)!.id;
  const root = components!.find((h) => h.name === "components" && Array.isArray(h.body.contents))!;
  const engine = await engineHere({ writes: ["components"] });
  done(
    await engine.commit({
      says: "What draws an image: a surface's point, frame and time; an image, a function of them giving a colour; and Canvas, drawing an image on the web",
      at: {},
      holons: [
        { id: "~point", instance: [], name: "point", body: { says: "Where on a surface, two numbers: across and down from its top left, in its pixels." }, mould: {} },
        { id: "~frame", instance: [], name: "frame", body: { says: "The size of a surface, two numbers: its width and height in pixels." }, mould: {} },
        { id: "~time", instance: [], name: "time", body: { says: "A surface's time: the seconds since it began to draw." }, mould: {} },
        {
          id: "~image",
          instance: [],
          name: "image",
          body: { says: "A function of a point, a frame and a time, giving a colour, three numbers from 0 to 1: what a surface shows at each point, at each moment. It is pure: the same at the same point and time." },
          mould: {},
        },
        { id: "~canvas-image", instance: ["~image"], name: "image", body: {} },
        {
          id: "~canvas",
          instance: [typeOf("component")],
          name: "Canvas",
          body: {
            says: "An image drawn, at every point and every moment, on a surface of its own within the page, as the surface it lays out gives it room.",
            input: [held("~canvas-image")],
            realized: { web: "components/web/canvas.tsx" },
          },
        },
        { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), ...["~point", "~frame", "~time", "~image", "~canvas"].map(held)] } },
      ],
    } as never),
  );

  mkdirSync(folder, { recursive: true });
  await engine.mount("airlock", open(folder), { write: true });
  done(
    await engine.commit({
      says: "Airlock, moving images steered by a look, made of laws written in glass's language over its natives: its types field, phase and look, and a look, green and yellow lanes",
      at: {},
      into: "airlock",
      holons: [
        {
          id: "~airlock",
          instance: [typeOf("store")],
          name: "airlock",
          body: { contents: ["~field", "~phase", "~look", "~lanes"].map(held), dependencies: [held("~glass"), held("~components")], shape },
        },
        { id: "~glass", instance: [dependency], name: "glass", body: { shape } },
        { id: "~components", instance: [dependency], name: "components", body: { shape } },
        {
          id: "~field",
          instance: [],
          name: "field",
          body: { says: "What one law passes the next at a point: how much light there is, where on the run of colour it lies, where light meets black, and the numbers apart." },
          mould: {
            amount: { says: "How much light, from none at 0.", shape: "number" },
            tint: { says: "Where on the run of colour, from 0 to 1.", shape: "number" },
            edge: { says: "Where light meets black, from 0 to 1.", shape: "number" },
            readout: { says: "The numbers apart, in their own colour, from 0 to 1.", shape: "number" },
          },
        },
        { id: "~phase", instance: [], name: "phase", body: { says: "One ramp a cycle, from 0 to 1, from which all that moves is derived (32/3)." }, mould: {} },
        {
          id: "~look",
          instance: [],
          name: "look",
          body: { says: "The values a patch answers to, each whole in itself and readable in the image, as Airlock's macros were." },
          mould: {
            period: { says: "How many seconds one cycle of the phase lasts.", shape: "number" },
            lanes: { says: "How many lanes the instrument cuts across the frame.", shape: "number" },
            gap: { says: "How wide the black between lanes is, from 0 to 0.5.", shape: "number" },
            stretch: { says: "How far the matter's grain runs along a lane.", shape: "number" },
            black: { says: "How much of the matter is left dark, from 0 to 1.", shape: "number" },
            hue: { says: "The colour at the centre of the run, from 0 to 1 around the circle of hues.", shape: "number" },
            span: { says: "How far the run of colour reaches from its centre, and which way.", shape: "number" },
            pair: { says: "Whether colour is a pair of ends, at 1, or a spectrum, at 0.", shape: "number" },
            exposure: { says: "How bright the light is.", shape: "number" },
            grain: { says: "How much grain lies over the finished image.", shape: "number" },
          },
        },
        {
          id: "~lanes",
          instance: ["~look"],
          name: "green and yellow",
          body: { period: 40, lanes: 14, gap: 0.12, stretch: 6, black: 0.45, hue: 0.225, span: -0.15, pair: 0.8, exposure: 1.3, grain: 0.5 },
        },
      ],
    } as never),
  );
}

// The laws, in the order they stand on each other, each typed where it takes a type.
const laws: { name: string; says: string; text: string; types?: Record<string, string> }[] = [
  {
    name: "ramp",
    says: "The phase of a look at a time: one ramp each period.",
    text: `(time, look) => fract(div(time, look.period))`,
    types: { time: "components:time", look: "airlock:look" },
  },
  {
    name: "turn",
    says: "An angle going round as the phase does, at a whole number of turns a cycle and from an offset, so it comes back to itself where the phase wraps.",
    text: `(phase, rate, offset) => mul(add(mul(phase, rate), offset), 6.2831853)`,
    types: { phase: "airlock:phase" },
  },
  {
    name: "slat",
    says: "What a cut leaves lit across a lane, from its one edge to its other: black in the gap at each side.",
    text: `(across, gap) => mul(smoothstep(gap, add(gap, 0.03), across), smoothstep(gap, add(gap, 0.03), sub(1, across)))`,
  },
  {
    name: "matter",
    says: "The matter a lane reads: noise with its grain run along the lane, flowing round as its angle turns.",
    text: `(x, y, lane, angle, look) => fbm([add(mul(x, 2), mul(lane, 7.3)), add(mul(y, look.stretch), mul(cos(angle), 0.8)), mul(sin(angle), 0.8)])`,
    types: { look: "airlock:look" },
  },
  {
    name: "lit",
    says: "The field where matter is read through a cut: light where the cut leaves it and the matter rises above black, the lane's own tint.",
    text: `(cut, matter, tint, look) => {amount: mul(mul(cut, smoothstep(look.black, add(look.black, 0.15), matter)), add(0.4, matter)), tint: tint, edge: 0, readout: 0}`,
    types: { look: "airlock:look" },
  },
  {
    name: "lane",
    says: "The field in one lane: its matter turning at the lane's own whole rate, from the lane's own offset, read through its cut.",
    text: `(x, y, lane, across, phase, look) => lit(slat(across, look.gap), matter(x, y, lane, turn(phase, add(floor(mul(hash([lane, 1, 1]), 3)), 1), hash([lane, 2, 2])), look), hash([lane, 3, 3]), look)`,
    types: { phase: "airlock:phase", look: "airlock:look" },
  },
  {
    name: "lanes",
    says: "The field of matter cut into lanes across the frame, as many as the look says.",
    text: `(point, frame, phase, look) => lane(div(point.x, frame.x), div(point.y, frame.y), floor(mul(div(point.x, frame.x), look.lanes)), fract(mul(div(point.x, frame.x), look.lanes)), phase, look)`,
    types: { point: "components:point", frame: "components:frame", phase: "airlock:phase", look: "airlock:look" },
  },
  {
    name: "tinted",
    says: "The hue a tint is dyed: the look's centre, as far along its span as the tint lies, pulled to the two ends as far as it is a pair.",
    text: `(tint, look) => add(look.hue, mul(look.span, sub(mix(tint, smoothstep(0.35, 0.65, tint), look.pair), 0.5)))`,
    types: { look: "airlock:look" },
  },
  {
    name: "dyed",
    says: "Light of a brightness dyed: deep where it is low, paling as it grows, warm cream where it is intense; the numbers apart in their own colour.",
    text: `(field, look, bright) => add(mul(mix(hsv([tinted(field.tint, look), mix(0.85, 0.55, smoothstep(0.2, 1.4, bright)), 1]), [1, 0.88, 0.7], clamp(mul(0.35, smoothstep(0.9, 2.4, bright)), 0, 1)), bright), mul([1, 0.35, 0.25], mul(field.readout, 1.6)))`,
    types: { field: "airlock:field", look: "airlock:look" },
  },
  {
    name: "light",
    says: "A field made colour, as dye takes light, as bright as the look exposes it.",
    text: `(field, look) => dyed(field, look, mul(max(sub(field.amount, 0.02), 0), look.exposure))`,
    types: { field: "airlock:field", look: "airlock:look" },
  },
  {
    name: "toned",
    says: "Light of any brightness brought within what a screen shows, its highlights rolled off as film's are.",
    text: `(colour) => div(mul(colour, add(mul(colour, 2.51), 0.03)), add(mul(colour, add(mul(colour, 2.43), 0.59)), 0.14))`,
  },
  {
    name: "finish",
    says: "The colour finished: toned, black lifted to a faint tint, and grain laid over it last, renewing as the phase moves.",
    text: `(colour, point, phase, look) => clamp(add(add([0.012, 0.014, 0.01], mul(toned(colour), [0.988, 0.986, 0.99])), mul(sub(hash([point.x, point.y, floor(mul(phase, 720))]), 0.5), mul(look.grain, 0.1))), 0, 1)`,
    types: { point: "components:point", phase: "airlock:phase", look: "airlock:look" },
  },
  {
    name: "drift",
    says: "Lanes of matter drifting, green and yellow, as the look green and yellow says: Airlock's first patch in glass, an image.",
    text: `(point, frame, time) => finish(light(lanes(point, frame, ramp(time, @"green and yellow"), @"green and yellow"), @"green and yellow"), point, ramp(time, @"green and yellow"), @"green and yellow")`,
    types: { point: "components:point", frame: "components:frame", time: "components:time" },
  },
];

if (step === "2") {
  const { components, airlock, glass } = await holonsHere("components", "airlock", "glass");
  const typeIn = (route: string) => {
    const [store, name] = route.split(":");
    const holons = store === "components" ? components! : store === "airlock" ? airlock! : glass!;
    return holons.find((h) => h.name === name && h.mould !== undefined)!.id;
  };
  const image = typeIn("components:image");
  const engine = await engineHere({ writes: ["airlock"] });
  const language = await found((read) => engine.read(read));
  for (const law of laws) {
    const now = (await holonsHere("airlock")).airlock!;
    if (now.some((h) => h.name === law.name && h.body.body)) continue;
    const root = now.find((h) => h.name === "airlock" && Array.isArray(h.body.contents))!;
    const parsed = await engine.read(applying(language, "parse", law.text));
    if (!("value" in parsed)) throw new Error(`${law.name}: ${parsed.problem}`);
    type Written = { id: string; instance: string[]; name?: string; body: Record<string, unknown> };
    const written = JSON.parse(
      JSON.stringify((parsed.value as unknown as { holons: Written[] }).holons).replace(/"~(\d+)"/g, `"~${law.name}-$1"`),
    ) as Written[];
    const fn = written.find(({ id }) => id === `~${law.name}-1`)!;
    fn.name = law.name;
    fn.body = { says: law.says, ...fn.body };
    if (law.name === "drift") fn.instance = [...fn.instance, image];
    for (const { $ref } of fn.body.input as { $ref: string }[]) {
      const placeholder = written.find(({ id }) => id === $ref)!;
      const type = law.types?.[placeholder.name!];
      if (type) placeholder.instance = [typeIn(type)];
    }
    done(
      await engine.commit({
        says: `${law.name}, a law of Airlock's written in glass's language: ${law.says[0]!.toLowerCase()}${law.says.slice(1)}`,
        at: {},
        holons: [...written, { ...root, body: { ...root.body, contents: [...(root.body.contents as unknown[]), held(fn.id)] } }],
      } as never),
    );
  }
}
process.exit(0);
