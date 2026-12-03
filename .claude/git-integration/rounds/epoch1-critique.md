# Critique of epoch 1: Ground, One tree across the line, Who knew what

Verdict up front: none of the three clears the author's bar. Ground has the most meaning, but it gives far less information than it claims, because the join it rests on is coarse. The worked example was found by topic, not produced by the join. Idea 3 is the most useful and the least new. Idea 2 is a linter dressed as a worldview. Across all three, the floor the author actually asked for (commits and files usable from a click; the syntax tree rethought so a master "would immediately get ideas") is dismissed in one paragraph as "not the idea". That is the biggest failure of the document.

What I probed: Knowledge as text (351 KB, 1,088 paragraphs); the author's store of sessions; `git log` over all 593 commits; `stores/strata/compact.ts` and its history; the TypeScript that names field addresses; the cited utterances 31/19 and 16/60; and the two rejected moodboards.

---

## The shared floor, and what it hides

The ideas say the floor is "every file opens as its syntax tree at declaration fidelity… references, a log, and a diff. None of that floor is the idea."

That has it backwards. The author's request has two parts:

- First, it should be usable and "respectable from an IDE's point of view".
- Second, the syntax tree "broken down" should make the IDE experience better.

The floor is half of the brief, and it is waved through. Nothing says:

- what a commit looks like when you press it
- how a diff reads at declaration fidelity: which declarations changed, and whether that was signature or body
- how you search or jump to a definition
- what you see in the first second after pressing git

The document says nothing about how the syntax tree changes reading code, beyond reusing the estate's contract and expand operation. The author has just found the estate itself wanting (39/38, 39/44, 39/52, as the document admits).

Prior art for the floor alone:

- Smalltalk's System Browser (1980) and Glamorous Toolkit's Coder already browse code by declaration, not by file.
- `git log -L :compact:stores/strata/compact.ts` already gives a function's own history from the command line.
- JetBrains' "Show history for method" does the same.

So declaration-level history, the most obvious "syntax tree broken down" move, is not new either. It is still the thing a developer would use every hour, and it goes unexamined.

What is genuinely available here, and unused: the git brief already says a file's id is worked out from its path, so a file is one holon through all its versions (19/23). Extending that rule from path to path plus declaration name makes every declaration a holon through time. That holon carries its versions, its uses, and every Knowledge paragraph or utterance that names it. This would be the simplest thing glass makes possible, and it is the substrate all three ideas assume without designing.

---

## 1. Ground: code lit by what stands behind it

**Claimed heart.** A declaration reaches the author's words and their mark (Settled, Leaning, Proposed, Open) through commit, then session, then utterance, then statement. So pressing code tells you "may I change this, and against whose word".

**What the field actually supports.** I measured it.

- **The join is session-grained, so it fans out into noise.** A session holds dozens of utterances, and Knowledge cites them everywhere:

  | Session | Paragraphs citing it | Of those, paragraphs with a mark |
  |---|---|---|
  | 12 | 27 | 9 |
  | 13 | 27 | 6 |
  | 16 | 49 | 25 |
  | 19 | 28 | 4 |
  | 22 | 30 | 10 |

  So `behind(compact)` as specified returns every paragraph citing session 13, which is strata, the wire, sources and runtimes, and conversion. It does not return "the compaction paragraph".

- **The worked example was found by topic, not produced by the join.** The compaction commits (df549afb and ffd54a25, 2026-11-14 23:28 and 23:50) are kept by the thirteenth session (35179646, 2026-11-15 00:55). Yet the headline quotation, 12/131, is from the twelfth session. It shows up only because the same paragraph (Knowledge line 237) happens to cite 13/95–100 as well.

  The "open gap", "A store compacts only after its own process offers to it", is not marked Open. It is a bullet in "What strata leaves undone" and carries no mark at all. The first minute as told is what a person who already knows the codebase would find by grepping Knowledge for "compact". That is a fine tool, but it is not this join.

- **Marks are sparse and attach to paragraphs, not statements.** 108 of 1,088 paragraphs carry a mark. Sessions 35 and 39 are cited by 14 and 6 paragraphs, and none of those carries a mark. The chassis, the DOM renderer and the WebGL renderer are the newest and most active code. Under Ground's encoding they would render dark, as "code no one asked for", which is false. Their reason lies in sessions 35, 37 and 40, which Knowledge briefs without marks.

- **The ground is declared stale.** Knowledge opens: "Knowledge is to be rewritten whole; until then, all but Keeping the field still speaks of threads… as current." The design section says the same. A view whose light is Knowledge's marks would light obsolete statements as Settled ground.

