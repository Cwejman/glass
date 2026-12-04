// The instrument's references, and the author's verdicts on them, written into the author's
// store as what he has explored: each image by what identifies, credits and judges it, never
// by a copy. The images are copyrighted and stay where they were gathered, beside the
// instrument in instruments/sounding/reference/ and takes/, which git ignores.
//
// One commit: the types a reference needs (references, work, reference, verdict, take), held
// by the author's types; References, placed in the store's top, naming the forty-second
// session where they were asked for and judged; the works the frames come from, Airlock
// with its grammar as a brief; the 86 candidates; and the 22 takes of real players.
//
// The author's words are quoted exactly from his utterances, each checked against the
// field before anything is written, and each verdict points at the utterance it was said in.
//
//   bun .claude/session-42/references.ts           checks everything and says what it would write
//   bun .claude/session-42/references.ts commit    writes it, once
//   bun .claude/session-42/references.ts name      the measure named apart from the wiki's brief Airlock
//   bun .claude/session-42/references.ts again     the verdicts as first committed, their words made one text
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { handles } from "../../engine/uses/migrate.ts";
import { authorsField, commitOf, type Holon } from "../../author/field.ts";
import { proseWriter, type Run } from "../../author/prose.ts";
import { typeNamed } from "../../stores.ts";

// The store the references go into: the author's, where what he has said and explored is kept.
const into = "author";

const here = join(import.meta.dir, "../../instruments/sounding");
const ref = (id: string) => ({ $ref: id });
const held = (id: string) => ({ $ref: id, $holds: true as const });

const { holons, types: fieldTypes } = await authorsField();
const handle = handles();
const byId = new Map(holons.map((h) => [h.id, h]));

if (!["again", "name"].includes(process.argv[2] ?? "") && holons.some((h) => h.name === "References" && Array.isArray(h.body.references))) {
  console.log("References already stands in the field; nothing written.");
  process.exit(0);
}

// The utterances the verdicts were said in, by session and order, and their text as kept.
const sessionNamed = (start: string) => holons.find((h) => h.name?.startsWith(start) && Array.isArray(h.body.said))!;
const forty = { 41: sessionNamed("A forty-first session"), 42: sessionNamed("A forty-second session") };
const utterance = (session: 41 | 42, order: number) =>
  (forty[session].body.said as { $ref: string }[]).map(({ $ref }) => byId.get($ref)!).find((u) => u.body.order === order)!;
const textOf = (u: Holon) =>
  (u.body.flow as { $ref: string }[])
    .map(({ $ref }) => ((byId.get($ref)!.body.text ?? []) as Run[]).map((run) => (typeof run === "string" ? run : "")).join(""))
    .join("\n");

// ---------------------------------------------------------------------------------------
// The types, each held by the author's types.

const typeIds = {
  references: handle(),
  work: handle(),
  reference: handle(),
  verdict: handle(),
  take: handle(),
};
const writer = proseWriter(holons, handle, { ...fieldTypes, ...typeIds });
const { put } = writer;
const s = (says: string, extra: Record<string, unknown> = {}) => ({ says, shape: "string", ...extra });
const typeHolons: Holon[] = [
  {
    id: typeIds.references,
    instance: [],
    name: "references",
    body: { says: "The whole holding what was gathered for an instrument to be measured against, and the author's verdicts on it: the works its frames come from, every image by what identifies, credits and judges it, and the recordings of real players it is tried on. Each is kept by where it was found, never by a copy: the images and recordings stay beside the instrument, out of the field and out of git." },
    mould: {
      for: s("What they were gathered for, in a few words."),
      kept: s("Where the files themselves are kept, beside the instrument, never committed: copyrighted work is kept for study only."),
      asked: { holds: false, says: "The utterances that asked for them.", shape: { set: "ref" } },
      judged: { holds: false, says: "The session they were judged in, its utterances holding the author's verdicts.", shape: "ref" },
      works: { holds: true, says: "The works the frames come from, the measure first.", shape: { list: "ref" } },
      references: { holds: true, says: "The images, in the order they were shown to the author.", shape: { list: "ref" } },
      takes: { holds: true, optional: true, says: "Recordings of real players, freely licensed, that the instrument is tried on.", shape: { list: "ref" } },
    },
  },
  {
    id: typeIds.work,
    instance: [],
    name: "work",
    body: { says: "A work whose frames were gathered, as a whole: who made it, where it is shown, what it stands as for the instrument, and the author's verdicts on it." },
    mould: {
      makers: { says: "Who made it, each as credited.", shape: { list: "string" } },
      pages: { says: "Where it is shown or written about, as addresses on the web.", shape: { list: "string" } },
      cut: { optional: true, says: "Where the moving work itself is published, as an address on the web.", shape: "string" },
      stands: s("What it stands as for the instrument: the measure, or no measure."),
      frames: s("Which of the references are its frames, by their files' names, and where they came from."),
      verdicts: { holds: true, optional: true, says: "The author's verdicts on it, in the order he gave them.", shape: { list: "ref" } },
      study: { holds: true, optional: true, says: "What was found in it, as prose citing its frames.", shape: "ref" },
    },
  },
  {
    id: typeIds.reference,
    instance: [],
    name: "reference",
    body: { says: "One image gathered for an instrument, kept by what identifies, credits and judges it, never by a copy: its file's name where it is kept beside the instrument, the work and its maker, the field it comes from, where it was found, the image's own address, its licence where known, why it was gathered, and the author's verdict where he gave one." },
    mould: {
      file: s("Its file's name, where it is kept beside the instrument."),
      work: s("The work it is of, as named where it was found."),
      maker: s("Who made it, as credited; for a photograph of another's work, the maker of the work."),
      field: s("The field it comes from: title, audiovisual, oscilloscope, gel, cymatics and the rest, or a work's frame."),
      page: s("The page it was found on, as an address on the web."),
      image: { optional: true, says: "The image's own address on the web, at the largest size found.", shape: "string" },
      licence: { optional: true, says: "Its licence where known, and whose the photograph is.", shape: "string" },
      why: s("Why it was gathered, as the session that gathered it said."),
      of: { holds: false, optional: true, says: "The work it is a frame of, where that work stands here.", shape: "ref" },
      unsure: { optional: true, says: "What is not certain of where it came from.", shape: "string" },
      verdict: { holds: true, optional: true, says: "The author's verdict on it, where he gave one.", shape: "ref" },
    },
  },
  {
    id: typeIds.verdict,
    instance: [],
    name: "verdict",
    body: { says: "The author's judgement of something gathered, in his own words exactly as kept, pointing at the utterance he said it in, with a plain mark: loved, liked, no, or no opinion. Where his spoken name for it was heard otherwise, or where it is not certain his words are of it, it says so." },
    mould: {
      mark: s("loved, liked, no, or no opinion: the nearest plain mark to his words, his words standing over it."),
      said: s("His words of it, exactly as kept in the utterance; where they do not run on there, an ellipsis stands between."),
      in: { holds: false, says: "The utterance it was said in.", shape: "ref" },
      cited: s("The utterance as briefs cite it: the session, then its order."),
      heard: { optional: true, says: "How his spoken name for it was heard, where dictation changed it.", shape: "string" },
      unsure: { optional: true, says: "Why it is not certain his words are of this, where that is so.", shape: "string" },
    },
  },
  {
    id: typeIds.take,
    instance: [],
    name: "take",
    body: { says: "A recording of a real player, freely licensed, that the instrument is tried on: its file beside the instrument, where it is published, its licence and author, how long it runs, and what is seen and heard in it." },
    mould: {
      file: s("Its file's name, where it is kept beside the instrument."),
      source: s("Where it is published, as an address on the web."),
      licence: s("Its licence."),
      author: s("Its author, as credited where it is published."),
      seconds: { says: "How long it runs, in seconds.", shape: "number" },
      seen: s("What is seen: the player, the framing, the head and hands."),
      heard: s("What is heard."),
    },
  },
];

