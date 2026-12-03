# Seeing, navigating and changing code in glass: epoch two

I began from what the critic found to be ground, and I measured every link before ranking anything. Two of the links I hoped to stand on failed when measured, so they are reported first.

## What the field holds, measured

The scripts are in `scratchpad/epoch2/` (`measure.ts`, `names.ts`, `dom.ts`, `branches.ts`, `queue.ts`).

- **Commits.** There are 594 commits across all branches, and 345 of them change TypeScript.
- **Code written alongside a store.** Every store commit names the holons it wrote. Its `act.parts` points to a part blob that holds the written holons whole. I walked every git commit that moved a `.glass/head` through its chain of strata commits, and all of their blobs resolved: 0 were missing. But only **19 of 345** code commits also wrote Knowledge, and 70 wrote any store. In those 19, a commit wrote a median of 5 sections, rising to 392 at the 90th percentile. Sessions write their code in one commit and their Knowledge in another. *Dropped as a heart: "written in the same act" joins code to words in only 5.5% of commits.*
- **Joining code to words by name.**
  - Of 668 declarations that are unique, longer than four characters and outside tests, 78 are named in backticks in Knowledge's 724 paragraphs. Those 78 are named in a median of 1 paragraph, and 7 at the 90th percentile.
  - Of 1,216 utterances by the author, 3 name a code file and 26 name a distinctive declaration. The author speaks in concepts, never in code names.
  - 135 of the 594 commit subjects mention "the author" ("at the author's word that…"), but only 4 cite an utterance by its number.

  *Name joins are sparse. They are precise where they exist, which is not often.*
- **The syntax tree.** The extract finds 1,118 declarations outside tests, with 2,933 uses between them. 220 commits are mapped onto those declarations. A commit touches a median of 4 declarations in 2 files, and 28 declarations in 6 files at the 90th percentile.
- **Live branches.** 7 branches have commits not on `origin/main` and are recent.
  - **Overlap.** Of the 21 pairs, 13 share a file and 8 share a declaration. Taking the shared files out of the pairs that also share a declaration (`body/sounding` sits on `engine-programs`), they come down to 1 to 6 declarations each. For example, `engine-programs` and this branch share 3 files but only `site/host.ts#host` and `stores.ts#engineOver`.
  - **Session records.** Of 37 session records, 10 name the branch they ran on. 3 of the 7 live branches (`recreate/reading-at-depth`, `parameters/knob-and-being`, `components/estate`) are named by a record. `body/sounding` is named by its keeping commit, "Session 41 kept". The other 3 belong to sessions still running.

---

## 1. Where code lives (chosen)

**Heart.** Glass holds a use where it is consumed and refers to what is shared (Session 18). Read TypeScript by that same rule and the code gets a holarchy of its own: each declaration is held by the one declaration that every use of it passes through, which is its dominator in the graph of uses.

**Prior art, honestly.** Dominator trees are old:
- compilers use them;
- Eclipse MAT shows them for heaps;
- Cimitile and Visaggio (1995) proposed the "call dominance tree" for recovering modules from legacy code.

None of them made it the way you move through code. Glass did not invent the computation. What is glass's own:
- **The rule.** Holding by consumption is how the field already holds its uses and the chassis's functions.
- **The use.** The derived holarchy is navigated like any holon (expanded in place, gone to, at a fidelity).

So the code written in glass's language and the TypeScript would share one rule of holding.

**Measured over all 1,118 declarations.**
- **Held.** 757 (68%) are held by one other declaration.
- **The top.** 361 stand at the top: 76 entries that nothing in the code uses, and 285 shared by places that meet nowhere nearer.
- **Kept elsewhere.** 172 live in a different file from the one they are kept in, and 27 in a different top folder.

The 27 are information a craftsman acts on:
- the WebGL renderer's `run`, `printed`, `glslAt` and six others, kept in `renderers/webgl/`, live inside `components/web/canvas.tsx`'s `canvas`;
- 7 declarations of `language/shipped.ts` live in `renderers/dom/draw.ts`;
- `derivedId`, kept in `stores/ids.ts`, lives in `integrations/git/git.ts`'s `gitStore`;
- `encode`, `idAt` and `nextId` live in `engine/commit/plan.ts`'s `mint`.

**The first minute.**
- **An agent about to change `filled` in `language/shipped.ts`.** `text()` on the declaration says it lives in `draw › readsOf`, that only `readsOf` uses it, and that changing it can affect nothing outside `readsOf`. That last statement is provable: every user of a dominated declaration lies within its dominator. So the reach of a change is stated, not searched for with grep. For a shared declaration such as `engine`, it says how many separate places use it.
- **The author reviewing a commit.** "Git, an integration read through the field" (4d2a71ce) changed 33 declarations in 5 files, living in 3 places. Nearly all of them lie under `machine.ts`'s `gitStore`, and one of them, `derivedId`, is marked "kept in stores/". He sees how many separate places a session touched, which is the size of his review, not the number of lines.
- **A craftsman.** He presses git and sees the list of code that is kept in one place and lives in another, with the moves it implies already written out.

**Marks.**
- A row in the holarchy is a name with how many declarations it holds, and the file it is kept in, faint.
- An amber "kept in x/" marks a declaration that lives in a different folder from the one it is kept in.
- A row is lit when the selected commit changed it. Its holders show their count lit, so the change is visible through closed rows.
- In the code, the declarations it uses are bright and can be pressed. Everything else is grey.
- Expanding in place is a chevron, and going to a declaration is its name; the two look different.
- Words state the reach of a change ("nothing outside readsOf can feel it"). No glow does.

