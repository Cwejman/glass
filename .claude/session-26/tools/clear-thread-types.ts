import { holonsHere } from "../../../stores.ts";
import { commitOf } from "../../../author/field.ts";
const { wiki } = await holonsHere("wiki");
const gone = new Set(["1M6YBY3G000001C", "1M6YBY3G000001E"]);
const types = wiki!.find((h: any) => h.id === "1M6ZXAZDW3QP000")!;
const held = { ...types, body: { ...types.body, holds: types.body.holds.filter((r: any) => !gone.has(r.$ref)) } };
console.log(await commitOf({ holons: [held] as any, gone: [...gone], says: "The types threads and thread let go, nothing being of them since raised went" }));
process.exit(0);