// ---------------------------------------------------------------------------------------
// The author's verdicts, his words exactly as kept. Each names the files it judges.

type Said = { session: 41 | 42; order: number; mark: string; said: string[]; heard?: string; unsure?: string };
const verdictsOf = new Map<string, Said[]>();
const judge = (files: string[], verdict: Said) => {
  for (const file of files) verdictsOf.set(file, [...(verdictsOf.get(file) ?? []), verdict]);
};
const of33 = (mark: string, said: string[], more: Partial<Said> = {}) => ({ session: 42 as const, order: 33, mark, said, ...more });
const c = (name: string) => `${name}.jpg`;

judge([c("title-antibody-silo3-01")], of33("liked", ["The silo one is possibly nice, but you know, the thing with 2099 is just that there's so much more ontology in terms of what you see, you know.", "The silo slide doesn't really give me that, even though it's tastefully good looking."]));
judge([c("title-antibody-peripheral-01"), c("title-antibody-peripheral-02")], of33("no", ["Primary main title really doesn't give me much to say."], { heard: "\"Primary main title\": The Peripheral main title, shown second among the titles; said of its two images together." }));
judge([c("title-antibody-marathon-01")], of33("no", ["Marathon intro, of course, is very little to say about that.", "Okay, I can see that it looks a little bit CRT-like, but the glyphs in it doesn't tell me much, does it?"]));
judge(["01", "02", "03", "04"].map((n) => c(`title-elastic-haltandcatchfire-${n}`)), of33("liked", ["Alter Cap Fire is a memorable piece of visuals, and then there is a natural thing that's interesting there, sure.", "But again, the 2099 feels a little bit more grounded in terms of the information of it."], { heard: "\"Alter Cap Fire\": Halt and Catch Fire; said of its four images together." }));
judge([c("title-antibody-westworld3-01")], of33("no", ["The Westworld slide tells me nothing."]));
judge([c("title-greenberg-alteredstates-01")], of33("no", ["Altered States tells me nothing."]));
judge([c("av-ikeda-datafilm-01")], of33("no", ["Data film, absolutely nothing.", "It's just text."]));
judge([c("av-ikeda-dataanatomy-01"), c("av-ikeda-dataanatomy-02")], of33("no", ["Data anatomy, civic, yeah, there is some artistical touch in it.", "That's a little bit cool, but if you look at what it actually is, it's just 3D vectors on a background.", "Doesn't really give you much at all, does it?"], { heard: "\"Data anatomy, civic\": data.anatomy [civic]; said of its two images together." }));
judge([c("av-ikeda-dataspectra-01")], of33("no", ["And other examples of just normal text doesn't really matter."], { unsure: "Not named: taken to be data.spectra, the band of numerals, which stood between data.anatomy and supersymmetry as he went through them." }));
judge([c("av-ikeda-supersymmetry-01")], of33("no opinion", ["Supersymmetry is, I don't know, maybe cool in person, but I don't see what's on there.", "So maybe something about it's interesting, but can't say."]));
judge([c("av-ikeda-micromacro-01")], of33("no", ["Micro macro maybe is, but doesn't tell me anything."]));
judge([c("av-ikeda-datamicrofilm-01")], of33("no opinion", ["Data microfilm, N1, can't say anything about it."]));
judge([c("av-ikeda-systematics-01")], of33("no opinion", ["Systemastics, N2, can't say anything about."], { heard: "\"Systemastics, N2\": systematics n2." }));
judge([c("av-nicolai-chromawellenform-01"), c("av-nicolai-chromawellenform-02")], of33("liked", ["The chroma well-informed, sure, it's something that looks relatively good, but again, you know, how much does it actually propel us further here in terms of defining useful requirements?"], { heard: "\"chroma well-informed\": chroma wellenform; said of its two images together." }));
judge([c("av-nicolai-abtastung-01")], of33("liked", ["Abastung well-informed also looks good."], { heard: "\"Abastung well-informed\": abtastung wellenform." }));
judge([c("av-nicolai-phosphenes-01")], of33("liked", ["Phosphenes, you know, maybe looks nice, definitely, if that's a visual which has organic parameters, but still, you know, doesn't really propel us."]));
judge([c("av-nicolai-particlenoise-01")], of33("no", ["Particle noise is not a particularly nice interface, I don't think it is.", "So here I actually have a negation for what I don't like.", "There's nothing.", "It does have information, I can see that, but very not impressive."]));
judge([c("av-henke-cbm8032-01"), c("av-henke-cbm8032-02")], of33("liked", ["The CPM 8032 now actually, you know, generating a CRT monitor emulation.", "That could be a fun thing.", "That could be entirely expressive as parameters through the field.", "But other than that, there's nothing valuable with it."], { heard: "\"CPM 8032\": Robert Henke's CBM 8032 AV; liked as a direction, a CRT emulated with its parameters in the field, not as an image; said of its two images together." }));
judge([c("av-henke-lumiere-01")], of33("liked", ["Lumiere is cool.", "It's very analog.", "You know, could you actually visualize something like that?", "But I don't know."]));
judge([c("av-semiconductor-20hz-01"), c("av-semiconductor-20hz-02")], of33("liked", ["The semiconductor, yeah, those of course, if you actually can generate such things, there could be value in it.", "And informationally, it's of course something, especially if you combine color into it or things."], { heard: "\"The semiconductor\": Semiconductor's 20Hz; said of its two images together." }));
judge([c("av-kurokawa-celeritas-01")], of33("no", ["The handmade of copper filaments, not particularly interesting."], { heard: "\"The handmade of copper filaments\": the hand made of copper filaments, Kurokawa's celeritas." }));
judge([c("av-kurokawa-sirens-01")], of33("no", ["Yeah, working with pictures in a smearing way and so on, and grains, I mean, sure, that's a little something, but doesn't give much."], { unsure: "Not named: taken to be Kurokawa's sirens, people dissolving in vertical smear and grain, which stood next after celeritas." }));
judge([c("osc-laposky-composite-01")], of33("loved", ["Composite oscillons from 1960, it's absolutely tremendously beautiful.", "Very much so.", "You know, can you even the one where it's actually just rectangular overlays, you know, even if you could do a simple UI in here, but still get that analog beautiful style without it actually costing performance, that's of course really, really cool."], { unsure: "The one \"just rectangular overlays\" is taken to be the oscillon of overlaid rectangles in the composite plate's bottom row; no other image shown has one." }));
judge([c("osc-laposky-oscillon40-01")], of33("loved", ["Oscillon 40 as well."]));
judge([c("osc-laposky-oscillon520-01")], of33("loved", ["520, I mean, tremendously beautiful.", "If you actually, you know, could tweak the parameters on that, and overall the analog style of them is tremendous."]));
judge([c("osc-franke-electrons-01")], of33("loved", ["Something like the D3 Dance of Electrons, of course, tremendously beautiful artwork."]));
judge([c("osc-franke-pendular-01")], of33("loved", ["And so is the similarly connected ones."], { unsure: "Not named: taken to be Franke's other Analog-Grafik, the Pendular Oscillogram, which stood next after the Dance of the Electrons; \"similarly connected\" may have been said otherwise." }));
judge([c("osc-lissajous-amber-01"), c("osc-lissajous-amber-02")], of33("no opinion", ["The long exposure ones, I don't know."], { heard: "\"The long exposure ones\": the two amber Lissajous figures, long exposures; said of them together." }));
judge([c("osc-heathkit-lissajous-01")], of33("liked", ["But of course, you know, being able to visualize a simple scope, but actually have it being on a CRT emulation, that's not bad."], { unsure: "Not named: taken to be the Lissajous figure on a Heathkit scope, the one simple scope among them, which stood next." }));
judge([c("type-fitzgerald-andromeda-01")], of33("no", ["When it comes to the typography of the Anthropic strain, no, that is not exactly the visual style I'm probably looking for, but you're welcome to pull out other typography references if you want."], { heard: "\"the Anthropic strain\": The Andromeda Strain." }));
judge([c("type-scienceetvie-visiblespeech-01")], of33("no opinion", ["Can't say much about the Bell Labs visible speech paper."]));
judge([c("type-crouwel-vormgevers-01")], of33("liked", ["The poster from Letters Built on a Visible Square Grid, there's something very analog about that.", "I mean, it's a beautiful renderer maybe for a website.", "You know, if it's actual real text, it's actually performant and actually works well, sure."], { heard: "\"Letters Built on a Visible Square Grid\": the words the board gave under Crouwel's Vormgevers poster." }));
judge([c("type-vfd-dotmatrix-01")], of33("liked", ["Your actual pictures of vacuum fluorescent dot matrices.", "Cool, but can't say much about it.", "And there is one possible inspirational thing.", "That's, you know, that there's actually lights there that aren't lit.", "So you could do a UI with, you know, pre-lit things like that.", "But I don't know how much that's relevant."], { unsure: "\"Pictures\" may take in the other vacuum fluorescent display too, the VCR's; the lights that aren't lit are the dot-matrix floor indicator's." }));
judge([c("spectro-feldhell-01")], of33("liked", ["The field hell signal on a waterfall.", "It's quite nice.", "The typography on there is a little bit, you know, like it screenshotted from maybe a hardware device.", "And of course in sci-fi, things would have a nicer quality to it, but that's of course a beautiful capture."], { heard: "\"field hell\": Feld Hell." }));
judge([c("spectro-violin-01")], of33("no", ["Spectrogram of the violin naturally is beautiful, but it's really a modern day spectrogram.", "There's nothing novel about actually bringing in a little bit more artistic quality of style."]));
judge([c("gel-geldoc-red-01")], of33("loved", ["But the DNA gel photographed, of course, that is tremendously organic and beautiful."]));
judge([c("cym-chladni-brass-01")], of33("no", ["The chutney plate that looks like a photograph on maybe scratch metal or something, not particularly interesting exactly as a visual style.", "So of course, you know, being able to generate things that look similarly without, you know, necessarily actually paying effort to scratched metal.", "Yeah, that helps."], { heard: "\"The chutney plate\": the Chladni plate." }));
judge([c("cym-cymatic-blue-01")], of33("loved", ["Semantic pattern in water, tremendously beautiful."], { heard: "\"Semantic pattern\": cymatic pattern." }));
judge([c("cym-faraday-specimens-01")], of33("liked", ["Actually going into, you know, creating the visuals such as these assembly of microscale materials on Faraday.", "If I look closely at it, it maybe doesn't have the artistic touch that I consider, but there's nothing wrong with drawing inference patterns."], { heard: "\"inference patterns\": interference patterns." }));
judge([c("liq-schlieren-t38-01")], of33("loved", ["The grainy photograph of the T38 shockwaves is of course beautifully analog."]));
judge([c("int-rings-amber-01")], of33("loved", ["The inference ring, yellow photo is of course very analog-like and beautiful for that reason."], { heard: "\"inference ring\": interference rings." }));
judge([c("int-lipid-islands-01")], of33("no", ["Little islands on a soap bubble, that looks quite cheapish.", "Looks very not analog.", "It looks a bit cheapish, yeah."]));
judge([c("int-soap-bubble-01")], of33("loved", ["Naturally, the thin film inference on a soap bubble from Wikimedia Commons is tremendously beautiful."], { heard: "\"thin film inference\": thin-film interference." }));
judge([c("micro-cerebellum-01")], of33("loved", ["The mouse cerebral slice, really beautiful."], { heard: "\"cerebral\": cerebellar." }));
judge([c("micro-purkinje-01")], of33("loved", ["The Purkinje neurons, really beautiful."]));
judge([c("micro-dna-spots-01")], of33("loved", ["Fluorescent microscopy of DNA, wonderful analog touch."]));
judge([c("micro-polarized-front-01")], of33("liked", ["The crystallized SN-token unperformed mineral water is actually quite an interesting thing, informational wise.", "It has a lot of information."], { heard: "\"SN-token unperformed\": Essentuki No. 4, in polarised light." }));
judge([c("particle-bubblechamber-annotated-01")], of33("liked", ["The bubble chamber, it's a bit interesting."]));
judge([c("film-35mm-soundtracks-01")], of33("liked", ["The 35mm print with digital and analog soundtracks, that's a bit cool because it has a really analog style to it, but if it wasn't analog and it was just purely the digital information that it is, it probably wouldn't be that aesthetical."]));
judge(["inst-tektronix-475a-01", "inst-tektronix-465b-01", "inst-tektronix-7d20-01", "inst-ems-vcs3-01", "inst-braun-t1000-01", "inst-teac-vu-01"].map(c), of33("liked", ["We could also consider, now that you're showing real instruments here, now what would be needed to actually build the vocabulary for assembling your own devices, because I know ZZC, the vis-a-vis rack maintainer, his modules look really quite nice, and you know, given that we are open to WebGL and these things, if we can consider to do something in a very high performance manner, we could perhaps even actually, you know, build the real feeling of really beautiful hardware.", "And you know, there can be some inspiration taken from layout design on all kinds of hardware, always.", "Always."], { unsure: "Said of the real instruments together, none by name: hardware's layouts as a source, and assembling one's own devices as a direction." }));
judge([c("spectra-dvd-diffraction-01")], of33("loved", ["The solar spectra diffracted by DVD, tremendously beautiful."]));
judge([c("plot-radar-ppi-01")], of33("no", ["The radar PPI display, I mean, it's a little bit cheapish.", "It is.", "But, you know, giving it a good overhaul could make it a very nice thing.", "The radar's information is nice, but maybe the interface over it is a bit cheapish to me."]));

