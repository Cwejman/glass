// A brief: its name, its flow, and its sections read through after it, each a heading
// leading to it, then the flow and sections of its own. The brief is read in one read,
// live, by sections: the wholes of it and of each section, entering no brief standing in
// a flow, so it is drawn from one answer (prose.tsx). What stands in a flow that is not
// prose is drawn by the component found for it, but a brief standing there is a card
// leading to it: it is read where it leads, or, where it is unfolded, in place.
//
// What is unfolded is no state of the brief's: it is a holon offered from above, what the
// address holds unfolded (integrations/location/location.ts), taken by an optional
// placeholder. Unfolding a face proposes that holon holding it, and folding it holding it
// no longer; the way back ends at the holon offered, the change is committed, and every
// brief reading it is drawn again because the field changed. A face unfolded is drawn by
// the component its type finds, within the same offers, so it unfolds further in turn.
//
// The brief is drawn again whenever its answer changes, all at once, so each drawing
// within keeps its place among the rest. Given another brief, it is made anew, and the
// chassis keeps the one shown until the new one is read.
//
// The reader says where a brief stands, so a brief says nothing of what holds it.

import { hrefTo } from "./link.ts";
import { h, type Child } from "./jsx.ts";
import { isRecord, isRef, ref, type Value } from "../../engine/read/values.ts";
import { q } from "../../language/shipped.ts";
import type { IO, Realization } from "../../chassis/web/chassis.ts";
import { block, refsOf, type Holons, type Read } from "./prose.tsx";
import { cardOf } from "./value.tsx";

export const brief: Realization = ([given = null, unfolded = null], io) => {
  if (!isRef(given)) return <article class="brief">{noted("What is given is no brief.")}</article>;
  const unfolding = unfoldingOf(unfolded, io);

  // The brief and all it holds in one read, sections: the brief and each brief it holds
  // as a section, each a whole entering no brief, so a brief standing in a flow is read
  // but not entered.
  const wholes = io.read(q`sections(${given})`);
  return (
    <article class="brief">
      {wholes === undefined
        ? null
        : section(holonsOf(wholes), given.$ref, 1, new Set(), drawer(io), io, unfolding)}
    </article>
  );
};

// A brief at a depth: its heading, its flow, then its sections, each brief once.
function section(
  holons: Holons,
  id: string,
  depth: number,
  reached: Set<string>,
  drawn: (id: string) => Child,
  io: IO,
  unfolding?: Unfolding,
): Node {
  reached.add(id);
  const brief = holons[id];
  if (!brief) return noted("No store keeps this brief.");

  const Heading = `h${Math.min(depth, 6)}`;
  const flow = refsOf(brief.body.prose).map((inner) => {
    const holon = holons[inner];
    if (block(holons, inner)) return block(holons, inner);
    return holon?.types.includes("brief") ? faceOf(holon, io, drawn, unfolding) : drawn(inner);
  });
  const parts = refsOf(brief.body.parts).filter((part) => !reached.has(part));

  return (
    <section>
      <Heading>{depth === 1 ? brief.name : <a href={hrefTo(id)}>{brief.name}</a>}</Heading>
      {flow}
      {parts.map((part) => section(holons, part, depth + 1, reached, drawn, io, unfolding))}
    </section>
  );
}

// What stands in a flow, no prose and no brief, drawn by the component found for it,
// each at the next index.
function drawer(io: IO) {
  let index = 0;
  return (id: string): Child => io.draw(ref(id), index++);
}

const noted = (text: string) => <p class="note">{text}</p>;

// A brief standing in another's flow: a card leading to it, by its name, saying its
// first paragraph once read; or, unfolded, the brief itself in place. Where something is
// offered to unfold by, a control beside it unfolds or folds it.
function faceOf(brief: Read, io: IO, drawn: (id: string) => Child, unfolding?: Unfolding): Node {
  const open = unfolding?.open.has(brief.id) ?? false;
  const name = brief.name ?? `@${brief.id}`;
  const toggle = unfolding && (
    <button
      type="button"
      class="unfold"
      aria-expanded={String(open)}
      aria-label={`${open ? "Fold" : "Unfold"} ${name}`}
      onClick={() => void unfolding.toggle(brief.id)}
    >
      {open ? "−" : "+"}
    </button>
  );
  return (
    <div class={open ? "face unfolded" : "face"}>
      {toggle}
      {open ? drawn(brief.id) : cardOf(io, brief.id, name)}
    </div>
  );
}

// What is unfolded, as the holon offered holds it, and how a face is unfolded or folded:
// proposed as that holon holding it, or no longer; nothing where nothing is offered.
type Unfolding = { open: Set<string>; toggle(id: string): Promise<boolean> };

function unfoldingOf(unfolded: Value, io: IO): Unfolding | undefined {
  if (!isRef(unfolded)) return undefined;
  const held = io.read(q`get(${unfolded}, "holons")`);
  const ids = (Array.isArray(held) ? held : []).flatMap((one) => (isRef(one) ? [one.$ref] : []));
  return {
    open: new Set(ids),
    toggle: (id) =>
      io.propose({ holons: (ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id]).map(ref) }, 1),
  };
}

// What sections gives, the holons of every whole, as one.
function holonsOf(wholes: Value): Holons {
  const held = (Array.isArray(wholes) ? wholes : []).flatMap((whole) => {
    const holons = isRecord(whole) ? (whole as Record<string, Value>).holons : undefined;
    return isRecord(holons) ? [holons] : [];
  });
  return Object.assign({}, ...held) as unknown as Holons;
}

export default brief;
