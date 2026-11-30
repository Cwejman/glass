# Drawing in the field

*Since built otherwise in part, as Session 37's brief says: the engine asks an offered function, the chassis's `draws`, which component draws a value, rather than matching offered components itself, and a person's pick is held in the field.*

*Proposed, by the thirty-seventh session, in talk with the author; read by three free readers and written again whole. The author called the chassis in the field "bonkers", in the sense of opening potential, and took the proposal at the place pressed as interesting, open to it (37).*

Which component draws a value can be the field's own: an offer matched by type, worked out by the engine in the read that gives the value. That takes the chassis's one real decision out of code and makes it readable in the field. Input stays a press, now read as what it is: a proposal to the field from where it was pressed. What is left in code is smaller than the chassis was, and is not the same for every surface, since a DOM and a canvas meet the field differently.

## Why

The chassis was inherited, with its records, gestures and reservations, from OpenLight, and Session 35 drew it as the field's side of drawing, a program between the engine and the renderer. Looked at for what drawing and input inherently need, its one decision that is about the field, which component draws what, is made in code by stitching reads together: `taking` asked by `find.ts`, a component applied within its offers by a read of its own (`within`), a component made of data by another (`composed`), and the way back then choosing which of those reads to walk from (`chassis.ts`, `Place.applied` and `Place.read`). A WebGL renderer, for the patches made in TouchDesigner and now written for the field, is wanted next (36).

## Two signals

- **Down: the offer.** A use may offer holons, and every use beneath it takes the nearest that fits. It tells what lies beneath what is available, never asking back.
- **Up: the way back.** A value proposed where a drawing stands is walked back through what gave it to a change. It is the conduit from a place to the field.

## Drawing: an offer matched by type

What drawing needs is a value, and something on this surface that can show its type.

The engine already gives a value to be drawn: a use naming no function gives a drawing naming no component, with the offers standing there (`drawn(null, …)`, `engine/read/evaluate.ts`). Proposed: there, in the same read, the engine draws it by an offered component that takes what it is given, as `takes` judges, the same rule `taking` holds today. Then a component made of data is worked out in the same read as any use, and the special reads, and the way back's choice among them, go.

Three things the readers found it must hold:

- **The surface.** A component names its code per surface, under `realized`, and not every component has code on every surface. So what is offered where a value is drawn are the components that can be drawn there: the root offers those realized on the DOM, and a canvas offers its own to what it draws, which is how a function drawn as a shader finds its realization in a nested surface. One projection of the field, through the face; nothing is a second source of truth.
- **Never guessed.** Types know no subtyping, so there is no "more specific". Where two offered components take a value at the same nearness, the engine draws Choose, given both, as the chassis does now; the person's pick decides.
- **What nothing takes.** `taking` never finds a component that takes only kinds of value, a string or a list, since many take one shape for different ends. What nothing takes by a type is drawn by the fallback, as today; it stays a case of its own, named where the offers are.

*Open:* whether nearness alone ranks offers; whether offering components could fill an optional placeholder typed function beneath, which none is known to take.

## Input: a press is a proposal from where it was pressed

What input needs is a person acting at a place on the surface, and the field deciding what the act means.

A proposal, unlike a commit, says only: from here, this is offered to the field. A press is exactly that, landed in the field as a holon carrying where it was pressed, the uses from the root, the holon there and the point, as Session 35 built. What it opens is derived from the presses held, never handled. It states the action in the field and nothing of visuals; the point it carries is where it landed, which a floating menu reads.

Two things stay, as the readers showed:

- **Reservations.** The surface must decide at once, in the event itself, whether the browser's own act is kept from happening, while the field answers later. So the renderer is told beforehand which inputs it takes, by data the field holds. That is the root setting the rules of the game, first, as 23/27 and 23/29 hold.
- **Capture by walking up is wanted, and is its own design.** Input passed up the holarchy until captured (23/23) uses the field's nature, and boundaries do not exist in the system yet. Two things it must answer: the way back as built follows one value out through what gave it and never moves to the drawing around it, so walking up is a step of its own; and what captures must be told by what the act is, not by the kind of value alone, or a string with nowhere to go would land in the nearest place taking a string, as the query, unseen. Until it is designed, a gesture is a press and an edit is the way back where it was made.

*Open:* what a press carries to say what it asks, so what opens is chosen by type rather than by the input's name (35/50, 35/51); and adding to a list by proposing, which the way back does not do, since it sets and never appends.

## What stays in code

Most of the chassis is the runtime of components written in code: `io`, reads asked in one turn gathered into one live read, keys, holding a render until its reads answer, Problem where a render fails, the way back from the read a drawing stands in, removing an item, the pick. None of it is about the DOM, but only components in code need it. It stays, smaller once choosing leaves it, with the DOM renderer, which runs such components.

A WebGL renderer is another relationship, as the author said: a function realized as a shader is given the expression itself (a placeholder taking a use, `Place.itself`) and drawn every frame on the GPU, with no `io` and no reads as it renders. It needs from the field which functions to draw, over what, and the values of their knobs. Its slice of the face differs from the DOM's, and an adapter meets the two; that is simply so, not a problem.

## WebGL and time

A knob being turned, or a phase advancing, is a buffer: for the moment of the manipulation the continuation is held in a store of its own, as a branch holds work before it is brought in, and translated back into values, two ways, once let go (37). Nothing in the design stands against it.

This is the system's nature taken to the surface: an act is information moving through a conduit, both ways, and the client may itself be a store, holding only what it cares to hold of other stores, as a store taken at a fidelity does (Session 34), so only the pieces of the field it holds change, and only what is connected to a change is called again (37). A buffer becoming one commit is one such transition among many.

What stands against it today is a cost in the engine, not in the design, and is to be realized, with the engine's way back where it does not yet flow rightly: every kept read is worked out again, whole, whenever any store it stood on moves, and every read stands on every store (21/77, 21/90). A buffer moving every frame would set every read on the page running again each frame. So frame-rate values in the field wait on reads re-derived only where a change flows; until then, the first proof may advance the phase in the renderer, a uniform, the field saying the function is drawn over a phase.

## The order

1. The engine draws a use naming no function by an offered component, per surface, ties to Choose; the chassis's finding, `within` and `composed` go.
2. The DOM renderer: `chassis.ts` without choosing, its DOM held by the renderer.
3. The WebGL renderer, nested as a canvas on the page, and the first Airlock proof upon it.

Not built yet: none of these.