// On the works whose frames were gathered.
const airlockVerdicts: Said[] = [
  { session: 41, order: 33, mark: "loved", said: ["There is a full video reference to (resides in my downloads) of the work the patch in TD did that the airlock in the substrate was inspired from, there you even see waveform like and other abstraction-like visualisation, they take inspiration from: https://www.stashmedia.tv/iridescent-airlock-antibody-opens-blade-runner-2099-series/"] },
  { session: 41, order: 34, mark: "loved", said: ["we could even see the field being projected in only the webpgu renderer as we now can do cross references component for holarchy, but here text can actually mix into the holarchy of the visualisations such as text already does in the airlock reference from blade runner"] },
  { session: 41, order: 42, mark: "loved", said: ["So the artistic touch of Blade Runner is absolutely incredible."] },
  { session: 42, order: 17, mark: "loved", said: ["I think the 31 reference still was for a bit short.", "Whilst the airlock has a tremendous quality, but it's still very far away from being assembled interfaces."], heard: "\"the 31 reference still\": the thirty-one stills of Airlock Session 41 gathered, too few." },
  { session: 42, order: 31, mark: "loved", said: ["for the airlopck from 2099 it is absolutely amazing"] },
  of33("loved", ["The silo one is possibly nice, but you know, the thing with 2099 is just that there's so much more ontology in terms of what you see, you know.", "It's just my brain just feels holarchic and Holon-based system visuals.", "I can see the information, like how I sense intuitively the field is."]),
];
const screensVerdicts: Said[] = [
  { session: 42, order: 17, mark: "no", said: ["The UI is from 2049.", "It's not particularly impressive to me.", "They're actually quite vibe codey, I think."] },
  { session: 42, order: 31, mark: "no", said: ["i've already said what i said about the 2049 references"] },
];

