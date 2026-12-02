// Git started on a machine: it comes with its own store, the .glass beside this file, and
// reads the repository a folder lies in, by default the one this code lies in.

import { join } from "node:path";
import { open } from "../../stores.ts";
import { gitStore } from "./git.ts";

export default ({ folder = import.meta.dir }: { folder?: string } = {}) =>
  gitStore(open(join(import.meta.dir, ".glass")), folder);
