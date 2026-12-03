# Code in glass, epoch three: the floor, and the same trait arising twice

I began where the critic found ground: draw the declaration through time first, then spend the heart on what crosses sessions and branches. All scripts are in `scratchpad/epoch3/`; every number below comes from them.

## The floor, drawn and holding alone

`.claude/git-integration/moodboard/floor.html` (with `floor.js` and `floor.css`; data in `field3.js`, written by `epoch3/extract3.ts`).

**The data.** Every commit on every branch that changes TypeScript and is not a merge: 341 commits. For each, each top-level declaration it changed, compared by name against its first parent. Each version is kept whole and split three ways:

- **words**: its leading comment;
- **signature**: up to the body, or for a const, up to its value; a type is all signature;
- **body**: the rest.

That gives 6,277 declarations through time and 6,408 distinct versions. A declaration gone from one file and born in another in the same commit is marked moved. At HEAD there are 165 files and 1,397 declarations, and each name in each file is resolved through its own declarations and its relative imports.

**What it does:**

- It opens on a declaration in its file at HEAD. The gutter counts each declaration's versions on this line.
- **Go to definition and back.** Every resolved name is pressable and goes to its definition; `[` and `]` (or alt-arrows) go back and forward.
- **A declaration through time.** The right pane shows its signature at HEAD, what it uses and what uses it, and its versions newest first. Each version expands in place:
  - as a diff in parts (words, signature, body), with what changed inside a line marked;
  - or, on `v`, as it was, with its names still pressable.
- Versions on other branches that never reached this line are listed below.
- **A commit.** `o` or Enter opens one, read as its declarations' diffs, grouped as:
  - signature changed, "what its users see by type";
  - body only, "its users still compile; what they get may differ" (I took the critic's lesson about reach into the floor's own wording);
  - words only; born; moved; removed.
- A long change folds. Only the commit subject's first clause is a heading; the rest is clamped to three lines.
- **Find** on `/`: declarations at HEAD and gone from it, files, and commits by sha or words.
- **Keys:** Tab moves between panes; j and k move within one; Enter opens.

**Looked at:** in the browser pane at 1440 px and at 375 px, where it has no sideways scroll. I checked:

- `site/host.ts#host`: 10 versions, with its signature change marked inside the line (`programs = {},`);
- the commit ca334ab2: "19 declarations in 6 files: 2 signature changed, 2 body only, 5 born, 10 moved";
- find "derivedId";
- go to `alphabet` and back.

**What the floor does not do:**

- Names in past versions resolve through HEAD's imports, not their own.
- Uses are by identifier, so calls made by name (natives, components) are missed.
- Members of a class are not separate holons.
- There is no blame by line and no working-tree changes.

## Crafts carried

**Phylogeny and stemmatics.** A phylogenist tells homology (shared descent) from homoplasy: the same trait arising independently on lines that did not share it. A stemmatist, reading manuscripts, tells a copy from a convergence by whether the texts agree in reading, and that includes agreeing in error.

Carried over: two declarations of one name are independent when neither birth is an ancestor of the other and their common ancestor held neither. Being independent, they may be:

- copies (the same text);
- convergent (one role, written apart);
- divergent readings (one role, different meaning);
- homonyms (one name, two things).

**Stratigraphy.** An unconformity is time missing between layers. Carried over: a declaration still stands as it was last written, while something it uses has had its signature changed beneath it since.

**The editor's cut.** What was left out shapes what remains. Carried over: the takes of a declaration on branches that never reached main.

---

## Heart 1: Twins, the same trait arising on lines that did not share it (chosen)

**The move.** A declaration says where else it was born apart from it: on which live line, when, from which common ancestor that held neither, in whose words, and whether the two read alike.

**Measured over the whole field.**

| What | Count |
|---|---|
| Births across all 19 branches (not moves) | 4,165, under 2,283 names |
| Same-name pairs of births, all branches | 6,602 |
| Independent by ancestry | 547 |
| Outside tests and default exports | 230 |
| After removing identical copies at the same path (cherry-picks and rebases) | 48 pairs, 22 names |

On the 13 lines alive since 2026-11-28, plus main (`heart3.ts`):

