# Airlock

Airlock is a live system in TouchDesigner that makes moving images of the kind Antibody made for the main titles of *Blade Runner 2099*. It doesn't copy their frames. It rebuilds what those frames are made of, so the look comes out of the system and is steered by a few parameters at the top. This brief gives what the sequence is, what its frames obey, the elements that make them, and the parameters that carry the most of them.

*Grounds: five official stills and the makers' account, in `reference/`. The sequence has not been seen in motion, so everything here about motion is reasoned, not seen. Where a claim is reasoned or the builder's own, it says so; the rest was seen in the stills.*

## What the sequence is

The titles show no world. In the makers' words it is "pure chemical mystery", an "iridescent airlock" into the series, built from "degraded analog video, protein imaging, and spectral data", with "no immersive CGI worlds". What fills the frame is matter as an instrument reads it.

One reading, the builder's: the replicant at the scale of molecules, read by the instruments that measure life. Still 1 holds both scales, horizons of light cut into lanes like a gel.

## What the frames obey

- **Black is a shape.** Black takes a third to two thirds of a frame, and it has form: the gaps between lanes; a void at a seam, rounded into lobes row by row (still 2) or swelling into a spear whose edge steps from lane to lane (still 4); a reach beyond which light falls to black. It is never only what is left over.
- **An instrument cuts across the matter's grain.** One axis is cut into units, lanes or rows; the matter's own structure runs the other way, so the cut falls across it, as gel lanes cross their bands (stills 1 to 4). The axis that is cut changes between shots. The cut is sharp; the matter inside it is soft.
- **A counted scale.** One form, five steps, fourteen lanes, some seventy slats: the number of units across the frame is much of what tells one shot from another. *Seen; "much of" is reasoned.*
- **Colour runs in a direction, and is dye.** Hue belongs to the matter (still 1's sodium and steel lights), runs along the lane (still 3), across the frame (still 4), or out from the seam (still 2). It is deep in low light and pales as light grows; intense light, and the meeting of a pair, go to warm cream.
- **Only shape folds.** Where a frame folds, its shape is alike on both sides, its colour is not (still 2: red on the left, lilac on the right).
- **One sharp thing.** A single crisp, wavering hairline crosses the soft field (stills 2 and 4): the electric in "liquids and electrics".
- **Soft light, worn signal.** A lens glows and streaks; a tape smears and slips. *Its colour bleed is reasoned; at this size it can't be seen.* Still 1's three bands may be the tape's roll or the matter's horizons; *the builder can't tell which, and the system can make either.*
- **Sparse readout, in its own colour,** set in the matter and cut by its lanes (still 3), or along the frame's edges (still 4).
- **The title is lit, not printed:** bronze, oblique, striped, in a broad warm haze.
- **Restraint.** No RGB-split blocks, no datamosh, no pixel sorting. *Seen as absent.*

## The elements

A chain of elements makes the image. Each is a function of what it is given, the clock and its own parameters, save one, the screen, which holds the past and says so. Between them flows one declared field: **amount** of light, **phase**, where on the colour run it lies, **edge**, where light meets black, and **readout**, the numbers apart.

1. **Source** writes amount, the matter's own hue as phase, and readout: matter of a few kinds mixed, *spectral* (smooth bands and lobes), *particulate* (specks of two sizes, clumped, renewing, each its own hue) and *lights* (sodium and steel points strung along a few horizons), its grain stretched along the cut axis. Black is its threshold: how much of the matter is lit.
2. **Fold** writes the domain: where each point is read, folded about a seam; where light may be, between a void (even, or swelling and leaning between two tips) and a reach; and how far toward the reach each point lies.
3. **Raster** is the instrument. It reads the source in the folded domain, softly (Softness blurs the matter before the cut), cuts one axis into blocks and slats, shifts, drifts and curves each along its length, holds and smears within it. Each cell reads the void where it reads, so the void's edge steps or rounds from cell to cell: black as shape. It gives colour its direction, read unfolded, blended with the matter's own hue; and it draws the hairline.
4. **Light** turns amount and phase to colour as dye: a hue at the centre, a span to its ends (negative runs it back), Pair pulling it to the two ends; saturation falling with light; cream where light is intense and, by Pale, where a pair meets; the readout in its own colour; the fringe on edges and the hairline.
5. **Title**: the name in bronze, oblique, cut by stripes, born of a line of light that stays as a haze.
6. **Optics**: the lens. A little defocus, growing with the square of Softness; a horizontal anamorphic streak; a halo; falloff at the edges.
7. **Signal**: the tape. Line groups wander, the top flags, brightness trails to the right, colour spreads wider but only where there is light and as far as the wear, alternate lines darken, and the frame may roll into strata that each read their own part, blanked softly.
8. **Screen**: the afterglow, bounded below one, NaN let go; then the tone curve, black lifted to a faint tint, and grain last.

## Time

One clock drives the image: drift, the tempo integrated, so changing tempo never jumps it, and tape, a second a second, for what wears at its own pace. Play stops both; Restart sets both to zero. Motion is reasoned, not seen: slow drift above all, lanes sliding against each other at their own rates, the matter flowing, specks renewing, the hairline wavering.

Above the moment stands the **path**: the sequence as a run of looks, each held and then blended into the next, in `path.json`. With Path on, every parameter a look sets follows the path; with it off, each is the hand's. The order is the builder's reading, from the cool pairs to the sodium orange the title settles in, over the length of the main title cue.

## The gradient of control

Parameters are laid as knowledge is: the biggest understanding first. Above the elements stand the macros, each a characteristic visible across the whole frame. A macro's value has one home, the Airlock component; its meaning in each element has one home, that element's shader. Beneath each element its finer parameters stay reachable.

The macros, in order of how much of the image each carries, *the builder's ordering, tested so far only by reaching each still*:

1. **Black:** how much of the matter is lit.
2. **Axis:** which axis the instrument cuts.
3. **Scale:** how many units span the frame.
4. **Hue:** the centre of the colour.
5. **Span:** how far colour reaches from it, and which way.
6. **Pair:** whether colour is a pair or a spectrum.
7. **Run:** which way colour runs: per cell, across, along, from the seam.
8. **Matter:** smooth, particulate, or lights.
9. **Symmetry** and **Seam:** how much the domain folds, and about which seam.
10. **Softness:** the matter's softness, and a little of the lens.
11. **Wear:** the tape.
12. **Tempo:** how fast it lives.
13. **Readout:** how much the instrument speaks.
14. **Reveal:** the title.
15. **Seed:** which of the endless variations.

A **look** is one whole set of values, macros and any finer ones it needs, one entry in `looks.json`. Which finer parameters the looks reach for is itself evidence: Pair was promoted from Light for that reason; Gap and Shift are reached for by most looks and are candidates next.

## How it is judged

`tests.py` holds the tests; each is run, not done once by hand.

- **Five looks, five stills:** each still matched by a look, rendered on real frames from a fixed seed and a restarted clock, laid beside it by `compare.sh`, and judged by readers who did not build it.
- **Clean:** no errors or warnings, every shader compiles, every uniform fed is declared and every declared one fed.
- **Alive:** every macro changes the image (Seam where the domain folds; Tempo over time), no parameter at its limits makes NaN, and the same look gives the same image.
- **Calibrated:** Black at 0.5 and 0.7 leaves about half and a third of the matter lit; below 0.4 more is lit than it says, since the noise is skewed. *Measured.*
- **Frame time:** measured from inside TouchDesigner by `bench()`: 4.8 ms median, 9.7 ms at the 95th percentile, of a 16.7 ms budget, on an M1 Pro. *Measured, the gel look.*
- **In motion, last,** by the author.
