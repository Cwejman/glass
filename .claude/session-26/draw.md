# Drawing a session: its topics, their spans, and the few statements that matter

You are a fresh head. You draw one session of glass: the topics its talk was about, each with the spans where it was talked of, and the few statements that matter. Nothing else. Nothing here is to be taken on trust; reason from the ground.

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

## Topics and spans

A topic is what talk was about. It has a short name, a few words, since it is addressed by name, and it holds spans: where in the session it was talked of. It claims nothing and has no status.

A span is a stretch of consecutive utterances, from and to, held by its topic. A topic talked of twice in a session, apart, has two spans. Spans of different topics overlap only where the talk truly interleaves.

Draw as few topics as show the session's shape truly, and no fewer: a topic too wide hides where to look, one too narrow is a statement in disguise. A topic is shape, not inventory: leave out an aside. A span starts where its topic is first raised and ends where the talk on it ends, even if a few utterances on something else come between.

## Statements

A statement is one meaning: one sentence, under the rule, of what a matter came to, a second allowed for its reason. It stands under the topic it belongs to, and may name further topics it also belongs to.

Lift only what a later session would need to find: a decision, a reversal, a question left standing, work named as to be done next. Not every point made; less is more. A session of many words may hold only a few ideas; there is no number to reach, only common sense in the moment: what a later session would need, and no more. A decision taken as a whole plan is one statement, not one for each of its parts. A meaning said more than once is one statement with more grounds, never two. Lift nothing the same session later overtook, save as the reversal it became, and nothing about the session's own bootstrapping or keeping.

Say only what the session bears out: no figures, no side facts. Something set aside for later is not let go.

Each statement has `stands`: open, a question still standing; proposed, the session's and not taken up by the author; leaning, his with doubt, as a maybe or I don't know; settled, his plain decision; closed, let go or replaced. Its status is its last word in the session: if the matter was later reversed or overturned, it says so, at the later word. Settled or leaning names, in `by`, the author's own utterance that decides exactly this statement; a session's answer, its advice, or the author moving on without a word on it is at most proposed. Where one utterance of his decides several things, each is its own statement; where a statement as written gathers parts he decided at several utterances, its `by` is the one where the whole stands decided, often the last. Read his words for what they mean, not their keywords, both ways: what he raised himself and the session then built at his word is his; what he only noted, or acknowledged and passed over, is open. Its `grounds` are the utterance numbers that make it, the few that matter, in order.

## What to write

Write to the file named in your task, JSON:

```json
{ "session": 14,
  "topics": [ { "name": "…", "spans": [ [3, 13], [40, 44] ],
      "statements": [ { "says": "…", "stands": "settled", "by": 12, "grounds": [5, 12], "also": ["another topic"] } ] } ],
  "doubts": "a few lines: where you were unsure, and why" }
```

Then reply in a few lines. Write nothing to the field or the repository beyond that file.
