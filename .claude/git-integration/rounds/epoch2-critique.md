# Critique of epoch 2: Where code lives, A branch read as its session, Code under the author's mark

**Verdict.** This epoch is more honest than the first. Its measurements reproduce, it drops the joins that failed, and its sketch is built from real data. But nothing in it clears the author's bar.

- **The chosen heart is thirty years old,** and the document's own prior-art section understates how old.
- **Its headline promise to the agent is stated wrongly.**
- **The holarchy it navigates mostly redraws the files** it set out to replace.
- **The floor is still not there.** The sketch has no diff text anywhere, and it cannot show a past version of anything.

The most useful thing in the document is not the chosen idea. It is one fact the branch survey turned up by the way: two live branches each wrote `derivedId` independently.

## What I probed

- **The dominator graph, recomputed from the repository.** I wrote my own extractor (`scratchpad/epoch2/crit_dom.ts`) and checked whether the extract's identifier matching inflates the graph.
  - 3 of 614 relative imports fail to resolve, and all 3 are `.glsl` files.
  - 587 occurrences are a top-level name used as a property name, which the extract counts as uses.
  - With those removed, the result barely moves: 766 held, not 757; 352 tops, not 361; 178 held in another file, not 172; 27 in another folder, the same 27.
  - **The measurement is sound.**
- **The shape of the holarchy** (`crit_shape.ts`):
  - **The top level is mostly bare.** 258 of the 361 tops hold nothing, and only 33 hold five or more.
  - **Most holding stays inside one file.** 585 of the 757 held declarations sit in the same file as their holder.
  - **One top is a chain.** `engine/worker.ts (default)` holds 182 declarations through one direct child.
- **The branch claim.** `git diff origin/main...stores/acts-as-holons -- stores/ids.ts` shows that branch adding its own `derivedId(hex)`. So it is not "changing" a held declaration. Two sessions wrote the same function twice.
- **The sketch.** I read its source (`sketch.tpl.html`, `build.ts`), the extract (`extract.ts`) and the four screenshots.
- **The field.** I read the rewritten spirit, the Git brief and "With the author".
- **Prior art,** searched on the web, below.

## Prior art the document missed

The ideas name Cimitile and Visaggio (1995), compilers and Eclipse MAT, then say "None of them made it the way you move through code." That is not true:

- **Burd and Munro**, "Supporting program comprehension using dominance trees", *Annals of Software Engineering* 9 (2000). They argue that the dominance tree of the call graph should be a standard part of program comprehension, including for judging how far a change ripples.
- **Shaw, Goldstein, Munro and Burd**, "Moral dominance relations for program comprehension", IEEE TSE (2003). This is a refined dominance tree, made for comprehension.
- **Falke, Klein, Koschke and Quante**, "The Dominance Tree in Visualizing Software Dependencies", VISSOFT 2005. Their goal is to use the dominance tree to visualize and navigate dependency graphs. They measured dominance trees over large systems in several languages to see whether they help. The flatness found here (258 bare tops) is what that line of work met.
- **Girard and Koschke's "dominator clustering"** (Bauhaus, late 1990s). It recovers modules by collapsing nodes a declaration dominates, and puts declarations into those clusters.
- **Inferring where code belongs, and how narrowly it can be seen, is ordinary tooling:**
  - IntelliJ's "Declaration access can be weaker" inspection;
  - JDeodorant's Feature Envy detection, which proposes Move Method;
  - knip and ts-prune for unused exports.
- **Branch overlap:** Palantír, Crystal and GitLive, which the document names.
- **Review marks:** Gerrit, Phabricator audits and GitHub "viewed", also named.

So glass did not invent the computation, the use for comprehension, or the use as a visual hierarchy. What remains its own is a framing: TypeScript held "by the rule glass holds its uses", so the code and the field share a way of holding. That framing is real and pleasing. It is not information.

---

## 1. Where code lives (chosen)

**What is truly new.** Only the framing, and the plan to express `holder`, `held`, `reach` and `places(commit)` as functions in glass's language over a projected `declarations` whole. That plan is a good ontology: a declaration as a holon whose id is worked out from its path and name. It belongs to the floor, not to this idea.

**The headline claim is wrong.** In the sketch, `filled` says: "Only readsOf uses it. Change it and nothing outside readsOf can feel it." The ideas call this "provable".

- **What is provable** is that every direct and transitive *user* of `filled` lies inside `readsOf`'s subtree.
- **What is false** is that nothing outside can *feel* the change. A change to `filled` changes what `readsOf` returns. That changes `draw`, which holds `readsOf`, and so everything that uses `draw`.
- **The true statement:** whatever outside feels it, feels it only through `readsOf`. So `readsOf` is the narrowest point to test it at.