// Every quote must stand in its utterance as kept.
const problems: string[] = [];
for (const verdict of [...[...verdictsOf.values()].flat(), ...airlockVerdicts, ...screensVerdicts]) {
  const text = textOf(utterance(verdict.session, verdict.order));
  for (const said of verdict.said) if (!text.includes(said)) problems.push(`${verdict.session}/${verdict.order}: not found: ${said}`);
}

// His words as one text: as they run on in the utterance, or with an ellipsis between.
const wordsOf = (verdict: Said) => {
  const text = textOf(utterance(verdict.session, verdict.order));
  return verdict.said.reduce((words, next) => (text.includes(`${words} ${next}`) ? `${words} ${next}` : `${words} … ${next}`));
};

const verdictHolon = (verdict: Said) =>
  put(
    "verdict",
    {
      mark: verdict.mark,
      said: wordsOf(verdict),
      in: ref(utterance(verdict.session, verdict.order).id),
      cited: `${verdict.session}/${verdict.order}`,
      ...(verdict.heard ? { heard: verdict.heard } : {}),
      ...(verdict.unsure ? { unsure: verdict.unsure } : {}),
    },
    `${verdict.mark}, ${verdict.session}/${verdict.order}`,
  );

// ---------------------------------------------------------------------------------------
// The works and their frames.

