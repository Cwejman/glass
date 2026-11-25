# Session 14 read from its drawing alone

## 1. What happened, in order

The session was about strata, which reads as a versioned store that has an index, commits and runs, and about publishing such stores to a browser.

- **3 to 13.** The first question was how strata's index should keep up with commits. It was settled that the index covers every commit but each act adds only what it changes. Each entry carries its act's number, so a head reads the newest entry at or before itself. Building indexes lazily was raised and put off.
- **14 to 35.** The session went back to how strata is laid out and how a commit works. A "lost decision" was restored: one act makes one commit in every store it touches, and the commit has two hashes, one for content and one for history. The layout was settled in the same step:
  - a part with no prev;
  - commits named by their history hash;
  - runs stamped with the commit number;
  - a head that names both the commit and the runs, so compaction changes the index and never the history.
  Facts are diffed against the version before rather than stamped by version, because stamping was slower. A visualisation of the store (14 to 17) seems to have led to an assessment at 18. Everything here was settled at 32 by "Take it, as leaned".
- **36 to 43.** Further speed work was weighed and deferred. The author stopped trusting the panel that weighed it. Three things were left open: whether the index may lag behind commits, a streaming merge, and cleaning up runs the converter leaves behind.
- **Panels, at several points.** In passing, the author settled at 56 that a panel is given everything and left free to explore, not given narrow angles.
- **48 to 63.** Strata keeps no cache of its own. Runs are trees of 4 KB pages read in place, and the OS page cache does the caching.
- **44 to 47 and 64 to 67.** In the browser, blobs are held open through read-only synchronous handles. A separate pool of 4 KB pages stands in for the missing page cache. This was settled at 66.
- **46 to 48 and 68 to 85.** Publishing stores to the browser:
  - The build writes stores gzipped and the browser unpacks them itself (settled at 80).
  - What reads need is fetched first and the rest follows in the background (settled at 84).
  - Fetching the index with the store was proposed.
  - Lazy loading by pages was left for later.
  - "The engine beneath its top, drawn whole before any code" was proposed as next.
- **86 to 92.** The session was kept, meaning its record was written.

## 2. Decided, open, let go

**Settled:**
- the index by acts;
- one act makes one commit across every store it touches, with content and history hashes;
- the strata layout, where compaction moves the index but not the history;
- diffing facts instead of stamping them;
- panels left free;
- no own cache, relying on the page cache;
- browser handles plus a page pool;
- gzipped build output that the browser unpacks;
- fetching what reads need first.

**Open:**
- whether the index may lag behind commits for bulk work;
- a streaming merge for stores bigger than memory;
- cleanup of leftover converter runs, which is blocked by a race with merges;
- lazy page-wise loading in the browser.

**Proposed, not taken up:**
- lazy index building;
- no further speed work now;
- fetching the index with the store;
- the engine beneath its top as the next work.

**Closed:** nothing is marked closed. The further speed work was in effect let go "for now", but it is marked proposed.

## 3. Working on one matter

Say I took the leftover converter runs. I would look at utterances 35, 38, 83 and 85 under both "Further speed work" and "Publishing stores to the browser". The key constraint is that a cleanup must not remove a run that a merge is about to name. I would know not to treat the current grace period as accepted design, because the author called it hacky. I would also not rework the commit or head layout, which was settled at 32.

For the engine as the next work, I would start from 43, 82 and 83 and draw it whole before writing code. That framing was the session's proposal, not the author's decision.

## 4. What confused me

- **Undefined terms.** "Act", "part without prev", "runs", "head", "the converter", "the grace", "the engine beneath its top" and "its top" are never explained.
- **"The lost decision".** I cannot tell what was lost, or when.
- **The two hashes.** "Every store's part and two hashes" is ambiguous: two per store, or two for the whole commit?
- **The panel.** It is unclear whether this means a group of agents or reviewers. "The session's own inference" hints at agents.
- **Odd spans.** The panels topic's scattered spans (30 to 31, 38 to 39, 42 to 43, 56 to 57) suggest it came up repeatedly in passing. The overlap at 46 to 48 between the browser's storage and publishing is acknowledged in the doubts.
- **What was settled at 32.** Three statements all rest on the brief go-ahead "Take it, as leaned", so how much the author explicitly chose there is uncertain.
- **Lazy index building.** It is marked proposed even though it was "put off". That reads more like closed or open.
- **The gaps.** Nothing covers utterances 1 and 2, which the doubts say were bootstrap, or 18 to 19 beyond the note about an assessment at 18.
