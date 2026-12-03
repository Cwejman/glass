# Epoch three, judged

I read the spirit, the Git brief and "With the author" through `ask.ts`, then epoch3-ideas.md and the scripts. I read the floor.js and heart3-ui.js sources in full and drove both pages in the browser. I re-ran `verify.ts` and `alike.ts`, and probed `derivedId` myself. I also searched for prior art.

The short verdict: the floor is real progress and the best thing in three epochs. The heart is a correct, well-verified fact dressed as a concept. Its novelty claims do not survive a search the author's session did not make.

---

## What I verified

**`derivedId` truly disagrees.**
- `stores/acts-as-holons:stores/ids.ts` has `derivedId(hex)`, which computes `(BigInt(hex[0..19]) >> 2n) | 1n<<74n`. That keeps the top 74 of the 76 bits.
- HEAD's `derivedId(hash, ms?)` masks the bottom 74 bits, and with `ms` it does something else entirely.
- I ran my own copy of both on 100,000 random hashes. They agree on **0**.
- `git merge-base HEAD stores/acts-as-holons` is `30a9d0aa`, and `stores/ids.ts` there holds no `derivedId`. The independence sentence is true.
- Both are live:
  - acts-as-holons is 5 commits ahead of main, and its `strata/history.ts` and tests call its version;
  - on this branch, `integrations/git/git.ts` derives `commitId`, `pathId` and `branchId` from the other version.

**`verify.ts`: 26 of 26 true, as claimed.** But it is a weak check.
- It takes the base commit from `heart3.json` itself and greps that one file path for the name with a regex.
- It does not recompute the merge base, and does not re-check that neither birth is an ancestor of the other.
- It is a consistency check on one clause, not an independent verification. I re-derived the merge base for the flagship pair only.

**`decoded` ≈ `linesOf` is real.** `integrations/git/git.ts#decoded` is character-for-character `linesOf` (in `stores.ts`, `stores/buffer/buffer.ts` and two more files) except for its name. The 96% is the name tokens.

**The floor tells falsehoods about uses.** It resolves names per file by spelling, not by scope.
- `components/web/value.tsx#isShort(value: Value)` takes a parameter `value`. The floor lists `value.tsx#value` (a top-level declaration) among its **uses** and links the parameter there.
- So "used by 7" on `value` is inflated, and go-to-definition on that parameter goes to the wrong place.
- A scan of HEAD finds about 79 declarations whose parameters or locals share a name with a file-level binding. That is a regex heuristic, so treat it as an order of magnitude. Each is a potential false "uses", false "used by" and wrong jump.
- The spirit's own rule, "every sentence the interface tells an agent is checked to be true", is broken on the floor's most-read panel.
- The ideas page also admits that names in past versions resolve through HEAD's imports. So "as it was" shows links that were not true when it was.

**The screenshots.** The Twins-list screenshot shows the strands area black. Live, the SVG and the WebGL glow do render: about 256×300 px, labels rotated 55° at 8.5 px. A `#commit=<short sha>` URL answers "No such commit changed code". Only find accepts a short sha.

---

## The floor

**What it does, and does well:**
- It opens on a declaration in its file.
- The gutter counts versions per declaration.
- Pressing a name goes to its definition, with `[` `]` for back and forward.
- A declaration through time is diffed in three parts: words, signature and body. Changes within a line are marked.
- "As it was" is one key away (`v`).
- Versions on other branches are listed separately.
- A commit is read as declaration diffs, grouped as signature changed, body only, words, born, moved and removed. Long changes fold, and the subject is clamped.
- Find covers live and gone declarations, files and commits.
- j/k in the centre pane steps by declaration, which is a genuinely good keyboard choice.
- It is honest about its limits.

This is what the epoch-two critique asked for, and it was built, with real data and looked at. The commit view grouped by "what its users see by type" against "its users still compile" is the one thing here a craftsman would reach for tomorrow.

**What keeps it from respectable:**

