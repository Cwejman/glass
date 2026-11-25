// Writes between into the author's store, a function written in the language:
// a session's utterances from one to another, by their numbers, both counted in.
// Run once from the repository's root: bun .claude/session-26/tools/between.ts
import { open, storesHere, typesOf, holonsHere } from "../../../stores.ts";
import { namesUsed, syntax, toRead } from "../../../language/text.ts";
import { namesOver } from "../../../engine/read/names.ts";
import { fieldAt, handles } from "../../../engine/uses/migrate.ts";
import { isRef } from "../../../engine/moulds.ts";
import { commitOf } from "../../../author/field.ts";

const text = "(session, from, to) => session.said | skip(add(from, -1)) | take(add(add(to, mul(from, -1)), 1))";
const says =
  "A span of a session's talk: its utterances from the one numbered first to the one numbered last, both counted in.";

const found = await storesHere();
const stores = new Map([...found].map(([name, { folder }]) => [name, open(folder)]));
const field = await fieldAt(stores);
const { glass, author } = await holonsHere("glass", "author");
if (author!.some((h) => h.name === "between")) throw new Error("between is already written");

const kinds = typesOf(glass!);
const authorTypes = typesOf(author!);
const functionType = glass!.find((h) => h.name === "function" && h.mould)!;
const numberKind = glass!.find((h) => h.name === "number" && h.mould && !Object.keys(h.mould).length)!;
const sessionType = author!.find((h) => h.name === "session" && h.mould)!;
if (!functionType || !numberKind || !sessionType) throw new Error("a type is missing");

const read = toRead(syntax(text), await namesOver(field, namesUsed(text)));
const mint = handles();
const handle = new Map((read.holons ?? []).map(({ id }) => [id, mint()]));
const rehandled = (value: unknown): unknown => {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(rehandled);
  if (isRef(value) && handle.has(value.$ref)) return { ...value, $ref: handle.get(value.$ref) };
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rehandled(v)]));
};
const lambda = read.holons!.find(({ id }) => id === (read.gives as { $ref: string }).$ref)!;
const placeholders = (lambda.body.input as { $ref: string }[]).map(({ $ref }) => $ref);
const carried = read.holons!
  .filter(({ id }) => id !== lambda.id)
  .map((holon) => {
    const at = placeholders.indexOf(holon.id);
    return {
      ...holon,
      id: handle.get(holon.id)!,
      ...(at >= 0 && { instance: [at === 0 ? sessionType.id : numberKind.id] }),
      body: rehandled(holon.body) as Record<string, unknown>,
    };
  });
const made = {
  id: mint(),
  instance: [functionType.id],
  name: "between",
  body: { says, input: rehandled(lambda.body.input), body: rehandled(lambda.body.body) },
};
const root = author!.find((h) => h.name === "author" && Array.isArray(h.body.contents))!;
const rootChanged = { ...root, body: { ...root.body, contents: [...root.body.contents, { $ref: made.id, $holds: true }] } };

console.log(await commitOf({ holons: [made, ...carried, rootChanged] as any, says: "between, a span of a session's talk, written in the language", into: "author" }));

process.exit(0);
