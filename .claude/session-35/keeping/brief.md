### Session 35

The thirty-fifth session, on 2026-11-30, took up the thirty-second's debt, the page assembled in code, and went to its root: what a chassis is. With the author it drew three things apart. The chassis is the field's side of drawing, a program consuming the engine and knowing no platform. The renderer owns the surface: its nodes, its events, its title. Layers are just a component. Reserved input now lands in the field as presses, and what a press opens is drawn from data, so nothing is handled in code. The principle it moved toward is his: no glue in the code, the page only starting what runs (35/7, 35/13). In the middle he lost trust, as the session's drawing of chassis, SDK and renderer ran ahead of him and contradicted itself, and he asked it to take responsibility and justify every cut (35/19, 35/21, 35/23). All of it stands on the branch `site/chassis-configured`, not on main and not yet reviewed whole.

#### The chassis, its renderer, and layers

The page starts the threads and the stores, then starts the chassis, and nothing else, as the author held (35/13). The chassis is a program consuming the engine, given it as every program is (35/15). It is given only the engine, how a component's code is loaded, and its renderer, and finds what glass ships itself, since glass is a dependency (35/39).

The line between chassis and renderer falls where each fact has one home (35/23, 35/24). What depends on the platform is the renderer's: nodes, laying a render over the last, events, which drawing stands under the pointer, the document's title. What does not is the chassis's: reads, finding a component by type, the way back, problems, where a drawing stands, which inputs are reserved. This honours his lean that the chassis be agnostic of how UI is made (22/9). The session first named a third part, an SDK, then took it back, since nothing but the web would use it (35/18, 35/21, 35/22).

A renderer speaks only to its chassis. Whoever sets glass up starts the root renderer and hands it to the chassis, as stores are handed to the engine (35/25, 35/26). Its face is drawn with a store's shape: `show`, what to draw now, each drawing with what it was given and the answers to its reads; and `subscribe`, what happens there (35/27, 35/28). A nested renderer uses the same face. Only the line is to be built: no wire between them, no nesting, until a second renderer exists (35/29 to 35/31).

Layers are no part of the chassis. A Layers component at the root holds the reader on the ground and an Overlay above it, as the author asked (35/15, 35/16).

#### Presses, and what they open

The chassis reserves inputs, as OpenLight's reservations did: a right-click, mod+k, and /. The renderer catches a reserved input before any component sees it, and says where it landed: the uses from the root, the holon there, the point pressed. The chassis lands a press, a holon, in its own store. What a press opens is the site's data, Opened: a right-click opens Place, the levels of where it landed, with the level chosen edited below; mod+k opens the reader. Overlay draws each press. Closing is the way back removing the press, so what is shown is pure compute over what is kept, as he put it (35/33). Presses live in a buffer, so a refresh clears them, which he accepted for now (35/33).

The reader's bar is in the field too: whether it is open is a holon the page's Reader is given, / sets it open, and the input proposes it closed. To get there, `open` was made a required input, since the way back cannot pass a placeholder through an optional one.

#### What left the page

The bindings went, which made no sense to him (35/11); the title is now the renderer's, named by the chassis's configuration (35/33, 35/39). The place menu, the keys and the bar's state, all code at the page, went for the above. The page showing it is busy is the renderer's chrome, told by the chassis, and not in the field: every kept read runs again when any store moves, so committing a wait would set off the reads it reports. The document integration stays, unused by the site (35/33).

#### The chassis's own store

The chassis's archetypes, press, reservation and chassis, are its own store, `chassis/.glass`, beside the chassis and no surface's, as the components' are (35/45). It also holds `pressed`, the typed whole presses land in. In a browser it runs as a buffer begun as it ships, so its holons keep their ids. The bar and what an overlay's reader asks are not the chassis's (35/45); the session put them in a store of the site's own, `site/reading/.glass`. The author expects both to go once components compose themselves (35/45). The site's configuration of its chassis is `@site:web`.

#### Left to do

The plan, in order:

- **Drawing behind the renderer's face:** `chassis/web/chassis.ts` still holds the hosts, the morph and the record of where drawings stand. A fresh session is proposed for it, its brief ready; design the face with the author before code.
- **The chassis projecting its store,** taking offers as the location does, rather than committing its presses through the engine (35/43).
- **The chassis's reads naming glass's holons by address,** as agreed (35/40); it still finds their ids and builds its reads from them.

Debts and questions:

- Whether `pressed` is offered by type rather than named by address, and what happens with several, the same question as the location's (35/51).
- Each reservation saying what it opens, so Opened and its case over the input's text go: the session's proposal (35/50), which the author left as is, unsure whether strings are right (35/51).
- Whether a nested DOM renderer can catch input at all, perhaps only in an iframe: the author's doubt (35/33).
- `io.outline`, the session's, is temporary: chrome and its wrapper (35/35).
- `open` required, a way around the way back, which the engine owes.
- A reservation setting a value, as / does, is the session's own; / could land a press instead.
- The browser's copies of the stores break after local commits ("Invalid typed array length") with no history rewritten; the cause is unknown. Clear the origin's storage from a page with no workers, as `/chassis.css`.
- Overlay and Place have no tests; the fixture `engine/uses/interface.ts` lacks them.
- Floating focuses by watching its own element; a click outside closing the bar was not verified, the pane lacking focus.
- The site's theme still shows every number (32/76).
- Knowledge's design says none of this; only this brief does.
- The branch, not on main; `.claude/launch.json` holds its server on port 4335, not committed.
