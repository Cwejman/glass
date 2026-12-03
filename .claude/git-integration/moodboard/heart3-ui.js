// The heart on the floor: the same trait arising on lines that did not share it.
// A declaration says where else it was written, on which line, when, in whose words, from which
// common ancestor that held neither, and whether the two read alike; a commit says which of its
// births were also born elsewhere; the Twins tab lays every such pair on the live lines.
// One definition of the strands (strandMarks) is drawn by the DOM, as SVG one can press, and
// breathed by WebGL, as light summed where two lines wrote one thing.
(() => {
const X = (window.FLOOR = window.FLOOR || {}); for (const k of ["extraDecl", "extraCommit", "extraTabs", "extraCommitRow"]) X[k] = X[k] || [];
const H = window.HEART, F = window.FIELD;
X.start = ["stores/ids.ts", "derivedId"];
const nameOf = (id) => id.slice(id.indexOf("#") + 1), fileOf = (id) => id.slice(0, id.indexOf("#"));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const short = (s) => s.slice(0, 8);

// This session's reading of each pair, after reading both: not derived, and marked as such.
const SAME = "one thing written twice", HOMONYM = "one name, two things";
const READ = {
  alphabet: [SAME, "the alphabet ids are written in, copied from stores/ids.ts, where it is not exported"],
  birthOf: [SAME, "a holon's birth moment from its id's first nine characters; stores/ids.ts holds the same reading as its private decode"],
  bornOf: [SAME, "a holon's birth moment from its id's first nine characters; stores/ids.ts holds the same reading as its private decode"],
  derivedId: [SAME, "an id derived from a hash, top bit set; the two give different ids for the same hash"],
  arc: [SAME, "the arc of a knob's meter"], knob: [SAME, "a knob for a number, drawn as a meter"],
  vertex: [SAME, "the one triangle covering a canvas, for a shader run at every point"],
  decoded: [SAME, "bytes decoded to lines"], pointed: [SAME, "a reference to an id"], isRef: [SAME, "whether a value is a reference"], saidAt: [SAME, "a holon read by its id through io"],
};
const readingOf = (p) => { const a = nameOf(p.a.d), b = nameOf(p.b.d); if (p.how === "name" && a === "decoded") return [HOMONYM, ""]; return READ[a] || READ[b] || [HOMONYM, ""]; };

const byId = {};
const onHere = (side) => { const c = X.bySha ? X.bySha[side.sha] : F.commits.find((c) => c.sha === side.sha); return !!c && c.on.includes(F.branch); };
H.pairs.forEach((p, i) => { p.i = i; if (p.a.d === p.b.d) { const me = F.commits.find((c) => c.sha === p.a.sha).on.includes(F.branch) ? "a" : "b"; (byId[p.a.d] ||= []).push([p, me]); return; } (byId[p.a.d] ||= []).push([p, "a"]); (byId[p.b.d] ||= []).push([p, "b"]); });
const HOW = { name: "born apart under one name", kin: "kin through a copied constant", stood: "written again beside what stood" };
const lineLabel = (l) => l === "main" ? "main" : l;
const sessionsOf = (line) => (H.words[line] || []).map((s) => s.replace(/:.*$/, ""));
const clause = (s, n) => (X.clause ? X.clause(s, n) : s.slice(0, n));
const sig = (h) => (F.vtext[h] ? F.vtext[h].s : "");

// The sentence an agent is told, built only from what was derived for the pair.
function sentence(p, me) {
  const o = me === "a" ? p.b : p.a, m = me === "a" ? p.a : p.b;
  if (p.how === "stood") {
    const all = H.pairs.filter((q) => q.how === "stood" && q.a.d === m.d).map((q) => q.b.d);
    return me === "a"
      ? `Alike (${Math.round(p.alike * 100)}% of tokens) to ${all.map((d) => `<b>${esc(nameOf(d))}</b> in ${esc(fileOf(d))}`).join(", ")}, which already stood on main where this line left it (${short(p.base)}).`
      : `Written again as <b>${esc(nameOf(m.d === p.a.d ? p.b.d : p.a.d))}</b> on ${esc(p.a.line)} (${short(p.a.sha)}), alike in ${Math.round(p.alike * 100)}% of tokens.`;
  }
  const where = `${esc(fileOf(o.d))}${o.d === m.d ? " (this same file)" : ""}`;
  return `Also born as <b>${esc(nameOf(o.d))}</b> in ${where} on <b>${esc(lineLabel(o.line))}</b>, ${o.when.slice(0, 10)}, apart from this one: their common ancestor ${short(p.base)} held neither.${p.same ? " The two are the same text." : ` They share ${Math.round(p.alike * 100)}% of their tokens.`}${p.how === "kin" ? ` Each uses its own copy of <b>${esc(p.through)}</b>.` : ""}`;
}

// A probe for pure functions over in-file constants: run both versions on the same inputs.
const PROBES = {
  derivedId: (a, b) => {
    const make = (h) => new Function(H.js[h].replace(/globalThis\.__probe = derivedId;?/, "") + "\nreturn derivedId;")();
    const fa = make(a), fb = make(b); let agree = 0; const n = 1000; let ex = "";
    for (let i = 0; i < n; i++) { const hex = [...crypto.getRandomValues(new Uint8Array(32))].map((v) => v.toString(16).padStart(2, "0")).join(""); const x = fa(hex), y = fb(hex); if (x === y) agree++; if (!ex) ex = `${hex.slice(0, 12)}… gives ${x} here and ${y} there`; }
    return `Run here, now, on ${n} random hashes: they agree on ${agree}. For example ${esc(ex)}. Whichever of the two is kept at a merge, every id the other derives changes.`;
  },
};

function twinBlock(id, r) {
  const list = byId[id]; if (!list || !list.length) return "";
  let h = `<div class="label" style="color:var(--hot)">also written on another line</div>`;
  const shown = new Set();
  for (const [p, me] of list) {
    if (p.how === "stood" && me === "a") { if (shown.has(p.a.d) && r.tw !== String(p.i)) continue; shown.add(p.a.d); }
    const o = me === "a" ? p.b : p.a, m = me === "a" ? p.a : p.b;
    const [reading, note] = readingOf(p);
    const open = r.tw === String(p.i);
    const ks = (d) => (H.know[fileOf(d)] || [])[0];
    h += `<div class="twin ${open ? "open" : ""}">
      <div class="tw-h" data-tw="${p.i}"><span class="tw-n">${esc(nameOf(o.d))}</span> <span class="faint mono">${esc(fileOf(o.d))}</span> <span class="tw-l">${esc(lineLabel(o.line))}</span> <span class="faint">${HOW[p.how]}</span></div>
      <div class="tw-s">${sentence(p, me)}</div>
      <div class="tw-r"><span class="tw-tag ${reading === SAME ? "same" : ""}">${reading}</span> <span class="faint">${esc(note)}</span> <span class="faint" title="This session read both and wrote this; nothing derived it."> · read, not derived</span></div>`;
    if (open) {
      const words = (side, label) => { if (p.how === "stood" && side === p.b) return `<div class="tw-w"><span class="label" style="margin:0">${label} · main</span><div>stood in ${esc(fileOf(side.d))} at ${short(p.base)}, where this line left main</div></div>`; const s = H.subjects[side.sha] || ""; const ss = sessionsOf(side.line); const k = label === "there" && fileOf(side.d) === fileOf(m.d) ? null : ks(side.d);
        return `<div class="tw-w"><span class="label" style="margin:0">${label} · ${esc(lineLabel(side.line))} · ${short(side.sha)}</span><div>${esc(clause(s, 220))}</div>${ss.length ? `<div class="faint">named as where it ran by ${ss.map(esc).join(", ")}</div>` : side.line !== "main" ? `<div class="faint">no session record names this line yet</div>` : ""}${k ? `<div class="faint">Knowledge on ${esc(fileOf(side.d))}: “${esc(k.slice(0, 260))}…”</div>` : ""}</div>`; };
      h += `<div class="tw-body">${words(m, "here")}${words(o, "there")}
        <div class="part"><b>from here to there</b> <span>signature and body, as the two were born</span></div>
        ${X.partsHTML({ b: m.h, a: o.h, sig: sig(m.h) !== sig(o.h), body: F.vtext[m.h].b !== F.vtext[o.h].b, words: F.vtext[m.h].w !== F.vtext[o.h].w })}
        ${PROBES[nameOf(m.d)] && nameOf(m.d) === nameOf(o.d) ? `<div class="probe" data-probe="${p.i}"><span class="chip">run both</span> <span class="faint">a probe: both versions evaluated in this page on the same inputs</span></div>` : ""}
        <div class="note"><a class="ref" data-go="${esc(o.d)}">go there</a> · <a class="ref" data-commit="${o.sha}">its commit</a> · <a class="ref" data-commit="${p.base}">the common ancestor</a></div></div>`;
    }
    h += `</div>`;
  }
  return h;
}
X.extraDecl.push(twinBlock);

X.extraCommit.push((c) => {
  const born = c.changes.filter((ch) => byId[ch.d] && byId[ch.d].some(([p, me]) => (me === "a" ? p.a : p.b).sha === c.sha));
  if (!born.length) return "";
  return `<div class="group"><div class="twinbar"><span class="label" style="margin:0;color:var(--hot)">written on another line too · ${born.length}</span> ${born.map((ch) => { const [p, me] = byId[ch.d].find(([p, me]) => (me === "a" ? p.a : p.b).sha === c.sha); const o = me === "a" ? p.b : p.a; return `<span class="chip" data-go="${esc(ch.d)}" style="${readingOf(p)[0] === SAME ? "" : "opacity:.5"}" title="${readingOf(p)[0]}">${esc(nameOf(ch.d))} ⇄ ${esc(nameOf(o.d))} <span class="faint">${esc(lineLabel(o.line))}</span></span>`; }).join(" ")}</div></div>`;
});
X.extraCommitRow.push((c) => (H.pairs.some((p) => p.a.sha === c.sha || p.b.sha === c.sha) ? ` <span style="color:var(--hot)" title="wrote something also written on another line">⇄</span>` : ""));

// ---- the strands: one definition, two renderers ----
const W = 256, TOP = 58, BOT = 8;
function strandMarks(h) {
  const lines = ["main", ...H.live.filter((l) => H.pairs.some((p) => p.a.line === l || p.b.line === l))];
  const times = Object.values(H.strands).flatMap((s) => [Date.parse(s.baseWhen), Date.parse(s.tipWhen)]).concat(H.pairs.flatMap((p) => [Date.parse(p.a.when), Date.parse(p.b.when || p.a.when)]));
  const t0 = Math.min(...times.filter((t) => t > Date.parse("2026-11-26"))), t1 = Math.max(...times);
  const y = (w) => TOP + ((Math.max(Date.parse(w), t0) - t0) / (t1 - t0)) * (h - TOP - BOT);
  const x = (l) => 14 + lines.indexOf(l) * ((W - 24) / (lines.length - 1));
  const marks = [];
  for (const l of lines) { const s = H.strands[l]; marks.push({ k: "strand", line: l, x: x(l), y0: l === "main" ? TOP : y(s.baseWhen), y1: y(s.tipWhen) }); if (l !== "main") marks.push({ k: "leave", line: l, x0: x("main"), x1: x(l), y: y(s.baseWhen) }); }
  for (const p of H.pairs) {
    const a = p.a, b = p.b; if (!lines.includes(a.line) || !lines.includes(b.line)) continue;
    const pa = { x: x(a.line), y: y(a.when) }, pb = { x: x(b.line), y: b.when ? y(b.when) : y(H.when[p.base] || a.when) };
    const [reading] = readingOf(p);
    marks.push({ k: "arc", pair: p.i, same: reading === SAME, a: pa, b: pb, title: `${nameOf(a.d)} ⇄ ${nameOf(b.d)}` });
    marks.push({ k: "dot", pair: p.i, same: reading === SAME, ...pa }, { k: "dot", pair: p.i, same: reading === SAME, ...pb });
  }
  return { marks, lines, x, t0, t1 };
}
// A pair is drawn as a transfer between strands: leaving one birth level, arriving at the other.
const cub = (a, b, t) => { const m = (a.x + b.x) / 2, u = 1 - t; return { x: u * u * u * a.x + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y }; };
function strandsSVG(h) {
  const { marks, lines, x } = strandMarks(h);
  let s = `<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" style="display:block;position:relative">`;
  for (const l of lines) s += `<text x="${x(l)}" y="${TOP - 6}" style="fill:#8f887d;font:8.5px var(--mono)" text-anchor="start" transform="rotate(-55 ${x(l)} ${TOP - 6})">${esc(l === "main" ? "main" : l.split("/").pop().replace(/-[0-9a-f]{6}$/, "").slice(0, 14))}</text>`;
  for (const m of marks) {
    if (m.k === "strand") s += `<line x1="${m.x}" x2="${m.x}" y1="${m.y0}" y2="${m.y1}" stroke="${m.line === "main" ? "#5f5a52" : "#3b3731"}" stroke-width="${m.line === "main" ? 2 : 1.2}"><title>${esc(m.line)}</title></line>`;
    if (m.k === "leave") s += `<path d="M${m.x0} ${m.y} C ${m.x0 + 10} ${m.y}, ${m.x1} ${m.y - 6}, ${m.x1} ${m.y}" stroke="#3b3731" fill="none" stroke-width="1"/>`;
    if (m.k === "arc") { const mx = (m.a.x + m.b.x) / 2; s += `<path class="arc" data-pair="${m.pair}" d="M${m.a.x} ${m.a.y} C ${mx} ${m.a.y}, ${mx} ${m.b.y}, ${m.b.x} ${m.b.y}" stroke="${m.same ? "rgba(240,201,106,.55)" : "rgba(143,136,125,.25)"}" stroke-width="${m.same ? 1.4 : 1}" fill="none" style="cursor:pointer"><title>${esc(m.title)}</title></path>`; }
    if (m.k === "dot") s += `<circle data-pair="${m.pair}" cx="${m.x}" cy="${m.y}" r="${m.same ? 2.6 : 1.8}" fill="${m.same ? "#f0c96a" : "#8f887d"}" style="cursor:pointer"/>`;
  }
  return s + `</svg>`;
}
// WebGL: the same marks, as light summed on black, the twins that are one thing breathing.
function breathe(canvas, h) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true }); if (!gl) return;
  const dpr = devicePixelRatio || 1; canvas.width = W * dpr; canvas.height = h * dpr; canvas.style.width = W + "px"; canvas.style.height = h + "px";
  const { marks } = strandMarks(h);
  const pts = []; // x, y, size, intensity, phase
  for (const m of marks) {
    if (m.k === "dot") pts.push(m.x, m.y, m.same ? 14 : 7, m.same ? 0.9 : 0.25, m.pair);
    if (m.k === "arc") { for (let t = 0; t <= 1; t += 0.04) { const q = cub(m.a, m.b, t); pts.push(q.x, q.y, m.same ? 7 : 4, m.same ? 0.22 : 0.05, m.pair + t * 6.28); } }
  }
  const vs = `attribute vec2 p; attribute float s, i, ph; uniform float time, dpr; uniform vec2 size; varying float vi;
    void main(){ gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); gl_PointSize = s * dpr * (1. + .25 * sin(time * 1.3 + ph)); vi = i * (.75 + .25 * sin(time * 1.3 + ph)); }`;
  const fs = `precision mediump float; varying float vi; void main(){ vec2 d = gl_PointCoord - .5; float r = dot(d, d) * 4.; gl_FragColor = vec4(vec3(1., .79, .42) * vi * exp(-r * 3.), 0.); }`;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const at = (n, k, off) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 20, off); };
  at("p", 2, 0); at("s", 1, 8); at("i", 1, 12); at("ph", 1, 16);
  gl.uniform2f(gl.getUniformLocation(pr, "size"), W, h); gl.uniform1f(gl.getUniformLocation(pr, "dpr"), dpr);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const tl = gl.getUniformLocation(pr, "time");
  const frame = (t) => { if (!canvas.isConnected) return void setTimeout(() => requestAnimationFrame(frame), 250); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(tl, t / 1000); gl.drawArrays(gl.POINTS, 0, pts.length / 5); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

const SH = 300;
X.extraTabs.push({
  id: "twins", name: "Twins", key: "t",
  items: (r) => {
    const items = [{ html: `<div style="padding:8px 12px 4px" class="note">Declarations born on lines that did not share them, on the ${H.live.length} lines alive since 2026-11-28 and main. Time runs down; each line leaves main where it branched. Gold: what this session read as one thing written twice.</div><div class="strands" style="position:relative;margin:0 12px 6px;width:${W}px;height:${SH}px"><canvas class="glow" style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen"></canvas><div class="svg" style="position:absolute;inset:0"></div></div>`, act: () => {} }];
    for (const how of ["name", "kin", "stood"]) {
      const ps = H.pairs.filter((p) => p.how === how).sort((a, b) => (readingOf(a)[0] === SAME ? 0 : 1) - (readingOf(b)[0] === SAME ? 0 : 1) || b.alike - a.alike);
      if (!ps.length) continue;
      items.push({ html: `<div class="label" style="margin:10px 12px 2px">${HOW[how]} · ${ps.length}</div>`, act: () => {} });
      for (const p of ps) {
        const [reading] = readingOf(p);
        const side = F.files[fileOf(p.a.d)] && F.files[fileOf(p.a.d)].decls.some((d) => d[0] === nameOf(p.a.d)) ? p.a : F.files[fileOf(p.b.d)] && F.files[fileOf(p.b.d)].decls.some((d) => d[0] === nameOf(p.b.d)) ? p.b : p.a;
        items.push({ html: `<div class="row" data-pairrow="${p.i}" style="${reading === SAME ? "" : "opacity:.55"}"><span class="mono" style="font-size:12.5px">${esc(nameOf(p.a.d))} ⇄ ${esc(nameOf(p.b.d))}</span> <span class="faint mono" style="font-size:11px">${esc((p.a.line || "").split("/").pop())} · ${esc((p.b.line || "").split("/").pop())}</span></div>`, act: () => X.toDecl(side.d, { tw: String(p.i) }) });
      }
    }
    return items;
  },
});
let strandsEl = null;
X.after = [(r) => {
  const box = document.querySelector(".strands");
  if (box) {
    if (!strandsEl) {
      strandsEl = box; box.querySelector(".svg").innerHTML = strandsSVG(SH); breathe(box.querySelector("canvas"), SH);
      box.querySelectorAll("[data-pair]").forEach((el) => (el.onclick = (e) => { e.stopPropagation(); const p = H.pairs[+el.dataset.pair]; X.toDecl(p.a.d, { tw: String(p.i) }); }));
    } else if (box !== strandsEl) box.replaceWith(strandsEl);
    strandsEl.querySelectorAll("[data-pair]").forEach((el) => el.classList.toggle("on", el.dataset.pair === r.tw));
  }
  document.querySelectorAll(".tw-h[data-tw]").forEach((el) => (el.onclick = () => { const cur = new URLSearchParams(location.hash.slice(1)); const open = cur.get("tw") === el.dataset.tw; X.go({ ...Object.fromEntries(cur), tw: open ? "" : el.dataset.tw }, true); }));
  document.querySelectorAll("[data-probe]").forEach((el) => (el.onclick = () => { const p = H.pairs[+el.dataset.probe]; try { el.innerHTML = `<div class="tw-s">${PROBES[nameOf(p.a.d)](p.a.h, p.b.h)}</div>`; } catch (e) { el.innerHTML = `<div class="note">The probe failed: ${esc(e.message)}</div>`; } }));
  X.wire && document.querySelectorAll(".twin, .twinbar").forEach((n) => X.wire(n));
}];
})();
