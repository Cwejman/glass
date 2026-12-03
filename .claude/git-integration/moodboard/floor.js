// The floor: git opened in glass, read by declaration. A file at HEAD with every name it
// resolves pressable (go to definition, and back); a declaration as a holon through time,
// each version openable as it was and its diff split into words, signature and body; a
// commit read as its declarations' diffs, those whose signature changed first. Find on /.
// Data: window.FIELD, written by scratchpad/epoch3/extract3.ts from this repository.
(() => {
const F = window.FIELD;
const X = (window.FLOOR = window.FLOOR || {});
X.extraDecl = X.extraDecl || [];
X.extraCommit = X.extraCommit || [];
X.extraTabs = X.extraTabs || [];
X.extraCommitRow = X.extraCommitRow || [];
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const short = (sha) => sha.slice(0, 8);
const day = (w) => w.slice(5, 10).replace("-", "·");
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ---- index ----
const commits = F.commits;
const bySha = {};
commits.forEach((c, i) => { c.i = i; bySha[c.sha] = c; c.head = c.on.includes(F.branch); });
const versions = {}; // id -> [{c, ch}] oldest first
for (const c of commits) for (const ch of c.changes) (versions[ch.d] ||= []).push({ c, ch });
const nameOf = (id) => id.slice(id.indexOf("#") + 1);
const fileOf = (id) => id.slice(0, id.indexOf("#"));
const headDecl = (id) => { const f = F.files[fileOf(id)]; return f && f.decls.find((d) => d[0] === nameOf(id)); };
const full = (h) => { const v = F.vtext[h]; if (!v) return ""; const t = v.t ?? (v.b ? v.s + " " + v.b : v.s); return (v.w ? v.w + "\n" : "") + t; };
const clause = (s, n = 110) => { const m = s.match(/^(.{20,}?)(?::\s|;\s|, (?=[a-z]))/); const t = m ? m[1] : s; return t.length > n ? t.slice(0, n - 1) + "…" : t; };
X.F = F; X.bySha = bySha; X.versions = versions; X.full = full; X.clause = clause; X.esc = esc; X.short = short;

// ---- tokens ----
const KW = new Set("abstract as async await break case catch class const continue debugger default delete do else enum export extends false finally for from function get if implements import in instanceof interface keyof let new null of private protected public readonly return satisfies set static super switch this throw true try type typeof undefined unique var void while with yield".split(" "));
function tokens(t) {
  const out = []; let i = 0; const n = t.length;
  while (i < n) {
    const c = t[i], d = t[i + 1];
    let j = i, k;
    if (c === "/" && d === "/") { j = t.indexOf("\n", i); if (j < 0) j = n; k = "c"; }
    else if (c === "/" && d === "*") { j = t.indexOf("*/", i + 2); j = j < 0 ? n : j + 2; k = "c"; }
    else if (c === '"' || c === "'" || c === "`") { j = i + 1; while (j < n && t[j] !== c) { if (t[j] === "\\") j++; else if (c !== "`" && t[j] === "\n") break; j++; } j++; k = "s"; }
    else if (/[0-9]/.test(c)) { j = i + 1; while (j < n && /[\w.]/.test(t[j])) j++; k = "n"; }
    else if (/[A-Za-z_$]/.test(c)) { j = i + 1; while (j < n && /[\w$]/.test(t[j])) j++; k = KW.has(t.slice(i, j)) ? "k" : "id"; }
    else { j = i + 1; while (j < n && !/[A-Za-z_$0-9"'`\/\s]/.test(t[j])) j++; if (/\s/.test(c)) { j = i + 1; while (j < n && /\s/.test(t[j])) j++; k = "ws"; } else k = "p"; }
    out.push([k, t.slice(i, Math.min(j, n))]); i = Math.min(j, n);
  }
  return out;
}
// Lines of HTML; identifiers resolving through `links` are pressable.
function lines(text, links, self) {
  const toks = tokens(text); const ls = [""]; let prev = "";
  for (const [k, s] of toks) {
    let html;
    if (k === "id") {
      const target = !prev.endsWith(".") && links && own(links, s) && !links[s].endsWith("#") ? links[s] : null;
      html = target ? `<a class="ref${target === self ? " self" : ""}" data-go="${esc(target)}">${esc(s)}</a>` : esc(s);
    } else if (k === "ws" || k === "p") html = esc(s);
    else html = null;
    if (k !== "ws") prev = s;
    const parts = s.split("\n");
    parts.forEach((p, i) => { if (i) ls.push(""); ls[ls.length - 1] += html !== null && parts.length === 1 ? html : (k === "c" || k === "s" || k === "n" || k === "k" ? `<span class="${k}">${esc(p)}</span>` : esc(p)); });
  }
  return ls;
}
X.lines = lines;

// ---- diff ----
function diff(a, b) {
  const A = a === "" ? [] : a.split("\n"), B = b === "" ? [] : b.split("\n");
  let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
  let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
  const a1 = A.slice(p, A.length - s), b1 = B.slice(p, B.length - s);
  const ops = A.slice(0, p).map((x) => ["=", x]);
  const n = a1.length, m = b1.length;
  if (n * m > 4e6) { a1.forEach((x) => ops.push(["-", x])); b1.forEach((x) => ops.push(["+", x])); }
  else {
    const L = new Int32Array((n + 1) * (m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i * (m + 1) + j] = a1[i] === b1[j] ? L[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(L[(i + 1) * (m + 1) + j], L[i * (m + 1) + j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a1[i] === b1[j]) { ops.push(["=", a1[i]]); i++; j++; }
      else if (j < m && (i === n || L[i * (m + 1) + j + 1] > L[(i + 1) * (m + 1) + j])) { ops.push(["+", b1[j]]); j++; }
      else { ops.push(["-", a1[i]]); i++; }
    }
  }
  B.slice(B.length - s).forEach((x) => ops.push(["=", x]));
  return ops;
}
function diffHTML(a, b, ctx = 3) {
  const ops = diff(a, b);
  if (!ops.some((o) => o[0] !== "=")) return `<div class="diff"><div class="same">unchanged</div></div>`;
  const keep = ops.map(() => false);
  ops.forEach((o, i) => { if (o[0] !== "=") for (let k = Math.max(0, i - ctx); k <= Math.min(ops.length - 1, i + ctx); k++) keep[k] = true; });
  let html = "", skipped = 0;
  ops.forEach((o, i) => {
    if (!keep[i]) { skipped++; return; }
    if (skipped) { html += `<div class="gap">⋯ ${skipped} unchanged line${skipped > 1 ? "s" : ""}</div>`; skipped = 0; }
    const cls = o[0] === "+" ? "a" : o[0] === "-" ? "r" : "ctx";
    // A line removed and one added in its place: mark what differs within them.
    let text = esc(o[1]) || " ";
    const pair = o[0] === "-" ? pairOf(ops, i, "+") : o[0] === "+" ? pairOf(ops, i, "-") : null;
    if (pair != null) text = within(o[1], pair);
    html += `<div class="dl ${cls}"><span class="sg">${o[0] === "=" ? " " : o[0]}</span><span>${text}</span></div>`;
  });
  if (skipped) html += `<div class="gap">⋯ ${skipped} unchanged line${skipped > 1 ? "s" : ""}</div>`;
  return `<div class="diff">${html}</div>`;
}
// The k-th line of a run of removals pairs with the k-th of the additions right after it.
function pairOf(ops, i, other) {
  const me = ops[i][0]; let s = i; while (s > 0 && ops[s - 1][0] === me) s--; let e = i; while (e + 1 < ops.length && ops[e + 1][0] === me) e++;
  const k = i - s; const runLen = e - s + 1;
  let o0, o1;
  if (me === "-") { o0 = e + 1; o1 = o0; while (o1 < ops.length && ops[o1][0] === other) o1++; }
  else { o1 = s; o0 = o1; while (o0 > 0 && ops[o0 - 1][0] === other) o0--; }
  if (o1 - o0 !== runLen) return null;
  return ops[o0 + k][1];
}
function within(a, b) {
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  if (p + s === 0 || a.length - p - s > a.length * 0.8) return esc(a) || " ";
  return esc(a.slice(0, p)) + `<mark>${esc(a.slice(p, a.length - s))}</mark>` + esc(a.slice(a.length - s));
}
const counts = (a, b) => { let p = 0, m = 0; for (const o of diff(a, b)) { if (o[0] === "+") p++; else if (o[0] === "-") m++; } return [p, m]; };
X.diffHTML = diffHTML;

// A change's parts: words, signature, body, each diffed against the version before.
function partsHTML(ch) {
  const B = F.vtext[ch.b] || { w: "", s: "", b: "" }, A = F.vtext[ch.a] || { w: "", s: "", b: "" };
  const kindType = (A.k || B.k) === "type" || (A.k || B.k) === "enum";
  let h = "";
  const part = (label, changed, a, b, note) => {
    h += `<div class="part"><b>${label}</b>${changed ? "" : " unchanged"}${note ? ` <span>${note}</span>` : ""}</div>`;
    if (changed) h += diffHTML(a, b);
  };
  if (ch.words || A.w || B.w) part("words", ch.words, B.w, A.w);
  part(kindType ? "signature (a type is its shape)" : "signature", ch.sig, B.s, A.s, ch.sig && ch.b && ch.a ? "what its users see by type" : "");
  if (!kindType) part("body", ch.body, B.b, A.b);
  return h;
}
X.partsHTML = partsHTML;
function marks(ch) {
  if (!ch.b && ch.moved) return `<span class="mk moved">moved from ${esc(fileOf(ch.moved).split("/").pop())}</span>`;
  if (!ch.a && ch.moved) return `<span class="mk moved">moved to ${esc(fileOf(ch.moved).split("/").pop())}</span>`;
  if (!ch.b) return `<span class="mk born">born</span>`;
  if (!ch.a) return `<span class="mk gone">removed</span>`;
  return (ch.sig ? `<span class="mk sig">signature</span>` : "") + (ch.body ? `<span class="mk body">body</span>` : "") + (ch.words ? `<span class="mk words">words</span>` : "");
}
X.marks = marks;
const pm = (ch) => { const [p, m] = counts(full(ch.b), full(ch.a)); return `+${p} −${m}`; };

// ---- uses and used-by at HEAD ----
let usedBy = null; const usesOf = {};
function indexUses() {
  usedBy = {};
  for (const [path, f] of Object.entries(F.files)) {
    const text = F.texts[path]; const L = text.split("\n");
    for (const d of f.decls) {
      const id = `${path}#${d[0]}`; const seen = new Set(); let prev = "";
      for (const [k, s] of tokens(L.slice(d[2] - 1, d[3]).join("\n"))) {
        if (k === "id" && !prev.endsWith(".") && own(f.links, s) && !f.links[s].endsWith("#") && f.links[s] !== id) seen.add(f.links[s]);
        if (k !== "ws") prev = s;
      }
      usesOf[id] = [...seen];
      for (const u of seen) (usedBy[u] ||= []).push(id);
    }
  }
}
X.uses = (id) => { if (!usedBy) indexUses(); return usesOf[id] || []; };
X.usedBy = (id) => { if (!usedBy) indexUses(); return usedBy[id] || []; };

// ---- route ----
const route = () => Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
const href = (r) => "#" + new URLSearchParams(Object.entries(r).filter(([, v]) => v != null && v !== "")).toString();
const go = (r, replace) => { const h = href(r); if (replace) history.replaceState(null, "", h); else location.hash = h; if (replace) render(); };
X.go = go;
const toDecl = (id, extra = {}) => { const p = fileOf(id), n = nameOf(id); if (!n) return go({ file: p }); return go({ file: p, at: n, ...extra }); };
X.toDecl = toDecl;

// ---- state ----
const S = { pane: 1, tab: "files", left: 0, center: 0, right: 0, mode: "diff", open: new Set(), more: false };
const app = document.createElement("div"); app.className = "app";
app.innerHTML = `
  <div class="top"><span class="where" id="where"></span><span class="find" id="findbtn">find a declaration, file or commit <span class="faint">/</span></span></div>
  <div class="main" id="main"><div class="pane" id="left"></div><div class="pane" id="center"></div><div class="pane" id="right"></div></div>
  <div class="keys"><span><kbd>/</kbd>find</span><span><kbd>tab</kbd>pane</span><span><kbd>j</kbd><kbd>k</kbd>move</span><span><kbd>↵</kbd>open</span><span><kbd>v</kbd>diff · as it was</span><span><kbd>o</kbd>its commit</span><span><kbd>[</kbd><kbd>]</kbd>back · forward</span><span><kbd>f</kbd>files <kbd>c</kbd>commits${X.extraTabs.map((t) => ` <kbd>${t.key}</kbd>${t.name}`).join("")}</span><span class="faint">press a name to go to its definition</span></div>
  <div class="overlay" id="ov"><div class="finder"><input id="q" placeholder="a declaration, a file, a commit's sha or words" autocomplete="off" spellcheck="false"><div class="res" id="res"></div></div></div>`;
document.body.appendChild(app);
const L = $("#left"), C = $("#center"), R = $("#right"), M = $("#main");
$("#where").innerHTML = `git · <b>${esc(F.branch)}</b> at <b>${short(F.head)}</b> · ${Object.keys(F.files).length} files · ${Object.values(F.files).reduce((n, f) => n + f.decls.length, 0)} declarations · ${commits.filter((c) => c.head).length} commits changing code on this line, ${commits.length} on every branch`;

// ---- left ----
let leftItems = [];
const openDirs = new Set();
function renderLeft(r) {
  const tabs = [["files", "Files"], ["commits", "Commits"], ...X.extraTabs.map((t) => [t.id, t.name])];
  let h = `<div class="tabs">${tabs.map(([id, n]) => `<button data-tab="${id}" class="${S.tab === id ? "on" : ""}">${n}</button>`).join("")}</div>`;
  leftItems = [];
  if (S.tab === "files") {
    const dirs = {};
    for (const p of Object.keys(F.files).sort()) { const d = p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "."; (dirs[d] ||= []).push(p); }
    if (r.file) openDirs.add(r.file.includes("/") ? r.file.slice(0, r.file.lastIndexOf("/")) : ".");
    for (const [d, ps] of Object.entries(dirs)) {
      leftItems.push({ html: `<div class="dir">${openDirs.has(d) ? "▾" : "▸"} ${esc(d)}/ <span class="faint">${ps.length}</span></div>`, act: () => { openDirs.has(d) ? openDirs.delete(d) : openDirs.add(d); renderLeft(route()); } });
      if (openDirs.has(d)) for (const p of ps) leftItems.push({ html: `<div class="row file ${p === r.file ? "here" : ""}">${esc(p.split("/").pop())} <span class="faint">${F.files[p].decls.length}</span></div>`, act: () => go({ file: p }) });
    }
  } else if (S.tab === "commits") {
    for (const c of [...commits].reverse().filter((c) => c.head)) leftItems.push({ html: `<div class="row commit ${r.commit === c.sha ? "here" : ""}" title="${esc(c.subject)}"><span class="when">${day(c.when)}</span><span class="sub">${esc(clause(c.subject, 90))}</span>${X.extraCommitRow.map((f) => f(c)).join("")}</div>`, act: () => go({ commit: c.sha }) });
  } else {
    const t = X.extraTabs.find((t) => t.id === S.tab); if (t) leftItems = t.items(r);
  }
  S.left = Math.min(S.left, Math.max(0, leftItems.length - 1));
  h += leftItems.map((it, i) => `<div data-li="${i}" class="${i === S.left && S.pane === 0 ? "sel" : ""}">${it.html}</div>`).join("");
  L.innerHTML = h;
  L.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { S.tab = b.dataset.tab; S.left = 0; renderLeft(route()); }));
  L.querySelectorAll("[data-li]").forEach((el) => (el.onclick = () => { S.left = +el.dataset.li; S.pane = 0; leftItems[S.left].act(); }));
  const sel = L.querySelector(`[data-li="${S.left}"]`); if (sel && S.pane === 0) sel.scrollIntoView({ block: "nearest" });
}
X.setTab = (t) => { S.tab = t; S.left = 0; renderLeft(route()); };

// ---- center: a file ----
function renderFile(r) {
  const f = F.files[r.file];
  if (!f) return renderGone(r);
  const text = F.texts[r.file]; const ls = lines(text, f.links, r.at ? `${r.file}#${r.at}` : null);
  const at = f.decls.find((d) => d[0] === r.at);
  const firsts = {}; for (const d of f.decls) firsts[d[2]] = d;
  const dir = r.file.includes("/") ? r.file.slice(0, r.file.lastIndexOf("/") + 1) : "";
  const fileVersions = commits.filter((c) => c.head && c.changes.some((ch) => fileOf(ch.d) === r.file)).length;
  let h = `<div class="sticky"><span class="path"><span class="dirpart">${esc(dir)}</span>${esc(r.file.slice(dir.length))}</span> <span class="faint mono" style="font-size:11.5px">· ${f.decls.length} declarations · changed by ${fileVersions} commits on this line · the gutter counts each declaration's versions</span></div><div class="code">`;
  ls.forEach((l, i) => {
    const n = i + 1; const d = firsts[n];
    const inAt = at && n >= at[2] && n <= at[3];
    const vs = d ? (versions[`${r.file}#${d[0]}`] || []).filter((v) => v.c.head && v.ch.a).length : 0;
    h += `<div class="ln${inAt ? " decl-focus" : ""}${d ? " decl-first" : ""}" data-n="${n}"><span class="no">${n}</span><span class="gut" ${d ? `data-decl="${esc(d[0])}" title="${vs} versions of ${esc(d[0])}"` : ""}>${d ? vs : ""}</span><span class="tx">${l || " "}</span></div>`;
  });
  C.innerHTML = h + "</div>";
  C.querySelectorAll(".gut[data-decl]").forEach((g) => (g.onclick = (e) => { e.stopPropagation(); go({ file: r.file, at: g.dataset.decl }, true); }));
  C.querySelectorAll(".ln").forEach((el) => (el.onclick = (e) => {
    if (e.target.closest("a.ref")) return;
    const n = +el.dataset.n; const d = f.decls.find((d) => n >= d[2] && n <= d[3]);
    if (d && d[0] !== r.at) go({ file: r.file, at: d[0] }, true);
  }));
  S.center = Math.max(0, f.decls.findIndex((d) => d[0] === r.at));
  if (at && r.scroll !== "0") { const el = C.querySelector(`.ln[data-n="${at[2]}"]`); if (el && X._scroll) { el.scrollIntoView({ block: "center" }); } }
  X._scroll = false;
}
// A declaration no longer at HEAD: its last version as it was.
function renderGone(r) {
  const id = `${r.file}#${r.at}`; const vs = versions[id] || [];
  const last = [...vs].reverse().find((v) => v.ch.a) || vs[vs.length - 1];
  if (!last) { C.innerHTML = `<div class="empty">Nothing is known of ${esc(id)}.</div>`; return; }
  const links = F.files[r.file]?.links;
  C.innerHTML = `<div class="sticky"><span class="path">${esc(r.file)}</span> <span class="faint mono" style="font-size:11.5px">· not at HEAD · its last version, from ${short(last.c.sha)} ${last.c.when.slice(0, 10)}</span></div><div class="code">${lines(full(last.ch.a), links, id).map((l, i) => `<div class="ln"><span class="no">${i + 1}</span><span class="gut"></span><span class="tx">${l || " "}</span></div>`).join("")}</div>`;
}

// ---- right: a declaration through time ----
let rightVers = [];
function renderDecl(r) {
  if (!r.at) { R.innerHTML = `<div class="side"><div class="empty">Press a declaration, or its count in the gutter, to read it through time.</div></div>`; rightVers = []; return; }
  const id = `${r.file}#${r.at}`; const hd = headDecl(id);
  const all = (versions[id] || []);
  const mine = all.filter((v) => v.c.head).reverse();
  const others = all.filter((v) => !v.c.head && !all.some((w) => w.c.head && w.ch.a === v.ch.a)).reverse();
  rightVers = [...mine, ...others];
  if (r.v) { const k = rightVers.findIndex((v) => v.c.sha === r.v); if (k >= 0) S.right = k; }
  S.right = Math.min(S.right, Math.max(0, rightVers.length - 1));
  const sel = rightVers[S.right];
  const v = hd ? F.vtext[(mine.find((x) => x.ch.a) || {}).ch?.a] : null;
  const born = mine[mine.length - 1];
  let h = `<div class="side"><h2>${esc(r.at)}</h2><div class="meta">${hd ? `${hd[1]} · ${hd[4] ? "exported · " : ""}<a data-file>${esc(r.file)}:${hd[2]}–${hd[3]}</a>` : `not at HEAD · ${esc(r.file)}`}${born ? ` · ${((n) => n + (n === 1 ? " version" : " versions"))(mine.filter((x) => x.ch.a).length)} since ${born.c.when.slice(0, 10)}` : ""}</div>`;
  if (v && v.w) h += `<div class="note" style="color:var(--quiet);font-size:13px">${esc(v.w.replace(/^\s*\/\/ ?/gm, "").replace(/^\s*\/\*+|\*+\/\s*$/g, "").replace(/\s+/g, " ").trim())}</div>`;
  if (v) h += `<div class="label">signature at HEAD</div><div class="box">${lines(v.s, F.files[r.file]?.links, id).join("\n")}</div>`;
  if (hd) {
    const u = X.uses(id), b = X.usedBy(id);
    h += `<div class="label">uses ${u.length}</div><div class="chips">${u.map((x) => `<span class="chip" data-go="${esc(x)}" title="${esc(x)}">${esc(nameOf(x))}</span>`).join("") || `<span class="faint">nothing declared in this repository</span>`}</div>`;
    h += `<div class="label">used by ${b.length}</div><div class="chips">${b.map((x) => `<span class="chip" data-go="${esc(x)}" title="${esc(x)}">${esc(nameOf(x))} <span class="faint">${esc(fileOf(x) === r.file ? "" : fileOf(x).split("/").pop())}</span></span>`).join("") || `<span class="faint">nothing at HEAD names it${hd[4] ? "; it is exported" : ""}</span>`}</div>`;
  }
  for (const f of X.extraDecl) h += f(id, r) || "";
  h += `<div class="label">versions on this line, newest first <span class="toggle"><button data-mode="diff" class="${S.mode === "diff" ? "on" : ""}">diff</button><button data-mode="was" class="${S.mode === "was" ? "on" : ""}">as it was</button></span></div>`;
  const row = (x, i) => `<div class="ver ${i === S.right ? "sel" : ""}" data-vi="${i}"><span class="d">${x.c.when.slice(0, 10)}</span><span class="m">${short(x.c.sha)}</span><span class="sub">${marks(x.ch)} <span title="${esc(x.c.subject)}">${esc(clause(x.c.subject, 80))}</span></span></div>` + (i === S.right ? `<div style="margin:2px 0 12px 6px">${detail(x, id, r)}</div>` : "");
  h += mine.map((x, i) => row(x, i)).join("") || `<div class="note">No commit on this line changed it.</div>`;
  if (others.length) { h += `<div class="label">on other branches, not on this line</div>`; h += others.map((x, i) => row(x, mine.length + i).replace('<span class="sub">', `<span class="sub"><span class="faint mono" style="font-size:11px">${esc(x.c.on.filter((b) => !b.startsWith("backup/"))[0] || x.c.on[0] || "")}</span> `)).join(""); }
  R.innerHTML = h + "</div>";
  R.querySelectorAll("[data-vi]").forEach((el) => (el.onclick = () => { S.right = +el.dataset.vi; S.pane = 2; go({ ...route(), v: rightVers[S.right].c.sha }, true); }));
  R.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { S.mode = b.dataset.mode; renderDecl(route()); }));
  R.querySelectorAll("[data-file]").forEach((a) => (a.onclick = () => { X._scroll = true; renderFile(route()); }));
  wire(R);
  const s = R.querySelector(".ver.sel"); if (s && S.pane === 2) s.scrollIntoView({ block: "nearest" });
}
function detail(x, id, r) {
  const links = F.files[r.file]?.links;
  const open = `<div class="note"><a class="ref" data-commit="${x.c.sha}">read ${short(x.c.sha)} whole</a> · ${pm(x.ch)}${x.ch.b ? "" : ""}</div>`;
  if (S.mode === "was") return x.ch.a ? `<div class="wasline">as it was at ${short(x.c.sha)}, ${x.c.when.slice(0, 16).replace("T", " ")}</div><div class="box">${lines(full(x.ch.a), links, id).join("\n")}</div>${open}` : `<div class="note">Removed here. As it was before:</div><div class="box">${lines(full(x.ch.b), links, id).join("\n")}</div>${open}`;
  if (!x.ch.b) return `<div class="wasline">born here${x.ch.moved ? `, moved from ${esc(x.ch.moved)}` : ""}, as it was</div><div class="box">${lines(full(x.ch.a), links, id).join("\n")}</div>${open}`;
  return partsHTML(x.ch) + open;
}
function wire(root) {
  root.querySelectorAll("[data-go]").forEach((a) => (a.onclick = (e) => { e.stopPropagation(); X._scroll = true; toDecl(a.dataset.go); }));
  root.querySelectorAll("[data-commit]").forEach((a) => (a.onclick = (e) => { e.stopPropagation(); go({ commit: a.dataset.commit }); }));
}
X.wire = wire;

// ---- center: a commit ----
let blocks = [];
function renderCommit(r) {
  const c = bySha[r.commit]; if (!c) { C.innerHTML = `<div class="empty">No such commit changed code.</div>`; return; }
  const t = clause(c.subject, 200); const rest = c.subject.length > t.length ? c.subject.slice(t.length).replace(/^[:;,]\s*/, "") : "";
  const g = { sig: [], body: [], words: [], born: [], gone: [], moved: [] };
  for (const ch of c.changes) {
    if (ch.moved) g.moved.push(ch); else if (!ch.b) g.born.push(ch); else if (!ch.a) g.gone.push(ch);
    else if (ch.sig) g.sig.push(ch); else if (ch.body) g.body.push(ch); else g.words.push(ch);
  }
  const files = new Set(c.changes.map((ch) => fileOf(ch.d)));
  const ons = c.on.filter((b) => !b.startsWith("backup/"));
  let h = `<div class="commitview"><div class="head"><div class="mono faint" style="font-size:12px">${short(c.sha)} · ${c.when.slice(0, 16).replace("T", " ")} · ${c.head ? "on this line" : "not on this line"}${ons.length ? ` · on ${ons.length > 3 ? ons.slice(0, 3).map(esc).join(", ") + ` and ${ons.length - 3} more` : ons.map(esc).join(", ")}` : ""}</div><h1>${esc(t)}</h1>${rest ? `<div class="rest ${S.more ? "" : "clamp"}">${esc(rest)}</div><span class="more" id="more">${S.more ? "less" : "the whole message"}</span>` : ""}
    <div class="sum">${c.changes.length} declarations in ${files.size} files: ${[["sig", "signature changed"], ["body", "body only"], ["words", "words only"], ["born", "born"], ["gone", "removed"], ["moved", "moved"]].filter(([k]) => g[k].length).map(([k, n]) => `${g[k].length} ${n}`).join(", ")}</div></div>`;
  for (const f of X.extraCommit) h += f(c) || "";
  blocks = [];
  const titles = { sig: "signature changed — what its users see by type", body: "body changed, signature the same — its users still compile; what they get may differ", words: "only its words changed", born: "born", gone: "removed", moved: "moved between files" };
  for (const k of ["sig", "body", "words", "born", "moved", "gone"]) {
    if (!g[k].length) continue;
    h += `<div class="group"><div class="label">${titles[k]} · ${g[k].length}</div>`;
    for (const ch of g[k]) {
      const i = blocks.length; blocks.push(ch);
      const big = counts(full(ch.b), full(ch.a)).reduce((a, b) => a + b) > 80 && !S.open.has(ch.d + c.sha);
      const body = k === "born" || k === "gone" || k === "moved" ? (big ? "" : diffHTML(full(ch.b), full(ch.a), 2)) : (big ? "" : partsHTML(ch));
      h += `<div class="dblock ${i === S.center && S.pane === 1 ? "sel" : ""}" data-bi="${i}"><div class="dh"><span class="nm">${esc(nameOf(ch.d))}</span><span class="fl">${esc(fileOf(ch.d))}</span>${marks(ch)}<span class="pm">${pm(ch)}</span></div>${body || `<div class="note" data-open="${esc(ch.d + c.sha)}" style="cursor:pointer;color:var(--link)">a long change — show it</div>`}</div>`;
    }
    h += `</div>`;
  }
  C.innerHTML = h + "</div>";
  $("#more", C) && ($("#more", C).onclick = () => { S.more = !S.more; renderCommit(r); });
  C.querySelectorAll("[data-open]").forEach((el) => (el.onclick = () => { S.open.add(el.dataset.open); renderCommit(r); }));
  C.querySelectorAll(".dh").forEach((el) => (el.onclick = () => { const ch = blocks[+el.parentElement.dataset.bi]; X._scroll = true; toDecl(ch.d, { v: c.sha }); }));
  wire(C);
}

// ---- render ----
function render() {
  const r = route();
  if (!r.file && !r.commit) { const first = X.start || ["site/host.ts", "host"]; return go({ file: F.files[first[0]] ? first[0] : Object.keys(F.files)[0], at: first[1] }, true); }
  M.classList.toggle("wide", !!r.commit);
  const key = r.commit ? "c" + r.commit : "f" + r.file; if (key !== X._key) { C.scrollTop = 0; R.scrollTop = 0; X._key = key; if (r.commit) S.center = 0; }
  if (r.commit) { renderCommit(r); R.innerHTML = ""; }
  else { renderFile(r); renderDecl(r); }
  renderLeft(r);
  [L, C, R].forEach((p, i) => p.classList.toggle("focus", i === S.pane));
  for (const f of X.after || []) f(r);
}
X.render = render;
addEventListener("hashchange", () => { S.right = 0; S.more = false; const r = route(); if (r.v) S.right = 0; render(); });

// ---- find ----
const index = [];
for (const [p, f] of Object.entries(F.files)) { index.push({ k: "file", n: p.split("/").pop(), f: p, go: () => go({ file: p }) }); for (const d of f.decls) index.push({ k: d[1], n: d[0], f: p, go: () => { X._scroll = true; go({ file: p, at: d[0] }); } }); }
for (const id of Object.keys(versions)) if (!headDecl(id) && nameOf(id) !== "(module)") index.push({ k: "gone", n: nameOf(id), f: fileOf(id), go: () => go({ file: fileOf(id), at: nameOf(id) }) });
for (const c of [...commits].reverse()) index.push({ k: "commit", n: clause(c.subject, 100), f: short(c.sha) + (c.head ? "" : " · another branch"), sha: c.sha, s: c.subject.toLowerCase(), go: () => go({ commit: c.sha }) });
let found = [], fsel = 0;
function find(q) {
  q = q.trim(); const ql = q.toLowerCase(); if (!q) { found = []; return; }
  const sc = (e) => {
    if (e.k === "commit") { if (/^[0-9a-f]{4,}$/.test(ql) && e.sha.startsWith(ql)) return 90; return ql.split(/\s+/).every((w) => e.s.includes(w)) ? 20 : 0; }
    const n = e.n.toLowerCase();
    let s = n === ql ? 100 : n.startsWith(ql) ? 70 : n.includes(ql) ? 40 : e.f.toLowerCase().includes(ql) && e.k === "file" ? 30 : 0;
    if (s && e.k === "gone") s -= 15; if (s && e.k === "file") s -= 5; return s;
  };
  found = index.map((e) => [sc(e), e]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1].n.length - b[1].n.length).slice(0, 60).map((x) => x[1]);
}
function renderFind() {
  $("#res").innerHTML = found.map((e, i) => `<div class="r ${i === fsel ? "sel" : ""}" data-fi="${i}"><span class="kind">${e.k}</span><span class="w">${esc(e.n)}<span class="f">${esc(e.f)}</span></span></div>`).join("") || `<div class="empty" style="padding:12px 14px">${$("#q").value ? "nothing" : "names of declarations at HEAD and gone from it, files, commits by sha or words"}</div>`;
  $("#res").querySelectorAll("[data-fi]").forEach((el) => (el.onclick = () => { closeFind(); found[+el.dataset.fi].go(); }));
  const s = $("#res .sel"); s && s.scrollIntoView({ block: "nearest" });
}
const openFind = () => { $("#ov").classList.add("on"); $("#q").value = ""; found = []; fsel = 0; renderFind(); $("#q").focus(); };
const closeFind = () => { $("#ov").classList.remove("on"); $("#q").blur(); };
$("#findbtn").onclick = openFind;
$("#ov").onclick = (e) => { if (e.target.id === "ov") closeFind(); };
$("#q").oninput = () => { find($("#q").value); fsel = 0; renderFind(); };
$("#q").onkeydown = (e) => {
  if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) { fsel = Math.min(found.length - 1, fsel + 1); renderFind(); e.preventDefault(); }
  else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) { fsel = Math.max(0, fsel - 1); renderFind(); e.preventDefault(); }
  else if (e.key === "Enter") { const f = found[fsel]; closeFind(); f && f.go(); e.preventDefault(); }
  else if (e.key === "Escape") closeFind();
};
X.openFind = openFind;

