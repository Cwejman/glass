// Code: a text drawn as code, line by line, each numbered, its words coloured by what they
// are in the language given, or by the text's own look where none is given: remarks,
// strings, numbers, words the language keeps, and names of types. The colouring reads
// only the text, a line at a time, as an eye skimming does; it does not parse.
//
// A long text is drawn up to so many lines, the rest counted.

import { h } from "./jsx.ts";
import { themeStyle } from "./theming.ts";
import type { Realization } from "../../renderers/dom/draw.ts";

const most = 5000;

export const code: Realization = ([text = null, language = null, theme = null], io) => {
  const lines = typeof text === "string" ? text.replace(/\n$/, "").split("\n") : [];
  const words = wordsOf(typeof language === "string" ? language : "");
  const shown = lines.slice(0, most);
  return (
    <div class="code" style={themeStyle(io, theme)}>
      <pre>
        {shown.map((line, i) => (
          <span class="line">
            <span class="number">{i + 1}</span>
            <span class="text">{coloured(line, words)}</span>
          </span>
        ))}
      </pre>
      {lines.length > most && <p class="note">{`and ${lines.length - most} lines more`}</p>}
    </div>
  );
};

// The words each kind of text keeps, by the ending of its file or the name of its
// language.
const keeps: Record<string, string[]> = {
  script:
    "import export from as const let var async await function return if else for of in new type interface class extends throw try catch finally while do switch case break continue default typeof instanceof void yield delete null undefined true false this".split(
      " ",
    ),
  css: "@import @media @font-face !important".split(" "),
  shell: "if then else fi for do done case esac function return export local".split(" "),
};
const kinds: Record<string, string> = {
  ts: "script",
  tsx: "script",
  js: "script",
  jsx: "script",
  mjs: "script",
  json: "script",
  css: "css",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
};
const wordsOf = (language: string) =>
  new Set(keeps[kinds[language.toLowerCase()] ?? language.toLowerCase()] ?? []);

// A line's pieces, each a remark, a string, a number, a kept word, a type's name or plain.
function coloured(line: string, words: Set<string>): (Node | string)[] {
  const pieces: (Node | string)[] = [];
  const token =
    /(\/\/.*$|#(?!\{).*$|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d[\d_.]*\b)|(@?[A-Za-z_$][\w$-]*)/g;
  let at = 0;
  for (const found of line.matchAll(token)) {
    const [whole, remark, string, number, word] = found;
    if (found.index! > at) pieces.push(line.slice(at, found.index));
    at = found.index! + whole.length;
    if (remark !== undefined && (words.size || !remark.startsWith("#")))
      pieces.push(<span class="remark">{remark}</span>);
    else if (string !== undefined) pieces.push(<span class="string">{string}</span>);
    else if (number !== undefined) pieces.push(<span class="number-literal">{number}</span>);
    else if (word !== undefined && words.has(word)) pieces.push(<span class="kept">{word}</span>);
    else if (word !== undefined && /^[A-Z]/.test(word)) pieces.push(<span class="type">{word}</span>);
    else pieces.push(whole);
  }
  if (at < line.length) pieces.push(line.slice(at));
  return pieces.length ? pieces : [" "];
}

export default code;
