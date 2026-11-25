# The form: topics, spans and statements

Proposed after a test and a free scrutiny (form-1.md, elevation.json, form-scrutiny.md); for the author to weigh.

A **topic** has a short name and holds statements and topics. Where talk was about it, it holds `spans`, each the expression `between(session, from, to)`: a function of the language giving that session's utterances from one to another. A parent holds spans only where the talk was about it as a whole. A topic claims nothing and has no status.

A **statement** says one meaning in one sentence under the rule, a second allowed for its reason. It stands in every topic that holds it. It has:

- `status`: open, proposed, leaning, settled or closed, its last word.
- `by`: for settled or leaning, the author's own utterance that decides the statement as written; for closed, whatever caused it, an utterance, a statement or a commit.
- `grounds`: references to the utterances it rests on, in the order said. Said again, it gains grounds, never a second statement.
- `work`: `todo`, only on something decided and still to build. Once built, it is rewritten as what now holds, and has no work.

Its history is its versions: the elevation is drawn one session at a time, in order, one commit for each, so a statement's versions are how its matter moved. The whole is marked unratified until the author has read it.
