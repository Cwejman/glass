# Airlock as a patch in glass

What Airlock would be if it were made in glass's recreative field system instead of in TouchDesigner, under the author's take on synthesis (32/3 to 32/8) and on parameters (31/15 to 31/17). *Proposed, the session's; nothing here is built.*

## The turn: a phase, not a clock

Airlock keeps a clock: time ticks, everything reads it, and a path is sequenced by a timer. That is the gate's world in another dress, state kept in step. In glass, time is a **phase**: one ramp per cycle, from which all else is derived (32/3).

- One **master phase** runs the whole: a ramp over the sequence, 74 s.
- **Drift** is a ratio of it; the tape's wear a faster ratio; a lane's slide an offset. Ratio, offset and shape are pure functions on a phase.
- Nothing resets, nothing is kept in step. Change the master and everything derived follows.

## The parts, as holons

- **Airlock** is a patch: a holon holding its parts, its holding their namespace (32/6).
- **Knobs.** Each macro is a number holon, so a knob draws it, by type (31/17). Each knob has an identity: whole, readable in the image and to what degree, none erasing another (31/17). Airlock's ordering of macros by how much of the image each carries is a step toward that.
- **Looks** are holons, each a set of knob values.
- **The path is a radial** on the master phase: looks drawn as points around it. Between two points the radial draws a new phase, 0 to 1 across the blend, which mixes them (32/3). The same radial can shape a single knob's travel, a macro made expressive.
- **Elements are functions**, field to field, typed by a field type whose mould says amount, phase, edge and readout. Each is declared once and realized per chassis, as a component is (18/31): GLSL on a canvas.
- **The patch is an expression** of uses; cables are references (32/4).
- **Curves are data:** the spread of lane drifts, the shape of a phase.
- **Lanes are many at once.** Each lane is one phase in a list, spread by a curve, not by a hash.
- **The screen's afterglow is the one program in time**, since feedback needs a delay, and a delay is state (32/6).

## How it moves

1. A knob turned writes its holon. While it is turned it is a buffer, uncommitted, as typed characters are; once let go, it is a commit.
2. The engine re-derives only the uses that read it.
3. The master phase is a buffer the chassis advances; the functions over it derive each frame where they are drawn.
4. The field never holds pixels; the chassis draws them.

## What glass lacks for it

- Live values at the rate of frames or audio: buffers, beyond the characters typed (32/4).
- Values offered down to a chassis of another kind, a canvas.
- The knob component.
- A node view to draw the cables beside the tiles that draw the holding (32/8).

## A first proof

- Five knobs, one phase, one function realized on a canvas, in the page.
- That is the proof of concept 31/17 already asked for, and the seed of the radial.
