// features/apps/steps.js — 📲 STEPS: the Workshop's card editor, as a MODEL (roadmap 63 stage 2; pure — no page, no ctx).
//
// An app is Pip text. Steps shows the same text as a stack of cards and changes it card by card. It never keeps a second
// copy of the app: the canonical text (lang.js › print) has ONE step per line, so a card IS a line, and every change is a
// change of lines that is parsed again (the parser stays the one judge) and printed back. Steps ⇄ Pip loses nothing.
//
//   outline(src, sdk)            → { ok, src (canonical), cards: [{ ln, depth, kind, chip, tone, text, opens, bad }], error, names }
//   form(model, ln)              → { title, fields: [...], can: { inside, after, move, copy, remove } }   what a card's page shows
//   save(model, ln, fields)      → { ok, src, ln, error }        (ok:false = it would not even parse: nothing changed)
//   remove / copy / move(model, ln[, dir]) → the same
//   add(model, ln, where, id)    → the same       where: "after" | "inside" | "top";  id: a row of PALETTE
//   PALETTE                      the steps she can add (each a few lines of Pip that already work)
//
// A change that PARSES is kept even when the app is not right yet (a button that opens a screen she has not made): the
// card is flagged and Try says why. Half-built is normal while building.
import { compile, print, printExpr as pe, quote as q, UI as PARTS, LIMITS } from "./lang.js";
import { TEXT_STYLES, BUTTON_STYLES } from "./data.js";

// ── HOOK (features/appschool/friendly.js) ── plainer cards + blanks for the steps a beginner meets first. Empty = the Workshop's own.
//   say(node, vars) → [chip, tone, text] | null · fields(model, card) → [field] | null · write(model, card, F) → line | { error } | null
//   toWords(expr, vars) / toPip(text, vars): words with a variable in them, as  Lost {count} times · last: "inside" = after what is there
export const FRIENDLY = { say: null, fields: null, write: null, toWords: null, toPip: null, last: false };

const NAME = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
const indent = raw => raw.length - raw.trimStart().length;
const pad = n => " ".repeat(n);
const flat = s => String(s == null ? "" : s).replace(/[\r\n]+/g, " ");

// ── the tree's steps, in reading order ───────────────────────────────────────────────────────────────────────────────
const bodies = s => (s.t === "if" ? s.arms.map(a => a.body).concat(s.els ? [s.els] : []) : s.body ? [s.body] : []);
function order(ast) {
    const out = [];
    const walk = (list, parent) => { for (const s of list) { out.push({ node: s, list, parent }); for (const b of bodies(s)) walk(b, s); } };
    walk(ast.decls, null);
    return out;
}
const OPENS = new Set(["if", "each", "for", "while", "after", "fn", "screen", "on", "every"]);
const opensOf = n => OPENS.has(n.t) || (n.t === "ui" && !!n.body);

// ── what a card says ─────────────────────────────────────────────────────────────────────────────────────────────────
const PART_NAMES = { title: "Title", text: "Text", button: "Button", row: "Row", input: "Text box", number: "Number", toggle: "Switch", slider: "Slider", pick: "Chips", progress: "Bar", icon: "Picture", space: "Space", line: "Line", columns: "Columns" };
const plain = e => (e ? (e.t === "str" ? e.v : pe(e)) : "");
const goText = g => g.screen + (g.args.length ? "(" + g.args.map(x => pe(x)).join(", ") + ")" : "");
/** tone: "see" (on the screen) · "do" (it acts) · "flow" (if / loops) · "keep" (variables) · "part" (screens, functions) · "note" */
function say(n, vars) {
    const f = FRIENDLY.say && FRIENDLY.say(n, vars || []); if (f) return f;
    switch (n.t) {
        case "note": return ["Note", "note", n.text];
        case "var": return ["Remember", "keep", n.name + " = " + pe(n.init)];
        case "set": return ["Change", "keep", pe(n.target) + " = " + pe(n.value)];
        case "do": return ["Do", "do", pe(n.e)];
        case "if": return ["If", "flow", pe(n.arms[0].cond)];
        case "each": return ["For each", "flow", n.v + (n.i ? ", " + n.i : "") + " in " + pe(n.list)];
        case "for": return ["Count", "flow", n.v + " from " + pe(n.from) + " to " + pe(n.to) + (n.step ? " by " + pe(n.step) : "")];
        case "while": return ["While", "flow", pe(n.cond)];
        case "return": return ["Give back", "do", n.value ? pe(n.value) : ""];
        case "break": return ["Stop the loop", "flow", ""];
        case "back": return ["Go back", "do", ""];
        case "go": return ["Open screen", "do", goText(n)];
        case "after": return ["Later", "flow", "after " + pe(n.secs) + " seconds"];
        case "fn": return ["Function", "part", n.name + "(" + n.params.join(", ") + ")"];
        case "screen": return ["Screen", "part", n.name + (n.params.length ? "(" + n.params.join(", ") + ")" : "")];
        case "on": return [n.ev === "open" ? "When it opens" : "When it closes", "part", ""];
        case "every": return ["Every", "part", n.secs + (n.secs === 1 ? " second" : " seconds")];
        case "ui": {
            const parts = (n.bind ? [pe(n.bind)] : []).concat(n.args.map((a, i) => (i === 0 && !n.bind ? plain(a) : pe(a))));
            return [PART_NAMES[n.k] || n.k, "see", parts.join(", ") + (n.go ? "  →  " + goText(n.go) : "")];
        }
    }
    return [n.t, "do", ""];
}

