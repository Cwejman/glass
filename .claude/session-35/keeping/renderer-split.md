# Drawing behind the DOM renderer

The brief for the session that moves drawing out of the chassis and behind the DOM renderer, as the thirty-fifth session and the author agreed. Work on a branch cut from `site/chassis-configured`, not main.

## Read first

Read Knowledge whole (`bun engine/ask.ts 'text(@Knowledge)'`), the rule within it, and Session 35's brief under Sessions. Then read the thirty-fifth session's record in the author's store, at least 35/11 to 35/31.

## What is agreed

- **The chassis is the field's side.** It does the reads for components (`io.read`, `io.ask`), finds a component by type, walks the way back (`io.propose`, `io.remove`), stands Problem as a boundary, and knows where each drawing stands among the uses. It is a program consuming the engine, given only the engine, how code is loaded and the renderer; it finds what glass ships itself. It knows no DOM.
- **The renderer is the surface's side.** It calls each component's code (its realization), places what comes back, lays a new render over the old (the morph), keeps the hosts, catches input and says which drawing was pressed, outlines, says the title and shows the page busy. It knows nothing of the field, and speaks only to its chassis.
- **What it offers the chassis** is an object of async functions, ready for the wire though both run on the page's thread for now:
  - `show(changed, gone)`: the drawings that changed and those gone, each with its key, its component's code path for this renderer, what it is given, and the answers to the reads it asked. The session leaned to answers shared across drawings asking the same read (35/28); the author has not weighed it.
  - `subscribe(listener)`: what happens there. A drawing asks a read, proposes, removes, or draws a value within itself (a stand-in at once, the chassis sending the drawing to fill it); or input lands on it.
  - `reserve`, `outline`, `title` and `busy` already stand in `chassis/web/renderer.ts`.
- **Build the split only.** No wire between them, no `host(kind)`, no nested renderers until a second renderer exists.

## Where it stands

- `chassis/web/renderer.ts` holds input, outline, title and busy.
- `chassis/web/chassis.ts` (about 980 lines) still holds hosts, stand-ins, the morph (`morph.ts`), `data-fixed`, and the `standing` record that `renderer.ts` reads through `drawingsAt`.
- `chassis/web/start.ts` starts the chassis from the site's configuration, `@site:web`, a holon of the type `chassis` from the chassis's own store, `chassis/.glass`.

## Done when

- `chassis.ts` holds no DOM, and the DOM renderer is its own file or files behind what it offers the chassis.
- Every test passes (`bun test --isolate`; one strata test is known to be flaky under load).
- The page works after `bun run build` and `bun run serve`, or on port 4335 through `.claude/launch.json`: reading, the place menu on right-click, mod+k, `/`, Escape.

If the browser's copies of the stores break ("Invalid typed array length"), open `/chassis.css` and clear the origin's private file system.

## How

The author holds that no debt be made and that solutions stay simple (21/86). Design what crosses between the two with him before writing code, and keep answers short: he does not read walls of text.
