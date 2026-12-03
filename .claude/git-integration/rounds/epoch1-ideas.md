# Seeing code and its history in glass: three ideas

All three share one floor, the part that makes them respectable as an IDE: you press git on the start page, and every file opens as its syntax tree at declaration fidelity. A declaration is contracted to its name and kind, expands to its signature, and then to its text, using the estate's fidelity operation (39/54). Everything here has references, a log, and a diff. None of that floor is the idea. Each idea is the one thing laid over it that only the field can give.

What the field holds today, and what was probed: the git store's `commits` (592), `branches` (19), the `tree`, and the functions `ancestors`, `ahead` and `touching`. The author's store holds forty-odd sessions, each with every utterance. Knowledge has 1,215 citations of the form (n/m), each statement closing with Settled, Leaning, Proposed or Open, but only 33 code paths in backticks. The extract in `.claude/git-integration/moodboard/code.js` holds 1,397 declarations with their uses, and the last 220 commits mapped onto them. Three findings matter:

- **Commits can be joined to sessions.** Every session ends with a commit that keeps it ("Session 39 kept…"), so a commit belongs to the first keeping commit that descends from it. This held on eight of eight commits sampled across November; parallel sessions blur it at the edges.
- **The field's own code is already a syntax tree.** The chassis store's `draws` is held as `use`, `function` and `value` holons all the way down, while git sees only `chassis/.glass/blobs/<hash>`.
- **TypeScript names the field by address,** as Knowledge settled it should (2026-11-11). `site/page.ts` names `"@site:web"`, `renderers/dom/draw.ts` names the chassis's `picking`, and the site's blobs name `@chassis:pressed`, where older blobs named `@input:pressed`.

---

## 1. Ground: code lit by what stands behind it

**Heart.** In glass, a declaration reaches the author's own words that called it into being, together with the mark saying how settled those words are, through relations the field already holds. Pressing code therefore answers the one question no tool answers: may I change this, and against whose word?

**The first minute.** The task: change how strata compacts, perhaps letting the engine schedule it. The developer opens `stores/strata/compact.ts` and presses `compact`. Three kinds of thing light up beside it:

- **The author's word.** "i dont know if this is contractually the right thing to make the engine accountable for" (12/131), shown with the Knowledge statement that rests on it, "It compacts that index itself, out of the engine's way", which is marked *Settled at the utterances given*. Beneath it is 13/96, the author seeing no point in strata being stateless.
- **What was tried and let go.** Two commits on 2026-11-14 belong here. One made "Compaction … a program of its own: the compactor". The other, the same day, "brought back inside strata, and the compactor program let go".
- **An open gap.** One statement is lit as a gap rather than as ground: "A store compacts only after its own process offers to it".

So the developer learns, in under a minute, three things:

- The change they had in mind runs against a settled word.
- Its nearest variant was built and dropped the same day.
- The open place to work is the gap.

GitLens would have shown them only the commit subject.

**Information.** Each declaration is one line of its name. Its brightness is the strongest mark standing behind it: Settled is full, Leaning is softer, Proposed is faint, and Open is shown as a slow pulse. Declarations with nothing behind them are dark: code no one asked for. Hue is the session that last changed it, so age reads as colour.

Contracting a file, a directory or a store gives one band. The band's light is the share of its code at each mark, so the whole repository can be seen at once as firm ground and loose ground. That view also says where the author's review is owed: what stands only on Proposed is the sessions' own and unratified. He asked for exactly that, "the highlights that are important for me to be able to review it" (31/19).

The views answer each other in both directions:

- Press a quoted utterance, and every declaration it stands behind lights up, wherever in the tree they lie.
- Press a Settled statement, and you may see no code under it at all. Knowledge's "Settled …; not yet built" statements, such as the commit's read-set (16/60), become the work ahead, derived rather than kept as a list.

**Navigation.** You move by the relation "stands behind": declaration, to the commits that changed it, to the session that kept them, to that session's utterances, to the statements citing those utterances, and back down to every other declaration those words caused. Your neighbours are then the code made for the same reason, not the code stored in the same folder. The directory tree answers where a thing is kept, which a developer already knows. This relation answers why it is there, which they never do.