/** Pip text → the stack of cards. Never throws. */
export function outline(src, sdk) {
    let c = compile(src, sdk);
    if (!c.ast) return { ok: false, src, cards: [], error: c.error, names: [], sdk };
    const text = print(c.ast);
    if (text !== src) { const c2 = compile(text, sdk); if (c2.ast) c = c2; else return { ok: false, src, cards: [], error: c2.error, names: [], sdk }; }
    const ast = c.ast, lines = text.split("\n"); if (lines[lines.length - 1] === "") lines.pop();
    const at = new Map(), arm = new Map(), ord = order(ast), vnames = ast.decls.filter(d => d.t === "var").map(d => d.name);
    for (const o of ord) { at.set(o.node.ln, o); if (o.node.t === "if") o.node.arms.forEach((a, i) => { if (i) arm.set(a.cond.ln, { node: o.node, i }); }); }
    const badLn = new Set(c.errors.map(e => e.ln));
    const headEnd = ast.ln + (ast.icon ? 1 : 0) + (ast.about != null ? 1 : 0);
    const cards = [];
    lines.forEach((raw, i) => {
        const ln = i + 1, t = raw.trim(), depth = indent(raw) / 2; if (!t) return;
        const o = at.get(ln);
        if (o) { const [chip, tone, tx] = say(o.node, vnames); cards.push({ ln, depth, kind: o.node.t === "ui" ? "ui:" + o.node.k : o.node.t, chip, tone, text: tx, opens: opensOf(o.node), bad: badLn.has(ln), node: o.node, list: o.list, parent: o.parent }); }
        else if (ln === ast.ln) cards.push({ ln, depth: 0, kind: "app", chip: "App", tone: "part", text: ast.name, opens: false, bad: badLn.has(ln), node: ast });
        else if (ln > ast.ln && ln <= headEnd) return;
        else if (t === "else") cards.push({ ln, depth, kind: "else", chip: "Otherwise", tone: "flow", text: "", opens: true, bad: false });
        else if (arm.has(ln)) { const a = arm.get(ln); cards.push({ ln, depth, kind: "elseif", chip: "Or if", tone: "flow", text: pe(a.node.arms[a.i].cond), opens: true, bad: badLn.has(ln), node: a.node, arm: a.i }); }
    });
    const screens = ast.decls.filter(d => d.t === "screen").map(d => d.name), vars = ast.decls.filter(d => d.t === "var").map(d => d.name), fns = ast.decls.filter(d => d.t === "fn").map(d => d.name);
    return { ok: true, src: text, lines, ast, cards, error: c.ok ? null : c.error, errors: c.errors, headEnd, screens, vars, fns, sdk, good: c.ok, perms: c.perms };
}
const cardAt = (m, ln) => m.cards.find(c => c.ln === ln) || null;
/** The last line of the card's own block. */
function extent(m, card) {
    const L = m.lines, d = indent(L[card.ln - 1]);
    if (card.kind === "app") return m.headEnd;
    if (card.kind === "else" || card.kind === "elseif") { let j = card.ln + 1; while (j <= L.length && L[j - 1].trim() !== "" && indent(L[j - 1]) > d) j++; return j - 1; }
    if (!card.opens) return card.ln;
    let j = card.ln + 1; while (j <= L.length && !(indent(L[j - 1]) === d && L[j - 1].trim() === "end")) j++;
    return Math.min(j, L.length);
}

