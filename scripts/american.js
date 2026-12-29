#!/usr/bin/env node
// 🗽 AMERICAN SPELLING in everything a player reads (3d/docs/words.md rule 12; the game is Brooklyn). Looks only at TEXT inside strings in
// 3d/js (a string with a space in it, or one that starts with a capital); never at ids, keys, events, css, class names, comments or logs.
//   node scripts/american.js          # names every British spelling (exit 1 if there is one); guard.js runs this
//   node scripts/american.js --fix    # rewrites them (run it after a merge that brought some in)
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const M = { colour: "color", colours: "colors", coloured: "colored", colourful: "colorful", favour: "favor", favours: "favors", favourite: "favorite", favourites: "favorites", neighbour: "neighbor", neighbours: "neighbors",
  neighbourhood: "neighborhood", neighbourhoods: "neighborhoods", neighbourly: "neighborly", licence: "license", licences: "licenses", grey: "gray", greyer: "grayer", greys: "grays", honour: "honor", honours: "honors", honoured: "honored",
  honouring: "honoring", honourable: "honorable", centre: "center", centres: "centers", cheque: "check", cheques: "checks", tyre: "tire", tyres: "tires", metre: "meter", metres: "meters", pavement: "sidewalk", programme: "program",
  programmes: "programs", kerb: "curb", kerbs: "curbs", kerbside: "curbside", cosy: "cozy", cosier: "cozier", storeys: "stories", storey: "story", theatre: "theater", theatres: "theaters", behaviour: "behavior", practise: "practice",
  practised: "practiced", practising: "practicing", recognise: "recognize", recognises: "recognizes", recognised: "recognized", apologise: "apologize", apologises: "apologizes", apologised: "apologized", organise: "organize",
  organised: "organized", realise: "realize", realised: "realized", traveller: "traveler", travellers: "travelers", travelling: "traveling", travelled: "traveled", flavour: "flavor", flavours: "flavors", rumour: "rumor", rumours: "rumors",
  humour: "humor", harbour: "harbor", armour: "armor", vapour: "vapor", parlour: "parlor", defence: "defense", offence: "offense", plough: "plow", fibre: "fiber", pyjamas: "pajamas", moustache: "mustache", maths: "math", postbox: "mailbox",
  ageing: "aging", enrol: "enroll", jewellery: "jewelry", labelled: "labeled", panelled: "paneled", draught: "draft", draughts: "drafts", draughty: "drafty", skilful: "skillful", grandad: "grandpa", aluminium: "aluminum", whilst: "while",
  shovelled: "shoveled", shovelling: "shoveling", labelling: "labeling", jeweller: "jeweler", jewellers: "jewelers", civilisation: "civilization", centrepiece: "centerpiece", centrepieces: "centerpieces", fuelled: "fueled", counsellor: "counselor", counsellors: "counselors" };
