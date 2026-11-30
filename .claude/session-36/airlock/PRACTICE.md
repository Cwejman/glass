# Practice

How Airlock is built in TouchDesigner, and what it avoids. Each practice is here because it keeps a value of glass: one home for each fact, pure functions, failure contained, nothing hidden. *Grounds: Derivative's documentation and community sources, gathered 2026-11-30; marks give what was checked.*

## What holds the truth

**Custom parameters are the one home of state.** All state a person can steer lives on custom parameters of the COMPs, never in Constant CHOPs, Table DATs or extension members, which hide it or split it. *Derivative's [Extensions](https://derivative.ca/UserGuide/Extensions) and [Custom Parameters](https://docs.derivative.ca/Custom_Parameters); Dan Molnar on [Constant CHOPs as parameters](https://derivative.ca/community-post/tutorial/why-constant-chops-are-bad-idea-when-used-parameters/71649).*

**A macro is set in one place, and its meaning lives in the law that answers it.** Macros live on Airlock and are handed raw to the shaders, which say what each means for them; build.py carries no mappings. Finer parameters are constants of their element, with hard limits, reachable beneath. *Derived from [Binding](https://docs.derivative.ca/Binding).*

**Paths are by shortcut, never by counting.** Each element is reached as `parent.Airlock`, never `parent(2)` or `../..`, so it survives being moved. *[Parent Shortcut](https://docs.derivative.ca/Parent_Shortcut).*

**Shaders and the build live on disk.** Each element's law is a `.glsl` file read by a Text DAT, shared code `#include`d, never copied; the network is built by `build.py`, so it can be rebuilt from nothing and read in git. *Checked live: includes resolve.*

## What is pure

**An element is a function of its input, the clock and its parameters.** No element holds state of its own, save the screen's afterglow. One clock, `/airlock/clock`, with drift (the tempo integrated) and tape (a second a second), drives everything: Play stops it, Restart zeroes it, Seed re-seeds.

**Feedback is bounded.** If a loop is used, its target is a Null at the loop's end, its decay is below one, its format is set explicitly in float, it guards against NaN, and it has a reset pulse. *[Feedback TOP](https://docs.derivative.ca/Feedback_TOP).*

## What keeps it light

- Everything stays on the GPU; no frame is read back to the CPU. *[Optimize](https://derivative.ca/UserGuide/Optimize).*
- One GLSL pass per law beats a chain of Level and Over TOPs, each of which is a full-frame pass with its own texture. *Community practice; unverified.*
- 16-bit float wherever light exceeds one or glows, since eight-bit glow bands. *[Pixel Formats](https://docs.derivative.ca/Pixel_Formats).*
- No Python runs per frame; an expression on time makes its operator cook every frame, so only what moves depends on time. *[Optimize](https://derivative.ca/UserGuide/Optimize).*
- Frame rate is judged only in Perform mode, with viewers closed. *[Perfect Playback](https://docs.derivative.ca/Perfect_Playback).*
- The resolution is set once on Airlock, `1280×536` here since this licence caps at 1280; nothing below hardcodes it.
- Coordinates travel in 32-bit float; light in 16-bit; the finished frame in 8-bit.
- Expressions only read parameters and the clock; the one Python that runs is on a change of Path, never per frame.

## What is avoided

- State hidden in Python or in extension members.
- One number living in two places.
- Paths by counting, or names that change.
- Unbounded or 8-bit feedback; 8-bit glow.
- Long chains of compositing TOPs where one shader says it.
- Python cooking per frame; exports tangled across the network.
- Pasting shader code unread and unadapted.