1. **Name resolution is lexical, not semantic.**
   - There is no scope and no type information. There is no "find references" at a position, because there is no cursor.
   - There is no hover type, and members of classes and objects are invisible.
   - Calls by name (natives, components) are missed.
   - An IDE's first contract is that go-to-definition is right. This one is right most of the time and silently wrong otherwise. The TypeScript language service, which glass already runs on Bun, would answer this exactly.
2. **It is not in glass.**
   - It is a 10 MB frozen `field3.js` read by a standalone HTML page. It is not opened from git in glass's interface, and not read from the `git` store the brief describes.
   - Declarations and versions are proposed as projected wholes in the ontology section, and none exist in the store.
   - An agent, the spirit's first user, cannot ask `bun engine/ask.ts` for `versions(@git:...#derivedId)`.
   - Nothing compounds for glass yet. The author's bar opens with "from clicking git in glass's interface".
3. **Identity breaks on rename and move across commits.** The November rewrite reads as 518 deaths and rebirths. History by declaration that loses the declaration at its largest event is not yet history by declaration.
4. **Smaller gaps:**
   - no blame by line;
   - no working tree (the brief's `changes` whole exists and is unused);
   - the diff is line-LCS, with within-line marking by common prefix and suffix only;
   - go-to-definition has no key;
   - a short sha does not route.

**Craft as an IDE: 5/10.** It was 4 in epoch two. It now has everything on the spirit's floor checklist in some form, but two of them (definition, uses) are unreliable. The whole thing is a snapshot outside the system it is for. A JetBrains user would find it pleasant for reading history and untrustworthy for navigating.

---

## The hearts

### Heart 1: Twins (chosen)

**What is truly new.** One finding:
- On two live, unmerged agent branches, two sessions independently wrote `stores/ids.ts#derivedId`, a day apart.
- The two implementations compute different ids for every input, and both have callers.
- That is a real semantic conflict, found before a merge, stated with checked ancestry.
- It matters to glass: ids are the spine of its store, and one of the two will silently renumber every derived id the other mints.

**What exists, which the ideas page did not find:**
- **Cross-worktree, symbol-level collision detection for parallel agents is a product category in 2026.**
  - Grove (github.com/nathandrake2406/grove) scores each pair of worktrees against their shared base at file, hunk, **symbol**, dependency and schema layers. It flags the same function or export touched on both, supports TypeScript, and is meant to run from agents.
  - Clash warns on overlapping edits across live worktrees as they happen.
  - git-parsec does the file layer.
  - So claim 1, "independence established at declaration fidelity across live agent branches, before any pull request… none I found does", is not true as stated. `derivedId`, born in the same file on two branches, is exactly a Grove symbol-layer red. What remains is the ancestry-checked sentence instead of a score. That is a matter of wording, not a capability.
- **Running both versions to tell divergence from agreement is differential testing for semantic merge conflicts.**
  - Da Silva, Borba, Berger et al., ICSME 2020 and JSS 2024 (SAM, Differential EvoSuite), generate tests that expose behavioural differences between two versions at a merge.
  - So claim 2 is prior art too. Here it is one hand-written probe (`PROBES = { derivedId }`), not a mechanism.
- **Agents reinventing code that already stands** is measured:
  - "More Code, Less Reuse" (MSR 2026);
  - "Do Coding Agents Reuse Existing Code or Reinvent the Wheel?" (RepoReuse, arXiv 2609.35357): duplicated logic in 50.8% of task chains by turn 5;
  - the "stood" kind (`decoded` beside four `linesOf`) is plain clone detection, jscpd or CPD.
- **Ren et al., SANER 2019** (cited) already predicts duplicate work across forks.
- **The stemmatic vocabulary** (copy, convergence, divergent reading, homonym) is a pleasant reframing. But the four-way classification is done by hand in a `READ` table in heart3-ui.js, marked "read, not derived". The machine derives none of it. The craft carried over is a label set, not a method.
- **Only claim 3 remains glass's own:** joining each birth to its session's words and the Knowledge paragraph on its file. In practice:
  - the session join reaches 7 of 13 live lines, through prose;
  - the Knowledge join shows the first 260 characters of the first paragraph that names the file.
  - Neither changes what anyone decides about `derivedId`.

**The numbers, read hard.**
- 26 pairs over every live line. 13 are homonyms, by the session's reading, so machine precision is about 50%.
- The "13 one thing written twice" double-counts:
  - `decoded`/`linesOf` four times;
  - `knob` and `arc` (one knob);
  - `alphabet` with `birthOf`/`bornOf` (one decoding);
  - and `decoded`, also listed once more among the same-name pairs, where it is read as a homonym.
- Distinct findings: about 8.
  - One is consequential (`derivedId`).
  - One is a useful reuse note (`linesOf`, five copies, mostly written before any of this).
  - The rest are a full-screen triangle, a knob, and small helpers.

That is the whole yield over the entire history of a heavily parallel project. The heart's value is one bug.

**What a person learns or does:**
- **The agent:** would have avoided `derivedId` and `decoded`, if told at the moment of writing. But the sketch tells it in a browser page the agent never opens. The craftsman's own line in the ideas page ("he would want this at the moment of typing") names the gap and leaves it.
- **The author:** learns one decision ("which `derivedId` stands; export `decode`"). A one-line message would have told him just as well.
- **The craftsman:** sees a duplicate finder with a pretty phylogeny.

**What is weak:**
- The reading is hand-authored, and the probe is hand-authored.
- The strands graphic is 256 px of unlabeled arcs whose only information, gold against grey, is the hand reading. The WebGL glow re-encodes that same bit with a sine wave on top. It is decoration by the spirit's own rule ("only where the light states something"), and what it states was not derived.
- It does not run where the first user works, and it is not captured at write time.
- A text merge of the two `stores/ids.ts` would conflict anyway, since both add a function at the same place. The real addition is knowing early, and knowing the meaning differs.

**Does it need glass?** Detection: no. Grove does more today. The session and Knowledge join: yes, but thinly, and inferred from prose.

**Scores: novelty 3, information 5, usefulness 4.** The ideas page gives 5, 7 and 7. The 5 for novelty does not survive the search, and the 7s are carried by one finding.

### Heart 2: Unconformity

- 103 of 1,208 declarations, with a median of 1, mostly within a single file.
- The compiler already guarantees type fit, and the page admits the craftsman shrugs.
- API-evolution tooling covers the rest.
- The session's name on the moved layer is the only addition.
- It needs glass only for that name.

**Scores: novelty 2, information 2, usefulness 2.**

### Heart 3: The takes

- 517 declarations live outside main and HEAD. That is a true and somewhat useful number for the author ("how much waits outside main").
- It is `ahead` from the Git brief, per declaration: GitLive and Palantír in substance.
- It is already in the floor as "on other branches, not on this line", which is the right place for it.

**Scores: novelty 2, information 4, usefulness 4** (as a floor feature, not a heart).

---

## Does anything clear the author's bar?

No.

- **"Usable, respectable from an IDE's point of view":** closer, not met. The history half is good. The navigation half lies in places, and none of it is in glass.
- **"Other relations to things":** the floor offers uses/used-by and history. The heart offers same-name and alike-body across branches. Neither is a relation a master has not seen.
- **"Innovation-wise… ontologically":** the declaration as a holon through time, id from `path#name`, remains the best idea across three epochs. It is still only proposed for the store, not built in it.
- **"A creative master would immediately get ideas":** from the floor's commit view (signature changes first, "users still compile, what they get may differ"), perhaps a small one. From Twins, no. He would name Grove and SAM.

### The two moves that matter

**1. Put the floor into glass, and make it true.**
- Project `declarations` and `versions(d)` as wholes of the `git` store, so that `ask.ts` answers them for agents and the page reads them live.
- Resolve names with the TypeScript language service, not a regex lexer: definition, references at a position, hover type, members.
- Trace identity across renames and moves between commits.

This makes it respectable, makes it compound (every session can ask "what changed in this signature since I last read it"), and puts the first user inside the loop. Everything the epoch measured can later be a query over it instead of a frozen JSON.

**2. Stop seeking the heart in detecting what already happened. Seek it in what glass alone can capture at the moment code is written.**
- Glass's singular fact is not that branches exist; Grove sees those. It is that every declaration is written by a session answering the author's words, in the same field.
- Capture, at write time, the session and utterance a declaration answers (`session.branch`, the turn, the lines), as a reference rather than prose. The spirit already says capture beats inference, and this epoch admitted it had nothing to capture with.
- Then serve the relation the agent needs before writing. "This name or this shape already exists on main or a live line, written by session N answering 40/5" is a hook sentence, not a page.

The relation between code and intent is where "ontologically" can be new. Agent Trace and git-ai attribute lines to agents; none ties a declaration to the author's utterance it answers inside a queryable field. Search that before claiming it.

---

## The spirit, judged

**What it gets right now:**
- It names its users in order.
- It sets the floor first, and this epoch obeyed.
- It demands that every link be measured and that every heart be searched.
- It requires that sentences to an agent be checked.
- It treats the WebGL half as a real obligation.

The epoch followed nearly every rule it was given: measured counts, a verified sentence, prior art listed, the floor drawn before the heart. That discipline is real and new.

**What it still lacks:**
- **Search that tries to refute.** "Searched for prior art" became citing the papers the critic suggested. The search did not look for the practitioner tools of the very setting (parallel agent worktrees, 2026). The rule should say: search for the heart as a product and as a paper, phrased the way a practitioner would phrase the problem, and treat any "none I found does" as a claim to be attacked.
- **Truth applied to the floor, not only the heart.** The verified sentence was "common ancestor held neither". The unverified ones are "uses" and "used by" on every declaration. The rule should cover every relation drawn, and require a semantic resolver where one exists.
- **The first user's channel.** The spirit says the agent comes first, yet every epoch has produced a browser page. Agents read through `ask.ts` and hooks. The spirit should say that what serves the agent is delivered where the agent works.
- **A source of ideas outside the critic.** The ideas page admits it: "Twins came from the critic's best fact, and I measured to confirm it, not to overturn it." The far-craft list now supplies vocabulary (homoplasy, unconformity, the cut) applied after the fact to standard detections. Cross-hashing has become relabelling.

**Converging or circling?** The floor converges: its score went 4 → 5, and the next step is clear. The heart circles. Each epoch takes the previous critic's sharpest example, measures it honestly, finds about one real instance, and wraps it in a far-field metaphor and a light effect. The yield (one `derivedId`) is the same fact the epoch-two critique handed over.

Until the work captures something at write time that no outside tool can see, the heart will keep landing at novelty 3.

---

## Scores

| | Novelty | Information | Usefulness |
|---|---|---|---|
| Twins (chosen) | 3 | 5 | 4 |
| Unconformity | 2 | 2 | 2 |
| Takes | 2 | 4 | 4 |

Floor, craft as an IDE: **5/10**.

## Sources

- Grove, cross-worktree conflict intelligence: https://github.com/nathandrake2406/grove (also https://awesome.ecosyste.ms/projects/github.com%2Fnathandrake2406%2Fgrove)
- Clash-style conflict prediction for parallel worktrees: https://codeongrass.com/blog/parallel-worktrees-conflict-prediction/
- git-parsec conflict detector: https://docs.rs/crate/git-parsec/0.3.0/source/src/conflict/detector.rs
- Detecting semantic conflicts via automated behavior change detection, ICSME 2020: https://www.cse.chalmers.se/~bergert/paper/2020-icsme-testconflicts.pdf
- Detecting semantic conflicts with unit tests, JSS 2024: https://arxiv.org/abs/2310.02395
- "More Code, Less Reuse", MSR 2026: https://arxiv.org/abs/2601.21276
- "Do Coding Agents Reuse Existing Code or Reinvent the Wheel?" (RepoReuse): https://arxiv.org/pdf/2609.35357
- Computer-assisted stemmatology (R package): https://cran.r-project.org/web/packages/stemmatology/readme/README.html