- **The commit-to-session rule is weaker than eight out of eight suggests.** Sessions 26–31 were kept together in batch commits (82d4de2f, bc1f26d6), and 33 and 34 interleave with cherry-picked twins (c6c94076, 211fcbff and c77db0b3 are one commit three times). "First keeping commit that descends" assigns those to whichever keeping landed first.

**Prior art: what already does the heart.**

- **Hipikat** (Čubranić and Murphy, ICSE 2003; TSE 2005; ICSE Most Influential Paper) built an implicit "project memory" linking code, commits, bug reports and mailing-list posts, and recommended them from the code at hand. That is Ground's chain, with email in place of utterances. https://www.cs.ubc.ca/labs/spl/projects/hipikat.html
- **Deep Intellisense** (Holmes and Begel, 2008) showed, per code element, the people, bugs, emails and discussions behind it in the IDE.
- **git-ai** links each AI-written line to the agent, model and prompt that produced it, through edit-time hooks stored in git notes. `git-ai blame` shows the prompt, and VS Code shows it on hover. It "does not guess"; it is exact, line-level, and captured at edit time. https://usegitai.com/ai-blame , https://github.com/acunniffe/git-ai
- **whogitit** (`whogitit prompt <file:line>`), Cursor Blame, and Cursor's **Agent Trace** spec (RFC, January 2026, backed by Cognition, Vercel, Cloudflare, Google Jules and Amp) all connect code ranges to the conversations behind them. https://github.com/cursor/agent-trace , https://cursor.com/docs/integrations/cursor-blame.md
- **Swimm** couples docs to code and flags them when the code they reference changes. **log4brains** keeps ADRs (with status: proposed, accepted, superseded) beside the code, with an `@adr` annotation. https://github.com/thomvaill/log4brains/
- **Requirements traceability** tools (IBM DOORS, Polarion, Jama) are the reverse direction: "Settled but no code under it", shown as a coverage gap. Their whole category is that matrix.

The claim "GitLens would have shown them only the commit subject… the reason lives in a chat transcript, if anywhere, and its settledness lives nowhere" was false by January 2026. The transcript join is now an industry spec, and in a form more precise than Ground's.

**What is truly new.** Two small things:

- Carrying a statement's settledness (the author's ratification) down to code.
- Folding the whole repository into bands of firm versus loose ground.

Both are real, and both need glass's habit of marking statements. Their value is capped by how few paragraphs carry marks and by how stale those paragraphs are.

**What a person would actually learn.**

- The agent before a change gets 20 to 50 paragraphs, mostly irrelevant. It would do better to search Knowledge for the declaration's name, which takes one line in the language today.
- The author reviewing, who asked for "the highlights that are important for me to be able to review it" (31/19, verified), meant a summary of what a branch did. He did not mean a map of epistemic status. The "Proposed band" partly answers him, but through the noisy join.

**Weak or convoluted.**

- Brightness, a pulse for Open and a shimmer for Proposed encode a four-level ordinal through animation and glow. That is the Airlock aesthetic driving the encoding, not the data.
- Hue as "the session that last changed it" gives forty-odd categorical hues. Nobody can read that.
- The encoding repeats the rejected moodboard's "history as light" direction in a new costume.

**Does its heart need glass?** Half of it. Joining code to transcripts does not; git-ai does it. The marks, utterances and code being in one queryable field does. But the join should be made the way git-ai makes it: at edit time, from the session's own record of which utterance preceded which edit. It should not be inferred backwards through keeping commits.

**Scores: novelty 4, information 3, usefulness 4.**

---

## 2. One tree across the line

**Claimed heart.** Read TypeScript into the same holon shape as the field's own code. Then one graph of uses crosses the line from field to files, and the line can be seen and moved.

**What the repository supports.**

- **The crossing is small.** Of 246 TypeScript files, the production code that names field addresses is about a dozen: `renderers/dom/start.ts` and `realized.ts`, `site/page.ts`, `components/web/*`, `engine/uses/interface.ts`, `language/text.ts` and `stores/buffer/string.ts`. The rest are session scratch scripts under `.claude/`. So "the line" is a short list of edges that the person who wrote `start.ts` already knows. Its comment (lines 5–7) literally states the crossing.
- **The git join is muddled.** The idea says pressing `pressing` shows its history "holon by holon, read from strata, not as blob churn", joined to git "because the blob hashes git carries are strata's own content hashes". But strata blobs are layers and runs. A blob's name in a git path is strata's SHA-256; git's own blob id is SHA-1 over a header plus bytes. And a holon's history is strata's own history already, so git adds only the commit message. The "join" is reading the path name of a changed blob. That is a real trick, but it is a footnote, not a heart.
- **"Contracting by session shows the line moving"** is a metric: the share of drawing, pressing and picking in the field over time. It is useful once, as a chart of glass's progress, and is not something you navigate by daily.