- **name:** 520 same-name pairs checked, 18 independent and not copies.
- **kin:** 1 pair, found through a copied constant.
- **stood:** 80,225 comparisons, 7 alike at 85% or more of tokens to a function that already stood where the line left main.

That is 26 pairs. Each is checked by `verify.ts`: the common ancestor holds neither side, or for stood, holds the one that stood. **26 of 26 are true.** Body likeness alone finds almost nothing new: of 1,839 births with substantial bodies, 296 pairs are 75% alike, and only 1 of those is independent under different names (`isRef` and `isElsewhere`).

**What the pairs are, by my reading** (marked "read, not derived" in the sketch). 13 of the 26 are one thing written twice, and 13 are homonyms (`most`, `Frame`, `holonAt`, `patience`, …). The 13:

- **`derivedId`** in `stores/ids.ts`, on `stores/acts-as-holons` (5c714b0e) and on this branch (4d2a71ce), from common ancestor 30a9d0aa. Run on 1,000 random hashes, **they agree on 0**: one takes the hash's top 74 of 76 bits, the other the bottom 74. This is a divergent reading, not a duplicate.
- **`birthOf`** (`recreate/reading-at-depth`, `components/gl/figure.ts`) and **`bornOf`** (`components/estate`, `estate.tsx`). Both decode a holon's birth moment from its id, each with its own copy of `alphabet`, while `stores/ids.ts` holds the same reading as its private `decode`.
- **`knob` and `arc`**: on `parameters/knob-and-being` (`knob.tsx`, 11-28) and on main (`field.tsx`, 11-29).
- **`vertex`**: the full-canvas triangle of two WebGL renderers, `chassis/gl/gl.ts` (`reading-at-depth`) and `renderers/webgl/run.ts` (Session 39).
- **This branch's own `decoded`**, 96% alike to `linesOf`, which already stood unexported in 4 files: `stores.ts`, `stores/buffer/buffer.ts`, `integrations/location/location.ts` and `integrations/document/document.ts`.
- **`pointed`** (89% alike to `ref`), **`isRef`** (`isRefValue`) and **`saidAt`** (`holonRead`).

**The first minute.**

- **The agent.** It is the session on `stores/acts-as-holons`, before it merges, or this git session. It reads `derivedId` and is told: "Also born as derivedId in stores/ids.ts on stores/acts-as-holons, 2026-12-01, apart from this one: their common ancestor 30a9d0aa held neither." Pressing "run both" gives: "they agree on 0. … Whichever of the two is kept at a merge, every id the other derives changes." A text merge would show a conflict of lines; this shows a conflict of meaning. Before writing `decoded`, the same agent would have been told that `linesOf` stood in 4 files.
- **The author.** He presses `t` and sees his live lines as strands leaving main, each pair a transfer between them, with gold for one thing written twice. Three of his sessions each wrote the id reading that `stores/ids.ts` keeps private. Two of them built a WebGL vertex stage. The knob was drawn twice. He sees what to decide: which `derivedId` stands, and whether `ids.ts` exports `decode`.
- **The craftsman.** He sees two signatures diffed side by side, `(hex: string): string` against `(hash: string, ms?: number)`, and the probe's verdict. He would want this at the moment of typing `function derivedId(`, not at the merge.

**What each mark states.**

- A gold left rule on a twin: it was born elsewhere, apart.
- The tag: this session's reading, never derived.
- A percentage: shared tokens.
- "common ancestor X held neither": checked.
- "run both": computed in the page, now.
- In a commit: a bar of its births that were written elsewhere too.
- In the log: ⇄.
- On the strands: a line per live branch, time running down, a pair drawn as a transfer between two birth levels.

**Relations.** Birth, ancestry (`ancestors` already exists in git's store), common ancestor, the line a commit is on, a branch to the session record naming it (7 of 13 live lines, by prose), a file to the Knowledge paragraph naming it (`stores/ids.ts` to the Git brief's 19/23), and twin to twin.

**Ontology.**

