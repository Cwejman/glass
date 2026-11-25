# Session 22, read from its spans alone

## 1. What happened, in order

The session began by reading itself in from Knowledge and the two sessions before, and saying where things stood (1-2).

It then reviewed the components (3-10). The pill became a plain button. The import of h was kept and said openly. The glue that bound components to their code was let go: from now on each component's holon names its own code, and the chassis loads it. This was called a pragmatic step until git carries the code.

Running alongside this, and starting at 5, two larger matters came up. The first was that the chassis should not care how UI is made (5-11). Rendering and morphing move out into a separate renderer, the chassis keeps only the field, and its code is split into files by what each part does. This was agreed but not built. The second was the address (5-16). Its hidden state was let go. The browser's location became an integration with a single source of truth: the location and the history are projected into the field as holons, and get's reverse writes them back.

The location's loose ends came next (17-24). The location got a scope, either a page or a single-page app over the origin, and the app itself was made a single-page app. Stopping a store in general was put off as a task for the near future.

The longest stretch (25-44) asked whether an integration should define itself. The answer was yes: the location keeps its types in its own .glass and, while running, serves those same holons under the same address. It stands whole without being told where it lives. Running several instances at once was left open. Inside this stretch, two side matters came up:
- How references behave when stores move (39-42). A reference can go by id, which survives a move, or by address from a mount's name, which is fragile. For the long run the session proposed knowing a store by its root's id. The author did not take this up.
- Moving the components (37-45). They were taken out of glass's own store into a store of their own, since they are whole in themselves. How a .glass file is found, never bound to a URL, was left for the git integration.

The session ended by keeping itself in the field (45-46): the author's words corrected, the answers kept by their essence, and checked until nothing was wrong.

## 2. Decided, open, let go

Decided:
- The pill is a plain button.
- h stays imported, and this is said openly.
- Each component's holon names its code, and the chassis loads it (until git carries the code).
- The chassis stays agnostic of UI: a separate renderer, and the chassis split into files (agreed, not built). The drawer of the spans doubts this was firmly settled.
- The location is an integration with one source of truth, projected as holons and written back through get's reverse.
- The location has a scope (page or SPA over the origin), and the app is an SPA.
- An integration defines itself: its types live in its own .glass and it serves them at the same address.
- The components live in their own store.

Left open or deferred:
- Stopping a store in general (a near-future task).
- Running several integrations or instances at once.
- How a .glass is found (deferred to the git integration).
- References across store moves: knowing a store by its root's id was proposed and not taken up.
- The debts named at 2, dropping arguments and the text form. The author passed over them, per the doubts note.

Let go:
- The glue binding components to their code.
- The address's hidden state.

## 3. Working on one matter

Say the chassis/renderer split, since it was agreed and not built. I would look at utterances 5-11, especially 9, where the author reasons with doubt, and 11, where he approves. I would read those to find out how firm the agreement really is before building. I would also read 5-16, because the location and renderer matters began at the same point and may share assumptions about what the chassis keeps.

I would not treat the 39-42 proposal about store identity by root id as decided, and I would not build on it. I would also not try to settle how a .glass is found. That belongs to the git integration.

## 4. What I could not understand

- Many terms are never explained: holon, the field, the chassis, the pill, h, get's reverse, .glass, mount, integration, store. I can follow the structure but not the substance. I don't know what "get's reverse" does, or what "serves those same holons under the same address" looks like in practice.
- Overlapping spans make the order hard to read. 5-11, 5-16 and 3-10 all overlap, and 37-45 straddles the end of 25-44. I cannot tell which utterances belong to which matter.
- "Settled by 43" covers both the self-defining integration and the components' move. I can't tell whether one utterance settled both or the two were bundled.
- Stopping a store is mentioned in the location span (17-24), but I don't know why the location raised it.
- The SPA decision ("the app is made a single-page app") is unclear about which app is meant, glass itself or something running in it.
- The doubts note says the debts at 2 got no span, but the first span (1-2) has no stand, so nothing there signals that they were set aside.
