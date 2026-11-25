# Session 14, read from its spans alone

## 1. What happened, in order

The session opened with the slowness and weight of strata's index (3-13). The question was whether the index could add only what each act changes and still answer every past head. It could: each entry is stamped with its act's number, and a history index reads about as much as a snapshot does. The author said go, and it was built. The main store now converts in 26 s to 133 MB, where before it took 5 min 54 s and came to 853 MB.

He then asked for a picture of the store's objects over a few acts, with the conversion's time shown step by step (14-17). Its stepper broke after the first step and was mended. He said it did not fully ground him.

Next came what in strata is not primal enough (18-33). He sensed that a decision had been lost, and the session found that it had: one act is one commit in every store it touches, and the commit holds the act whole with a content hash and a history hash. He pressed the session to reason rather than hand the work back. It drew the structure from the requirements, a free panel weighed it, and he took it "as leaned". The structure: a part has no prev, a commit is named by its history hash, runs are stamped by commit number, and a head names the commit and the runs.

Further speed work followed and gained little, 30.9 s against 32.8 (34-43). A second panel, each member cast to a narrow angle, found a race in the head, which was fixed. It also proposed indexing that trails the commits, as the consumer chooses, and a streaming merge. He distrusted the narrow panel and its verbosity. The session answered that none of it needs doing now.

Then the browser's storage, set against his wish for a decoupled paging module, "a Web3 gem" (44-51). It turned out to be a 64 MB cache woven into the OPFS storage, and strata had a cache of its own too. Neither was what he expected, since he had said the format, not caches, should remedy this.

Strata was measured without its cache (52-63). A run's index was being read whole on every lookup. He asked for panellists who are given everything and left free, never cast to an angle. They found the structure holds: runs become trees of 4 KB pages read in place, files are kept open, and the cache is removed. He agreed, three bugs they found were fixed, and reads came out the same with and without the cache.

Then what is common sense for the browser (64-67). Each blob keeps a read-only synchronous handle as its descriptor, and a pool of 4 KB pages, a module of its own, stands in for the page cache the browser lacks. On his go it was built. Reads take about twice the machine's time with the pool, and ten times without it.

Then how a published store reaches the browser (68-85). The index is fetched, not built. What reads wait on is fetched first, and the rest follows behind when loading whole. Each blob is gzipped by the site's build and unpacked in the browser, because the files sit on GitHub. Loading by ranges of pages was set aside. On his go it was built, and main is now 12.4 MB over the wire where it was 119.8.

Finally, at his asking, the session kept itself (86-92). Blank agents read it against the transcripts, and it closed with four summaries of its stretches of work.

## 2. Decided, open, let go

Decided:
- The incremental, act-stamped index.
- The commit structure: no prev on parts, commits named by history hash, runs stamped by commit number, a head naming the commit and the runs.
- Runs as 4 KB page trees, files kept open, strata's cache removed.
- The browser's handle-per-blob and page-pool module.
- A fetched, gzipped, ordered index for published stores.
- Implicitly, the practice of free panels rather than panels cast to narrow angles. The doubts say this was decided at 56.

Left open or merely proposed:
- From 34-43: trailing indexing and the streaming merge. The session said "not now", and he did not decide.
- The 44-51 surprise at the two caches is marked open, though the later spans seem to answer it.

Let go or set aside:
- Loading by ranges of pages (68-85).
- The narrow-angle panel as a method.
- The picture (14-17) was not taken further.

## 3. Working on one matter

Take the streaming merge or trailing indexing. I would look at 34-43 for what the narrow panel proposed and why he distrusted it. I would also look at 18-33 for the commit and run structure these would have to fit, and at 52-63 for the page-tree runs that came after and may change what a merge must do. I would not treat 34-43's proposals as wanted: they are the session's, made by a panel he distrusted, and answered "not now". I would also not reuse the cast-to-an-angle panel way of weighing them.

## 4. What I could not understand

- What "primal" means here, and what "an act", "a part", "a run" and "a head" are in strata. The spans use them as known terms.
- "Taken as leaned" is marked settled. Was the author's own word leaning, with the doubt that word carries, or a decision? The doubts read "Take it, as leaned" as deciding, but the phrase invites the other reading.
- Why 44-51 is open when 52-67 seem to close it. The doubts admit this.
- "A Web3 gem" is unexplained.
- In 64-67, "twice the machine's time": is the machine native strata, and are these reads in the browser?
- Whether 34-43's race fix came in the speed work or was separate.
- Whether the 26 s and 30.9/32.8 s figures measure the same thing.