An agent who trusts the sketch's wording would skip exactly the check it needs. This is the line that matters most to the first user, and it is misstated.

**What a person actually learns:**

- **The agent.** For the 585 holdings inside one file, "held by X" mostly says "a private helper of X". Find Usages says the same with one key, and the sketch also lists direct users. Whole-graph dominance adds only one thing: where effects escape. That is worth having, but it is a sentence in the declaration view, not a way to navigate.
- **The author.** Reading a commit as "13 declarations in 4 files, living in 5 places" is a genuine, small improvement over a file list. A place, though, is a top-level dominator name like `hosted` or `worker.ts (default)`. Nobody on this project thinks in those, and the commit screenshot shows the groups needing a "kept in wire/" gloss to be read.
- **The craftsman.** Of the 27 "kept elsewhere" declarations, most are layering on purpose, not misplacement.
  - The WebGL renderer is held by `canvas.tsx` because the renderers "stand apart from what they draw", a decision recorded in the spirit itself. Moving `run` and `printed` into a component would undo it.
  - `stores/ids.ts` gathers every id rule on purpose (the Git brief says so). Moving `derivedId` into `gitStore` is the opposite of what the parallel branch is doing.
  - `encode`, `idAt` and `nextId` held by `mint` describe a cohesive module with one consumer.

  "With the moves it implies already written out" would propose refactors that are wrong. The true information is "this module has exactly one consumer": a coupling fact, not a placement fact. It is correctly shown as a note, wrongly shown as an amber warning.

**As a navigation, it does not beat the file tree.** The left rail opens on 361 rows, and 258 of them hold nothing. Its biggest entry is a 182-declaration chain under a default export. Rows are labelled "worker.ts (default)" and "browser.tsx (default)", which is the file tree coming back under another name. The author asked for "other relations to things". This is one other relation, and on this codebase it is mostly the same tree, flatter.

**What is weak:**

- **Uses mix types and calls.** 230 types are in the graph, 90 of them at the top. A type held by a function is not the same kind of holding as a helper held by a caller.
- **By-name calls make false entries.** Natives, components looked up by name, and 8 dynamic imports are missed, so some tops are not real entries. The document admits this.

**Does its heart need glass?** No. Computing a dominator tree needs a call graph, and any IDE has one. Expressing it as glass functions is nice and costs little, but nothing in it depends on the field.

**Scores:** novelty 3, information 4, usefulness 4.

## 2. A branch read as its session

**What is truly new.** The step from a branch to the session's own words, and from there into the field. Overlap at declaration fidelity is what GitLive does, so it is not new.

**What a person learns.**

- **This idea produced the epoch's best fact.** `stores/acts-as-holons` adds its own `derivedId(hex)` to `stores/ids.ts`, while this branch put one into `gitStore`. Two sessions wrote one function twice, and the author learns it before a merge conflict tells him.
- **The pair count is concrete.** 8 of 21 branch pairs share a declaration, against 13 that share a file. That is the size of what he must reconcile.

**What is weak.**