/** New lines → the canonical app (or a plain refusal when they do not even parse). `rawLn`: the line to find again. */
function finish(m, lines, rawLn) {
    const raw = lines.join("\n") + "\n", c = compile(raw, m.sdk);
    if (!c.ast) return { ok: false, error: c.error, src: m.src, ln: null };
    const src = print(c.ast);
    if (src.length > LIMITS.src) return { ok: false, error: { message: "This app is as long as an app can be.", ln: 0 }, src: m.src, ln: null };
    const c2 = compile(src, m.sdk); if (!c2.ast) return { ok: false, error: c2.error, src: m.src, ln: null };
    let ln = null;
    if (rawLn === "app") ln = c2.ast.ln;
    else if (rawLn) { const i = order(c.ast).findIndex(o => o.node.ln === rawLn); if (i >= 0) { const o = order(c2.ast)[i]; ln = o ? o.node.ln : null; } }
    return { ok: true, src, ln, error: c2.ok ? null : c2.error };
}
const no = (m, message) => ({ ok: false, error: { message, ln: 0 }, src: m.src, ln: null });

// (words with a variable in them: `Lost {count} times` — the hook above; `was` + `src`: an untouched blank is written back as it was)
let WV = [];
const mixed = e => { const t = FRIENDLY.toWords && e && e.t !== "str" ? FRIENDLY.toWords(e, WV) : null; return t == null ? null : { mode: "words", text: t, was: t, src: pe(e) }; };
const wordsOf = f => (f.v.src && f.v.text === f.v.was ? f.v.src : FRIENDLY.toPip ? FRIENDLY.toPip(f.v.text, f.vars || []) : q(f.v.text));
// ── a card's page: its blanks ────────────────────────────────────────────────────────────────────────────────────────
const W = (key, label, e, opt) => ({ key, label, type: "expr", modes: ["words", "pip"], opt: !!opt, vars: WV, v: mixed(e) || (!e ? { mode: "words", text: "" } : e.t === "str" ? { mode: "words", text: e.v, empty: e.v === "" } : { mode: "pip", text: pe(e) }) });          // (empty: it WAS "" — an untouched blank stays "")
const P = (key, label, e, opt, hint) => ({ key, label, type: "expr", modes: ["pip"], opt: !!opt, hint: hint || "", v: { mode: "pip", text: e ? pe(e) : "" } });
const N = (key, label, v, opt) => ({ key, label, type: "name", opt: !!opt, v: v || "" });
const T = (key, label, v, max) => ({ key, label, type: "text", max: max || 200, v: v == null ? "" : v });
const C = (key, label, v, options) => ({ key, label, type: "choice", options, v });
const STY = (key, e, list) => (e && e.t !== "str" ? P(key, "Its look", e, true) : { key, label: "Its look", type: "styles", options: list, v: e ? e.v.split(/\s+/).filter(w => list.includes(w)) : [] });
const valOf = f => (f.type === "styles" ? (f.v.length ? q(f.v.join(" ")) : "") : f.type === "icon" || f.type === "colour" ? (f.v ? q(flat(f.v)) : "") : f.type !== "expr" ? flat(f.v).trim()
    : f.v.mode === "words" ? (f.v.text === "" && f.opt && !f.v.empty ? "" : wordsOf(f)) : flat(f.v.text).trim());
/** A row of things after a word: the empty ones at the end are left off, an empty one in the middle becomes "". */
function argList(fields) { const a = fields.map(valOf); while (a.length && a[a.length - 1] === "") a.pop(); return a.map(x => (x === "" ? '""' : x)).join(", "); }

