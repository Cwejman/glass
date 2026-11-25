# Judgment of the drawing of session 22

## Wrong

- **The pill as a button, `proposed`.** The author raised the idea himself at 3: "is it the right thing to have a form here instead of button on click? ... you could just pass io.remove directly". At 5 he called the form behind it "hidden state logic". The session built it at 8 and nobody touched it again. The drawing's doubt says it was "built without a word of his", which is false. It should be settled, by 3, or by 5 at the latest. Because of this the reader thinks the pill may have been undone, and in section 3 resolves not to treat it as decided.
- **The chassis apart from its renderer, `leaning` by 9.** The author reasoned it at 9 and the session agreed at 10. At 11 he said "Otherwise sounds like you've got a seasoned take on the chassis". It is settled by 11 and not yet built. The reader again resolves not to treat it as decided, which misleads the next session about exactly the piece a later session would build.
- **The address as an integration in integrations/, `leaning` by 9.** At 9 the author was unsure. The session moved it at 10, and he raised no objection at 11. From 25 on he himself speaks of it as "an integration", and at 44 it lives in integrations/location/. It is settled. "by 25" is the nearest exact word.
- **The two debts, `settled` by 3.** Utterance 3 only notes the debts and turns to the review. They stay unsolved, so they are open, not settled.
- **Moving a holon through the engine, `proposed`.** The session lists it at 44 as left to do, and nobody proposed anything. It is open.
- **Stores stopping, `settled` by 19.** The statement mixes a decision (the location follows the browser only while it has subscribers) with a task that 44 still lists as left (stopping a store in general). Say the settled part and mark the task open, or make it two clauses with two statuses.
- **References by id and by address.** Nothing changed in the code. 40 and 42 describe references as they already work, and 43 approves the plan without taking up id as identity. The drawing does not say this, so the reader asks "whether references work differently now". Say plainly: today's two kinds explained, nothing changed, resolving through a store's root id left open (44).
- **"the tests' glass still keeps its own".** 44 says it keeps its components. Write "its own copy of the components" and the reader's last doubt goes away.

## Missing

Little is missing. What would help:
- What 12/135 was, in a clause: whoever starts a store hands it where its bytes rest (28). Without that, "departs from 12/135" tells the reader nothing.
- The author's stance on helpers at 9: he rejects helpers inside components, not a decoupled renderer. That is what lets the renderer split stand.

The paths the drawer left out (links leaving ids, deep paths answered 404) are rightly left out.

## Noise

The drawing has 8 topics and 22 statements. It needs about 5 topics and 12 statements. A later session truly needs these:
1. The renderer apart from the chassis, settled and not built.
2. Each component's holon names its code, realized.ts gone, git the long-term way (merge the "pragmatic, git later" statement into this one; they are one meaning).
3. One source of truth for the address, location and history projected as holons with get's reverse (fold the query-as-history-step statement in; 12 and 16 superseded its mechanism).
4. The location's scope, and glass as an SPA on GitHub's pages (one statement).
5. The location follows the browser only while subscribed; stopping a store in general is open.
6. An integration defines itself, finds its .glass beside its code, and is given only its scope: one store served two ways (merge the two statements settled by 43, which are one plan).
7. One instance per .glass, open.
8. Resolving a .glass, open, with git.
9. Components in components/.glass, not in the root store, with the engine's inability to move a holon folded in as open.
10. References: nothing changed, root-id resolution open.

Cut or fold the rest:
- "Bootstrap and two debts" is a statement in disguise. Fold the debts, open, into one line or drop them; the session never returns to them.
- The pill and h kept are small, done things. Keep at most one line each inside the review topic.
- "Keeping the session" is a standing rule that Knowledge already carries. It is cheap, but a reader gains nothing from it here.

## Borders

The borders hold. The review [3,10], the chassis [5,11], the address [5,24], the integration's store [25,38]+[43,45], references [39,42] and components [36,38]+[43,44] each start and end where the utterances do. The overlap in 5 to 10 is honest, since the author answered numbered points within each utterance. The drawer's doubt says so, and the reader still found it confusing. Merging the bootstrap topic into the review would leave one fewer overlap.

## Verdict

Fail, though it is close to a pass. The spans are right and the shape is readable, so a reader knows where to look. The statuses are not the last word, though. The renderer split and the pill were both decided, and the drawing marks them leaning and proposed. The reader concluded, in so many words, not to treat them as decided, and that is the opposite of the session. Mend the six statuses, say that references did not change, merge down to about a dozen statements, and it passes.
