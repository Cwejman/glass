### Session 37

The thirty-seventh session, on 2026-11-30, took up Session 35's plan, the chassis apart from its renderer, and turned it at the author's word: the chassis is no code at all but the field's own, and the renderer, code, is what meets a surface (37/7, 37/27). He asked that it be drawn from what drawing and input inherently need, not by translating the chassis's code (37/15), and saw in it great potential (37/17). A WebGL renderer, for the patch Session 36 drew from his TouchDesigner work, is why the split is wanted now (37/9). The session wrote too long once, left out what mattered once, and twice offered to stop; he held it to say what matters plainly, to stop only for a clear reason, and to keep a session only at its retiring point (37/31, 37/33, 37/35, 37/37). All of it stands on the branch `chassis/renderer-split`, not on main.

#### The chassis in the field

What draws a value is the field's. Where a use names no function, the engine asks the nearest function offered around it which component draws what the use gives, and applies that component at the use's place, as if the use named it; a component made of data is worked out in the same read. That function is the chassis's `draws`, written in the language in the chassis's store once for every surface: given what the use gives, the use, and the chassis's configuration offered, it says the component the person picked for that use; else the one realized on the surface that takes it by type; `choose` where several do, the fallback where none. The site's root offers it with its configuration, `web`, which also names the surface and the fallback.

Beside it in the chassis's store stand `pressing`, what a press changes, a press landed in `pressed` or the holon a reservation sets, and `picks` with `picking`, the person's pick held by its use. The code only commits what they give.

That came in two steps. The first left `draws` in the site's store, and the author, looking at the chassis's store, found five holons where he expected the chassis as expressions; the second moved it and the press and pick there (37/25 to 37/29).

#### The renderer apart

`chassis/web` became the DOM renderer, `renderers/dom`, which consumes the engine as any program does. Session 35 had drawn the renderer as only telling its chassis, as a store tells the engine; but the components' code runs on the renderer, and it asks, so that line ran the wrong way, as the session found under the author's challenge (37/4 to 37/6). A WebGL renderer meets the field otherwise, a shader given the expression itself, and an adapter between chassis and renderer meets the difference, which the author holds is simply so (37/19). He sees, for later, the DOM tree itself as an integration and the renderer made through the field (37/9).

#### Offers down, the way back up

The session reasoned drawing and input from two signals glass has, an offer passed down to what is beneath, and the way back carrying a value up to a change; and named an act a proposal, offered to the field from where it was pressed, to which the author is open (37/16, 37/17). Three free readers kept drawing by offers and found input passed up until captured unsound as the way back: the way back follows one value through what gave it and never moves to the drawing around it, and capture by type alone would land a stray string in the nearest place taking one, as the query. So, as the session's, a press stays a holon landed from where it was pressed, and the inputs reserved stay data the surface reads at once; capture passed up the holarchy is a design of its own, which the author wants, nothing yet bounding where an input may land (37/19). The design is `.claude/session-37/drawing-in-the-field.md`.

The author placed a knob being turned, or a phase, in the field as a buffer: its values held apart while it moves and brought into the store once let go; and the page itself as a store holding only what it cares for, so only what a change connects to is called again (37/19, 37/21). Today's engine stands against it, every kept read run again whenever any store moves.

#### Left to do

- The WebGL renderer, nested as a canvas on the page, and the first Airlock proof upon it, as Session 36 lays it; until reads re-derive only where a change flows, the proof may advance the phase in the renderer.
- Reads re-derived only where a change flows, before any value moves at the rate of frames.
- Capture passed up the holarchy, designed: what an act carries, so what captures it is told by the act.
- The chassis's configuration and title still read by expressions in `renderers/dom/start.ts`; gathering the reads asked at one moment into one read is still the renderer's.
- `draws` is found as the nearest offered function that is no component; nothing else is offered so, but nothing ensures it.
- A pick for a value drawn within a component, standing for no use, is held by its drawing, not in the field.
- Each value drawn within a component is one read of the engine; moves were not timed.
- The browser's copies of the stores on localhost broke again after local commits; the session checked the page on 127.0.0.1.
- Knowledge's design says none of this; only this brief does.