**Ontology.**

What it rests on:

- `@git:git/commits`
- the author's `types/session` and its utterances
- Knowledge's prose holons

What the git program would need to derive, as it derives files, with ids worked out from path and name:

- declarations of a file at a commit
- the declarations a commit changed

What would be functions in glass's language:

- `kept(commit)`: the first keeping commit among those whose `ancestors` hold it, and so the session.
- `cites(statement)`: its (n/m) read as references to utterances. Better still, written as references when a brief is kept.
- `mark(statement)`
- `behind(declaration)`
- `under(utterance)`

Each session holon should name its keeping commit, instead of leaving it to be found from the message.

**Drawing.** The definition of what is drawn is only this: lines of light whose intensity is the mark, and words set in light beside them. Nothing else carries meaning. The DOM draws it as text with weight and glow. WebGL breathes the same definition: Settled holds still, Proposed shimmers faintly, Open pulses at the pace of a breath. Pressing sends one pulse along the chain from the code to the words, so the eye follows the reason.

**Why it could not be made elsewhere.**

- **GitLens and Sourcegraph** end at the commit message. The reason lives in a chat transcript, if anywhere, and its settledness lives nowhere.
- **Glamorous Toolkit** could draw such a view if someone first built the data. That data is exactly what glass is: the author's words kept, cited, and marked in the same field as the code.

---

## 2. One tree across the line: the field's code and the files' code as one graph of uses

**Heart.** Glass already holds its own code as a syntax tree of holons, and TypeScript already names the field by address. Read TypeScript into the same shape, and a single graph of uses runs from a type in the field, through a function written in the language, into the renderer's TypeScript. Then the line where the field ends and the files begin can itself be seen and moved.

**The first minute.** The task: change what happens when a press lands on a reserved input. The developer presses the type `press` in the chassis store. Its users unfold:

- the chassis's `pressing`, a function in its store, written in the language
- `renderers/dom/start.ts`, whose comment and code hand the press to that function
- `renderers/dom/draw.ts`, which holds `picking` by id

The line between field and files is drawn as a change in light along that path. It shows the developer that the press crosses from code into the field at one place, and that the rest is the field's to change without touching TypeScript.

Pressing `pressing`'s history shows it holon by holon, read from strata, not as blob churn. Its git commit, "What a press changes the chassis's own, pressing, written in the language", is joined to it because the blob hashes git carries are strata's own content hashes. The site's blobs show `@input:pressed` becoming `@chassis:pressed` when the chassis took the input's archetypes (Session 35). An LSP sees none of this; git sees hashes.

**Information.**

- Every node is a declaration or a holon of the language. Its only visual difference is which side of the line it stands on, the field lit and the files cooler.
- An edge is a use.
- An address string in TypeScript is an edge into the field. A broken address is an edge into nothing, drawn as such.

Contracting by session shows the line moving over time: how much of what draws, presses and picks moved from TypeScript into the field since Session 35. That is the measure of glass compounding on itself, "the whole idea of doing the chassis in the field … really expands with potential and compounding" (37/17).