function actField(m, n, row) {
    const cur = n.go ? "go:" + goText(n.go) : n.body ? "do" : "none", opts = [{ v: "do", label: "Run its own steps" }];
    for (const s of m.screens) { const sc = m.ast.decls.find(d => d.t === "screen" && d.name === s); if (sc && !sc.params.length) opts.push({ v: "go:" + s, label: "Open screen " + s }); }
    if (n.go && !opts.some(o => o.v === cur)) opts.push({ v: cur, label: "Open screen " + goText(n.go) });
    if (row) opts.push({ v: "none", label: "Nothing (it only shows)" });
    return C("act", "When it is pressed", cur, opts);
}
function fieldsOf(m, card) {
    const n = card.node; WV = FRIENDLY.toWords ? m.vars : [];
    const own = FRIENDLY.fields && FRIENDLY.fields(m, card); if (own) return own;
    switch (card.kind) {
        case "app": return [T("name", "Its name", n.name, 30), { key: "glyph", label: "Its picture", type: "icon", v: n.icon ? n.icon.glyph : "" }, { key: "colour", label: "Its color", type: "colour", v: n.icon && n.icon.colour ? n.icon.colour : "" }, T("about", "What it does, in a sentence", n.about || "", 160)];
        case "note": return [T("text", "A note to yourself (the app ignores it)", n.text, 120)];
        case "var": return [N("name", "Its name", n.name), W("init", "It starts as", n.init)];
        case "set": return [P("target", "Which variable", n.target), W("value", "It becomes", n.value)];
        case "do": return [P("e", "What to do", n.e)];
        case "if": return [P("cond", "If this is true", n.arms[0].cond, false, 'like  count > 3   or   name == "Lulu"')];
        case "elseif": return [P("cond", "Or if this is true", n.arms[card.arm].cond)];
        case "else": return [];
        case "each": return [P("list", "For each thing in", n.list), N("v", "Call each one", n.v), N("i", "Count them as (if you need the number)", n.i, true)];
        case "for": return [N("v", "The counter's name", n.v), P("from", "From", n.from), P("to", "To", n.to), P("step", "In steps of (leave empty for 1)", n.step, true)];
        case "while": return [P("cond", "As long as this is true", n.cond)];
        case "return": return [W("value", "What it gives back (may be empty)", n.value, true)];
        case "break": case "back": return [];
        case "go": { const args = P("args", "Hand it (only if that screen asks for something)", null, true); args.v.text = n.args.map(x => pe(x)).join(", "); return [C("screen", "Which screen", n.screen, m.screens.map(s => ({ v: s, label: s })).concat(m.screens.includes(n.screen) ? [] : [{ v: n.screen, label: n.screen }])), args]; }
        case "after": return [P("secs", "After how many seconds", n.secs)];
        case "fn": return [N("name", "Its name", n.name), T("params", "What it is handed (names, with commas)", n.params.join(", "), 120)];
        case "screen": return [N("name", "Its name", n.name), T("params", "What it is handed (names, with commas; usually empty)", n.params.join(", "), 120)];
        case "on": return [C("ev", "When", n.ev, [{ v: "open", label: "The app opens" }, { v: "close", label: "The app closes" }])];
        case "every": return [{ key: "secs", label: "Every how many seconds", type: "num", v: String(n.secs) }];
    }
    const a = n.args, k = n.k;
    switch (k) {
        case "title": return [W("a0", "The words on top", a[0])];
        case "text": return [W("a0", "What it says", a[0]), STY("a1", a[1], TEXT_STYLES)];
        case "button": return [W("a0", "What it says", a[0]), STY("a1", a[1], BUTTON_STYLES), actField(m, n, false)];
        case "row": return [W("a0", "What it says", a[0]), W("a1", "Smaller words under it", a[1], true), W("a2", "On the right", a[2], true), actField(m, n, true)];
        case "input": return [P("bind", "The variable she types into", n.bind), W("a0", "The gray hint inside", a[0], true)];
        case "number": return [P("bind", "The variable it changes", n.bind), P("a0", "Smallest", a[0], true), P("a1", "Biggest", a[1], true), P("a2", "In steps of", a[2], true)];
        case "toggle": return [P("bind", "The variable it turns on and off", n.bind), W("a0", "What it says", a[0])];
        case "slider": return [P("bind", "The variable it changes", n.bind), P("a0", "Smallest", a[0]), P("a1", "Biggest", a[1]), P("a2", "In steps of", a[2], true)];
        case "pick": return [P("bind", "The variable that holds the choice", n.bind), P("a0", "The choices", a[0], false, 'like  ["Easy", "Hard"]')];
        case "progress": return [P("a0", "How full", a[0]), P("a1", "Out of (leave empty for 1)", a[1], true)];
        case "icon": return [a[0] && a[0].t !== "str" ? P("a0", "Which picture", a[0]) : { key: "a0", label: "Which picture", type: "icon", v: a[0] ? a[0].v : "" }, a[1] && a[1].t !== "str" ? P("a1", "Its color", a[1], true) : { key: "a1", label: "Its color", type: "colour", v: a[1] ? a[1].v : "" }];
        case "columns": return [P("a0", "How many side by side (1 to 6)", a[0])];
    }
    return [];
}
const TITLES = { app: "The app", note: "A note", var: "Remember something", set: "Change a variable", do: "Do something", if: "If", elseif: "Or if", else: "Otherwise", each: "For each", for: "Count", while: "While", return: "Give back", break: "Stop the loop", back: "Go back", go: "Open a screen", after: "Later", fn: "A function", screen: "A screen", on: "When it opens or closes", every: "Every few seconds" };
/** What a card's page shows. */
export function form(m, ln) {
    const card = cardAt(m, ln); if (!card) return null;
    const arm = card.kind === "else" || card.kind === "elseif", head = card.kind === "app";
    const own = FRIENDLY.fields && !card.kind.startsWith("ui:") && !head && FRIENDLY.fields(m, card);
    const title = own && card.chip ? card.chip : card.kind.startsWith("ui:") ? PART_NAMES[card.node.k] || card.node.k : TITLES[card.kind] || card.kind;
    return { ln, kind: card.kind, title, fields: fieldsOf(m, card), bad: card.bad ? (m.errors.find(e => e.ln === ln) || {}).message || "" : "",
        can: { inside: card.opens && !head, after: !arm, move: !arm && !head, copy: !arm && !head, remove: !head } };
}