const works = { airlock: handle(), screens2049: handle(), screens1982: handle() };
const antibodyPage = "https://antibody.tv/works/blade-runner-2099/";
const stashPage = "https://www.stashmedia.tv/iridescent-airlock-antibody-opens-blade-runner-2099-series/";
const youtube = "https://www.youtube.com/watch?v=oqnQA60b9Q8";
const cutAt = "https://antibody.tv/wp-content/uploads/2026/11/BUL108_MT_TXTLESS_260621_1.mp4";
const onPage = ["002", "003", "004", "005", "010", "011", "012", "015", "016", "018", "022", "023", "025", "027", "028", "029", "031"];
const unlisted = ["101", "106", "107", "108", "109", "113", "114", "117", "119", "120", "121", "124", "126", "130", "132", "133", "134"];
const notCopied = "Not licensed for reuse: copyrighted, kept privately for study.";

type Frame = { file: string; page: string; image: string; why: string; unsure?: string };
const airlockFrames: Frame[] = [
  ...onPage.map((n) => ({ file: `airlock-${n}.jpg`, page: antibodyPage, image: `https://antibody.tv/wp-content/uploads/2026/11/BladeRunner2099_MainTitle_Antibody_${n}-scaled.jpg`, why: `Antibody's still _${n}, one of the seventeen its page shows; the numbering taken as the running order.` })),
  ...unlisted.map((n) => ({ file: `airlock-${n}.jpg`, page: antibodyPage, image: `https://antibody.tv/wp-content/uploads/2026/11/BladeRunner2099_MainTitle_Antibody_0${n.slice(1)}-scaled.jpg`, why: `Antibody's still _0${n.slice(1)}, uploaded beside the page's but not shown on it; the numbering taken as the running order.` })),
  { file: "airlock-135.jpg", page: stashPage, image: "https://www.stashmedia.tv/wp-content/uploads/Blade-Runner-2099-Series-titles-by-Antibody-STASH-MAGAZINE5.jpg", why: "The one frame of Stash's article not among Antibody's stills: bubbles and cells out of focus.", unsure: "Which of Stash's images it was taken from was not recorded; its faint figures at the left match Stash's fifth, described as vertical bands with faint pixelated text, rather than its seventh." },
  ...["1", "2", "3"].map((n, i) => ({ file: `airlock-13${5 + Number(n)}.jpg`, page: youtube, image: `https://i.ytimg.com/vi/oqnQA60b9Q8/maxres${n}.jpg`, why: `YouTube's own thumbnail of Antibody's credited cut, taken at about ${[25, 50, 75][i]}% of its running time, cropped of its letterbox: an anchor for the running order, and the credits' register.` })),
  { file: "airlock-stash8-slats.jpg", page: stashPage, image: "https://www.stashmedia.tv/wp-content/uploads/Blade-Runner-2099-Series-titles-by-Antibody-STASH-MAGAZINE8.jpg", why: "Stash's eighth image, the same frame as airlock-120 at a larger size: bands of amber and white, footage seen through slats." },
];
const frames2049 = ["B_00028", "B_00030", "D_00036a", "D_00038", "DecAp_00072", "KSP_0001", "KSP_0005", "LJO_00019a", "M_00031", "M_00034", "WSp_00064"].map((n) => ({
  file: `2049-${n}.jpg`,
  page: "https://territorystudio.com/project/blade-runner-2049/",
  image: `https://territorystudio.com/wp-content/uploads/2018/${n.startsWith("KSP") ? "09" : "08"}/TerritoryStudio_BR_${n}.jpg`,
  why: "A screen Territory Studio made for Blade Runner 2049, gathered by Session 41 beside Airlock and demoted in Session 42: the author holds the films' screens no measure.",
}));
const frames1982 = [
  { file: "1982-esper-Blade-Runner-mismatched-numbers.png", page: "https://scifiinterfaces.com/2020/04/29/deckards-photo-inspector/", image: "https://scifiinterfaces.com/wp-content/uploads/2020/04/Blade-Runner-mismatched-numbers.png", why: "Deckard's photo inspector, the Esper, its grid's numbers mismatched, as scifiinterfaces reviews it." },
  { file: "1982-esper-Blade-Runner-zhora-found.png", page: "https://scifiinterfaces.com/2020/04/29/deckards-photo-inspector/", image: "https://scifiinterfaces.com/wp-content/uploads/2020/04/Blade-Runner-zhora-found.png", why: "The Esper's enhancement finding Zhora, as scifiinterfaces reviews it." },
  { file: "1982-vk-Blade-Runner-Leons-eyes.png", page: "https://scifiinterfaces.com/2019/12/10/8-reasons-the-voight-kampff-machine-is-shit-and-a-redesign-to-fix-it/", image: "https://scifiinterfaces.com/wp-content/uploads/2021/06/Blade-Runner-Leons-eyes.png", why: "The Voight-Kampff machine's screen on Leon's eye, as scifiinterfaces reviews it." },
].map((f) => ({ ...f, why: `${f.why} Gathered by Session 41 and demoted in Session 42 with the 2049 screens.` }));