**Prior art.**

- **IntelliJ**'s `PsiReferenceContributor` makes string literals into references with go-to and find-usages: Spring bean names, routes, i18n keys, SQL. "VS Code and Sourcegraph… cannot see that a string is a reference" is true of the defaults and false of the field. https://plugins.jetbrains.com/docs/intellij/reference-contributor.html
- **Sourcegraph SCIP** and cross-language indexers join languages in one graph of uses.
- **Darklang** and **Unison** keep code as structured definitions in a store. The Smalltalk image is code as live objects.
- **Glamorous Toolkit** is not "one world, no line". It drives Python, JavaScript, Rust and GemStone through remote bridges and Lepiter notebooks, and shows the crossing.
- **CodeSee** and every force-directed dependency graph give "position from use alone". The spirit itself lists this as where it starts, never what it offers.

**What is truly new.** A graph of uses whose nodes include functions written in glass's own language, and a broken address drawn as an edge into nothing. The second is a linter, and a valuable one: it would have caught `@input:pressed` going stale when the chassis took the archetypes (Session 35).

**What a person would learn.** Where the few crossings are, and which addresses are broken. A list in `text()` gives both, and nothing about it needs a WebGL boundary of light.

**Does it need glass?** The address-as-reference does, and it is an afternoon's work. The graph does not.

**Scores: novelty 4, information 3, usefulness 3.** The broken-address check alone would score 6 on usefulness for glass, and it is the one piece worth keeping.

---

## 3. Who knew what: the reading beside the change

**Claimed heart.** A commit says what its maker had read (16/60, Settled). So show a change against what its maker never saw, and against what other live branches are changing on the same declarations.

**What the field supports.**

- **16/60 is misread.** Knowledge records what was settled: "every change carries `at`, the heads it was made from"; "the engine keeps of it only the heads of the stores the change touches" (Knowledge lines 279, 2015). That is store heads, a version vector, for commits in the field. It is not a declaration-level reading trail, and it is not git commits. "Bright where they read it at its current version" has no settled ground.
- **The data is not in the field.** "The session's tool reads" are not kept. A session holon holds `kept`, `on`, `paths`, `said` and `voice`: the author's words and the session's answers "in substance", with no tool calls. They would have to come from Claude Code transcripts outside the field.
- **The branch half is real and is the most pressing need in this repository.** Sessions run side by side (39/12), and Session 38 existed to merge them. The example is concrete and current: `claude/engine-programs-4b8478` and this branch both touch `stores.ts`, `site/page.ts` and `site/host.ts`.

**Prior art.**

- **Palantír** (Sarma and van der Hoek, ICSE 2003 onward) is workspace awareness: showing which artifacts others are changing in parallel, before conflicts.
- **Crystal** (Brun, Holmes, Ernst and Notkin, FSE 2011) speculatively merges branches to warn of conflicts early.
- **GitLive** puts teammates' changes from every branch in the editor gutter, flags conflicts in real time, and lets you cherry-pick from the popup. That is idea 3's branch half, shipped. https://dev.to/gitlive/early-merge-conflict-detection-across-all-branches-in-vs-code-43mc
- **GitKraken**'s conflict prevention does the same at file level.
- **Mylyn** (Kersten and Murphy, 2005–6) records exactly "what you read" as a task context, a degree-of-interest model over methods and classes. It attaches that context to the task, and through it to the change. "No editor keeps what you read as part of what you commit" is wrong by twenty years. https://en.wikipedia.org/wiki/Task-focused_interface

**What is truly new.** Treating an agent's reading and a person's alike, and storing the read-set in the same field as the code. The first is cheap to state. The second waits on an unbuilt commit field.

**What a person would learn.** "Another live session is changing the declarations you are changing, and here is its brief." For glass, that is worth having tomorrow. The read-trail half is speculative.

**Does it need glass?** The branch half does not; it is `ahead` at declaration fidelity, and GitLive does it at line fidelity. What glass adds is the link from a branch to that session's brief and words, which is the genuinely useful step.

**Scores: novelty 2, information 4, usefulness 6.**

---

## Summary of scores

| Idea | Novelty | Information | Usefulness |
|---|---|---|---|
| 1. Ground | 4 | 3 | 4 |
| 2. One tree across the line | 4 | 3 | 3 |
| 3. Who knew what | 2 | 4 | 6 |

The ranking in the ideas document (Ground first) holds on meaning, and does not hold on information or on use tomorrow.

---

## Does any clear the bar? No. What would have to change

1. **Make the floor the first idea.** Declarations become holons through time (path plus name, as files are by path). Then pressing git gives:
   - each commit as the declarations it changed, signature or body, with the session that made it and its first lines of the author's words
   - each declaration with its own versions, uses and used-by, and every Knowledge paragraph or utterance that names it

   This is plain to build, beats `git log -L` because it joins words to code, and is respectable to an IDE user. Everything else rides on it.

