# The twenty-second session

The twenty-second session (2026-11-24) set out to review the components, and the review spread into what they stand on. Its main result is that the page's query is now the browser's location, held in the field as a store. That store is an integration, and it serves its own `.glass`. The components were also moved out of glass's root store into a store of their own. The author held the work to a few values: simplicity, transparency and expectedness (22/5), one source of truth in the field (22/11), and sovereignty, meaning each thing stands whole by itself (22/31, 22/37). Two things are left open. Stores cannot yet be stopped. How a `.glass` is found and how addresses resolve waits on the git integration.

## The location: the browser's address as a store

A change of the query should simply update the location (22/7). Instead the page listened for any form submit, and a hidden variable decided whether a change pushed a history step. The pill was a form only to feed that listener (22/4). The author called this an antipattern (22/7). Now every change of the query is a step, and the listener is gone.

The location holds no copy of the address. There is one source of truth, and reverse functions carry changes back (22/11, 22/15). The author expected the location and the history stack to be projected into the field "in a first class manner" (22/13). So the location projects the address with its params by name, and the history as its stack. A change written through get's reverse goes back to the browser as a step or a move (22/16). Links are made from params. On the session's own reasoning, writing a path or an origin is refused, since the browser has not made that move (22/18).

The author wanted control over single-page-app behaviour (22/19). So the location takes a scope. It is either page, or origin, which makes it a single-page app. It follows the browser only from its first subscriber to its last. In the same change the session fixed the engine so that a read under way against an unmounted store fails that read instead of throwing (22/20). Glass's own app now runs as a single-page app on GitHub's pages: a 404.html sits beside the page, everything is named from the site's root, and the location takes the origin scope (22/23, 22/24). The location's spec is at 22/22: what it is given, the holons it holds, and how it reads, takes a change and follows the browser.

## An integration whole by itself

Starting an integration should create the integration, which defines its own shape (22/25). Having to tell it where its `.glass` lies is against sovereignty, which the author called part of glass's core value (22/31). The session proposed shipping the definitions in glass's root store instead (22/36). He refused that for the same value (22/37).

Where it landed was the author's proposal (22/37), and the session agreed (22/38): one store served two ways. The location lives in `integrations/location/`, and it is started by `browser.ts` or `machine.ts` given only its scope. Its types are kept in its own `.glass`, so that expressions can depend on them. Their ids are derived, so they stay the same on every run (22/33, 22/34). The running integration serves the same holons its `.glass` keeps, with the browser's live bodies. The session said that finding its store beside its own code departs from 12/135, where whoever starts a store hands it where its bytes rest, and that the departure was made for sovereignty. The cost is a limit of one running instance per `.glass`.

This raised how references behave, and there are two kinds (22/40, 22/42). A reference by id names no store, is answered by whatever store holds that id, and survives a store moving. A reference by address begins at a mount's local name, and it is the fragile one. The author found it right that a reference does not silently follow to a new store when the old one is gone (22/39). For the long run, the session held instead that an id is identity, so following it to another store is right, and that a store's identity is its root's id (22/40). That tension was not settled. The author recorded that finding a `.glass` must not be hard-bound to a URL, a discussion for the git integration (22/45).

## The components given a store of their own

Components kept in glass's root `.glass` are not whole in themselves (22/37), and the author asked for them to be moved out (22/43). The engine cannot move a holon between stores. So the session cut the 24 component holons out of glass into `components/.glass`, by one act on each strata store. The holons kept their ids, but the engine did not judge the move (22/44). Routes may now name their store, the page mounts the components, and the build finds code in any store. The long-term home for components is the git integration (22/31, 22/38).

## The components reviewed

The author found `realized`, the tables that mapped routes to component code, to be convolution (22/3). He asked for simplicity, transparency and expectedness (22/5). The pill is now a button given `io.remove`. `h` stays imported, and `jsx.ts` says that the compiler turns each tag into a call of it. The session advised this as the most transparent and expected choice (22/6).

The chassis should find components because they are already mounted in the field (22/7). As a pragmatic step until git (22/9), each component's holon now names its code on the web. The chassis finds every component in one read and loads what each names, and the build builds what the field names (22/10). `realized.ts` is gone. The list was a function returning a function only to carry a row's id, and it is now a plain function.

## The chassis and the site

The chassis is meant to work with any kind of UI, so separating out what belongs to one renderer honours its nature (22/9). The session agreed (22/10). The chassis keeps the field: the tree of drawings, finding components, live reads, the way back and problems. It does this over the bare contract of a node, with how to update it and let it go. Re-rendering a plain function and laying the result over the page by a morph is one renderer, to stand apart. The chassis is to be split into files by what each does.

The site's placeholder files, which only re-exported modules, are gone. The build now writes each module at its own path and names what is started from the site's root (22/9, 22/10).

## Debts

- Stopping a store. The store contract has no unmount, and the author made it a task for the near future (22/19, 22/20, 22/44).
- Asking a store for its root. The contract has no way to do this, so the location took the holon nothing else holds (22/26).
- Addresses resolving through a store's root id, references by id across stores (22/39, 22/40, 22/44), and a `.glass` not hard-bound to a URL (22/45).
- Moving a whole between stores through the engine. The components were cut by hand, and the engine did not judge the move (22/44).
- Several locations running at once. Each would need its own root and holons, with ids derived from its name (path: Many running locations; 22/44).
- The tests' glass still keeps its own components (22/44).
- The chassis apart from its renderer, and split into files: agreed, not built (path: The chassis apart from its renderer).
- The ask bar's open state is still a class on the page's body, found by selectors. It was left as it was (22/6, 22/8).
- Followed links leave the holon's id in the address, where the earlier page typed its name (path: Links leaving ids in the address).
- Deep paths reach the page through 404.html with a 404 status, which crawlers and the console see (path: Deep paths answered 404).
- Named at the start and not worked: the engine silently drops arguments a function does not take, the text form is kept for tests alone, and questions await the author on choosing a component as chrome, on who declares the natives, and on the old wiki and home still mounted (22/2, 22/3).