// ---------------------------------------------------------------------------------------
// The grammar of Airlock, as prose: its findings cite the frames, each citation a link to
// the frame's reference.

const frameIds = new Map<string, string>();
const referenceIds = new Map<string, string>();
for (const f of [...airlockFrames, ...frames2049, ...frames1982]) referenceIds.set(f.file, handle());
for (const f of airlockFrames) frameIds.set(f.file.replace(/\.jpg$/, ""), referenceIds.get(f.file)!);

const grammar = readFileSync(join(here, "reference/grammar.md"), "utf8")
  // What has changed since it was written: the textless cut was downloaded.
  .replace("It was not downloaded. It is the way to verify §6.", "It has since been downloaded for private study, beside the stills, with a frame every three seconds (`video/t-01` to `t-24`): the way to verify §6.");

// A frame cited in the notes, as `-005` or `-120`, its link; ranges keep their dash.
function runsOf(text: string): Run[] {
  const out: Run[] = [];
  let at = 0;
  for (const match of text.matchAll(/`-(\d{3})`/g)) {
    const name = `airlock-${match[1]}`;
    const id = frameIds.get(name);
    if (!id) continue;
    out.push(text.slice(at, match.index));
    out.push(held(put("link", { text: [name], leads: ref(id) })));
    at = match.index! + match[0].length;
  }
  out.push(text.slice(at));
  return out.filter((run) => run !== "");
}
const paragraph = (text: string) => put("paragraph", { text: runsOf(text) });

// A run of markdown lines as the prose a brief holds: paragraphs, and lists of items with
// lists nested beneath them.
function proseOf(lines: string[]): string[] {
  const flow: string[] = [];
  let i = 0;
  const depth = (line: string) => line.match(/^ */)![0].length;
  const isItem = (line: string) => /^\s*(-|\d+\.)\s/.test(line);
  function list(at: number): string {
    const items: string[] = [];
    while (i < lines.length && isItem(lines[i]!) && depth(lines[i]!) === at) {
      const text = lines[i]!.replace(/^\s*(-|\d+\.)\s+/, "");
      i++;
      const nested = i < lines.length && isItem(lines[i]!) && depth(lines[i]!) > at ? list(depth(lines[i]!)) : undefined;
      items.push(put("item", { text: runsOf(text), ...(nested ? { list: held(nested) } : {}) }));
    }
    return put("list", { items: items.map(held) });
  }
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) i++;
    else if (isItem(line)) flow.push(list(depth(line)));
    else {
      flow.push(paragraph(line.trim()));
      i++;
    }
  }
  return flow;
}