const names = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
/** The card's own line(s), written again from its filled-in blanks. → { lines: [..], body: "keep" | "drop" | "add" } | { error } */
function write(m, card, fields) {
    const F = {}; for (const f of fields) F[f.key] = f;
    const v = k => (F[k] ? valOf(F[k]) : ""), n = card.node;
    for (const f of fields) {
        if (f.type === "name" && !(f.opt && !f.v) && !NAME.test(f.v)) return { error: "A name is letters and numbers with no spaces, like  myScore." };
        if (f.type === "expr" && !f.opt && f.v.mode === "pip" && !flat(f.v.text).trim()) return { error: "“" + f.label + "” is still empty." };
    }
    const one = (text, body) => ({ lines: [text], body: body || "keep" });
    const own = FRIENDLY.write && FRIENDLY.write(m, card, F); if (own) return own.error ? own : one(own);
    switch (card.kind) {
        case "app": {
            const nm = flat(F.name.v).trim().slice(0, 30); if (!nm) return { error: "An app needs a name." };
            const L = ["app " + q(nm)];
            if (F.glyph.v) L.push("icon " + q(F.glyph.v) + (F.colour.v ? " " + q(F.colour.v) : ""));
            const ab = flat(F.about.v).trim(); if (ab) L.push("about " + q(ab));
            return { lines: L, body: "keep" };
        }
        case "note": return one("--" + (flat(F.text.v).trim() ? " " + flat(F.text.v).trim() : ""));
        case "var": return one("var " + F.name.v + " = " + v("init"));
        case "set": return one(v("target") + " = " + v("value"));
        case "do": return one(v("e"));
        case "if": return one("if " + v("cond") + " then");
        case "elseif": return one("elseif " + v("cond") + " then");
        case "else": return one("else");
        case "each": return one("for each " + F.v.v + (F.i.v ? ", " + F.i.v : "") + " in " + v("list") + " do");
        case "for": return one("for " + F.v.v + " = " + v("from") + ", " + v("to") + (v("step") ? ", " + v("step") : "") + " do");
        case "while": return one("while " + v("cond") + " do");
        case "return": return one("return" + (v("value") ? " " + v("value") : ""));
        case "break": return one("break");
        case "back": return one("back");
        case "go": return one("go " + flat(F.screen.v) + (v("args") ? "(" + v("args") + ")" : ""));
        case "after": return one("after " + v("secs") + " do");
        case "fn": { const ps = names(F.params.v); if (ps.some(p => !NAME.test(p))) return { error: "Each thing it is handed needs a plain name." }; return one("function " + F.name.v + "(" + ps.join(", ") + ")"); }
        case "screen": { const ps = names(F.params.v); if (ps.some(p => !NAME.test(p))) return { error: "Each thing it is handed needs a plain name." }; return one("screen " + F.name.v + (ps.length ? "(" + ps.join(", ") + ")" : "")); }
        case "on": return one("on " + (F.ev.v === "close" ? "close" : "open"));
        case "every": { const s = Number(F.secs.v); if (!(s >= LIMITS.timerMin) || !Number.isFinite(s)) return { error: "Every how many seconds? A number, " + LIMITS.timerMin + " or more." }; return one("every " + s + " do"); }
    }
    const k = n.k, U = PARTS[k], args = fields.filter(f => /^a\d$/.test(f.key));
    let head = k; const list = (U.bind ? [v("bind")] : []).concat(argList(args) ? [argList(args)] : []).join(", ");
    if (list) head += " " + list;
    if (F.act) {
        const a = F.act.v;
        if (a.startsWith("go:")) return one(head + " -> " + flat(a.slice(3)), n.body ? "drop" : "keep");
        if (a === "do") return one(head + " do", n.body ? "keep" : "add");
        return one(head, n.body ? "drop" : "keep");
    }
    return one(head + (n.body ? " do" : ""));
}