2. **Fix Ground's join, or drop the claim.** Get the reason at edit time:
   - Record, per session, which utterance was current when each file was edited, as git-ai and Agent Trace do. Claude Code's transcripts hold this.
   - Store it in the session holon, so `behind(declaration)` returns one to three utterances, not 27 paragraphs.

   Until that exists, show "Knowledge paragraphs that name this declaration or file", found by name. That gives smaller recall and much higher precision.

3. **Show the reason as words, not light.** The author reads text; the agent reads `text()`. A pulse for Open says less than the word "Open". Keep light for one thing, if any: what changed since you last looked.

4. **Merge 3's branch half into the commit view.** Beside a declaration: "also being changed on `claude/engine-programs-4b8478`, Session 42's brief: …". That is GitLive plus the session's words. It is the one combination that is both new and useful for how glass is actually built.

5. **Keep 2's broken-address check as a function in the language.** Drop the graph.

---

## The spirit

**What in it produced these.**

- **It prescribes a look before a question.** "It draws as the makers of Airlock draw… light only, summed on black." The ideas then fit their data into intensity, shimmer, pulse and a boundary of light. Three ideas, three glow encodings, and a sixth return to the "history as light" direction the author already rejected.
- **It prizes a chain of why as the essence of code.** "A line of code carries the whole chain of why behind it." That steered all three ideas toward provenance and away from reading, navigating and changing code. These are the things the author named first ("commits and files in a usable way").
- **Its prior-art list is a design-world canon, which let the ideas claim firsts falsely.** It names GitLens, Sourcegraph, Glamorous Toolkit, Smalltalk, Code Bubbles, Light Table, Unison, CodeSee and Bret Victor. It omits the research lineage that did exactly these things: Hipikat, Deep Intellisense, Mylyn, Palantír and Crystal. It also omits the 2026 wave of AI provenance tools (git-ai, Agent Trace, Cursor Blame), which address precisely glass's situation of code written by agents from conversations. As a result each "why it could not be made elsewhere" claim is wrong.
- **Its register is elevated, which invites overclaim.** "Answers the one question no tool answers." Grand phrasing passes for reasoning; nothing in the spirit asks for a number before a claim.

**What it lacks.**

- **The real users.** These are an agent about to change code, which reads through `text()` and functions, and the author reviewing a branch's highlights. The ideas document admits it found this only late.
- **A measuring discipline.** It has no rule like "before ranking an idea, measure the coverage and precision of the join it rests on". One query showed Ground's join returns 27 paragraphs per session and that marks cover a tenth of Knowledge. That should have happened before Ground was chosen.
- **IDE craft.** Keyboard, search, go-to-definition, the diff, the first second after pressing. "Respectable from an IDE's point of view" was half the brief, and the spirit has no voice for it.
- **The syntax tree as a thing to rethink.** The author asked for the tree "broken down" so that a master gets ideas. The spirit holds the language engineer's view of the tree, then treats the tree as given and the history as the interesting part.
- **The critic it says it hears.** None was present, and the ranking shows it.

The spirit's best line is the one the ideas did not obey: "reaches first for the simplest thing only this makes possible." Here that is:

- a declaration as a holon through time
- the author's words reachable from it by name and by edit
- the other live sessions shown on it

It is not a lattice of joins with brightness on top.

---

Sources:

- Hipikat: https://www.cs.ubc.ca/labs/spl/projects/hipikat.html
- git-ai: https://usegitai.com/ai-blame and https://github.com/acunniffe/git-ai
- whogitit: https://docs.rs/crate/whogitit/latest/source/docs/src/introduction.md
- Cursor Blame: https://cursor.com/docs/integrations/cursor-blame.md
- Agent Trace: https://github.com/cursor/agent-trace and https://www.infoq.com/news/2026/02/agent-trace-cursor
- log4brains: https://github.com/thomvaill/log4brains/
- Swimm: https://smashingmagazine.com/2023/01/swimm-code-documentation-streamlined/
- GitLive: https://dev.to/gitlive/early-merge-conflict-detection-across-all-branches-in-vs-code-43mc
- Mylyn and the task-focused interface: https://projects.eclipse.org/projects/mylyn.context and https://en.wikipedia.org/wiki/Task-focused_interface
- IntelliJ reference contributors: https://plugins.jetbrains.com/docs/intellij/reference-contributor.html
- Lepiter (Glamorous Toolkit): https://github.com/feenkcom/lepiter

Palantír, Crystal, Deep Intellisense, Code Bubbles, DOORS and Polarion are cited from the literature and product knowledge; they were not fetched in this pass.
