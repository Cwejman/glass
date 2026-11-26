# The twenty-second session

The twenty-second session, on 2026-11-24, was the author's review of the components and the chassis, and it came to one value held throughout: the field keeps one source of truth, and each part stands whole by itself. The query had been kept by the page and synced with the browser's address. He would have none of it: "There's only one source of truth in the field, and that's how it is. That's why we have reverse functions" (22/11). So the browser's address and history became the location, an integration projecting them into the field and taking changes back. Held to sovereignty, "autonomy is part of our core value, sovereignty, standing whole by itself" (22/31), the location came to ship and serve a store of its own, and the components left glass's store for theirs.

The session itself is in the author store, under Sessions, as *A twenty-second session: the components reviewed, …*. What it built is described in Knowledge, under The interface and Meeting the world.

## Each component's holon names its code

This came first, and it dissolved the most glue. The author asked why components were bound to their code through tables reached from the site (22/5). He held that "the chassis should naturally find the component because they are already in the available field … and the components code is linked to the holons of the components.... then all of this glue is dissolved" (22/7). So each component's holon now names its file on the web. The chassis finds every component in one read and loads what each names, and the build builds what the field names; the binding tables went (22/10). The link is a file path for now, since git is to carry code later: "we were going to use Git for that in the next step, but just do something pragmatic for now" (22/9).

The review mended smaller things on the way:

- The pill is a button given `io.remove`. It had been a form only so the page could catch its submit and decide, by a hidden variable, how the query's next change landed; the author called it "hidden state logic" (22/5), and the variable went (22/8).
- `h` stays imported in each component, said plainly in `jsx.ts` as what the compiler turns tags into. The author asked for "simplicity, transparency and expectedness" (22/5); keeping it was the session's advice (22/6).
- The list is a plain function, no longer one returning another (22/10).
- The site's placeholder files went, each module built at its own path (22/9, 22/10).

## The query became the browser's address

The author asked that changing the query "just update the location", calling the page's handling "a clear antipattern and complication and not honouring of the simple nature of the system" (22/7). The session first left the query kept twice, synced, and the chassis handling links, and named these open (22/10). He answered with the one source of truth (22/11). So the query's buffer, the syncing and the chassis's link file went, and the query is now the location's param q (22/12). Every change of it is a step in the history, Backspace's included (22/8). Links are plain; within the page the Navigation API takes them, so the page does not load again (22/12).

Its shape turned on the author's word. The session first made the location one holon holding the address as text (22/12). He asked that it "project the properties of the history stack and the location in the field in a first class manner. text doesn't sound like it" (22/13), and the session judged its first version not yet sane (22/14). The direction is his; the shape is the session's (22/14, 22/16): three holons, `address`, `params` and `history`, history's `at` being the entry shown.

Changes go back the way any value proposed on the page goes back to what gave it, ending at `get`: "get() then has a reverse so changes can propagate" (22/15). A param written becomes a step in the history, and moving `at` moves through it. The entries are the browser's alone (22/16), and the origin is never written, since leading off the site would take the page with it (22/18, 22/20).

Single-page routing is the author's requirement, "having SPA control is a good requirement", as a setting or a separate integration (22/19). The session made it a setting, a scope of `page` or `origin` (22/20). It had held single-page apps unworkable on GitHub's pages, and conceded when he said he had made them there (22/21, 22/22). At his word, "Sure turn on SPA for our app" (22/23), the app became one: the page written again as `404.html`, and everything it loads named from the site's root (22/24).

The location follows the browser only from its first subscriber to its last, so an engine unmounting it lets it go; and the session mended, on its own, a read under way that met a store unmounted, which now fails rather than throws (22/20).

## An integration stands whole, with a store of its own

The location first needed glass's type ids handed in to make its own root. The author found that backwards: "starting an integration should just create itself, it defines its shape itself" (22/25). The session gave it a `.glass` of its own (22/26), and then had to hand it that store as it started. He doubted the step, "perhaps it was a mistake to make an integration have its own .glass if it can't serve it itself" (22/29), and held that being handed where it lives is tedious, against sovereignty (22/31).