// ── the changes ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** Save a card's page. */
export function save(m, ln, fields) {
    const card = cardAt(m, ln); if (!card) return no(m, "That step is gone.");
    const w = write(m, card, fields); if (w.error) return no(m, w.error);
    const L = m.lines.slice(), d = pad(indent(L[ln - 1]));
    if (card.kind === "app") { L.splice(ln - 1, m.headEnd - ln + 1, ...w.lines); return finish(m, L, "app"); }
    const end = extent(m, card);
    if (w.body === "drop") L.splice(ln - 1, end - ln + 1, d + w.lines[0]);
    else if (w.body === "add") L.splice(ln - 1, 1, d + w.lines[0], d + "end");
    else L[ln - 1] = d + w.lines[0];
    return finish(m, L, card.kind === "else" || card.kind === "elseif" ? null : ln);
}
export function remove(m, ln) {
    const card = cardAt(m, ln); if (!card || card.kind === "app") return no(m, "That one stays.");
    const L = m.lines.slice(); L.splice(ln - 1, extent(m, card) - ln + 1);
    return finish(m, L, null);
}
const fresh = (m, base, extra) => { const taken = new Set((m.src.match(/[A-Za-z_][A-Za-z0-9_]*/g) || []).concat(extra || [])); let i = 1, nm = base; while (taken.has(nm)) nm = base + (++i); return nm; };
export function copy(m, ln) {
    const card = cardAt(m, ln); if (!card || card.kind === "app" || card.kind === "else" || card.kind === "elseif") return no(m, "That one can't be copied.");
    const L = m.lines.slice(), end = extent(m, card), block = L.slice(ln - 1, end), n = card.node;
    if (n.t === "var" || n.t === "fn" || n.t === "screen") block[0] = block[0].replace(n.name, fresh(m, n.name.replace(/\d+$/, "")));   // (two of a name would clash)
    L.splice(end, 0, ...(card.depth === 0 && card.opens ? [""] : []), ...block);
    return finish(m, L, end + 1 + (card.depth === 0 && card.opens ? 1 : 0));
}
/** Up (-1) or down (+1) among its neighbours. */
export function move(m, ln, dir) {
    const card = cardAt(m, ln); if (!card || !card.list || card.kind === "elseif") return no(m, "That one can't move.");
    const i = card.list.indexOf(card.node), other = card.list[i + dir]; if (!other) return no(m, dir < 0 ? "It is already first." : "It is already last.");
    const oc = cardAt(m, other.ln); if (!oc || other.ln < m.ast.ln) return no(m, "It can't go above the app's name.");
    const [a, b] = dir < 0 ? [oc, card] : [card, oc], a0 = a.ln, a1 = extent(m, a), b0 = b.ln, b1 = extent(m, b), L = m.lines;
    const out = L.slice(0, a0 - 1).concat(L.slice(b0 - 1, b1), L.slice(a1, b0 - 1), L.slice(a0 - 1, a1), L.slice(b1));
    return finish(m, out, dir < 0 ? a0 : a0 + (b1 - b0 + 1) + (b0 - 1 - a1));
}

