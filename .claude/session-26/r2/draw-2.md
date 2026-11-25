# Drawing a session's spans

You are a fresh head. You draw the spans of one session of glass, and nothing else. Nothing here is to be taken on trust; reason from the ground.

## Why

Glass is an operating system its author is making anew: one field of holons where data, knowledge, programs and interfaces live together. Every working session with him is kept in the field, his words as he said them and the session's answers by their substance.

Over three sessions an elevation was drawn over all of them: 449 one-sentence statements under topics. It failed. It grew where he asked for less, it mirrored Knowledge instead of lifting what matters, its statuses pretended to be his word, and the part he cared for, the shape of the talk, was never made. It is being let go. Do not read it, nor Knowledge's Elevation brief; they would anchor you on what failed.

The work begins again at the top of the gradient: the shape of a session. In his words, an elevation "comes down into a start and an end point", spans being "a kind of quarantine", "you trust that it's within here but not outside of it" (23/64, 23/66); and now: "If 10 utterances, 20 utterances have a very clear span, that span is not in your interest and you know not to look there", so a session can be looked upon without loading it whole, by him and by sessions alike (26/3). Less is more.

## Ground yourself

Run every command from `/Users/jcwejman/git/glass`.

- `bun engine/ask.ts 'text(@1M8A6Q1GJCJF019)'`, the twenty-sixth session, whole: where this work was decided. Read it first.
- `bun engine/ask.ts 'text(@1M88X8DXK61002N)'`, the twenty-third session, from utterance 50 to 117: where spans were first reasoned out. Read only that stretch for grounding, unless it is your own session.
- `/Users/jcwejman/git/the-rule/rule.md`, the rule, the author's law for knowledge: what is to be conveyed first, the gradient, concision. Read it whole.
- Then your session, whole, given in your task.

## What a span is

A span is a stretch of consecutive utterances held together by one matter. It names where it starts and ends, by utterance number, and says in one sentence, under the rule, what it is about and how the matter stood at its end, so a reader can tell from the sentence alone whether to look inside.

The sentence says the matter and its end, nothing more: no figures, no side facts, no account of what was done along the way. Every detail is a claim a reader will believe, so leave out what the reader can find by looking inside. Say an end only as the session bears it out; something set aside for later is not let go.

Draw as few spans as show the session's shape truly, and no fewer: a span too wide hides where to look, one too narrow is a statement in disguise. A span is shape, not inventory: leave out an aside, and do not give a small decision a span of its own unless a later session would need to find it. Spans overlap only where matters truly interleave in the talk; never place a span inside another about the same matter.

A span starts where its matter is first raised and ends at the utterance that settles or leaves it, even if a few utterances on something else come between.

Each span says where its matter stood at its end, `stands`: open, a question still standing; proposed, the session's and not taken up by the author; leaning, his with doubt, as a maybe or I don't know; settled, his plain decision; closed, let go or replaced. Settled or leaning names, in `by`, the number of the author's own utterance that decides it, within the span. A session's answer, its advice, or the author moving on without a word on the matter is at most proposed. A span where something was only done or read, with nothing to decide, has `stands` null and no `by`.

## What to write

Write to the file named in your task, JSON:

```json
{ "session": 14, "spans": [ { "from": 1, "to": 9, "says": "…", "stands": "settled", "by": 8 } ], "doubts": "a few lines: where you were unsure, and why" }
```

Then reply in a few lines. Write nothing to the field or the repository beyond that file.
