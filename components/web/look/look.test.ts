// The components' look is one stylesheet a site links, glass.css, importing each look
// beside it: a look written and not imported would never reach the page.

import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

test("glass.css imports every look beside it", () => {
  const looks = readdirSync(import.meta.dir).filter((name) => name.endsWith(".css") && name !== "glass.css");
  const imported = [
    ...readFileSync(join(import.meta.dir, "glass.css"), "utf8").matchAll(/@import "\.\/(.+?)";/g),
  ].map(([, name]) => name);
  expect(imported.toSorted()).toEqual(looks.toSorted());
});