/** The steps she can add. lines: Pip that already works ($v a new variable · $s her first screen · $n a new name). */
export const PALETTE = [
    { id: "text", group: "On the screen", name: "Text", say: "Words on the screen", lines: ['text "Hello"'] },
    { id: "button", group: "On the screen", name: "Button", say: "Something to press", lines: ['button "Press me" do', "end"] },
    { id: "row", group: "On the screen", name: "Row", say: "A line in a list, with small words under it", lines: ['row "A row", "smaller words"'] },
    { id: "input", group: "On the screen", name: "Text box", say: "She types into it", make: ["words", '""'], lines: ['input $v, "Type here"'] },
    { id: "number", group: "On the screen", name: "Number", say: "A number with − and +", make: ["count", "0"], lines: ["number $v, 0, 10"] },
    { id: "toggle", group: "On the screen", name: "Switch", say: "On or off", make: ["isOn", "false"], lines: ['toggle $v, "A switch"'] },
    { id: "slider", group: "On the screen", name: "Slider", say: "Slide between two numbers", make: ["level", "5"], lines: ["slider $v, 0, 10"] },
    { id: "pick", group: "On the screen", name: "Chips", say: "Pick one of a few", make: ["choice", '"One"'], lines: ['pick $v, ["One", "Two", "Three"]'] },
    { id: "title", group: "On the screen", name: "Title", say: "The words on top of the screen", lines: ['title "My screen"'] },
    { id: "icon", group: "On the screen", name: "Picture", say: "One of the phone's drawn pictures", lines: ['icon "star"'] },
    { id: "progress", group: "On the screen", name: "Bar", say: "A bar that fills up", lines: ["progress 0.5"] },
    { id: "columns", group: "On the screen", name: "Columns", say: "Things side by side", lines: ["columns 2 do", '  text "Left"', '  text "Right"', "end"] },
    { id: "space", group: "On the screen", name: "Space", say: "A little gap", lines: ["space"] },
    { id: "line", group: "On the screen", name: "Line", say: "A thin line across", lines: ["line"] },
    { id: "set", group: "Make it do things", name: "Change a variable", say: "Count up, flip, remember", make: ["count", "0"], lines: ["$v = $v + 1"] },
    { id: "go", group: "Make it do things", name: "Open a screen", say: "Go to another screen of the app", lines: ["go $s"] },
    { id: "back", group: "Make it do things", name: "Go back", say: "Back to the screen before", lines: ["back"] },
    { id: "sound", group: "Make it do things", name: "Play a sound", say: "One of the phone's little sounds", lines: ['sound.play("reward")'] },
    { id: "if", group: "Make it think", name: "If", say: "Only when something is true", lines: ["if true then", "end"] },
    { id: "ifelse", group: "Make it think", name: "If, otherwise", say: "One thing or the other", lines: ["if true then", "else", "end"] },
    { id: "each", group: "Make it think", name: "For each", say: "Once for every thing in a list", lines: ["for each thing in [1, 2, 3] do", "end"] },
    { id: "for", group: "Make it think", name: "Count", say: "A number of times", lines: ["for i = 1, 3 do", "end"] },
    { id: "after", group: "Make it think", name: "Later", say: "After a few seconds", lines: ["after 1 do", "end"] },
    { id: "local", group: "Make it think", name: "Remember (just here)", say: "A variable for these steps only", lines: ["var $n = 0"], n: "thing" },
    { id: "note", group: "Make it think", name: "Note", say: "Words for you; the app ignores them", lines: ["-- a note"] },
    { id: "screen", top: true, group: "Parts of the app", name: "A screen", say: "Another page of the app", lines: ["screen $n", '  title "New screen"', '  text "Hello"', "end"], n: "page" },
    { id: "var", top: true, group: "Parts of the app", name: "A variable", say: "Something the whole app remembers", lines: ["var $n = 0"], n: "thing" },
    { id: "fn", top: true, group: "Parts of the app", name: "A function", say: "Steps with a name, to use again", lines: ["function $n()", "end"], n: "doIt" },
    { id: "open", top: true, group: "Parts of the app", name: "When it opens", say: "Steps that run as the app opens", lines: ["on open", "end"] },
    { id: "every", top: true, group: "Parts of the app", name: "Every second", say: "Steps on a timer", lines: ["every 1 do", "end"] },
];
/** Which PALETTE rows fit `where` at card `ln`. */
export function choices(m, ln, where) { return PALETTE.filter(p => !p.les && (where === "top" ? !!p.top : !p.top)); }

