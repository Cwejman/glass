### Session 35

The thirty-fifth session, on 2026-11-30, took up the thirty-second's debt, the page assembled in code, and went to its root: what a chassis is. With the author it drew three things apart. The chassis is the field's side of drawing, a program consuming the engine and knowing no platform. The renderer owns the surface: its nodes, its events, its title. And layers are not the chassis's but a component. Input the chassis reserves, as a right-click, now lands in the field as a holon, a press, and what a press opens is drawn from data, so nothing is handled in code. The principle it moved toward is his: no glue in the code, the page only starting what runs (35/7, 35/13). In the middle he lost trust, as the session's account of chassis and renderer ran ahead of him and contradicted itself, and he asked it to take responsibility and justify every cut (35/19, 35/21, 35/23). All of it stands on the branch `site/chassis-configured`, not on main and not yet reviewed whole.

#### The chassis, its renderer, and layers

The page starts the threads and the stores, then starts the chassis, naming its configuration by route, and nothing else, as the author held (35/13). The chassis is a program consuming the engine, given it as every program is (35/15). It is given only the engine, how a component's code is loaded, and its renderer. What glass ships, the functions and types it reads by, it finds itself, glass being a dependency (35/39). The components it draws for its own cases, Choose, Value and Problem, are named by its configuration, no longer by whoever starts it.

The line between chassis and renderer falls where each fact has one home (35/23, 35/24). What depends on the platform is the renderer's: nodes, laying a render over the last, events, which element a drawing stands as, the document's title. What does not is the chassis's: reads, finding a component by type, the way back, problems, where each drawing stands among the uses, which inputs are reserved. So the chassis is agnostic of how UI is made, as he leaned (22/9). A third part, an SDK, was named and taken back (35/18, 35/22).

A renderer speaks only to its chassis. Whoever sets glass up starts the root renderer and hands it to the chassis, as stores are handed to the engine (35/25, 35/26). What a renderer offers the chassis is designed, not yet built, with a store's shape: `show`, what to draw now, each drawing with what it was given and the answers to its reads; and `subscribe`, what happens there (35/27, 35/28). A nested renderer would offer the same. Only the split is to be built: no wire between the two, no nesting, until a second renderer exists (35/29 to 35/31).

Layers are no part of the chassis, reversing Session 32's lean (32/20). A component, Layers, at the root holds the reader on the ground and an Overlay above it, as the author asked (35/15, 35/16).

#### Presses, and what they open

The chassis reserves inputs, as OpenLight's chassis did: a right-click, mod+k, and /. The renderer catches a reserved input before any component sees it, and says where it landed: the uses from the root, the holon there, the point pressed. The chassis lands a press, a holon, in its own store. What a press opens is the site's: Opened, a component made of data in the site's store, chooses by the input's name. A right-click opens Place, the levels of where it landed as crumbs, with the level chosen edited below; mod+k opens a second reader. Overlay draws each press in a floating box, Floating. Closing is the way back removing the press, so what is shown is pure compute over what is kept, as he put it (35/33). Presses live in a buffer, so a refresh clears them, which he accepted for now (35/33). Components were given `io.outline`, so Place can outline the level a crumb stands for.

The reader's bar is in the field too, answering the path State in buffers: whether it is open is a holon the root's Reader is given and passes to Search, Answer and the input; / sets it open, the breadcrumb proposes it open, and the input proposes it closed.

#### What left the page

The bindings went, the author holding they made no sense (35/11), and with them the theme bound to the document. The title is now the renderer's, named by the chassis's configuration, in place of Session 32's second binding (35/33, 35/39). The place menu, the keys and the bar's state, all code at the page, went for the above. The page showing it is busy is the renderer's chrome, told by the chassis, and not in the field: every kept read runs again when any store moves, so committing a wait would set off the reads it reports. The document integration stays, unused by the site (35/33).

#### The chassis's own store

The chassis's types, press, reservation and chassis, are a store of its own, `chassis/.glass`, beside the chassis and no surface's, as the components' are (35/45). It also holds `pressed`, the whole presses land in. In a browser it runs as a buffer in memory, started from the holons its store keeps, so their ids hold. The bar and what the second reader asks are not the chassis's (35/45); the session put them in a new store of the site's own, `site/reading/.glass`, and the author expects both to go once components compose themselves (35/45). The site's store keeps `web`, the configuration of its chassis: the root, the title, the inputs reserved and where presses land; beside it the theme, and Opened.

#### Left to do

The plan, in order:

- **Drawing behind the renderer:** `chassis/web/chassis.ts` still holds the hosts, the morph and the record of which element each drawing stands as. A fresh session is proposed for it; its brief is `.claude/session-35/keeping/renderer-split.md`. Still to design with the author: exactly what crosses through `show` and `subscribe`, and whether answers to one read are shared.
- **The chassis's reads naming glass's holons by address,** as agreed (35/40); it still finds their ids and builds its reads from them.
- **The chassis serving its own store,** holding what it caught as the location holds the address, and taking changes as the location does, rather than committing its presses through the engine like anyone (35/43).

Debts and questions:

- Whether `pressed` is offered by type rather than named by address, and what happens with several chassis, the question of the path Many running locations (35/51).
- Each reservation saying what it opens, so Opened and its choosing by input name go: the session's proposal (35/50), which the author left as is, unsure whether names are right (35/51).
- Whether a nested DOM renderer can catch input at all, perhaps only in an iframe: the author's doubt (35/33).
- `io.outline` is temporary: chrome and its wrapper (35/35).
- `open` is required of Reader, Search, Answer and the input, since the way back cannot pass a placeholder through an optional input, which the engine owes.
- A reservation setting a value, as / does, is the session's own; / could land a press instead.
- The browser's copies of the stores break after local commits ("Invalid typed array length") with no history rewritten; the cause is unknown. To recover, open a page of the site that starts no workers, as `/chassis.css`, and clear the origin's private file system.
- Overlay and Place have no tests; the fixture `engine/uses/interface.ts` lacks them.
- Floating focuses its input by watching its own element; a click outside closing the bar was not verified, the pane lacking focus.
- Knowledge's design says none of this; only this brief does.
- The branch is not on main; `.claude/launch.json` holds its server on port 4335, not committed.
