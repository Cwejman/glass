# Drawing a session: its topics, their spans, and the few statements that matter

You draw one session of glass into the elevation as it stands: the topics its talk was about, each with the spans where it was talked of, and the few statements that matter. The sessions are drawn one at a time, in order, each against the whole elevation drawn before it, never as a silo. Nothing here is to be taken on trust; reason from the ground.

## Why

Glass is an operating system its author is making anew: one field of holons where data, knowledge, programs and interfaces live together. Every working session with him is kept in the field, his words as he said them and the session's answers by their substance.

An earlier elevation was drawn over all the sessions: 449 one-sentence statements under topics. It failed. It grew where he asked for less, it mirrored Knowledge instead of lifting what matters, its statuses pretended to be his word, and the part he cared for, the shape of the talk, was never made. It has been let go; its history keeps it. Do not read it; it would anchor you on what failed. Knowledge is the twenty-third session's, stale and to be written anew: read it for what glass is, never for how the elevation is drawn.

The work begins again at the top of the gradient: the shape of a session. In his words, an elevation "comes down into a start and an end point", spans being "a kind of quarantine", "you trust that it's within here but not outside of it" (23/64, 23/66); and now: "If 10 utterances, 20 utterances have a very clear span, that span is not in your interest and you know not to look there", so a session can be looked upon without loading it whole, by him and by sessions alike (26/3). Less is more.

## Ground yourself

Run every command from `/Users/jcwejman/git/glass`.

- `bun engine/ask.ts 'text(@1M8A6Q1GJCJF019)'`, the twenty-sixth session, whole: where this work was decided. Read it first.
- `bun engine/ask.ts 'text(@1M88X8DXK61002N)'`, the twenty-third session, from utterance 50 to 117: where spans were first reasoned out. Read only that stretch for grounding, unless it is your own session.
- `/Users/jcwejman/git/the-rule/rule.md`, the rule, the author's law for knowledge: what is to be conveyed first, the gradient, concision. Read it whole.
- Then your session, whole, given in your task.

## The form

The form is in `.claude/session-26/form.md`, and the types `topic` and `statement` in the wiki hold it: `bun engine/ask.ts 'holon(@wiki:types/statement)'`. Read both. The elevation as it stands is `bun engine/ask.ts 'whole(@wiki:Elevation)' --json`: read it whole before you draw.

## Drawing against the whole

A **topic** is what talk was about, by a short name, holding statements and topics and, where talk was about it, its spans, each `between(@session, from, to)`. Where your session talks of a topic that already stands, the topic gains a span; a new topic only for what is truly new. Draw as few topics as show the session's shape truly: a topic too wide hides where to look, one too narrow is a statement in disguise; leave out an aside. A span starts where its topic is raised and ends where the talk on it ends; spans of different topics overlap only where the talk truly interleaves.

A **statement** is one meaning. Lift only what a later session would need to find: a decision, a reversal, a question left standing, work named to be done. A session of many words may hold only a few ideas; there is no number to reach, only common sense in the moment. A meaning already standing gains grounds, never a second statement; where your session moves it, its status moves, and where it is reversed, it is closed, its `by` what caused it, beside the statement that now holds. A decision taken as a whole plan is one statement. Nothing about a session's own bootstrapping or keeping.

Its **name** is what it is about in its fewest words, a purpose, not a situated claim: "Where navigation lives", not "Navigation lies outside what draws". Its `says` is as long as it must be to be true, no figures, no side facts. Its **status** is its last word: settled or leaning names in `by` the author's own utterance that decides the statement as written, often the last of several; a session's answer, its advice, or his moving on is at most proposed. Read his words for what they mean, not their keywords, both ways: what he raised himself and the session built at his word is his; what he only noted or passed over is open. **Work** only on something to build: todo, then done on the utterance where a session reported it built.

## What to write

Write to the file named in your task, JSON: the changes your session makes to the elevation, `{ "session": n, "topics": [ { "name", "under": "the topic it stands in, or null for the top", "spans": ["between(@<session id>, from, to)"], "statements": [ { "name", "says", "status", "by": "n/u", "grounds": ["n/u"], "work": "todo" } ] } ], "doubts": "a few lines" }`, a topic already standing named as it stands, with only what your session adds or moves. Then reply in a few lines. Write nothing to the field or the repository beyond that file.