/** Add a step: after card `ln`, inside it (first), or as a new part of the app ("top"). */
export function add(m, ln, where, id) {
    const p = PALETTE.find(x => x.id === id); if (!p) return no(m, "Steps doesn't know that one.");
    const L = m.lines.slice(); let at, d = 0, madeVar = null;
    if (where === "top" || p.top) at = L.length;
    else {
        const card = cardAt(m, ln); if (!card) return no(m, "That step is gone.");
        if (where === "inside") { if (!card.opens) return no(m, "Nothing goes inside that one."); at = card.ln; d = indent(L[card.ln - 1]) + 2;
            if (FRIENDLY.last) while (at < L.length && L[at].trim() !== "" && indent(L[at]) >= d) at++; }          // (…after what is inside already: a recipe goes on where it stopped)
        else { if (card.kind === "else" || card.kind === "elseif") return no(m, "Add inside it, or after the whole If."); at = extent(m, card); d = indent(L[card.ln - 1]); }
        if (d === 0) return no(m, "A step goes inside a screen, a function or a button. Open one and add it there.");
    }
    if (p.build) { const b = p.build(m, L, at, pad(d)); return b.error ? no(m, b.error) : finish(m, b.lines, b.ln); }          // (a ready-made step of more than one line: friendly.js)
    let v = "", nn = "";
    if (p.make) {          // (a part that fills a variable gets a new one of its own; "Change a variable" uses her counter when she has one)
        const have = p.id === "set" || p.have ? m.vars.find(x => new RegExp("^" + p.make[0] + "\\d*$").test(x)) : null;
        v = have || fresh(m, p.make[0]); if (!have) madeVar = "var " + v + " = " + p.make[1];
    }
    if (p.n) nn = fresh(m, p.n);
    const lines = (typeof p.lines === "function" ? p.lines() : p.lines).map(s => pad(d) + s.replace(/\$v/g, v).replace(/\$n/g, nn).replace(/\$s/g, m.screens[0] || "main"));
    const gap = at === L.length && p.top ? [""] : [];
    L.splice(at, 0, ...gap, ...lines);
    let rawLn = at + 1 + gap.length;
    if (madeVar) {
        const lastVar = m.ast.decls.filter(x => x.t === "var").pop(); let pos = lastVar ? lastVar.ln : m.headEnd;      // (after the last variable, else under the app's name)
        if (pos > at) pos += gap.length + lines.length; else rawLn++;
        L.splice(pos, 0, madeVar);
    }
    return finish(m, L, rawLn);
}

/** A new, empty app (the Workshop's "Start from nothing"). */
export const BLANK = `app "My App"
icon "sparkle" "#7A6FD6"
about "My first app."

screen main
  text "Hello!", "big"
  button "Press me" do
    sound.play("pick")
  end
end
`;
/** A copy of an app to change: the same app under "My …" (so two never share a name on her phone). */
export function remix(src, sdk, taken) {
    const c = compile(src, sdk); if (!c.ast) return src;
    let nm = /^My /.test(c.ast.name) ? c.ast.name : ("My " + c.ast.name).slice(0, 30); const base = nm.replace(/ \d+$/, "");
    for (let i = 2; (taken || []).includes(nm) && i < 99; i++) nm = (base.slice(0, 27) + " " + i);
    c.ast.name = nm;
    return print(c.ast);
}