const sections = grammar.split(/^## /m);
const [opening, ...parts] = sections;
const briefOf = (name: string, lines: string[], partIds: string[] = []) =>
  put("brief", { prose: proseOf(lines).map(held), parts: partIds.map(held) }, name);
const partIds = parts.map((part) => {
  const [title, ...rest] = part.split("\n");
  return briefOf(title!.trim(), rest);
});
const openingLines = opening!.split("\n").filter((line) => !line.startsWith("# "));
const study = briefOf("The grammar of Airlock", openingLines, partIds);

// ---------------------------------------------------------------------------------------
// The references, and the takes.

const commons: Record<string, { licence: string | null; artist: string | null }> = JSON.parse(
  readFileSync(join(import.meta.dir, "references.commons.json"), "utf8"),
);
const plain = (html: string | null) => (html ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
type Candidate = { file: string; field: string; work: string; artist: string; source_page: string; image_url: string; why: string };
const candidates: Candidate[] = JSON.parse(readFileSync(join(here, "reference/candidates/sources.json"), "utf8"));

const born: Holon[] = [];
const reference = (id: string, body: Record<string, unknown>) =>
  born.push({ id, instance: [typeIds.reference], name: String(body.file), body });

const verdictsFor = (file: string) => verdictsOf.get(file) ?? [];
for (const f of airlockFrames)
  reference(referenceIds.get(f.file)!, { file: f.file, work: "Blade Runner 2099 main title", maker: "Antibody", field: "a frame of the measure", page: f.page, image: f.image, licence: notCopied, why: f.why, of: ref(works.airlock), ...(f.unsure ? { unsure: f.unsure } : {}) });
for (const f of frames2049)
  reference(referenceIds.get(f.file)!, { file: f.file, work: "Blade Runner 2049 screen graphics", maker: "Territory Studio", field: "a frame of a film's screens", page: f.page, image: f.image, licence: notCopied, why: f.why, of: ref(works.screens2049) });
for (const f of frames1982)
  reference(referenceIds.get(f.file)!, { file: f.file, work: "Blade Runner (1982) screen graphics", maker: "the film's makers, as reviewed by scifiinterfaces.com", field: "a frame of a film's screens", page: f.page, image: f.image, licence: notCopied, why: f.why, of: ref(works.screens1982) });

// The candidates, in the order the board showed them to the author.
const board = readFileSync(join(here, "reference/candidates.html"), "utf8");
const shown = [...board.matchAll(/data-id="candidates\/([^"]+)"/g)].map((m) => m[1]!);
const ordered = [...candidates].sort((a, b) => shown.indexOf(a.file) - shown.indexOf(b.file));
if (shown.length !== candidates.length || ordered.some((x) => !shown.includes(x.file))) problems.push(`the board shows ${shown.length} candidates, sources.json holds ${candidates.length}`);
const candidateIds = ordered.map((x) => {
  const id = handle();
  const found = commons[x.file];
  const photographer = plain(found?.artist ?? null);
  const fromCommons = x.source_page.includes("commons.wikimedia.org");
  const maker = fromCommons && /Wikimedia Commons contributor/.test(x.artist) ? x.artist.replace(/Wikimedia Commons contributor/, photographer || "unnamed").replace(/^unnamed \((.*)\)$/, "$1") : x.artist;
  const licence = fromCommons
    ? `${found?.licence ?? "not stated"}, as Wikimedia Commons gives it${photographer ? `; the image by ${photographer}` : ""}.`
    : notCopied;
  const verdicts = verdictsFor(x.file);
  if (verdicts.length > 1) problems.push(`${x.file} has ${verdicts.length} verdicts`);
  reference(id, {
    file: x.file,
    work: x.work,
    maker,
    field: x.field,
    page: x.source_page,
    image: x.image_url,
    licence,
    why: x.why,
    ...(verdicts[0] ? { verdict: held(verdictHolon(verdicts[0])) } : {}),
  });
  return id;
});
for (const file of verdictsOf.keys()) if (!candidates.some((x) => x.file === file)) problems.push(`a verdict names ${file}, which is no candidate`);

type Take = { file: string; source: string; licence: string; author: string; seconds: number; seen: string; heard: string };
const takes: Take[] = JSON.parse(readFileSync(join(here, "takes/manifest.json"), "utf8"));
const takeIds = takes.map((t) => {
  const id = handle();
  born.push({ id, instance: [typeIds.take], name: t.file, body: { file: t.file, source: t.source, licence: t.licence, author: t.author, seconds: t.seconds, seen: t.seen, heard: t.heard } });
  return id;
});

// The works, as wholes.
born.push(
  {
    id: works.airlock,
    instance: [typeIds.work],
    name: "Blade Runner 2099's main title",
    body: {
      makers: ["Antibody", "Patrick Clair, creative director", "Raoul Marks, creative lead", "Leopold Ross, music"],
      pages: [antibodyPage, stashPage, youtube, "https://vimeo.com/1249897098"],
      cut: cutAt,
      stands: "The measure: the main title of Blade Runner 2099, which its makers call a chemical iridescent airlock. Its quality alone is the instrument's measure, and assembling an interface in that quality is the instrument's own to invent.",
      frames: "airlock-0NN, the seventeen stills Antibody's page shows, by Antibody's numbers; airlock-1NN, its unlisted uploads _001 to _034 beyond them, 1NN for _0NN; airlock-135 from Stash; airlock-136 to -138, YouTube's thumbnails of the credited cut; airlock-stash8-slats, Stash's larger -120; and the textless cut itself, video/airlock-textless.mp4, with a frame every three seconds, video/t-01 to t-24.",
      verdicts: airlockVerdicts.map((v) => held(verdictHolon(v))),
      study: held(study),
    },
  },
  {
    id: works.screens2049,
    instance: [typeIds.work],
    name: "Blade Runner 2049's screens",
    body: {
      makers: ["Territory Studio"],
      pages: ["https://territorystudio.com/project/blade-runner-2049/"],
      stands: "No measure: gathered beside Airlock in Session 41, demoted at the author's word in Session 42.",
      frames: "2049-*, eleven of the screens on Territory Studio's page, each by Territory's own file name.",
      verdicts: screensVerdicts.map((v) => held(verdictHolon(v))),
    },
  },
  {
    id: works.screens1982,
    instance: [typeIds.work],
    name: "Blade Runner's screens (1982)",
    body: {
      makers: ["the film's makers", "reviewed by Christopher Noessel, scifiinterfaces.com"],
      pages: ["https://scifiinterfaces.com/category/blade-runner-1982/"],
      stands: "No measure: gathered in Session 41 and demoted with the 2049 screens in Session 42; the author gave no verdict of his own on them.",
      frames: "1982-*, three screens as scifiinterfaces.com reviews them, by its own file names.",
    },
  },
);

const referencesId = handle();
// The author's own types: authorsField lists the wiki's holons first, and the wiki has its own.
const authorTypes = (await import("../../stores.ts").then((m) => m.holonsHere("author"))).author!.find((h) => h.name === "types" && Array.isArray(h.body.holds) && !h.mould)! as Holon;
const authorRoot = holons.find((h) => h.name === "author" && Array.isArray(h.body.contents) && h.instance[0] === fieldTypes.store)!;
born.push({
  id: referencesId,
  instance: [typeIds.references],
  name: "References",
  body: {
    for: "The body sounding, the instrument a guitarist's neck plays: what it is measured against, what was gathered to widen its taste, and the players it is tried on.",
    kept: "instruments/sounding/reference/ and instruments/sounding/takes/, beside the instrument, ignored by git.",
    asked: [ref(utterance(42, 29).id)],
    judged: ref(forty[42].id),
    works: [works.airlock, works.screens2049, works.screens1982].map(held),
    references: [...airlockFrames, ...frames2049, ...frames1982].map((f) => held(referenceIds.get(f.file)!)).concat(candidateIds.map(held)),
    takes: takeIds.map(held),
  },
});

const changed: Holon[] = [
  { ...authorTypes, body: { ...authorTypes.body, holds: [...authorTypes.body.holds, ...Object.values(typeIds).map(held)] } },
  { ...authorRoot, body: { ...authorRoot.body, contents: [...authorRoot.body.contents, held(referencesId)] } },
];
const all = [...changed, ...typeHolons, ...writer.born, ...born];
typeNamed(fieldTypes, "brief");

const marks = [...verdictsOf.values()].flat().reduce<Record<string, number>>((n, v) => ({ ...n, [v.mark]: (n[v.mark] ?? 0) + 1 }), {});
console.log({
  into,
  holons: all.length,
  references: referenceIds.size + candidateIds.length,
  candidatesJudged: [...verdictsOf.keys()].length,
  passages: new Set([...verdictsOf.values()].flat()).size,
  marks,
  unsure: [...verdictsOf].filter(([, v]) => v.some((x) => x.unsure)).map(([file]) => file),
  takes: takeIds.length,
  problems,
});
if (problems.length) process.exit(1);

// Written again, as first committed. The first commit found the wiki's types where the
// author's were meant, as authorsField lists the wiki's holons before the author's, so its
// five types were held by the wiki's: here they are made again in the author's, everything
// typed by them typed by the new, and the wiki's let go. And each verdict's words are made
// one text, so they read where a verdict is read, the verdict named by its mark and where it
// was said.
if (process.argv[2] === "again") {
  const { author, wiki } = await import("../../stores.ts").then((m) => m.holonsHere("author", "wiki"));
  const ours = new Set(typeHolons.map((t) => t.name));
  const wikiTypes = (wiki! as Holon[]).find((h) => h.name === "types" && Array.isArray(h.body.holds) && !h.mould)!;
  const ownTypes = (author! as Holon[]).find((h) => h.name === "types" && Array.isArray(h.body.holds) && !h.mould)!;
  const misplaced = (wiki! as Holon[]).filter((h) => h.mould && ours.has(h.name!) && (wikiTypes.body.holds as { $ref: string }[]).some(({ $ref }) => $ref === h.id));
  const moved = new Map(misplaced.map((h) => [h.id, typeHolons.find((t) => t.name === h.name)!.id]));
  const verdictType = typeIds.verdict;
  const retyped = (author! as Holon[])
    .filter((h) => moved.has(h.instance[0]!))
    .map((h) => {
      const instance = h.instance.map((id) => moved.get(id) ?? id);
      if (instance[0] !== verdictType || typeof h.body.said === "string") return { ...h, instance };
      const [session, order] = String(h.body.cited).split("/").map(Number) as [41 | 42, number];
      const said = wordsOf({ session, order, mark: h.body.mark, said: h.body.said });
      return { ...h, instance, name: `${h.body.mark}, ${session}/${order}`, body: { ...h.body, said } };
    });
  const missing = [...ours].filter((name) => !misplaced.some((h) => h.name === name));
  if (missing.length) throw new Error(`not found among the wiki's types: ${missing.join(", ")}`);
  const done = await commitOf({
    into,
    says: "References' five types made again in the author's types, where they were meant, and those first written into the wiki's let go, everything they typed typed by the new; each verdict's words one text, so they read where a verdict is read, an ellipsis where they do not run on, and each verdict named by its mark and where it was said",
    gone: misplaced.map((h) => h.id),
    holons: [
      { ...wikiTypes, body: { ...wikiTypes.body, holds: (wikiTypes.body.holds as { $ref: string }[]).filter(({ $ref }) => !moved.has($ref)) } },
      { ...ownTypes, body: { ...ownTypes.body, holds: [...ownTypes.body.holds, ...typeHolons.map((t) => held(t.id))] } },
      ...typeHolons,
      ...retyped,
    ],
  } as never);
  console.log({ moved: misplaced.map((h) => h.name), retyped: retyped.length, landed: done.landed });
}

// The measure named as the other works are, as its main title, so it is not taken for the
// wiki's brief Airlock, which the name first given shared.
if (process.argv[2] === "name") {
  const { author } = await import("../../stores.ts").then((m) => m.holonsHere("author"));
  const work = (author! as Holon[]).find((h) => h.name === "Airlock" && h.instance[0] && author!.find((t) => t.id === h.instance[0])?.name === "work")!;
  const done = await commitOf({ into, says: "The measure among References named as the other works are, Blade Runner 2099's main title, so it is not taken for the wiki's brief Airlock", holons: [{ ...work, name: "Blade Runner 2099's main title" }] } as never);
  console.log(done.landed);
}

if (process.argv[2] === "commit") {
  const done = await commitOf({
    into,
    says: "References: the body sounding's references and the author's verdicts on them, kept by what identifies, credits and judges them, never by a copy; Airlock the measure, with its grammar; the 2049 and 1982 screens demoted; the 86 candidates, the author's words on them from 42/33; and the 22 takes of real players",
    holons: all,
  } as never);
  console.log(done.landed);
}
process.exit(0);