- **A declaration** is a holon in git's store. Its id is derived from `path#name`, as a file's is from its path.
- **A version** is a holon whose id is derived from the hash of its kind, words, signature and body. It holds those three parts, and its commit.
- **These are projected, never stored**, as `tree` is: `declarations` at HEAD, and `versions(d)` read from history only when asked.
- **Functions in glass's language** over these:
  - `born(d)`, its first version's commit;
  - `apart(x, y)` = `!ancestors(born(x)).has(born(y)) and !ancestors(born(y)).has(born(x))`;
  - `twins(d)` = `find(?o, [?o, "name", d.name]) | filter(o => o != d and apart(o, d))`, together with kin through copies and stood against `base(line)`.
- **What must be captured, not inferred:** the session that ran on a branch, kept as a reference (`session.branch`), not as prose; today 7 of 13 live lines are named only in prose.

**Prior art, searched.**

- **Duplicate work across forks:**
  - Ren, Zhou, Kästner and Wąsowski, "Identifying Redundancies in Fork-based Development", SANER 2019 (https://par.nsf.gov/biblio/10109925). It predicts duplicate changes from clues across forks, at 57–83% precision.
  - Zhou's thesis, *Improving Collaboration Efficiency in Fork-based Development* (https://www.eecg.utoronto.ca/~shuruiz/paper/PhDThesis-ShuruiZhou.pdf).
- **Agents reinventing what exists:**
  - Huang et al., "More Code, Less Reuse", MSR 2026 (https://arxiv.org/abs/2601.21276), on semantic clones by embeddings.
  - dupehound (https://docs.rs/dupehound), AST clone detection served to agents over MCP.
  - Kent Beck on copy/paste detection for augmented coding (https://www.kentbeck.com/summaries/augmented-coding-copypaste-detector/).
- **Code as phylogeny:** DiffTree, Microsoft Research TR-2005-109 (https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr-2005-109.pdf).
- **Homoplasy in genomes:** HomoplasyFinder (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6412054/).
- **Structured merge of declarations:** SemanticMerge; and add/add conflicts in git (https://lore.kernel.ime.usp.br/git/1020FC45-71F8-44AD-AF5A-BBC98AFC6C84@gmail.com/t/).
- From the spirit's own list: Palantír, Crystal and GitLive.

**What remains new after the search.** Twins are not new as detection. What remains:

1. Independence is established by ancestry at declaration fidelity, across live agent branches, before any pull request exists, and it is stated as a checked sentence, not a predicted score.
2. Agreement is told from likeness, by running both versions where they are pure: the stemmatist's copy, convergence and divergent reading.
3. Each birth is joined to its session's words and to the Knowledge paragraph that names its file, in the same field.

The third is glass's alone. The first two any repository could do, and none I found does.

**Scores I would give it, to be argued with:** novelty 5, information 7, usefulness 7 for glass today.

---

## Heart 2: Unconformity, code standing on ground that moved beneath it

**The craft.** Stratigraphy: time missing between layers.

**The move.** A declaration says which of the declarations it uses had their signatures changed after it was last written, by which commit and session, and so what its writer never saw.

**Measured** (`strata3.ts`): **103 of 1,208** HEAD declarations outside tests with a version on this line, median 1 and 90th percentile 1. Most of the examples are inside one file: a default export over its component, `Completer` over `completer`. TypeScript already makes such ground fit by type. The interesting few cross sessions, such as three `marked` declarations in `author/` (last written 11-11) standing on a `markedWriter` whose signature changed since.

**First minute.**

- **The agent** is told "written 11-11 against markedWriter as it was; its signature changed since, in a later commit".
- **The author** sees which sessions' work rests on what others changed.
- **The craftsman** shrugs, because the compiler checked it.

**Ontology:** `uses(d)`, `last(d)`, and `since(d) = uses(d) | filter(u => changedSig(u) after last(d))`.

**Prior art:** the API-evolution and breaking-change literature:

- the systematic review at https://arxiv.org/pdf/2605.24397;
- Bridge (https://arxiv.org/pdf/2608.30497);
- "Detecting Missing Method Calls as Violations of the Majority Rule" (https://arxiv.org/pdf/1306.0762).

What is left is only the session's name on the moved layer.

**Scores:** novelty 3, information 3, usefulness 3.

## Heart 3: The takes, what was cut shaping what stands

**The craft.** The editor's cut.

**The move.** A declaration lists its takes on lines that never reached main, each with its session's words, beside the version that stands. When a session is about to write a name, it is told that the name was written and cut before, and why.

**Measured:** **517 declarations** were born on lines that neither main nor HEAD holds:

- `claude/engine-programs-4b8478`: 112
- `components/estate`: 92
- `body/sounding`: 77
- the two `backup/wysiwyg-*` lines: 65 and 62
- `recreate/reading-at-depth`: 51
- `stores/acts-as-holons`: 33
- `parameters/knob-and-being`: 25

518 names were cut on this line and born again later, but nearly all of them are the November 1–3 rewrite moving `ui/` and `src/` across commits. That is noise unless moves across commits are traced first.

**First minute.**

- **The agent** changing `site/host.ts#host` sees its take on `engine-programs`.
- **The author** sees how much of his sessions' work waits outside main.
- **The craftsman** recognises GitLive.

**Ontology:** `takes(d) = versions(d) | filter(v => !ancestors(head).has(v.commit))`. The floor already shows this, as "on other branches, not on this line".

**Prior art:** GitLive, Palantír and Crystal. What is left is the session's words.

**Scores:** novelty 3, information 5, usefulness 5. Its useful part is now in the floor.

---

## Chosen: Twins, drawn on the floor

`.claude/git-integration/moodboard/sketch3.html`. It is the floor unchanged, with `heart3.js` (written by `epoch3/heart3.ts` and `buildheart.ts`) and `heart3-ui.js` laid on it through the floor's own extension points. Nothing in `floor.js` knows of twins.

It opens on `stores/ids.ts#derivedId`. Its parts:

- The declaration pane names the twin, states the checked sentence, and opens both births' words, Knowledge on the file, and the twins diffed in parts (words, signature, body).
- "run both" evaluates both `derivedId`s in the page. Their TypeScript was stripped of types at build by Bun's transpiler, and they are run on 1,000 random hashes.
- A commit (4d2a71ce) carries a bar: `pointed ⇄ ref`, `decoded ⇄ decoded`, `fields ⇄ fields`, `derivedId ⇄ derivedId`. Homonyms are dimmed.
- `t` opens the Twins tab: the strands, and the 26 pairs grouped by how they were found.

I looked at all of this at 1440 px and 375 px.

**How WebGL breathes the same definition.** `strandMarks()` is the one definition: strands, where each leaves main, birth dots, and transfers. The DOM draws it as SVG, which can be pressed, hovered and read. WebGL draws the very same marks, in a canvas beneath, as points of light summed additively on black (`blendFunc(ONE, ONE)`):

- a pair read as one thing written twice glows and breathes slowly along its transfer;
- a homonym barely lights.

So form holds in the DOM while colour moves in light, and the light states only one thing: where two lines wrote one thing. This small part is drawn in WebGL in the sketch, under the Twins tab.

At glass's scale, the same definition would be a component whose realization gives marks as plain data, as `chassis/gl` gives a frame. The DOM renderer would lay out the marks, and the WebGL renderer would print the light. Twins would brighten as a session types a name its sibling already wrote.

## What I found missing in myself

- **A reader of meaning beyond names and tokens.** I told one thing written twice from homonyms by reading, 26 times. Nothing in me derives a role. The probe works only for pure functions over in-file constants.
- **Moves across commits.** My extract marks a move only within one commit, so the rewrite of early November reads as 518 deaths and rebirths. A historian's first tool, tracing an identity across a rename, is missing.
- **The session as a captured fact.** I joined lines to sessions through prose (7 of 13). The spirit says capture beats inference, yet I had nothing to capture with.
- **A craft for knowing when I have chosen too early.** Twins came from the critic's best fact, and I measured to confirm it, not to overturn it. Hearts 2 and 3 were measured honestly, but less hungrily.
- **The craftsman's keyboard.** Go to definition is by mouse; the keyboard reaches it only through find. There is no "references at the cursor", because there is no cursor.