const RX = new RegExp("(?<![\\w$-])(" + Object.keys(M).sort((a, b) => b.length - a.length).join("|") + ")(?![\\w-]|\\.(?=\\w))", "gi");
const cas = (w, r) => (w === w.toUpperCase() ? r.toUpperCase() : w[0] === w[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r);
const SKIP = /core[\\/]showit\.js$/;       // (a list of verbs people type both ways)

/** The strings of a JS source: [{ s, e, tag }] (a template's pieces one by one; tag: it starts inside an HTML tag). */
function strings(src) {
  const out = [], n = src.length, stack = []; let i = 0, prev = "";
  const piece = from => { let j = from; while (j < n && src[j] !== "`" && !(src[j] === "$" && src[j + 1] === "{")) j += src[j] === "\\" ? 2 : 1; const t = stack[stack.length - 1]; out.push({ s: from, e: j, tag: t.tag, tpl: t }); const x = src.slice(from, j), o = x.lastIndexOf("<"), c = x.lastIndexOf(">"); if (/<[a-z/!][^>]*$/i.test(x)) t.tag = true; else if (c > o) t.tag = false; t.text += x + "0"; if (src[j] === "`") { stack.pop(); prev = "`"; return j + 1; } t.depth = 0; prev = "{"; return j + 2; };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { i = src.indexOf("\n", i); if (i < 0) break; continue; }
    if (c === "/" && d === "*") { i = src.indexOf("*/", i + 2) + 2; if (i < 2) break; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c && src[j] !== "\n") j += src[j] === "\\" ? 2 : 1; out.push({ s: i + 1, e: j }); i = j + 1; prev = c; continue; }
    if (c === "`") { stack.push({ depth: 0, tag: false, text: "", css: /(css\([^`]*|\w)$/.test(src.slice(Math.max(0, i - 40), i)) && /css\([^`]*$/.test(src.slice(Math.max(0, i - 40), i)) }); i = piece(i + 1); continue; }
    if (c === "/" && !/[\w)\]"'`$]/.test(prev) || (c === "/" && /\b(return|typeof|case|of|in)\s*$/.test(src.slice(Math.max(0, i - 8), i)))) { let j = i + 1, cl = false; while (j < n && src[j] !== "\n" && (cl || src[j] !== "/")) { if (src[j] === "\\") j++; else if (src[j] === "[") cl = true; else if (src[j] === "]") cl = false; j++; } i = j + 1; prev = ")"; continue; }
    if (stack.length) { const t = stack[stack.length - 1]; if (c === "{") t.depth++; else if (c === "}") { if (!t.depth) { i = piece(i + 1); continue; } t.depth--; } }
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}
const prose = t => (/\S\s+\S/.test(t) || /^[^\w]*[A-Z]/.test(t)) && !/^\s*\[[a-z][\w-]*\b[^\]]*\]/.test(t) && !/^\s*[.#@][\w-]+[^.!?]*\{/.test(t) && !/^[\w-]+(\s[\w-]+)?:\s*[^;]+;/.test(t) && !/gl_|vec[234]|uniform |void main/.test(t);
/** → [{ at, from, to }] in one source. */
function british(src) {
  RX.lastIndex = 0; if (!RX.test(src)) return [];
  const hits = [];
  for (const q of strings(src)) {
    const t = src.slice(q.s, q.e); RX.lastIndex = 0;
    if (!RX.test(t) || (q.tpl ? q.tpl.css || !prose(q.tpl.text) : !prose(t))) continue;
    if (/^\s*:/.test(src.slice(q.e + 1, q.e + 4)) && !q.tpl && /[{,]\s*["']$/.test(src.slice(Math.max(0, q.s - 6), q.s))) continue;       // (a key)
    RX.lastIndex = 0;       // (matchAll starts where the last test stopped)
    for (const m of t.matchAll(RX)) {
      const b = t.slice(0, m.index), open = b.lastIndexOf("<"), close = b.lastIndexOf(">"), inTag = open > close ? /^<[a-z/!]/i.test(b.slice(open)) : close < 0 && !!q.tag;
      if (inTag && !/(aria-label|title|placeholder)=\\?"[^"]*$/.test(b)) continue;       // (a class, a style)
      hits.push({ at: q.s + m.index, from: m[0], to: cas(m[0], M[m[0].toLowerCase()]) });
    }
  }
  return hits;
}
function all(fix) {
  const found = [];
  (function walk(d) { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, x.name); if (x.isDirectory()) { walk(p); continue; } if (!x.name.endsWith(".js") || SKIP.test(p)) continue;
    const src = fs.readFileSync(p, "utf8"), H = british(src); if (!H.length) continue;
    for (const h of H) found.push(`${path.relative(ROOT, p)}:${src.slice(0, h.at).split("\n").length}: "${h.from}" → "${h.to}"`);
    if (fix) { let o = src; for (const h of H.sort((a, b) => b.at - a.at)) o = o.slice(0, h.at) + h.to + o.slice(h.at + h.from.length); fs.writeFileSync(p, o); } } })(path.join(ROOT, "3d", "js"));
  return found;
}
module.exports = { british, all };
if (require.main === module) { const fix = process.argv.includes("--fix"), F = all(fix); console.log(F.length ? `${fix ? "fixed" : "British spelling in player text"}: ${F.length}\n  ${F.join("\n  ")}` : "american: ✓"); process.exit(F.length && !fix ? 1 : 0); }
