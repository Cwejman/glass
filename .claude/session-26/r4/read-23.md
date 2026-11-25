# Reading session 23 from its drawing

## 1. What happened, in order

The session ran about 157 utterances and reads as two sessions in one.

**The UI design, 1 to 49.** After the bootstrap (1 to 4) the author held that navigation lies outside whatever draws. A card is only a card, glass is navigation-agnostic at its core, and the reader is one example of navigation (settled at 21). From 23 the talk turned to input. Input that means something elsewhere passes up the holarchy until something that declared it captures it, though how is not yet reasoned. Gestures can be reserved at the root as data, as the right-click is for the context menu. The context menu is pure matching over the holarchy at the place clicked, and it is shown in an overlay layer. Layers and an overlay layer were settled at 29; what stands in the overlay is owned by its source, as a portal.

Around 30 to 37 three agents were sent out free, bootstrapped from the field rather than given narrow briefs. Their findings appear to have fed 38 to 48. Every io.draw makes its own drawing in the holarchy; the chassis was wrong to record a drawing at its parent's place; anything pressable, rows or cells, must be a component, and a table is a kit (settled at 40). Then io.pick goes, because choosing a component is a WYSIWYG edit of the holarchy (settled at 44). Typing in the expression bar must not lag, and tracking a holon through its commits is the way to explore that (44).

Still open from this stretch: how completion is done, and chrome (focus rings and the like, which components must not implement themselves, with nesting unsolved). At 46 the author leaned towards making commits first-class, so that an action such as going back in history would be a commit with a target. At 48 to 49 the session proposed an order of work, which was not taken up as settled.

**The turn to the field and the elevation, 50 to 157.** At 50 the author said his own site, his body of work, is to be built on glass, and that a malleable UI is a crucial goal. That led into how the field itself is structured. He wants one condensed place from which to see and steer every idea that matters (52). Threads, paths, cycles and condensations were later let go (110), and every session is to be read again and redrawn.

The elevation model came next (62 to 83 and 102 to 117). A session comes down into spans, a span being a from-to range trusted inside and not outside. A topic is a short-named collection of statements that holds spans. Statements say what they convey and are kept few. From 84 to 93 the session talked about drawing every session this way; at 94 statements were placed as anchors between the sessions and Knowledge, with Knowledge's briefs being the spec. Planning (94 to 115): work is not typed as steps but grouped into briefs in Knowledge, with the order written in prose there (100).

Statuses (118 to 138): one status per statement, open, proposed, leaning, settled or closed, pointing at its cause, with its history kept as its versions (138). Work is kept apart from status (132). Writing Knowledge (128 to 157): Knowledge is to be rewritten whole once the elevation is done and is marked stale until then (152). Writing it from a session is a practice, not a rule (154). Keeping the field means a short handoff that stays unratified until he has read it (156). His pre-written scripts are to be dropped once commit expressions are better (148).

## 2. Decided, open, let go

- **Decided:** navigation sits outside drawing. Gestures can be reserved at the root as data. The context menu works by matching and renders in the overlay. Layers and an overlay with portals. Every io.draw is its own component, and pressables are components. io.pick is removed. Typing must not lag. The body-of-work goal. One condensed field. The elevation: spans, topics, few statements written to convey. Statements sit as anchors below Knowledge. Work is grouped into briefs. One status per statement, with work kept apart from it. Knowledge to be rewritten whole and marked stale until then. Writing Knowledge is a practice. Handoffs are short and unratified. Scripts dropped later.
- **Leaning:** input bubbling up the holarchy to whoever declared it. Commits as first-class actions. Sending agents free.
- **Open:** how completion is done. Chrome and how it nests.
- **Proposed, not taken up:** the order of work at 48 to 49.
- **Let go:** threads and paths, cycles and condensations. The 52 decision to keep condensations was reversed at 110.

## 3. Working on one matter

Say I took on **completion**. I would look at 27 to 31 and 38 to 48 (Layers and overlays), and especially 31, 38, 46 and 48. I would also read the chrome talk at 40 to 44, since a popover's ring and its ownership overlap with completion. I would treat as fixed that it renders in the overlay layer as a portal owned by its source. I would not pick the input's own popover as it was drawn, and I would not define completion at the reader's root. I would stay out of 50 onward, which is about the field and not the UI. I would also hold the proposed order at 48 to 49 loosely, since he never adopted it.

## 4. What I could not understand

- Several terms are never explained and would need the field: the holarchy, holon, chassis, the reader, the expression bar, io.draw, io.pick, kit, propose, the elevation, Knowledge, briefs, and "the rule".
- The second completion statement is hard to parse. I can't tell what "the opposite of what was drawn" means, or whether "taken apart" means decomposed into components or argued against.
- "Typing latency" is marked settled while the solution is open. The doubts note explains this, but the statement on its own reads as decided.
- The context-menu statement says "nothing adds its entries". I can't tell whether that means no component registers entries, or that the entries come only from matching.
- In "Field structure", the statement that is marked settled is itself a letting-go, so "closed" might have been expected.
- I can't tell what 58 to 61 and 84 to 93 actually contained, because they have few or no statements. Utterance 157 is the last span and is not described.
- I can't see what the three free agents found. Only the method of sending them is drawn.
- The six overlapping topics in 27 to 49 make it hard to see the sequence there. I worked out the order mostly from the "by" numbers.
