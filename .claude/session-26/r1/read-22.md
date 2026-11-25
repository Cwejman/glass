# Session 22 from its spans alone

## 1. What happened, in order

- **3-8.** The author reviewed the components. The pill became a button that calls io.remove. h stayed imported and is now named outright in jsx.ts. The hidden state that let the address wait for a submit before taking a history step was dropped, so every change to the query is now a step, as he asked. Built.
- **5-10.** At the same time, the chassis stopped binding components through realized.ts and the site. Each component's holon now names its code, and the chassis loads whatever the field names. This is called pragmatic until git takes it over. Built, and realized.ts is gone.
- **5-11.** The author also argued that the chassis should not care how UI is made. That would make re-rendering a function and morphing the page a separate renderer, with the chassis split into files by what each does. The session agreed. Not built.
- **9-16.** The browser's address became an integration called the location and moved into integrations/. Its syncing and link handling were dropped in favour of one source of truth. It was then projected as first-class holons named address, params and history, and writes to them go back to the browser through get's reverse. Built.
- **17-24.** Router or reload: the location follows the browser only while it is subscribed. It takes a scope, page or origin, for single-page mode. The app became a single-page app on GitHub Pages by way of a 404.html. Stopping a store in general was left as a task for the near future.
- **25-44.** Where an integration's definition lives, for the sake of sovereignty. The options went in this order:
  1. a .glass handed in at start;
  2. projecting from code with derived ids;
  3. the author's idea of one store served two ways, where strata keep the location's .glass and the running integration serves the same holons.

  Built, with the limit that each .glass can have only one running instance.
- **35-44, inside that.** The author refused to keep components in glass's root store because it was "not whole". They were cut out into components/.glass with their ids kept. The tests' glass still holds its own components. How a .glass is found was left for git.
- **39-42, inside that.** How references behave. By id, a reference names no store and survives a store's move. By address, it goes from a mount's name and is fragile. The author took the gist. The session's longer-run view was not taken up: that an id is identity and a store is known by its root's id.
- **44-45.** The open matters were listed.

## 2. Decided, open, let go

**Decided:**
- the pill as an io.remove button
- h kept explicit
- every query change is a history step
- components are found by their holon naming their code (realized.ts removed)
- the location as an integration, with address, params and history holons and reverse writes
- the location follows the browser only while subscribed, with a page or origin scope
- SPA on GitHub Pages via 404.html
- one store served two ways for an integration's definition
- components moved to components/.glass

**Leaning:** the chassis made agnostic of how UI is made, with the renderer separate and the chassis split into files. Agreed but not built.

**Proposed and not taken up:** an id as identity, and a store known by its root's id.

**Open:**
- stopping a store
- addresses through a store's root id
- moving a whole through the engine
- several locations
- resolving a .glass without hard-binding it to a URL (for the git integration)

**Let go:**
- the hidden submit-gated history state
- realized.ts and binding through the site
- the address's own syncing and link handling
- the earlier options for where a definition lives: a .glass at start, and projection with derived ids
- components in the root store

## 3. If I worked on one matter

I would take the chassis and renderer split, the one leaning matter.

**Where I would look:** the chassis files, jsx.ts, and the component holons that now name their code, since that is how loading works now. The location in integrations/ would also be worth reading as a recent example of something split out by role.

**Where I would know not to go:**
- realized.ts and the site's binding are gone.
- The location's old syncing and link handling were deliberately dropped.
- How a .glass is found belongs to the git discussion, not here.
- Stopping a store is its own task.

I would also confirm with the author before building, because he said "not saying I'm right".

## 4. What I could not understand

- **The vocabulary is assumed throughout:** holon, field, strata, chassis, get's reverse, "a whole", mount, sovereignty. I can follow the moves but not why they matter.
- **"One store served two ways"** is unclear to me. I cannot tell whether strata and the running integration are two processes, two views or two layers of one store. I also do not know why that limits each .glass to one running instance.
- **The overlapping spans are hard to place.** 5-8, 5-10 and 5-11 share utterances, as do 35-44, 39-42 and the wide 25-44. I cannot tell which utterances belong to which matter. The wide span hides the order of the turns, for example when the components move happened relative to the definition decision.
- **The tests' glass** "still holding its own": I cannot tell whether that is intended or a leftover.
- **The "for the record" item** at 44-45 is unclear. The .glass-to-URL resolution is listed as open, yet it also seems handed to a future discussion. I am not sure whether anything is expected of it now.
- **"Router or reload"** is named as a question, but I do not know what reload would have meant or why it lost.