// ---- keys ----
addEventListener("keydown", (e) => {
  if ($("#ov").classList.contains("on")) return;
  if (e.target.tagName === "INPUT") return;
  const r = route();
  if (e.key === "/" || (e.metaKey && e.key === "k")) { openFind(); e.preventDefault(); return; }
  if (e.key === "Tab") { S.pane = (S.pane + (e.shiftKey ? 2 : 1)) % 3; if (r.commit && S.pane === 2) S.pane = e.shiftKey ? 1 : 0; render(); e.preventDefault(); return; }
  if (e.key === "[" || (e.altKey && e.key === "ArrowLeft")) { history.back(); e.preventDefault(); return; }
  if (e.key === "]" || (e.altKey && e.key === "ArrowRight")) { history.forward(); e.preventDefault(); return; }
  if (e.key === "f" || e.key === "c") { S.tab = e.key === "f" ? "files" : "commits"; S.left = 0; S.pane = 0; render(); return; }
  for (const t of X.extraTabs) if (e.key === t.key) { S.tab = t.id; S.left = 0; S.pane = 0; render(); return; }
  if (e.key === "v") { S.mode = S.mode === "diff" ? "was" : "diff"; renderDecl(r); return; }
  if (e.key === "Escape") { S.pane = 1; render(); return; }
  const dn = e.key === "j" || e.key === "ArrowDown", up = e.key === "k" || e.key === "ArrowUp";
  if (e.key === "o") { if (r.commit) return; const x = rightVers[S.right]; if (x) go({ commit: x.c.sha }); return; }
  if (S.pane === 0) {
    if (dn || up) { S.left = Math.max(0, Math.min(leftItems.length - 1, S.left + (dn ? 1 : -1))); renderLeft(r); e.preventDefault(); }
    else if (e.key === "Enter") { leftItems[S.left] && leftItems[S.left].act(); }
  } else if (S.pane === 1) {
    if (r.commit) {
      if (dn || up) { S.center = Math.max(0, Math.min(blocks.length - 1, S.center + (dn ? 1 : -1))); C.querySelectorAll(".dblock").forEach((b, i) => b.classList.toggle("sel", i === S.center)); const s = C.querySelector(".dblock.sel"); s && s.scrollIntoView({ block: "start", behavior: "smooth" }); e.preventDefault(); }
      else if (e.key === "Enter" && blocks[S.center]) { X._scroll = true; toDecl(blocks[S.center].d, { v: r.commit }); }
    } else {
      const f = F.files[r.file]; if (!f) return;
      if (dn || up) { S.center = Math.max(0, Math.min(f.decls.length - 1, S.center + (dn ? 1 : -1))); X._scroll = true; S.right = 0; go({ file: r.file, at: f.decls[S.center][0] }, true); e.preventDefault(); }
      else if (e.key === "Enter") { S.pane = 2; render(); }
    }
  } else if (S.pane === 2) {
    if (dn || up) { S.right = Math.max(0, Math.min(rightVers.length - 1, S.right + (dn ? 1 : -1))); go({ ...r, v: rightVers[S.right]?.c.sha }, true); e.preventDefault(); }
    else if (e.key === "Enter") { const x = rightVers[S.right]; if (x) go({ commit: x.c.sha }); }
  }
});
X._scroll = true;
render();
})();