- **Few branches reach a session.** Only 3 of 7 resolve to a session record, and only through prose.
- **The rest have nothing to show.** For running sessions, the "brief" is the newest commit subject, which is up to 1,200 characters (4d2a71ce's subject is 1,213).
- **The document underreads its own fact.** It calls `derivedId` a held declaration "about to turn shared". It is a duplicate.

**Does its heart need glass?** The words do. The overlap does not.

**Scores:** novelty 3, information 5, usefulness 6. It is the most useful of the three to the author today, and it was ranked below a framing.

## 3. Code under the author's mark

**What is truly new.** The mark lives as a field act whose `at` names the declaration's version, so it survives the merge and is read through `text()` like Knowledge. That is a real use of glass.

**What is weak.**

- **Coverage today is 0.** The queue starts at 512 declarations.
- **It asks the author for a habit he does not have.** He reads Knowledge, not code.
- **Its best part is a different proposal.** Citing (n/m) in commit subjects is what git-ai and Agent Trace already do at the moment of editing.

**Scores:** novelty 4, information 2 (today), usefulness 3.

---

## The sketch

**What is good, and better than before:**

- **Real data throughout.** All 1,118 declarations are there.
- **Find on `/`,** with arrow keys and Enter.
- **The declaration view is the right unit.** It shows the declaration's own source, and the names it uses are pressable.
- **History is per declaration.** Each version has a date, line counts and its commit, and the commit opens the places it changed.
- **Expanding and going to look different.** The chevron and the name are separate controls.
- **Reach is a sentence, not a glow.** That is right in spirit.

**What fails as an IDE:**

- **There is no diff text anywhere.** A commit lists "+33 −0" per declaration, and pressing a version shows nothing of what changed. The commit view, the most-used screen in review, cannot be reviewed.
- **No past version can be opened.** The data has every version's touch counts, and the extract maps every change onto the syntax tree of the version it made. Yet "Its versions" is a list of subject lines.
- **There is no file view.** Nothing reads the code around a declaration, its imports or its neighbours.
- **Used-by is incomplete.** It shows only when a declaration is held and has several users. Shared declarations show the places, not the call sites, and nothing is shown inside the code itself.
- **Commit subjects are set as page headings** at 900 to 1,200 characters (the commit screenshot shows one at nine lines). The ideas admit the missing rule for proportion and do not apply one.
- **Commit rows labelled "itself"** read as noise.
- **The breadcrumb is not a location.** It reads `hosted › host › servingSockets`, which is a path through dominators, not where the code is.
- **The two hierarchy modes feel the same.** "where it lives" and "where it is kept" sit side by side with nothing to show why to switch.
- **No WebGL,** and so no answer to the "drawn by the DOM, breathed by WebGL" wish. Fine for a sketch, but the document gives the wish up instead of deferring it.

**Clarity.**

- **The wording is private.** The sentences are good, but "lives / kept", "places that meet nowhere nearer than the top" and "stands at the top" are this document's own words. A craftsman has to learn them before the screen means anything.
- **The amber marks mislead.** As argued above, they flag designed layering as misplacement.

**Scores:** craft as an IDE 4/10, clarity 5/10.

---

## Does anything clear the bar?

No. Measured against the author's words:

- **"Usable… respectable from an IDE's point of view":** not met. There are no diffs and no past versions.
- **"Other relations to things":** one relation is offered, and on this codebase it mostly redraws the file tree.
- **"Innovation-wise… ontologically":** the ontology of a declaration as a holon through time is right, and is the best thing here. But it is the floor, presented under a 1995 idea.
- **"A creative master would immediately get ideas":** he would recognize Burd and Munro, and not be moved.

### The two moves that matter

**1. Make the declaration holon through time real, and make it the floor.**

- Pressing a version shows the declaration as it was and its diff against the one before.
- The diff is split into what changed in its signature and what changed in its body.
- A commit reads as those per-declaration diffs, grouped by the declarations whose signatures changed, since those are what other code feels.

The data is already extracted. This is the simplest thing, and it is what makes everything else respectable. History belonging to declarations, with nothing between a reviewer and the text that changed, is the one thing a craftsman would reach for tomorrow. It was promised in two epochs and drawn in neither.

**2. Demote dominance from a navigation to one true sentence, and spend the heart on what crosses sessions.**

- Replace "nothing outside X can feel it" with "its effects leave only through X", and make X the place to test.
- Replace the amber "kept elsewhere" with "one consumer".
- Then make the session's own relations the other way to navigate: what this branch changed, what other live branches change of the same declarations, and the duplicate `derivedId`. Those are relations only this project has: many agents writing in parallel under one reviewer.

The author's "other relations" are there, in sessions, branches and the words around them. They are not in a call graph's dominators.

## The spirit, judged

**What it now gets right:**

- **It names its users in order:** the agent, the author, the craftsman.
- **It puts the question before the look,** and states that a word beats a glow.
- **It treats the floor as half the work.**
- **It measures every join before ranking,** and this epoch obeyed that visibly. Two cherished joins were dropped on numbers.
- **It names the interface lessons from Session 39** and lists real prior art. This is a much better head than the first.

**What it still lacks:**

- **A test that an idea is not prior art.** It lists what exists, yet the epoch still claimed "none made it the way you move through code" for a technique with a VISSOFT paper doing exactly that. The spirit should require that the heart of the chosen idea be searched, not recalled.
- **A demand that the floor be drawn before anything above it.** It says the floor is half the work, then lets an epoch ship a commit view without a diff. Put as a rule: no idea is sketched before the declaration's versions and diffs work.
- **Truth in its own sentences.** It asks for measured joins, but nothing asks that a statement the interface makes to an agent be checked for truth. The reach sentence was wrong in a way any compiler engineer would catch.
- **A source of novelty.** The spirit now prevents bad ideas well, by measuring, cutting and checking prior art. It does not say where good ones come from. The field's distinctive fact is many sessions writing code in parallel, each with its words, under one reviewer. The spirit names this ("the session that made it", "the words it answers to") but does not make it the first place to look. So the epoch reached for a general static-analysis structure, which needs no glass.
- **The WebGL half of the author's wish** sits in the spirit's last paragraph and was given up without a word.