The session then told the definition from the instance (22/32). The types are the same for every location; an instance's holons differ per run and keep nothing. The author wanted the types kept, "so that you can depend on it in your own expressions" (22/33). The session answered that ids derived from what a thing is are the same on every run, and that expressions mostly name by address (22/34), which he welcomed (22/35).

The settled form is his question: could "the running integration serve the same holons, under the same address, unifying and simplifying from one point of view" (22/37). The session drew it (22/38) and he took it, "Fine, proceed" (22/43). The location's `.glass` lies beside its code in `integrations/location/`. Running, it serves that store's holons under the same ids with the browser's bodies; not running, strata serves the store as kept. It is started given only its scope, by `browser.ts` or `machine.ts`, and one instance may run per `.glass` (22/38, 22/44).

That departs, for the integration only, from the rule that whoever starts a store hands it where its bytes rest (12/135); the departure is the session's, for sovereignty (22/38). Three things stay open. Whether stores in general should be handed their storage, the author said he had not "reflected on the details" (22/29). An integration bringing a store of its own beside the field's "causes consideration" for him, with no package management yet "as we are in a pilot phase" (22/35). And in a page the location finds its store at a URL, which he holds cannot stay: "it can't be hard-bound to some URL, this is the discussion to take as we progress with git integration I think" (22/45).

## The components became a store of their own

The session proposed keeping integrations' definitions in glass's store, as the components were (22/36). The author refused it, and on the same ground moved the components out: "do you mean components are declared in the root .glass? That doesn't make sense. Definitely not, again the values of something being whole in and of itself" (22/37), and later "resolve the components in root glass as well" (22/43). They now stand in `components/.glass`, standing on glass, and a route may name its store (22/44).

The engine cannot move a holon between stores, so the cut was one act written to each strata store, outside the engine's judgment, the 24 holons keeping their ids (22/44).

## The chassis is to stand apart from its renderer

The chassis was 854 lines, about a third of it work the page had done (22/6). The author asked whether its DOM side should be a helper apart (22/7). The session first advised against any helper beneath the chassis (22/8). He answered that he rejects only "the unnecessary using of helpers inside components", and that "the chassis is supposed to be able to go with various types of UI implementation, so it's agnostic. So if that is by nature the case, then allowing that decoupling is actually honoring its nature, right?", adding "Not saying I'm right" (22/9).

The session took his reasoning (22/10). The chassis keeps the field: the drawings, finding components, reads, the way back and problems, over the bare contract of a node with how to update it and let it go. Rendering again and laying the result over the page is one way of making UI, a renderer of its own, and each concern is to be a file. It is the path *The chassis apart from its renderer*, not yet built.

## References by id and by address behave differently

Weighing two running locations, the author asked how references work, "Thinking about the absolute future, not a pilot phase" (22/39). He asked whether the gist is two kinds that behave differently, and the session confirmed it (22/41, 22/42): a reference by id names no store and survives stores moving; an address begins at a mount's local name and is the fragile one.

They part on what a reference by id should do when its store is gone. He held that if another store is mounted with the same holon, "it makes sense though that it doesn't automagically point to the new place" (22/39). The session held following an id to whatever store holds it right, with which store to trust the question, and proposed a store's identity be its root's id, addresses and dependencies resolving through it (22/40). It is open, the thread *Addresses through a store's identity*.

## Debts

- Stopping a store: the store contract has no way to let a store go. The author asked to solve it or make it a clear task; the session made it a task for the near future (22/19, 22/20).
- The components cut outside the engine's judgment, since the engine cannot move a holon or a whole between stores (22/44).
- The tests' glass still keeps its components (22/44).
- The location takes as its root the holon nothing else holds, since a store cannot be asked which holon is its root (22/26).
- The bar's open state left as a class on the page's body, found by selectors (22/6, 22/8).
- The engine letting go, without a word, of arguments a function does not take; and the text form of expressions kept for tests alone. Both named at the start (22/2, 22/3).
- Noted as paths: a link leaves a holon's id in the address where names were typed before; deep paths answer 404 on GitHub's pages, seen by crawlers; several locations at once would want each instance its own root and holons.
