# A form to test: topics, spans and statements

Proposed, not settled; it is being tested.

A **topic** has a short name and holds statements and topics. It holds its own `spans`: each a span of talk written as the expression `between(session, from, to)`, the session by id and the first and last utterance by their numbers, across any sessions where it was talked of. It claims nothing and has no status.

A **statement** says one meaning in one sentence under the rule, a second allowed for its reason, and may stand in several topics. It has:

- `stands`: the history of where it stood, a list of entries in the order the matter moved, each a status, one of open, proposed, leaning, settled or closed, with the grounds that put it there, the utterances by session and number. Where it stands now is the last entry. Settled or leaning needs an utterance of the author's own among that entry's grounds that decides it. A closed entry names what replaced it, if anything did.
- `work`, only on something to build: a list of entries, todo or done, each with its grounds. Todo rests on the utterance where the work was named to be done; done on the session's own answer reporting it built, a claim about that moment, not about today's code.

Example:

```json
{ "says": "Navigation lies outside what draws; a card is only a card.",
  "stands": [ { "status": "proposed", "grounds": ["23/6", "23/8"] }, { "status": "settled", "grounds": ["23/21"] } ] }
```
