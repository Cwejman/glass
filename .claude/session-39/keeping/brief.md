### Session 39

The thirty-ninth session, on 2026-11-30 and into the next day, took the thirty-sixth up again here in glass, once Session 37 had split the chassis from its renderer and so made room for a WebGL renderer (39/1). At the author's word it worked against a case: a session drawn as Airlock's cell look, a widget wide and low for the interface that grows and shrinks in place (39/3). The principle it moved toward: a renderer holds no vocabulary of its own and only translates, and the language is one, each function declared once in the field and realized by whatever runs it. It got there by being turned: three times the author asked for free agents, once because the session had not held the station his questions set (39/13, 39/19, 39/33), and at the end he said he was not at the helm and left the session to decide on the ground it had (39/39). All of it stands on the branch `airlock/session-cells`, apart from main, not reviewed by him.

#### The WebGL renderer

The WebGL renderer translates: an image written in glass's language is printed as one program for the GPU and run every frame. It holds no vocabulary of its own. The author pressed toward this with questions, asking what the engine had to do with it, whether delays were needed when everything moves by phase, and whether the GPU's arithmetic was not glass's natives (39/15), and holding that a read is not a pass (39/17). Free agents drew the station from his questions (39/20), and he took it (39/21). Two earlier shapes, the session's, were let go: laws as components, each a whole shader given its numbers by place; and a lower language set beside glass's own, with the engine one rate among three.

An image is a function of a point, a frame and a time, giving a colour. It is drawn by Canvas, a component. At the author's wish it has no fill (39/25): an image is light, not paint, in the session's words, so where it is black the page shows (39/26). When the field moves the image is printed again, and the GPU gets a new program only where the text differs; a knob let go reaches the image as a new number. *The design is the session's, upon the agents'.*

##### Who says what

- The field: the image, its laws, the natives, and the values it reads, all declared as holons.
- The engine: gives the field, and works out what only it can, through the reads any program asks. It does nothing each frame and knows nothing of the GPU.
- The renderer, a program in time: reads what the image reaches, prints and runs it, and holds the clock and the GPU's program, nothing of the field.

##### What the engine is asked

What the GPU does not run, and stands on nothing the surface gives, the renderer asks of the engine, as a session's statistic: a read, answered again when the field moves. Only a use whose own function the GPU does not run is asked, so a law over the engine's answer still runs on the GPU. A list of records it reads by place and then by key, through the language's own `get`. Which uses are asked is decided by the renderer alone, by this one rule, and stated nowhere in the field. *The session's.*

##### Time, delays and passes

- Time is the surface's: the seconds since the canvas began. Points are in the page's pixels, so an image looks alike on any screen. The master phase is a function of time over a period, and all else moves by ratio and offset of it (32/3).
- No delays: drift, lanes sliding, grain renewing and noise are pure functions of the point and the phase. Delays and buffers stay possible, the author said, and are not needed now (39/21).
- A pass is a cache, the renderer's, needed only where a function reads its input at other points. No law written yet does.

#### One function, realized by each

Some functions exist on more than one runner: `add` on the engine and on the GPU is one holon, not two sharing a name (39/29, 39/30). The author then called for one abstraction of being realized, as List names its code per surface (39/31), and asked for free agents before so major a decision (39/33). They turned it around (39/34): being realized is one abstraction for the runners beside the engine, but the engine is not one of them; a native's name is the language's own, and the engine its reference meaning. So `native` stays, against the author's first lean, and the session decided on that ground (39/40).

What was worth doing was the language being one. The engine runs every value native the GPU writes, on numbers or on lists of them item by item, as the GPU does with a vector; `get` reads a list's axes on both; `hsv` is written in the language. Laws worked out by the engine and drawn by the GPU came out alike. The GPU's chance, `hash`, `noise` and `fbm`, stays its own, worked out in numbers the engine's would not match. Their GLSL is in files beside the renderer, as a component's code is (39/38, 39/40).

The author read it further: the engine projects what it holds natively, as a store projects what it keeps (39/35). The session likened it to the location projecting the address (39/36). Strata declares no functions at all (39/28). It answers the open thread Who declares the natives (20/9 to 20/14), and waits on his settling it.

#### A session as cells

Session 36 is drawn in the page as the cell look, steered by knobs. The author asked for it as a case to work against, a widget wide and low that answers any size, whether still or moving left open (39/3, 39/5). He held that a session is informational, not text with volume: each thing its holons hold and do should be read off the image (39/5). The mapping was the session's, and he took it as correct (39/7).

Airlock has a store of its own, beside the components. It holds a look, the values the laws answer to, which Look draws as knobs by Field, each committing to the look once let go. Its laws are written in glass's language, and the first image is `drift`, lanes of matter on a phase. Session 36 is read by a statistic, `cells`, in the author's store. Its citations are counted in Knowledge's text, so ranges are missed and a later session's numbers could be mistaken for earlier ones. The session's number is given by hand, as a session holds only its name. *Built by the session.*

##### One onto the other

What a session holds, and what the cell look is made of, *the session's, taken as correct (39/7)*:

- Holding: a block for each utterance, cut into strips, a strip for each sentence; a wider gap where a paragraph begins, not yet drawn.
- Who spoke: the colour, the author's green, a session's yellow.
- Spoken, or typed: the matter, spoken smooth, typed in grain.
- How far Knowledge carried it: the light, brighter the more it is cited, black over most of what nothing carried, so black means something.
- Its order: its number written on its block, not yet drawn.
- Words dictated and resolved: a worn signal; no session keeps them since prose was folded to its text (19/49).
- Many sessions: the rows of one board, not yet built.

#### Left to do

- The author's review of this branch, and bringing it onto main, which has moved since it was cut: its stores join through `stores/strata/merge.ts`.
- Who declares the natives, upon the author's reading that each program projects what it holds (39/35).
- A knob reaching the image while it turns: a buffer, waiting on reads worked out again only where a change flows (37/19).
- Turning a period moves the phase at once, the phase being a function of the surface's whole time.
- The cells' paragraph gaps, numbers, many sessions, and a line marking where one reads.
- Dim light fades into a light page.
- Pressing an image, naming the holon under a point.
- One canvas holds one GPU context, and browsers keep about sixteen: a limit for a widget meant to appear across the interface.
- The value natives take any value, where a number or a list of numbers would say more.
- The GPU's chance on the engine, if a law using it is ever to be worked out there.
- The store does not list uses written inside a record or a nested list.
- Whether sound is a third runner for the same functions, for the author to weigh.
- Knowledge's design says none of this; only this brief does.
