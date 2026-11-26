// The rule's markdown read into a tree of briefs: a name, a flow, and parts.
// Images, their captions and the front matter are left out; links into the rule's own
// repository are said as text, links to the web kept.
const text = await Bun.file(process.argv[2]!).text();
const body = text.replace(/^---\n[\s\S]*?\n---\n/, "");
type Brief = { name: string; level: number; flow: any[]; parts: Brief[] };
const root: Brief = { name: "", level: 0, flow: [], parts: [] };
const stack = [root];
const clean = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)\s*/g, "")
    .replace(/\[([^\]]*)\]\((?!https?:)[^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\(\)/g, "$1")
    .trim();
const blocks = body.split(/\n\s*\n/);
for (const raw of blocks) {
  const block = raw.trim();
  if (!block) continue;
  const h = block.match(/^(#{1,6})\s+(.*)$/);
  if (h && !block.includes("\n")) {
    const level = h[1]!.length;
    const name = clean(h[2]!);
    while (stack.at(-1)!.level >= level) stack.pop();
    const brief: Brief = { name, level, flow: [], parts: [] };
    stack.at(-1)!.parts.push(brief);
    stack.push(brief);
    continue;
  }
  if (/^!\[/.test(block)) continue; // an image and the caption beneath it
  if (/^[-*] /m.test(block) && block.split("\n").every((l) => /^[-*] |^\s+/.test(l))) {
    stack.at(-1)!.flow.push({ list: block.split(/\n(?=[-*] )/).map((l) => clean(l.replace(/^[-*] /, ""))) });
    continue;
  }
  stack.at(-1)!.flow.push(clean(block.replace(/\n/g, " ")));
}
const show = (b: Brief, d = 0): void => {
  console.log(`${"  ".repeat(d)}${b.name || "(top)"}  [${b.flow.length} paragraphs]`);
  b.parts.forEach((p) => show(p, d + 1));
};
show(root.parts[0]!);
await Bun.write(process.argv[3]!, JSON.stringify(root.parts[0], null, 1));
