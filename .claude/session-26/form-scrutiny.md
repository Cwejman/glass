# Scrutiny of the form: topics, spans and statements

## What he wants of it

A small place to look and steer from, for him and for sessions alike: the shape of the talk first, so a stretch can be skipped (23/64, 23/66, 26/3), and a few things lifted that steer (26/2, 26/4). Less is more (23/62, 23/86, 26/3). It must not be "too high fidelity that it very fast becomes stale" (23/52). It must not mirror Knowledge (26/3), and must not claim his word (26/3, 26/5). Status stays, but honestly (26/5). The test is whether it serves that, not whether it is complete.

Read against that, the topic half of the form is right and was tested over four rounds. The statement half adds two things that were never tested: `stands` as a history, and `work` as a list. Both add fidelity, and both cut against 23/52 and 23/86.

## The form contradicts what was tested and decided

1. **History is versions; he said so.** At 23/129 the session proposed "history their versions", and at 23/132 he said "naturally, history is its versions. That's not a problem." Knowledge already gives every holon versions (Each change gives it a new version). A `stands` list duplicates that history inside the data, which is a second home for one fact (rule 3.3). *Sure.*
2. **The example breaks the tested rule.** draw.md, mended over four rounds, says a statement's status "is its last word in the session". The example records proposed at 23/6 and 23/8, then settled at 23/21. That is the movement inside one session, and it is noise: every decision was proposed first. The example also picks "a card is only a card", which he called "a really stupid way of saying anything" (23/80) and "a horrible title that didn't explain anything" (23/98). *Sure.*
3. **`by` was dropped.** The tested form names in `by` the one utterance of his that decides exactly the statement. That is what the judges checked, and what caught four wrong decisions in r4. The form weakens this to "an utterance of the author's own among that entry's grounds". That cannot be checked the same way, and it reopens the keyword reading that failed (26/2, third point). *Sure.*
4. **Closed names its cause, not its replacement.** At 23/134 he said: "I was just thinking that you just point to whatever caused it to be superseded, which is different." The form says "names what replaced it". Knowledge has it right: "with what closed it among its grounds". *Sure.*
5. **Grounds went from references to strings.** The failed elevation grounded by `$ref` to utterance holons, and that part was not what failed. "23/6" is a plain string the engine cannot follow. It is the same kind of debt Knowledge already names for status, plain strings where references belong. Meanwhile spans are written as expressions. The form is inconsistent: either both are references into the field, or neither is. *Sure that it is inconsistent; not sure which way he would choose.*

## What is missing

- **The unratified mark on the whole** (26/6, taken with "Good" at 26/7). It is the guard against AI's drawing being read as his word, and the form leaves it out. *Sure.*
- **What `between` is.** No `between` exists in the language (engine/read/natives has none), so the span is an expression that resolves to nothing yet. To be real it needs three things: a function that takes a session and two utterance numbers and gives the utterances; numbers that stay stable when a session is kept again (26/10 rekept this very session); and a rule for a session cited by name, like the forks of the second session. *Sure it is missing; the right shape of the function I am not sure of.*
- **Spans across sessions.** "Across any sessions" is untested. Every round drew one session alone, and gathering one matter's topics across sessions is still open (26/21). The form states as settled something nobody has tried. *Sure.*

## What is invented or unratified

- **Topics holding topics.** "Whether A to F are topics holding topics, I don't know" (23/110). Only "why not" came after (23/112). No round drew nested topics. Mark it proposed, or leave it out until the cross-session gathering shows it is needed. *Fairly sure.*
- **Settled or leaning stated as one requirement.** Leaning is his word with doubt. Settled is his plain decision. The form treats them alike, which is fine, but it should say what leaning is, as draw.md does. *Minor.*

## Work

Keeping work beside status is right, and it is his: "settled means not done... some statements may still just be facts" (23/124), and the separation was taken at 23/125. Todo is what steers (26/2: "what is to do"). Two things are wrong with the form's version.

- **A list is too much.** Work moves once, from todo to done. An entry list is history again, and versions already keep history.
- **Done grounded on the session's report is honest, but only just.** It is a session's claim, exactly the kind that overclaimed before, and 92 statements marked done describing code is how the elevation became a second Knowledge (26/2, second point). He accepted the other answer at 23/129 and 23/132: "a done task rewritten as what now holds". On that answer a done task leaves work behind. It is rewritten as what holds, and if that is a built fact it belongs in Knowledge, not here. *Fairly sure this is what he wants; not sure whether he would want done kept at all.*

## A simpler form

- **Topic:** `name`, `spans`, a list of `between(session, from, to)` expressions, with the function defined and the numbering stable. It holds statements. It has no status. Topics holding topics stay unused until the work across sessions shows a need.
- **Statement:** `says`, one sentence, with a second only for its reason. `status` is one of open, proposed, leaning, settled or closed, and is where it stands now. `by` is required for settled and leaning: his utterance that decides exactly this. `grounds` are the few utterances that make it, as references. A closed statement has what closed it among its grounds. `work: "todo"` appears only on something still to build. When the work is done, the statement is rewritten as what holds, or closed, or handed to Knowledge.
- **History:** versions only. Draw the sessions in order, one commit per session, so a later session that reverses a matter makes a new version, and the version history is the movement across sessions, honestly dated. Inside one session only the last word counts.
- **On the whole:** unratified until he has read it.

This is the tested form plus `work: "todo"`, references for grounds, and the unratified mark. Everything the form added beyond that is fidelity that goes stale.
