# Reading session 22 from its drawing

## 1. What happened, in order

The session opened (1 to 3) by naming two debts: the engine silently drops what a function does not take, and the text form of expressions is kept only for tests. Both were put aside so the session could review components.

The component review (3 to 10) went through how components are written and loaded. Components keep importing h, and jsx.ts says plainly that each tag compiles to a call of h. realized.ts and its tables were removed: each component's holon now names its own code, and the chassis loads whatever the components already mounted in the field name. The author called that link pragmatic and said git is the long-term way to resolve code (9). The session also made the pill a button that calls io.remove directly; that change was its own and got no word from him. Alongside this (5 to 11) he leaned toward a chassis that does not care how UI is made, with rendering and morphing done by a separate renderer and the chassis split into files by job. None of that is built.

The address thread (5 to 24) came next. Every change to the query became a browser history step, the submit listener and its hidden push-or-replace variable were removed, and the chassis stopped handling links. The address got one source of truth in the field, tied directly to the browser's location and history (11). The location and history became holons with their own shape rather than text (15): params by name, a history position you can write to move, and the reverse of get sending changes back to the browser. Stores cannot be stopped, so for now the location follows the browser only while it has subscribers; stopping stores in general is near-future work. The location got a scope, page or origin, and origin means a single-page app (19). Glass's own app was set up as an SPA on GitHub Pages, with a 404.html as the fallback (23). He leaned toward the address being an integration kept in integrations/, not a store shipped with the site.

From 25 to 45 the thread turned to the integration's own store. An integration defines its own shape when it starts, rather than being handed glass's type ids (25). Components were taken out of glass's root store into components/.glass with their ids kept (37); the tests keep their own glass. Because the engine cannot move a holon between stores, that cut was done outside the engine. A side discussion (39 to 42) covered references by id and by address, and the session proposed id as identity, with addresses resolving through a store's root id. At 43 the author said "Fine, proceed", read as approving the plan the session laid out at 38. Under that plan an integration finds its .glass next to its code and is given only its scope. This departs from an earlier decision, 12/135. The location's types live in its own .glass, and the running location serves those same holons with bodies taken from the browser: one store served two ways.

It closed (45 to 46) with the rule for keeping the session: the kept session is the source of truth, the raw data is not shipped, so it is checked until it is correct and the author's typos are fixed.

## 2. Decided, open, let go

Decided: the debts were deferred; h stays, with jsx.ts explaining it; realized.ts was replaced by holons naming their code, with git as the long-term answer; every query change is a history step; the address has one source of truth with no link handling in the chassis; location and history are first-class holons; the location follows the browser only while subscribed; the location has page or origin scope; glass runs as an SPA on GitHub Pages; an integration defines its own shape; an integration finds its .glass beside its code and gets only its scope; the location is one store served two ways; components moved to components/.glass; the rule for keeping the session.

Leaning: a chassis that does not care how UI is made, with a separate renderer (not built); the address as an integration in integrations/.

Proposed and not taken up: the pill as a button calling io.remove; id as identity, with addresses resolving through a store's root id; moving a whole holon through the engine.

Open: running several instances of one integration (for now, one per .glass); how a .glass is located without being tied to a URL, to be taken up with the git integration. Stopping stores is named as near-future work.

Let go: nothing is marked closed. What was dropped is mechanism: realized.ts, the submit listener and hidden variable, link handling in the chassis, handing type ids to integrations, components in the root store, and 12/135's practice of telling an integration where its bytes are.

## 3. Working on one matter

Say the matter is how a .glass is located. I would read utterances 27 to 45, especially the plan at 38 and the approval at 43, then 12/135 to see what changed, then integrations/ and the location integration with its own .glass. I would also read the open note pointing to the git integration, and the decision at 9 that git is the long-term way to resolve code. I would not reopen the settled points: no handing type ids or byte locations to integrations, no second location store, and no moving components back into the root store. I would not treat the renderer split or the pill as decided, and I would not try to solve several instances along the way, since the one-per-.glass limit is deliberate for now.

## 4. What I could not understand

- What "the bare contract" is, what a holon is, and what get's "reverse" is; the drawing assumes all three.
- What 12/135 decided. I take it to mean session 12, utterance 135, but I cannot tell what it said.
- How settled the parts of the 38 plan really are, since only "Fine, proceed" approves them. The drawer flags this too.
- Whether the pill change was kept or undone. It is "proposed" but was built.
- The "References by id and by address" topic has no settled outcome, so I cannot tell whether references work differently now.
- Spans 5 to 10 overlap across three topics, so the order inside that stretch is a guess.
- Components were moved "keeping their ids" while the tests' glass "keeps its own". I could not tell whether that means its own copy of the components or simply its own store.