**Navigation.** You move by use and used-by, instance and type, and realized-by (a component's mould names the path it is realized by, 22/9), each across languages. These relations, not the directory tree, because the directory tree splits exactly what this joins: `chassis/` as a folder and `@chassis` as a store already share a name in the field today, without any stated relation between them.

**Ontology.**

What it rests on:

- the language's `use`, `function` and `value` holons
- the moulds' realized-by
- `@git:git/tree`

What the git program would need to derive:

- each TypeScript declaration as a holon with its uses
- every string that parses as an address, made a reference

What would be functions in the language: `uses`, `usedby`, and `line`. `line` is the edges whose ends lie on different sides.

**Drawing.** One field of nodes where position comes from use alone, settled once and held, while colour carries the side of the line. In WebGL the line itself is a soft boundary of light the graph rests across. When a function moves into the field, its node crosses that boundary, in the replay of history and live as it happens.

**Why it could not be made elsewhere.**

- **VS Code and Sourcegraph** index one language from files. They cannot see that a string is a reference, or that a store's blobs are functions.
- **Glamorous Toolkit** has one world, Pharo, and no line to show.
- **Unison** hashes definitions but has no field beside its code.

---

## 3. Who knew what: the reading beside the change

**Heart.** In glass a commit says what its maker had read (16/60, Settled), and navigation is already written as history steps (Session 28). So a developer's own reading, and every parallel session's changes, stand in the field, and a change can be shown against what its maker never saw.

**The first minute.** The task: amend `stores/strata/merge.ts`. The developer reads, edits, and before committing presses the change. It lights:

- **What the change touches,** and the users of what it touches. Each is bright where they read it at its current version and dark where they did not.
- **What the other live branches are changing on those same declarations.** This is `ahead(branch, main)` at declaration fidelity. Today, for example, `claude/engine-programs-4b8478` and this branch both change `stores.ts`, `site/page.ts` and `site/host.ts`. This branch's own brief says `stores.ts` "waits on how the engine runs programs, being designed beside it". That branch's newest commit says "The engine runs programs itself, the runner gone".

The developer learns two things before the conflict happens:

- The ground under them is moving, and on whose branch.
- Which of their assumptions rests on code they never opened.

The author runs sessions side by side as a habit, "Be mindful that there's other sessions working at the same time" (39/12), and Session 38 existed only to merge what they wrote apart.

**Information.**

- A declaration is lit by the reader's having read it.
- Its edge colour is each other branch changing it, one hue per branch.
- A change is a set of lit declarations.

The view answers the log too. A past commit carries its read-set and shows "made without having seen" where it did, so history says who knew what, as the commit was settled to.

**Navigation.** You move by touched-by-this-change, used-by, and changed-on-branch. You go from your change, to a branch, to that branch's session and its words, never through folders.

**Ontology.**

What it rests on: `ahead`, `ancestors`, the location's history, and the commit's read-set, which is Settled but not yet built.

What would be functions in the language: `read(session)` from the location's steps and the session's tool reads, `unseen(change)`, and `ahead` at declaration fidelity. Git commits of the past carry no read-set, so only what is made from now on carries it.

**Drawing.** Your reading is a trail of light that fades with versions, not with time: a declaration changed since you read it goes dark again. Other branches are coloured light falling onto the same lines from the side. In WebGL their light moves as their commits land.

**Why it could not be made elsewhere.**

- **No editor keeps what you read** as part of what you commit, and none treats an agent's reading and a person's alike.
- **GitLens** shows other branches only file by file, on request.

---

## Chosen: Ground

Ground is the simplest. Every piece of its data already exists: commits, sessions, utterances, and Knowledge's citations and marks. What it needs are joins, nearly all of them functions in the language, plus the declarations the extract already reads.

It compounds fastest for glass itself, for two readers:

- **Sessions.** Every session begins by reading Knowledge, and fails the author mostly by running ahead of what was agreed (10/76) or overruling his lean (12/11). `behind(declaration)` is the read a session should make before it touches code.
- **The author.** Code standing only on Proposed is the review he is owed.

It is information before beauty: the light is the mark, and nothing is drawn that does not state one.

Ideas 2 and 3 grow from it, not beside it. The graph of uses in idea 2 is what spreads one utterance's light to all the code it caused. The read-set in idea 3 is Ground's mark, made for each commit as it is made.

---

## What I lacked

**I had no eyes.** I conceived light on black without drawing or seeing any of it, and the author's critiques of the moodboards and the estate were above all things seen. I cannot tell whether Ground reads as ground or as glow.

**I mistook who the developer is.** I am written as a person twenty years inside codebases, but glass's code is written mostly by sessions and reviewed by its author. Only late did I see that the user is an agent before a change and the author reviewing after it. That cognition should stand in the spirit from its first line.

**I was one head with no critic.** The spirit claims to hear a critic it does not steer. None was present, and my ranking is my own reasoning, not a trial.

**I held a historian's bar only loosely.** The commit-to-session join was checked on eight commits, not on all 592. Parallel sessions blur it, and Ground's honesty depends on it.

**I have no craft of assembling an interface.** The spirit names this as its own to invent, but I carried no knowledge of what has failed before. Cards don't nest, dividing lines break headings, and expanding and navigating must differ (39/38, 39/44, 39/52). So I described views and did not compose them.