**Navigation.**
- by holder and held (the holarchy);
- by use and used-by (from inside the code);
- by version (the commits that changed a declaration, and from a commit, the places it changed);
- "where it is kept" (folders), as the floor's baseline.

**Ontology.**
- A declaration is a holon whose id is worked out from its path and name, as a file's is from its path.
- It has the keys `uses`, `says`, `kind` and `span`.
- These are derived, never stored: `holder(d)` (its dominator over uses at HEAD), `held(d)`, `reach(d)` (its users, all within its holder) and `places(commit)` (the top holders of what a commit changed).
- They are functions in glass's language, over a `declarations` whole that the git program projects at HEAD.
- The code written in glass's language (the chassis's `pressing`, `picking` and `draws`) is already held this way.

**What it lacks.** It says nothing about why code is as it is. Calls made by name across the line, such as natives called from the language, make some declarations look like entries when they are not.

## 2. A branch read as its session

**Heart.** A session record names the branch it ran on, and its words are in the field. So a declaration being changed on another live branch is shown with that session's brief, at declaration fidelity, beside the reader's own change.

**Prior art.** Palantír, Crystal, GitLive and GitKraken all warn about parallel changes. The only part that is glass's own is the step from a branch to the author's words in that session.

**Measured.**
- Of 21 pairs of live branches, 8 share a declaration, where 13 share a file.
- 3 of 7 live branches resolve to a session record, and 1 more resolves by its keeping commit.
- One finding joins this idea to idea 1. `stores/acts-as-holons` is changing `derivedId`, which today lives in git's `gitStore`. That branch is about to turn a held declaration into a shared one. A move of where code lives is a review fact that no line diff shows.

**First minute.**
- **The agent changing `site/host.ts`** sees that `host` is also being changed on `claude/engine-programs-4b8478`, by a session with no record yet, whose newest commit reads "The engine runs programs itself, the runner gone".
- **The author** sees that his seven branches overlap in 8 places, and which declarations they are.

**Ontology.**
- the function `ahead(branch, main)` at declaration fidelity;
- `session.branch` as a reference, not prose;
- `shared(b1, b2)`.

**Weakness.** Session records name their branch in prose, and only since Session 27. Running sessions have no record.

## 3. Code under the author's mark

**Heart.** Knowledge marks each claim with the author's ratification, but code carries no mark. Glass acts already record what their maker read (`at`). So the author's pressing "seen" on a declaration can be an act whose `at` is that declaration's version. From then on, code stands as Settled where he has seen the version that stands, and as Proposed everywhere else.

**Prior art.** Gerrit approvals, Phabricator's audits after a commit, and GitHub's "viewed" files. Those are per change or per file, and they are lost after the merge. What is glass's own is that the mark and the `at` are the field's existing ones, so an agent reads them through `text()` as it reads Knowledge.

**Measured.**
- Coverage today is 0. Nothing is recorded, so this is captured only from now on.
- The queue it would show is 512 declarations, living in 144 places, changed since 2026-11-22; or 328 in 89 places since 2026-11-29.
- 135 commit subjects already invoke "the author's word" but cite no number. Committing with (n/m) would join a version to its utterance as it is made, which is what git-ai and Agent Trace do, but here the utterance is a holon that Knowledge cites.

**First minute.**
- **The agent** sees that `compact` has stood unseen by the author since Session 13 and treats it as unratified ground.
- **The author** sees his queue folded by where code lives (idea 1), presses a place, and marks it seen.

**Weakness.** It asks the author to do a new act. His review habit today is reading Knowledge, not code.

---

## Chosen: Where code lives

It is the simplest of the three: one derived relation, `holder`. It needs no data that is missing, and nothing has to be captured before it works. It makes the floor better rather than standing beside it:
- the declaration tree is no longer the file tree;
- a commit is read by the places it touched;
- every declaration says how far a change to it can reach.

It compounds for glass, since every session is an agent about to change code. Ideas 2 and 3 fold onto it: overlaps between branches and the review queue are both counted in places.

The sketch is `.claude/git-integration/moodboard/sketch.html`, built from real data by `scratchpad/epoch2/build.ts`. It holds all 1,118 declarations, their holders, sources, the 220 mapped commits and the 7 live branches inline. I rendered it at 800 px wide in the browser pane and looked at the opening, a declaration (`filled`) and a commit (4d2a71ce). It is DOM only. Nothing in it is breathed by WebGL, because nothing yet needs to move.

## What I found missing in myself

- **A way to see "why".** The measurements took away my habit of reaching for provenance. In its place I have structure, which is honest but cold. The spirit holds no way to reach the reason behind code that survives measurement. Capturing the citation (n/m) at commit time is the only route I found, and the spirit does not yet ask sessions to do it.
- **The author's own words on the boards.** I could not find his verdicts on the two rejected moodboards in the field. The spirit says to read his critique, but it was never kept anywhere I could read.
- **Static analysis.** Uses by identifier miss calls made by name. A language engineer in me should have resolved the natives' table and the components' by-name lookup before claiming 76 entries.
- **A craft for proportion.** I composed at 800 px and only by reading. I hold no rule for how much prose a commit subject may take before it buries what it changed: the subjects here run to 900 characters.
- **The craftsman is still the weakest voice.** There is no keyboard model beyond `/`, and no diff of the text itself, only a count of the lines changed in each declaration.
