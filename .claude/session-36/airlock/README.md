# Airlock

A live TouchDesigner system that makes moving images of the kind Antibody made for the *Blade Runner 2099* main titles, rebuilt from what those frames are made of. Read [ONTOLOGY.md](ONTOLOGY.md) for what it is and why; [PRACTICE.md](PRACTICE.md) for how it is built and what it avoids.

## Using it

Open `../main.toe`. Everything lives in `/airlock`; its output is `/airlock/out`.

- **Look** page: the macros, highest order first. Move these first.
- **Path** page: Path on, then Start path, plays the sequence of looks in `path.json` (74 s, looping). Off, the parameters are yours again.
- **Frame** page: Play, Restart, resolution.
- Each element (`source`, `fold`, `raster`, `light`, `title`, `optics`, `signal`, `screen`) has its finer parameters on its own page.

To change a law, edit its shader in `shaders/`; the network reloads it. To change the network, edit `build.py` and run, in TouchDesigner:

```
exec(open('/Users/jcwejman/Library/CloudStorage/Dropbox/td/airlock/build.py').read()); build()
```

## Testing it

```
exec(open('/Users/jcwejman/Library/CloudStorage/Dropbox/td/airlock/tests.py').read()); report()
```

`report()` checks errors, compilation and uniforms; `sweep()`, `extremes()`, `determinism()` and `calibrate()` check that every macro acts, nothing breaks at the limits, a look always gives the same image, and Black means what it says; `render_looks()` and then `./compare.sh` lay each still above its look; `bench()` and `bench_result()` measure frame time. All pass as of 2026-11-30; GPU time is 4.8 ms median, 9.7 ms at the 95th percentile.

## How it was made

Four rounds. The ontology was drafted, then critiqued against the stills by two free agents and a fresh head, and rewritten. The system was built, then each round rendered the five looks beside their stills, was critiqued by agents who had not built it, once as code against glass's values, and was rewritten where a law was wrong rather than tuned. What changed most: black became a shape made by the fold's void and the cells, not a leftover; the fold became a law of the domain, so only shape folds; colour became dye, running in a direction; softness moved into the matter, so the cut stays sharp.

## What is left open

- **Footage.** The makers built it from captured video; still 1 shows real figures. Source has no footage input yet; real material, city at night, macro liquids, would likely raise resemblance more than any law.
- **The wordmark.** The title uses Arial Black, sheared. The real logotype is an asset to supply.
- **Motion is reasoned, not seen.** The path's order and timing are the builder's reading.
- **Still 1's three bands** may be the tape's roll or the matter's horizons; the system can make either, and the look uses the roll.
- **Black below 0.4** lights more than it says, since the noise is skewed; and Black means somewhat different things per kind of matter.
- **Gap and Shift** are reached for by most looks: candidates to become macros.
- **The last critic's view:** look 3 and the title are close; 4 has the right form and palette; 1 and 2 are nearer than before but still more regular and evenly lit than the stills.
