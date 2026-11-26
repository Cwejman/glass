# The twenty-second session

The twenty-second session, of 2026-11-24, carried on the author's review of the components and the chassis. It ended with the query made the browser's own location, an integration that ships and serves its own store, and with the components made plain and moved into a store of their own. The author held the work to simplicity, transparency and expectedness (22/5), to one source of truth in the field (22/11), and to each thing standing whole by itself (22/31, 22/37). Left open is how a store is found without being bound to a URL, which he leans to taking up with the git integration (22/45). The session is kept whole in the author's store as "A twenty-second session".

## The location

The query is no longer state the page keeps. It is what the browser's address asks, read from the location, which projects the address, its params and the history stack into the field as holons, and writes back through the reverse of `get`, as steps in the history or moves through it (22/13 to 22/16). Its ground is one source of truth: nothing is kept in step with the browser, and the store simply moves when the browser does (22/11, 22/12).

It is an integration, not a store, as the author told them apart: the buffer a store, the address an integration, so it moved into `integrations/` (22/9, 22/10). At his call every change of the query is a step in the history (22/7, 22/8); the session made Backspace's a step too, where it had first proposed to exempt it (22/6, 22/8). Links are plain, made from params in one place, and the chassis handles none, which the author said made no sense in it (22/11, 22/12, 22/16).

The location has a scope, page or origin, the second a single-page app, which the author asked for as a setting (22/19, 22/20). At his word the app now runs that way, the page naming its code, looks and stores from the site's root and served for any path by a 404.html, so deep paths open (22/21, 22/23, 22/24). It follows the browser only from its first subscriber to its last, so unmounting it lets it go (22/20).

## An integration serves its own store

An integration defines its own shape: "starting an integration should just create itself" (22/25). So the location's types and holons are kept in a `.glass` beside its code, where others can depend on them. The author did not want that to mean two stores in practice (22/35), nor the definitions declared in glass's root, which would not be whole (22/36, 22/37). He asked whether the running integration could serve the same holons under the same address (22/37), and the session took that up: one store served two ways, strata serving it as kept and the running location serving it with the browser's bodies (22/38, 22/43, 22/44).

The location is started given only its scope and finds its store beside its code. The session proposed this as a departure from the earlier ground that whoever starts a store hands it where it rests (12/135), on the author's value of sovereignty, which he had offered unsure (22/31, 22/38); he accepted it (22/43). Its limit is one running location per `.glass`, which the author named the problem (22/39); several would need each instance its own holons, with ids derived from its name, kept as the path Many running locations.

Two kinds of reference were told apart on the way: by id, which survives a store moving, and by address, from a mount's name, the fragile one (22/40 to 22/42).

## The components plain, and in a store of their own

The review read the components for hidden state and needless glue, the author finding what he saw convoluted (22/3). The pill had been a form only so the page could mark a step by listening for any submit, a hidden variable he called an antipattern (22/5, 22/7); it is now a button given `io.remove`, and the listener is gone (22/8). `h` stays imported, the most transparent and expected choice, as the session advised and he agreed (22/6, 22/7).

Each component's holon now names its code, and the chassis finds every component in one read and loads what each names; realized.ts and its tables are gone, and the list is a plain function (22/7, 22/10). The author took this as a pragmatic step toward the git integration, the long-term way (22/9).

Components declared in glass's own store are not whole (22/37), so they were cut out into `components/.glass`, 24 holons keeping their ids, and routes may name the store they come from (22/43, 22/44).

## The chassis apart from its renderer

The chassis is meant to go with many kinds of UI, so decoupling what renders from it honours its nature, the author reasoned, not claiming to be right (22/9). The session agreed: rendering again and morphing over the page is one renderer, and the chassis keeps the field over the bare contract of a node with how to update it and let it go, each concern a file of its own (22/10). The author accepted it (22/11). It is not yet built, kept as the path The chassis apart from its renderer.

## Debts

- Stopping a store: the store contract cannot let a store go; the location listens only while subscribed, the rest made a task for the near future (22/19, 22/20).
- The components were moved out of glass by acting on each strata store directly, unjudged by the engine, which cannot move a holon between stores (22/44).
- The tests' glass still keeps its components (22/44).
- Addresses resolved through a store's root id, named and not built (22/40, 22/44).
- The store contract cannot say which holon is its root, so the location took the one nothing else holds (22/26).
- The bar's open state in asking is still a class on the page's body, found by selectors (22/6, 22/8).
- Two debts named at the start and not reached: the engine passing over arguments a function does not take without a word, and the text form kept for tests alone (22/2, 22/3).
- The paths kept: Links leaving ids in the address, where names were typed before; Deep paths answered 404, a real status a crawler and the console see.
