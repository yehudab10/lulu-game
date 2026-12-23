// features/apps/lang.js — 📲 PIP: the tiny language the phone's apps are written in (roadmap 63, ci/appstore-ugc).
//
// An app is DATA: a short text. This file turns the text into a tree (parse), back into text (print), checks it (check)
// and walks the tree (Runtime). Nothing here ever reaches eval / new Function, the DOM, the network, storage or `ctx`:
// the ONLY doors out of an app are the rows of a table the host hands in (`host.sdk`, features/apps/sdk.js) and the small
// CORE library below (math / string / list). Pure on purpose: node tests and (later) the relay import this same file.
//
//   compile(src, sdk?)  → { ok, ast, perms, uses, error }          parse + check, never throws
//   print(ast)          → canonical Pip text (parse(print(x)) is the same tree: the Steps editor relies on it)
//   new Runtime(ast, host, limits) → .open() .render() .fire(id) .setBind(id, v) .tick(dt) .back()   never throws
//
// THE BOX (every number in LIMITS): each node walked costs a step and a handler gets `steps` of them; text, lists and
// records have hard sizes; values are IMMUTABLE (a "change" rebuilds the path from the variable down), so there are no
// cycles and nothing an app holds can alias the host; records have no prototype and three key names are refused.
// Language notes for whoever extends it: 3d/docs/apps-sdk.md › The language.

export const LIMITS = {
    src: 24 * 1024,     // characters of Pip in one app
    nodes: 4000,        // tree nodes
    screens: 20,
    steps: 20000,       // per handler / per screen draw (about 1–3 ms: no slicing needed, the budget IS the frame guard)
    perSecond: 60000,   // steps in any one second (timers)
    overruns: 3,        // limit errors (or handlers slower than slowMs) inside a minute → the app is stopped
    slowMs: 400,
    deep: 24,           // a list in a list in a list… that an app may keep for next time
    depth: 40,          // calls inside calls
    exprDepth: 40, blockDepth: 20,
    str: 4000, list: 1000, keys: 100,
    heap: 256 * 1024,   // what an app may HOLD between handlers (characters + cells × 8)
    items: 400,         // things on one screen
    nav: 20,            // screens deep
    timers: 4, timerMin: 0.1,
    store: 8 * 1024,    // saved characters (JSON) an app
};

export class PipError extends Error {
    /** kind: "syntax" | "check" | "runtime" | "limit" | "internal" */
    constructor(kind, msg, ln) { super(msg); this.kind = kind; this.ln = ln || 0; }
}
const bad = (kind, msg, ln) => { throw new PipError(kind, msg, ln); };

// ── words ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const KW = new Set(["app", "icon", "about", "var", "local", "set", "function", "return", "if", "then", "else", "elseif", "end",
    "for", "each", "in", "do", "while", "break", "screen", "go", "back", "on", "every", "after", "and", "or", "not", "true",
    "false", "nothing", "nil", "to"]);
/** What can stand on a screen. args: [min, max] expressions · bind: starts with a variable it fills in · block: a `do … end`
 *  ("need" = a button without one does nothing: refuse) · go: may end in `-> screen` · box: its block holds more things. */
export const UI = {
    title: { args: [1, 1] }, text: { args: [1, 2] }, button: { args: [1, 2], block: "need", go: true },
    row: { args: [1, 3], block: "opt", go: true }, input: { bind: true, args: [0, 1], block: "opt" },
    number: { bind: true, args: [0, 3], block: "opt" }, toggle: { bind: true, args: [1, 1], block: "opt" },
    slider: { bind: true, args: [2, 3], block: "opt" }, pick: { bind: true, args: [1, 1], block: "opt" },
    progress: { args: [1, 2] }, icon: { args: [1, 2] }, space: { args: [0, 0] }, line: { args: [0, 0] },
    columns: { args: [1, 1], block: "need", box: true },
};
const NS_CORE = ["math", "string", "list", "store", "time"];
const GLOBAL_FN = { len: [1, 1], str: [1, 1], num: [1, 1], type: [1, 1] };
const BADKEY = new Set(["__proto__", "constructor", "prototype"]);

// ── text → tokens ────────────────────────────────────────────────────────────────────────────────────────────────────
function lex(src) {
    const toks = []; let i = 0, ln = 1, depth = 0, lineStart = 0; const n = src.length;
    const push = (t, v) => toks.push({ t, v, ln });
    while (i < n) {
        const c = src[i];
        if (c === "\n") { if (!depth && toks.length && toks[toks.length - 1].t !== "nl") push("nl"); ln++; i++; lineStart = toks.length; continue; }
        if (c === " " || c === "\t" || c === "\r") { i++; continue; }
        if (c === "-" && src[i + 1] === "-") {              // a note: on its own line it is kept (a Note card); after code it moves above its line
            let j = i + 2; while (j < n && src[j] !== "\n") j++;
            const note = { t: "note", v: src.slice(i + 2, j).trim().slice(0, 200), ln };
            if (!depth) { if (toks.length === lineStart) { toks.push(note); } else toks.splice(lineStart, 0, note, { t: "nl", ln }); }
            i = j; continue;
        }
        if (c >= "0" && c <= "9") {
            const m = /^\d+(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i, i + 40));
            const v = Number(m[0]); if (!Number.isFinite(v)) bad("syntax", "That number is too big.", ln);
            push("num", v); i += m[0].length; continue;
        }
        if (c === '"' || c === "'") {
            let j = i + 1, s = "";
            for (; ;) {
                if (j >= n || src[j] === "\n") bad("syntax", "This text never ends: it needs a closing " + c + ".", ln);
                const d = src[j];
                if (d === c) break;
                if (d === "\\") { const e = src[j + 1]; s += e === "n" ? "\n" : e === "t" ? " " : e === undefined ? "" : e; j += 2; continue; }
                s += d; j++;
            }
            if (s.length > LIMITS.str) bad("syntax", "This text is too long (" + LIMITS.str + " letters at most).", ln);
            push("str", s); i = j + 1; continue;
        }
        if ((c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_") {
            let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
            const w = src.slice(i, j); if (w.length > 40) bad("syntax", "That name is too long.", ln);
            push(KW.has(w) ? "kw" : "id", w); i = j; continue;
        }
        const two = src.slice(i, i + 2);
        if (two === ".." || two === "==" || two === "~=" || two === "!=" || two === "<=" || two === ">=" || two === "->") { push("op", two === "!=" ? "~=" : two); i += 2; continue; }
        if ("+-*/%<>=()[]{},.#".includes(c)) {
            if (c === "(" || c === "[" || c === "{") depth++;
            if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
            push("op", c); i++; continue;
        }
        bad("syntax", "Pip doesn't know the sign " + JSON.stringify(c) + ".", ln);
    }
    if (toks.length && toks[toks.length - 1].t !== "nl") push("nl");
    toks.push({ t: "eof", ln });
    return toks;
}

// ── tokens → tree ────────────────────────────────────────────────────────────────────────────────────────────────────
const PREC = { or: 1, and: 2, "==": 3, "~=": 3, "<": 3, "<=": 3, ">": 3, ">=": 3, "..": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6 };

/** Pip text → the tree. Throws PipError (compile() is the one that never throws). */
export function parse(src) {
    if (typeof src !== "string") bad("syntax", "An app is text.", 0);
    if (src.length > LIMITS.src) bad("limit", "This app is too long (" + Math.round(LIMITS.src / 1024) + " KB of Pip at most).", 0);
    const T = lex(src); let p = 0, nodes = 0, ed = 0, bd = 0;
    const N = (t, ln, o) => { if (++nodes > LIMITS.nodes) bad("limit", "This app has too many steps (" + LIMITS.nodes + " at most).", ln); return Object.assign({ t, ln }, o); };
    const pk = () => T[p];
    const is = (t, v) => T[p].t === t && (v === undefined || T[p].v === v);
    const eat = (t, v) => (is(t, v) ? T[p++] : null);
    const what = k => (k.t === "eof" ? "the end of the app" : k.t === "nl" ? "the end of the line" : k.t === "str" ? JSON.stringify(k.v) : String(k.v));
    const need = (t, v, why) => eat(t, v) || bad("syntax", (why || "Pip expected " + (v || t)) + " but found " + what(pk()) + ".", pk().ln);
    const nl = () => { if (!eat("nl")) bad("syntax", "Pip expected the line to end here, but found " + what(pk()) + ".", pk().ln); };
    const skipNl = () => { while (eat("nl")); };
    const name = why => { const k = pk(); if (k.t !== "id") bad("syntax", (why || "Pip expected a name") + " but found " + what(k) + (k.t === "kw" ? " (that word belongs to Pip)" : "") + ".", k.ln); p++; return k.v; };

    function primary() {
        const k = pk();
        if (eat("num")) return N("num", k.ln, { v: k.v });
        if (eat("str")) return N("str", k.ln, { v: k.v });
        if (eat("kw", "true")) return N("bool", k.ln, { v: true });
        if (eat("kw", "false")) return N("bool", k.ln, { v: false });
        if (eat("kw", "nothing") || eat("kw", "nil")) return N("nil", k.ln);
        if (eat("id")) return N("id", k.ln, { name: k.v });
        if (eat("op", "(")) { const e = expr(); need("op", ")", "This ( needs a )"); return e; }
        if (eat("op", "[")) {
            const items = []; if (!is("op", "]")) do { items.push(expr()); } while (eat("op", ",") && !is("op", "]"));
            need("op", "]", "This [ needs a ]"); return N("list", k.ln, { items });
        }
        if (eat("op", "{")) {
            const keys = [], vals = [];
            if (!is("op", "}")) do {
                let key;
                if (eat("op", "[")) { key = need("str", undefined, "A name in [ ] is written as text").v; need("op", "]"); }
                else key = pk().t === "kw" ? T[p++].v : name("Pip expected a name for this part of the record");
                if (BADKEY.has(key)) bad("syntax", "A record can't have a part called " + key + ".", k.ln);
                need("op", "=", "After the name comes ="); keys.push(key); vals.push(expr());
            } while (eat("op", ",") && !is("op", "}"));
            need("op", "}", "This { needs a }"); return N("rec", k.ln, { keys, vals });
        }
        return bad("syntax", "Pip expected a value here but found " + what(k) + ".", k.ln);
    }
    function args() { const a = []; if (!is("op", ")")) do { a.push(expr()); } while (eat("op", ",")); need("op", ")", "This ( needs a )"); return a; }
    function postfix() {
        let e = primary();
        for (; ;) {
            const k = pk();
            if (eat("op", ".")) { const key = pk().t === "kw" ? T[p++].v : name("After the dot comes a name"); e = N("dot", k.ln, { obj: e, key }); }
            else if (eat("op", "[")) { const i = expr(); need("op", "]", "This [ needs a ]"); e = N("idx", k.ln, { obj: e, i }); }
            else if (is("op", "(") && (e.t === "id" || (e.t === "dot" && e.obj.t === "id"))) {
                p++; const a = args();
                e = e.t === "id" ? N("call", k.ln, { name: e.name, args: a }) : N("sdk", k.ln, { name: e.obj.name + "." + e.key, args: a });
            } else return e;
        }
    }
    function unary() {
        const k = pk();
        if (eat("op", "-")) {
            if (is("num")) { const n = T[p++]; return N("num", k.ln, { v: -n.v }); }
            return N("un", k.ln, { op: "-", a: unary() });
        }
        if (eat("kw", "not")) return N("un", k.ln, { op: "not", a: unary() });
        if (eat("op", "#")) return N("un", k.ln, { op: "#", a: unary() });
        return postfix();
    }
    function binary(min) {
        let a = unary();
        for (; ;) {
            const k = pk(), op = (k.t === "op" || k.t === "kw") ? k.v : null, pr = op && PREC[op];
            if (!pr || pr < min) return a;
            p++; const b = binary(pr + 1); a = N("bin", k.ln, { op, a, b });
        }
    }
    function expr() {
        if (++ed > LIMITS.exprDepth) bad("limit", "This line is nested too deep.", pk().ln);
        const e = binary(1); ed--; return e;
    }
    function lvalue(e) { if (e.t === "id" || ((e.t === "dot" || e.t === "idx") && lvalue(e.obj))) return e; return bad("syntax", "Only a variable (or a part of one) can be changed.", e.ln); }
    function goTarget(ln) { const screen = name("After go comes a screen's name"); return { screen, args: eat("op", "(") ? args() : [], ln }; }
    function block(ends) {
        if (++bd > LIMITS.blockDepth) bad("limit", "Things are nested too deep here.", pk().ln);
        const out = []; skipNl();
        while (!(pk().t === "kw" && ends.includes(pk().v))) {
            if (is("eof")) bad("syntax", "Something is still open: an `end` is missing.", pk().ln);
            out.push(stmt()); skipNl();
        }
        bd--; return out;
    }
    function uiStmt(k) {
        const U = UI[k.v], o = { k: k.v, args: [], bind: null, body: null, go: null };
        const lineEnds = () => is("nl") || is("kw", "do") || is("op", "->") || is("eof");
        if (U.bind) { o.bind = lvalue(postfix()); if (eat("op", ",")) do { o.args.push(expr()); } while (eat("op", ",")); }
        else if (!lineEnds()) do { o.args.push(expr()); } while (eat("op", ","));
        if (o.args.length < U.args[0] || o.args.length > U.args[1]) bad("syntax", "`" + k.v + "` takes " + (U.args[0] === U.args[1] ? U.args[0] : U.args[0] + " to " + U.args[1]) + " thing" + (U.args[1] === 1 ? "" : "s") + " after it" + (U.bind ? " (after the variable)" : "") + ".", k.ln);
        if (eat("op", "->")) { if (!U.go) bad("syntax", "`" + k.v + "` can't use ->.", k.ln); o.go = goTarget(k.ln); nl(); }
        else if (eat("kw", "do")) { if (!U.block) bad("syntax", "`" + k.v + "` doesn't take a `do … end`.", k.ln); nl(); o.body = block(["end"]); need("kw", "end"); nl(); }
        else { if (U.block === "need") bad("syntax", "A " + k.v + " needs `do … end`" + (U.go ? " or `-> screen`" : "") + " after it.", k.ln); nl(); }
        return N("ui", k.ln, o);
    }
    function stmt() {
        const k = pk();
        if (eat("note")) { nl(); return N("note", k.ln, { text: k.v }); }
        if ((k.t === "id" || (k.t === "kw" && k.v === "icon")) && UI[k.v] && !(T[p + 1].t === "op" && (T[p + 1].v === "." || T[p + 1].v === "="))) { p++; return uiStmt(k); }
        if (eat("kw", "var") || eat("kw", "local")) { const nm = name("After var comes a name"); need("op", "=", "A new variable needs a first value: var " + nm + " = …"); const init = expr(); nl(); return N("var", k.ln, { name: nm, init }); }
        if (eat("kw", "if")) {
            const arms = []; let els = null;
            for (; ;) {
                const cond = expr(); eat("kw", "then"); nl(); arms.push({ cond, body: block(["elseif", "else", "end"]) });
                if (eat("kw", "elseif")) continue;
                if (eat("kw", "else")) { if (eat("kw", "if")) continue; nl(); els = block(["end"]); }
                break;
            }
            need("kw", "end"); nl(); return N("if", k.ln, { arms, els });
        }
        if (eat("kw", "for")) {
            if (eat("kw", "each")) {
                const v = name("After `for each` comes a name"); const i = eat("op", ",") ? name() : null;
                need("kw", "in", "`for each " + v + "` needs `in` and a list"); const list = expr(); eat("kw", "do"); nl();
                const body = block(["end"]); need("kw", "end"); nl(); return N("each", k.ln, { v, i, list, body });
            }
            const v = name("After `for` comes `each` or a counter's name"); need("op", "=", "A counting loop reads: for " + v + " = 1, 10 do");
            const from = expr(); if (!eat("op", ",")) need("kw", "to", "A counting loop reads: for " + v + " = 1, 10 do");
            const to = expr(); const step = eat("op", ",") ? expr() : null; eat("kw", "do"); nl();
            const body = block(["end"]); need("kw", "end"); nl(); return N("for", k.ln, { v, from, to, step, body });
        }
        if (eat("kw", "while")) { const cond = expr(); eat("kw", "do"); nl(); const body = block(["end"]); need("kw", "end"); nl(); return N("while", k.ln, { cond, body }); }
        if (eat("kw", "return")) { const value = is("nl") ? null : expr(); nl(); return N("return", k.ln, { value }); }
        if (eat("kw", "break")) { nl(); return N("break", k.ln); }
        if (eat("kw", "back")) { nl(); return N("back", k.ln); }
        if (eat("kw", "go")) { const g = goTarget(k.ln); nl(); return N("go", k.ln, { screen: g.screen, args: g.args }); }
        if (eat("kw", "after")) { const secs = expr(); eat("kw", "do"); nl(); const body = block(["end"]); need("kw", "end"); nl(); return N("after", k.ln, { secs, body }); }
        const hadSet = !!eat("kw", "set");
        if (pk().t !== "id") bad("syntax", "A line can't start with " + what(pk()) + ".", k.ln);
        const e = postfix();
        if (eat("op", "=")) { const value = expr(); nl(); return N("set", k.ln, { target: lvalue(e), value }); }
        if (hadSet) bad("syntax", "After `set` comes: a variable, =, and its new value.", k.ln);
        if (e.t !== "call" && e.t !== "sdk") bad("syntax", "This line doesn't do anything. Did you mean " + (e.t === "id" ? e.name + " = …  or  " + e.name + "(…)" : "to put = after it") + "?", k.ln);
        nl(); return N("do", k.ln, { e });
    }
    function decl() {
        const k = pk();
        if (eat("note")) { nl(); return N("note", k.ln, { text: k.v }); }
        if (eat("kw", "var") || eat("kw", "local")) { const nm = name("After var comes a name"); need("op", "=", "A new variable needs a first value: var " + nm + " = …"); const init = expr(); nl(); return N("var", k.ln, { name: nm, init }); }
        if (eat("kw", "function")) {
            const nm = name("After function comes its name"); need("op", "(", "After the function's name comes ( )"); const params = [];
            if (!is("op", ")")) do { params.push(name()); } while (eat("op", ",")); need("op", ")"); nl();
            const body = block(["end"]); need("kw", "end"); nl(); return N("fn", k.ln, { name: nm, params, body });
        }
        if (eat("kw", "screen")) {
            const nm = name("After screen comes its name"); const params = [];
            if (eat("op", "(")) { if (!is("op", ")")) do { params.push(name()); } while (eat("op", ",")); need("op", ")"); }
            nl(); const body = block(["end"]); need("kw", "end"); nl(); return N("screen", k.ln, { name: nm, params, body });
        }
        if (eat("kw", "on")) {
            const ev = name("After on comes open or close"); if (ev !== "open" && ev !== "close") bad("syntax", "Pip knows `on open` and `on close`.", k.ln);
            eat("kw", "do"); nl(); const body = block(["end"]); need("kw", "end"); nl(); return N("on", k.ln, { ev, body });
        }
        if (eat("kw", "every")) {
            const s = pk(); if (!eat("num")) bad("syntax", "After every comes a number of seconds, like: every 1 do", k.ln);
            eat("kw", "do"); nl(); const body = block(["end"]); need("kw", "end"); nl(); return N("every", k.ln, { secs: s.v, body });
        }
        return bad("syntax", "At the top of an app Pip expects var, function, screen, on open or every — not " + what(k) + ".", k.ln);
    }
    skipNl();
    const notes = []; while (is("note")) { notes.push(decl()); skipNl(); }
    const a = pk(); need("kw", "app", 'An app starts with its name:  app "My App"');
    const nm = need("str", undefined, 'After app comes its name in quotes:  app "My App"').v; nl(); skipNl();
    const ast = N("app", a.ln, { name: nm, icon: null, about: null, decls: notes });
    for (; ;) {
        const k = pk();
        if (eat("kw", "icon")) { const g = need("str", undefined, 'icon takes a picture name in quotes').v; const c = is("str") ? T[p++].v : null; nl(); ast.icon = { glyph: g, colour: c }; }
        else if (eat("kw", "about")) { ast.about = need("str", undefined, "about takes a sentence in quotes").v; nl(); }
        else if (is("eof")) break;
        else ast.decls.push(decl());
        skipNl(); if (k === pk()) bad("syntax", "Pip is stuck at " + what(k) + ".", k.ln);
    }
    return ast;
}

// ── tree → text (canonical: what the Workshop shows and saves) ───────────────────────────────────────────────────────
const q = s => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n") + '"';
const isName = s => /^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(s) && !KW.has(s);
function pe(e, min = 0) {
    switch (e.t) {
        case "num": return String(e.v);
        case "str": return q(e.v);
        case "bool": return e.v ? "true" : "false";
        case "nil": return "nothing";
        case "id": return e.name;
        case "list": return "[" + e.items.map(x => pe(x)).join(", ") + "]";
        case "rec": return e.keys.length ? "{ " + e.keys.map((k, i) => (isName(k) ? k : "[" + q(k) + "]") + " = " + pe(e.vals[i])).join(", ") + " }" : "{}";
        case "dot": return pe(e.obj, 9) + "." + e.key;
        case "idx": return pe(e.obj, 9) + "[" + pe(e.i) + "]";
        case "call": return e.name + "(" + e.args.map(x => pe(x)).join(", ") + ")";
        case "sdk": return e.name + "(" + e.args.map(x => pe(x)).join(", ") + ")";
        case "un": { const a = pe(e.a, 8); const s = e.op === "not" ? "not " + a : e.op + (e.op === "-" && a[0] === "-" ? "(" + a + ")" : a); return min > 7 ? "(" + s + ")" : s; }
        case "bin": { const pr = PREC[e.op]; const s = pe(e.a, pr) + " " + e.op + " " + pe(e.b, pr + 1); return pr < min ? "(" + s + ")" : s; }
    }
    return "nothing";
}
// (a negative number where a postfix / unary operand is expected needs its brackets: (-5).x never happens, -(-5) does)
function pb(body, ind, out) { for (const s of body) ps(s, ind, out); }
function ps(s, ind, out) {
    const I = "  ".repeat(ind), L = t => out.push(I + t);
    const goText = g => g.screen + (g.args.length ? "(" + g.args.map(x => pe(x)).join(", ") + ")" : "");
    switch (s.t) {
        case "note": L("--" + (s.text ? " " + s.text : "")); break;
        case "var": L("var " + s.name + " = " + pe(s.init)); break;
        case "set": L(pe(s.target) + " = " + pe(s.value)); break;
        case "do": L(pe(s.e)); break;
        case "if": s.arms.forEach((a, i) => { L((i ? "elseif " : "if ") + pe(a.cond) + " then"); pb(a.body, ind + 1, out); }); if (s.els) { L("else"); pb(s.els, ind + 1, out); } L("end"); break;
        case "each": L("for each " + s.v + (s.i ? ", " + s.i : "") + " in " + pe(s.list) + " do"); pb(s.body, ind + 1, out); L("end"); break;
        case "for": L("for " + s.v + " = " + pe(s.from) + ", " + pe(s.to) + (s.step ? ", " + pe(s.step) : "") + " do"); pb(s.body, ind + 1, out); L("end"); break;
        case "while": L("while " + pe(s.cond) + " do"); pb(s.body, ind + 1, out); L("end"); break;
        case "return": L("return" + (s.value ? " " + pe(s.value) : "")); break;
        case "break": L("break"); break;
        case "back": L("back"); break;
        case "go": L("go " + goText(s)); break;
        case "after": L("after " + pe(s.secs) + " do"); pb(s.body, ind + 1, out); L("end"); break;
        case "ui": {
            const parts = (s.bind ? [pe(s.bind)] : []).concat(s.args.map(x => pe(x)));
            const head = s.k + (parts.length ? " " + parts.join(", ") : "");
            if (s.go) L(head + " -> " + goText(s.go));
            else if (s.body) { L(head + " do"); pb(s.body, ind + 1, out); L("end"); }
            else L(head);
            break;
        }
        case "fn": L("function " + s.name + "(" + s.params.join(", ") + ")"); pb(s.body, ind + 1, out); L("end"); break;
        case "screen": L("screen " + s.name + (s.params.length ? "(" + s.params.join(", ") + ")" : "")); pb(s.body, ind + 1, out); L("end"); break;
        case "on": L("on " + s.ev); pb(s.body, ind + 1, out); L("end"); break;
        case "every": L("every " + s.secs + " do"); pb(s.body, ind + 1, out); L("end"); break;
    }
}
/** One value's text (the Steps editor's blanks) · text in quotes, the way Pip writes it. */
export const printExpr = e => pe(e);
export const quote = q;
/** The tree → canonical Pip. */
export function print(ast) {
    const out = [], lead = [], rest = [];
    let i = 0; while (i < ast.decls.length && ast.decls[i].t === "note") lead.push(ast.decls[i++]);   // notes above `app` stay above it
    for (const n of lead) ps(n, 0, out);
    out.push("app " + q(ast.name));
    if (ast.icon) out.push("icon " + q(ast.icon.glyph) + (ast.icon.colour ? " " + q(ast.icon.colour) : ""));
    if (ast.about != null) out.push("about " + q(ast.about));
    let prev = "head";
    for (; i < ast.decls.length; i++) {
        const d = ast.decls[i];
        if (!(prev === d.t && (d.t === "var" || d.t === "note")) && !(prev === "note")) rest.push("");
        ps(d, 0, rest); prev = d.t;
    }
    return out.concat(rest).join("\n") + "\n";
}
/** The same tree without line numbers (tests + "did the Steps editor change anything?"). */
export function bare(n) {
    if (Array.isArray(n)) return n.map(bare);
    if (n && typeof n === "object") { const o = {}; for (const k of Object.keys(n)) if (k !== "ln") o[k] = bare(n[k]); return o; }
    return n;
}

// ── the CORE library (no permission, no host) ────────────────────────────────────────────────────────────────────────
const isList = Array.isArray;
const isRec = v => v !== null && typeof v === "object" && !isList(v);
export const typeOf = v => (v === null || v === undefined ? "nothing" : isList(v) ? "list" : typeof v === "object" ? "record" : typeof v === "number" ? "number" : typeof v === "string" ? "text" : "yes/no");
const aType = v => { const t = typeOf(v); return (t === "nothing" ? "" : /^[aeiou]/.test(t) ? "an " : "a ") + t; };
function fmtNum(n) { if (Number.isInteger(n)) return String(n); const s = n.toFixed(6).replace(/0+$/, "").replace(/\.$/, ""); return s === "-0" ? "0" : s; }
/** Any value → the text a player sees. NEVER more than about `left.n` letters, however the value is built: a value
 *  can be small to hold and huge to write out ([b, b, b…] where b = [a, a, a…]), and writing it out is not charged steps. */
export function show(v, deep = 0, left = { n: LIMITS.str }) {
    if (v === null || v === undefined) { left.n -= 7; return "nothing"; }
    if (typeof v === "number") { const s = fmtNum(v); left.n -= s.length; return s; }
    if (typeof v === "string") { const s = v.length > left.n ? v.slice(0, Math.max(0, left.n)) : v; left.n -= s.length; return s; }
    if (typeof v === "boolean") { left.n -= 5; return v ? "true" : "false"; }
    if (deep > 2) { left.n -= 3; return isList(v) ? "[…]" : "{…}"; }
    const out = [];
    if (isList(v)) { for (let i = 0; i < v.length && i < 20 && left.n > 0; i++) { left.n -= 2; out.push(show(v[i], deep + 1, left)); } return "[" + out.join(", ") + (v.length > out.length ? ", …" : "") + "]"; }
    const ks = Object.keys(v); for (let i = 0; i < ks.length && i < 12 && left.n > 0; i++) { left.n -= ks[i].length + 5; out.push(ks[i] + " = " + show(v[ks[i]], deep + 1, left)); }
    return "{ " + out.join(", ") + (ks.length > out.length ? ", …" : "") + " }";
}
/** How much a value weighs written out in full (letters + 8 a cell), counted only as far as `cap`. */
export function weight(v, cap = LIMITS.heap) {
    let n = 0;
    const w = x => { if (n > cap) return; if (typeof x === "string") n += x.length + 8; else if (isList(x)) { n += 8; for (const y of x) { if (n > cap) return; w(y); } } else if (isRec(x)) { n += 8; for (const k in x) { if (n > cap) return; n += k.length + 8; w(x[k]); } } else n += 8; };
    w(v); return n;
}
/** Is anything in here nested more than `max` deep? */
const deeper = (v, max) => v !== null && typeof v === "object" && (max <= 0 || (isList(v) ? v : Object.values(v)).some(x => deeper(x, max - 1)));
const numArg = (v, fn, i) => (typeof v === "number" ? v : bad("runtime", fn + " needs a number" + (i ? " as its " + i + " thing" : "") + ", not " + aType(v) + "."));
const strArg = (v, fn) => (typeof v === "string" ? v : typeof v === "number" ? fmtNum(v) : bad("runtime", fn + " needs text, not " + aType(v) + "."));
const listArg = (v, fn) => (isList(v) ? v : bad("runtime", fn + " needs a list, not " + aType(v) + "."));
const fin = (n, fn) => (Number.isFinite(n) ? n : bad("runtime", fn + " didn't come out as a real number."));
// (sorting: each thing's key is worked out ONCE, and a text key is its first 200 letters)
const sortKey = v => (typeof v === "number" ? v : show(v, 0, { n: 200 }));
const cmp = (a, b) => (typeof a === "number" && typeof b === "number" ? a - b : String(typeof a === "number" ? fmtNum(a) : a).localeCompare(String(typeof b === "number" ? fmtNum(b) : b)));

/** name → { min, max, fn(rt, …args), mut? (as a statement on a variable it changes that variable) } */
export const CORE = new Map(Object.entries({
    "math.floor": { min: 1, max: 1, fn: (rt, x) => Math.floor(numArg(x, "math.floor")) },
    "math.ceil": { min: 1, max: 1, fn: (rt, x) => Math.ceil(numArg(x, "math.ceil")) },
    "math.round": { min: 1, max: 2, fn: (rt, x, d) => { const m = Math.pow(10, Math.max(0, Math.min(6, d == null ? 0 : numArg(d, "math.round") | 0))); return fin(Math.round(numArg(x, "math.round") * m) / m, "math.round"); } },
    "math.abs": { min: 1, max: 1, fn: (rt, x) => Math.abs(numArg(x, "math.abs")) },
    "math.sqrt": { min: 1, max: 1, fn: (rt, x) => (numArg(x, "math.sqrt") < 0 ? bad("runtime", "math.sqrt can't take a number below zero.") : Math.sqrt(x)) },
    "math.min": { min: 2, max: 2, fn: (rt, a, b) => Math.min(numArg(a, "math.min"), numArg(b, "math.min")) },
    "math.max": { min: 2, max: 2, fn: (rt, a, b) => Math.max(numArg(a, "math.max"), numArg(b, "math.max")) },
    "math.clamp": { min: 3, max: 3, fn: (rt, x, a, b) => Math.min(Math.max(numArg(x, "math.clamp"), numArg(a, "math.clamp")), numArg(b, "math.clamp")) },
    "math.random": { min: 0, max: 2, fn: (rt, a, b) => { const r = rt.rng(); if (a == null) return r; const lo = b == null ? 1 : Math.ceil(numArg(a, "math.random")), hi = Math.floor(numArg(b == null ? a : b, "math.random")); return hi < lo ? lo : lo + Math.floor(r * (hi - lo + 1)); } },
    "math.pi": { min: 0, max: 0, fn: () => Math.PI },
    "string.len": { min: 1, max: 1, fn: (rt, s) => strArg(s, "string.len").length },
    "string.upper": { min: 1, max: 1, fn: (rt, s) => rt.str(strArg(s, "string.upper").toUpperCase()) },
    "string.lower": { min: 1, max: 1, fn: (rt, s) => rt.str(strArg(s, "string.lower").toLowerCase()) },
    "string.trim": { min: 1, max: 1, fn: (rt, s) => rt.str(strArg(s, "string.trim")).trim() },
    "string.sub": { min: 2, max: 3, fn: (rt, s, i, j) => { s = strArg(s, "string.sub"); const a = Math.max(1, numArg(i, "string.sub") | 0); const b = j == null ? s.length : Math.min(s.length, numArg(j, "string.sub") | 0); return b < a ? "" : s.slice(a - 1, b); } },
    "string.find": { min: 2, max: 2, fn: (rt, s, t) => { s = strArg(s, "string.find"); t = strArg(t, "string.find"); rt.scan(s, t); const i = s.indexOf(t); return i < 0 ? null : i + 1; } },
    "string.has": { min: 2, max: 2, fn: (rt, s, t) => { s = strArg(s, "string.has"); t = strArg(t, "string.has"); rt.scan(s, t); return s.toLowerCase().includes(t.toLowerCase()); } },
    "string.replace": { min: 3, max: 3, fn: (rt, s, a, b) => { a = strArg(a, "string.replace"); rt.scan(strArg(s, "string.replace"), a); return a ? rt.str(strArg(s, "string.replace").split(a).join(strArg(b, "string.replace"))) : strArg(s, "string.replace"); } },
    "string.rep": { min: 2, max: 2, fn: (rt, s, n) => { s = strArg(s, "string.rep"); n = Math.max(0, numArg(n, "string.rep") | 0); if (s.length * n > rt.L.str) bad("limit", "That text would be too long (" + rt.L.str + " letters at most)."); return rt.str(s.repeat(n)); } },
    "string.split": { min: 2, max: 2, fn: (rt, s, sep) => { sep = strArg(sep, "string.split"); s = strArg(s, "string.split"); rt.scan(s, sep); return rt.list(sep ? s.split(sep) : s.split("")); } },
    "string.num": { min: 1, max: 1, fn: (rt, s) => { if (typeof s === "string") rt.str(s); return toNum(s); } },
    "string.fmt": { min: 2, max: 2, fn: (rt, n, d) => numArg(n, "string.fmt").toFixed(Math.max(0, Math.min(6, numArg(d, "string.fmt") | 0))) },
    "string.pad": { min: 2, max: 3, fn: (rt, s, n, c) => { s = strArg(s, "string.pad"); n = Math.min(80, numArg(n, "string.pad") | 0); return s.padStart(n, c == null ? " " : strArg(c, "string.pad").slice(0, 1) || " "); } },
    "list.len": { min: 1, max: 1, fn: (rt, xs) => listArg(xs, "list.len").length },
    "list.add": { min: 2, max: 2, mut: true, fn: (rt, xs, v) => rt.list(listArg(xs, "list.add").concat([v])) },
    "list.insert": { min: 3, max: 3, mut: true, fn: (rt, xs, i, v) => { const a = listArg(xs, "list.insert").slice(); a.splice(Math.max(0, Math.min(a.length, (numArg(i, "list.insert") | 0) - 1)), 0, v); return rt.list(a); } },
    "list.remove": { min: 2, max: 2, mut: true, fn: (rt, xs, i) => { const a = listArg(xs, "list.remove").slice(); const k = (numArg(i, "list.remove") | 0) - 1; if (k >= 0 && k < a.length) a.splice(k, 1); return rt.list(a); } },
    "list.clear": { min: 1, max: 1, mut: true, fn: () => [] },
    "list.has": { min: 2, max: 2, fn: (rt, xs, v) => listArg(xs, "list.has").some(x => rt.eq(x, v)) },
    "list.find": { min: 2, max: 3, fn: (rt, xs, a, b) => { const i = listArg(xs, "list.find").findIndex(x => (b === undefined ? rt.eq(x, a) : isRec(x) && rt.eq(field(x, strArg(a, "list.find")), b))); return i < 0 ? null : i + 1; } },
    "list.where": { min: 3, max: 3, fn: (rt, xs, k, v) => { k = strArg(k, "list.where"); return rt.list(listArg(xs, "list.where").filter(x => isRec(x) && rt.eq(field(x, k), v))); } },
    "list.pluck": { min: 2, max: 2, fn: (rt, xs, k) => { k = strArg(k, "list.pluck"); return rt.list(listArg(xs, "list.pluck").map(x => (isRec(x) ? field(x, k) : null))); } },
    "list.sort": { min: 1, max: 3, mut: true, fn: (rt, xs, k, dir) => { const src = listArg(xs, "list.sort"); rt.cost(src.length * 8); const key = k == null ? null : strArg(k, "list.sort"); const a = src.map(x => ({ x, k: sortKey(key && isRec(x) ? field(x, key) : x) })); a.sort((x, y) => cmp(x.k, y.k)); if (dir === "desc" || dir === true) a.reverse(); return rt.list(a.map(o => o.x)); } },
    "list.reverse": { min: 1, max: 1, mut: true, fn: (rt, xs) => rt.list(listArg(xs, "list.reverse").slice().reverse()) },
    "list.shuffle": { min: 1, max: 1, mut: true, fn: (rt, xs) => { const a = listArg(xs, "list.shuffle").slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rt.rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return rt.list(a); } },
    "list.slice": { min: 2, max: 3, fn: (rt, xs, i, j) => { xs = listArg(xs, "list.slice"); return rt.list(xs.slice(Math.max(0, (numArg(i, "list.slice") | 0) - 1), j == null ? xs.length : Math.max(0, numArg(j, "list.slice") | 0))); } },
    "list.join": { min: 1, max: 2, fn: (rt, xs, sep) => { xs = listArg(xs, "list.join"); sep = sep == null ? ", " : strArg(sep, "list.join"); rt.cost(xs.length); let out = ""; for (let i = 0; i < xs.length; i++) { out += (i ? sep : "") + show(xs[i], 0, { n: rt.L.str + 1 - out.length }); if (out.length > rt.L.str) break; } return rt.str(out); } },
    "list.sum": { min: 1, max: 2, fn: (rt, xs, k) => { const key = k == null ? null : strArg(k, "list.sum"); let s = 0; for (const x of listArg(xs, "list.sum")) { const v = key && isRec(x) ? field(x, key) : x; if (typeof v === "number") s += v; } return fin(s, "list.sum"); } },
    "list.range": { min: 2, max: 2, fn: (rt, a, b) => { a = numArg(a, "list.range") | 0; b = numArg(b, "list.range") | 0; if (b - a + 1 > rt.L.list) bad("limit", "That list would be too long (" + rt.L.list + " at most)."); const o = []; for (let i = a; i <= b; i++) o.push(i); return rt.list(o); } },
    "list.keys": { min: 1, max: 1, fn: (rt, r) => (isRec(r) ? rt.list(Object.keys(r)) : bad("runtime", "list.keys needs a record, not " + aType(r) + ".")) },
    "store.get": { min: 1, max: 2, fn: (rt, k, d) => { const v = rt.store.get(strArg(k, "store.get")); return v === undefined || v === null ? (d === undefined ? null : d) : v; } },
    "store.set": { min: 2, max: 2, fn: (rt, k, v) => { if (!rt.store.set(strArg(k, "store.set").slice(0, 40), v)) bad("limit", "This app's saved things are full (" + Math.round(rt.L.store / 1024) + " KB)."); return null; } },
    "store.remove": { min: 1, max: 1, fn: (rt, k) => { rt.store.set(strArg(k, "store.remove"), null); return null; } },
    "store.keys": { min: 0, max: 0, fn: rt => rt.list(rt.store.keys()) },
    "time.now": { min: 0, max: 0, fn: rt => Math.max(0, (rt.now() - rt.t0) / 1000) },
}));
function toNum(v) { if (typeof v === "number") return v; if (typeof v !== "string") return null; const s = v.trim().replace(/,/g, ""); if (!/^-?\d+(\.\d+)?$/.test(s)) return null; const n = Number(s); return Number.isFinite(n) ? n : null; }
const field = (r, k) => (!BADKEY.has(k) && Object.prototype.hasOwnProperty.call(r, k) ? r[k] : null);

/** A store an app's saved things live in (the game wraps one of these around its own save; tests use it bare). */
export class MemStore {
    constructor(data, cap = LIMITS.store) { this.d = Object.create(null); this.cap = cap; if (data && typeof data === "object") for (const k of Object.keys(data)) if (!BADKEY.has(k)) this.d[k] = data[k]; }
    get(k) { return BADKEY.has(k) || !(k in this.d) ? undefined : this.d[k]; }
    set(k, v) {
        if (v != null && deeper(v, LIMITS.deep)) return false;          // (too deep to write out)
        if (BADKEY.has(k) || (v != null && weight(v, this.cap * 8) > this.cap * 8)) return false;          // (weighed first: writing a value out is what costs)
        const old = this.d[k], had = k in this.d;
        if (v === null || v === undefined) delete this.d[k]; else this.d[k] = v;
        if (v != null && JSON.stringify(this.d).length > this.cap) { if (had) this.d[k] = old; else delete this.d[k]; return false; }
        this.dirty = true; return true;
    }
    keys() { return Object.keys(this.d); }
    json() { return JSON.parse(JSON.stringify(this.d)); }
}

// ── check: names, screens, the SDK rows it uses (→ what it can see) ──────────────────────────────────────────────────
function near(word, words) {
    if (words.length > 400) return "";
    let best = null, bd = 3;
    for (const w of words) {
        if (Math.abs(w.length - word.length) > 2) continue;
        const a = word.toLowerCase(), b = w.toLowerCase(); let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
        if (prev[b.length] < bd) { bd = prev[b.length]; best = w; }
    }
    return best ? " Did you mean " + best + "?" : "";
}
/** The tree + the host's SDK table (Map name → row { min, max, perm?, tier? }) → { errors: [PipError], perms: [..], uses: [..] }. */
export function check(ast, sdk) {
    const errors = [], uses = new Set(), perms = new Set(); let tier = 0;
    const hint = (w, list) => (errors.length ? "" : near(w, list()));          // (only the first mistake is shown: guessing at five hundred is work for nothing)
    const err = (msg, ln) => { if (errors.length < 20) errors.push(new PipError("check", msg, ln)); };
    const fns = new Map(), screens = new Map(), globals = new Set(), nsAll = new Set(NS_CORE);
    if (sdk) for (const k of sdk.keys()) nsAll.add(k.split(".")[0]);
    const taken = nm => KW.has(nm) || UI[nm] || nsAll.has(nm) || GLOBAL_FN[nm];
    if (!ast.name.trim() || ast.name.length > 30) err("An app's name is 1 to 30 letters.", ast.ln);
    for (const d of ast.decls) {
        if (d.t === "var") { if (taken(d.name)) err("`" + d.name + "` is one of Pip's own words: pick another name.", d.ln); else if (globals.has(d.name)) err("There are two variables called " + d.name + ".", d.ln); globals.add(d.name); }
        if (d.t === "fn") { if (taken(d.name) || globals.has(d.name)) err("`" + d.name + "` is already taken: pick another name for this function.", d.ln); else if (fns.has(d.name)) err("There are two functions called " + d.name + ".", d.ln); fns.set(d.name, d); }
        if (d.t === "screen") { if (screens.has(d.name)) err("There are two screens called " + d.name + ".", d.ln); screens.set(d.name, d); }
    }
    if (!screens.size) err("An app needs at least one screen.", ast.ln);
    if (screens.size > LIMITS.screens) err("An app has " + LIMITS.screens + " screens at most.", ast.ln);
    if (ast.decls.filter(d => d.t === "every").length > LIMITS.timers) err("An app has " + LIMITS.timers + " `every` timers at most.", ast.ln);

    const scope = (parent, names) => ({ p: parent, n: new Set(names || []) });
    const known = (s, nm) => { for (; s; s = s.p) if (s.n.has(nm)) return true; return globals.has(nm); };
    const all = s => { const o = [...globals]; for (; s; s = s.p) o.push(...s.n); return o; };
    function goCheck(g, s, ln) {
        const sc = screens.get(g.screen);
        if (!sc) err("There is no screen called " + g.screen + "." + hint(g.screen, () => [...screens.keys()]), ln);
        else if (g.args.length !== sc.params.length) err("Screen " + g.screen + " takes " + sc.params.length + " thing" + (sc.params.length === 1 ? "" : "s") + ", not " + g.args.length + ".", ln);
        g.args.forEach(a => ex(a, s));
    }
    function ex(e, s) {
        switch (e.t) {
            case "id": if (!known(s, e.name)) err((fns.has(e.name) ? e.name + " is a function: call it with ( )." : screens.has(e.name) ? e.name + " is a screen, not a value." : "Pip doesn't know `" + e.name + "` yet: write  var " + e.name + " = …  first.") + (fns.has(e.name) || screens.has(e.name) ? "" : hint(e.name, () => all(s))), e.ln); break;
            case "list": e.items.forEach(x => ex(x, s)); break;
            case "rec": e.vals.forEach(x => ex(x, s)); break;
            case "dot": ex(e.obj, s); if (BADKEY.has(e.key)) err("Nothing has a part called " + e.key + ".", e.ln); break;
            case "idx": ex(e.obj, s); ex(e.i, s); break;
            case "un": ex(e.a, s); break;
            case "bin": ex(e.a, s); ex(e.b, s); break;
            case "call": {
                e.args.forEach(x => ex(x, s));
                const g = GLOBAL_FN[e.name], f = fns.get(e.name);
                if (g) { if (e.args.length < g[0] || e.args.length > g[1]) err(e.name + "( ) takes " + g[0] + " thing.", e.ln); }
                else if (!f) err("There is no function called " + e.name + "." + hint(e.name, () => [...fns.keys(), ...Object.keys(GLOBAL_FN)]), e.ln);
                else if (f.params.length !== e.args.length) err(e.name + "( ) takes " + f.params.length + " thing" + (f.params.length === 1 ? "" : "s") + ", not " + e.args.length + ".", e.ln);
                break;
            }
            case "sdk": {
                e.args.forEach(x => ex(x, s));
                const ns = e.name.split(".")[0];
                if (known(s, ns)) { err(ns + " is a variable: a value has no functions inside it.", e.ln); break; }
                const row = CORE.get(e.name) || (sdk && sdk.get(e.name));
                if (!row) { err("Pip doesn't know " + e.name + "( )." + hint(e.name, () => [...CORE.keys(), ...(sdk ? sdk.keys() : [])]), e.ln); break; }
                const max = row.max == null ? row.min : row.max;
                if (e.args.length < (row.min || 0) || e.args.length > max) err(e.name + "( ) takes " + (row.min === max ? max : (row.min || 0) + " to " + max) + " thing" + (max === 1 ? "" : "s") + ", not " + e.args.length + ".", e.ln);
                uses.add(e.name); if (row.perm) perms.add(row.perm); if (row.tier > tier) tier = row.tier;
                break;
            }
        }
    }
    function body(list, s, c) { const inner = scope(s); for (const st of list) stm(st, inner, c); }
    function stm(st, s, c) {
        switch (st.t) {
            case "var": ex(st.init, s); if (taken(st.name) || fns.has(st.name)) err("`" + st.name + "` is already taken: pick another name.", st.ln); s.n.add(st.name); break;
            case "set": ex(st.target, s); ex(st.value, s); break;
            case "do": ex(st.e, s); break;
            case "if": st.arms.forEach(a => { ex(a.cond, s); body(a.body, s, c); }); if (st.els) body(st.els, s, c); break;
            case "each": ex(st.list, s); body(st.body, scope(s, st.i ? [st.v, st.i] : [st.v]), Object.assign({}, c, { loop: true })); break;
            case "for": ex(st.from, s); ex(st.to, s); if (st.step) ex(st.step, s); body(st.body, scope(s, [st.v]), Object.assign({}, c, { loop: true })); break;
            case "while": ex(st.cond, s); body(st.body, s, Object.assign({}, c, { loop: true })); break;
            case "return": if (!c.fn) err("`return` only works inside a function.", st.ln); if (st.value) ex(st.value, s); break;
            case "break": if (!c.loop) err("`break` only works inside a loop.", st.ln); break;
            case "go": goCheck(st, s, st.ln); break;
            case "after": ex(st.secs, s); body(st.body, s, { fn: false, loop: false }); break;
            case "ui": {
                if (st.bind) ex(st.bind, s); st.args.forEach(a => ex(a, s));
                if (st.go) goCheck(st.go, s, st.ln);
                if (st.body) body(st.body, s, UI[st.k].box ? c : { fn: false, loop: false });
                break;
            }
        }
    }
    for (const d of ast.decls) {
        if (d.t === "var") ex(d.init, null);
        else if (d.t === "fn") body(d.body, scope(null, d.params), { fn: true, loop: false });
        else if (d.t === "screen") body(d.body, scope(null, d.params), { fn: false, loop: false });
        else if (d.t === "on" || d.t === "every") body(d.body, null, { fn: false, loop: false });
        if (d.t === "fn" || d.t === "screen") for (const pn of d.params) if (taken(pn)) err("`" + pn + "` is one of Pip's own words: pick another name.", d.ln);
    }
    return { errors, perms: [...perms].sort(), uses: [...uses].sort(), tier };
}

/** Text → everything the game needs to know about an app. Never throws. */
export function compile(src, sdk) {
    try {
        const ast = parse(src), c = check(ast, sdk);
        if (c.errors.length) return { ok: false, ast, error: c.errors[0], errors: c.errors, perms: c.perms, uses: c.uses, tier: c.tier };
        return { ok: true, ast, error: null, errors: [], perms: c.perms, uses: c.uses, tier: c.tier };
    } catch (e) {
        const er = e instanceof PipError ? e : new PipError(e instanceof RangeError ? "limit" : "internal", e instanceof RangeError ? "This app is nested too deep." : "Pip tripped over this app (" + (e && e.message) + ").", 0);
        return { ok: false, ast: null, error: er, errors: [er], perms: [], uses: [], tier: 0 };
    }
}

// ── run ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
const BRK = { brk: 1 };
class Scope { constructor(p) { this.v = Object.create(null); this.p = p; } }

/** Host data → Pip data: plain numbers / text / yes-no / lists / records only, cut to the limits. Anything else is nothing. */
export function toPip(v, L = LIMITS, deep = 0, left = { n: 20000 }) {
    if (v === null || v === undefined || --left.n < 0) return null;
    const t = typeof v;
    if (t === "number") return Number.isFinite(v) ? v : null;
    if (t === "string") return v.length > L.str ? v.slice(0, L.str) : v;
    if (t === "boolean") return v;
    if (t !== "object" || deep > 6) return null;
    if (Array.isArray(v)) { const o = []; const n = Math.min(v.length, L.list); for (let i = 0; i < n && left.n > 0; i++) o.push(toPip(v[i], L, deep + 1, left)); return o; }
    const proto = Object.getPrototypeOf(v); if (proto !== null && proto !== Object.prototype) return null;
    const o = Object.create(null); let n = 0;
    for (const k of Object.keys(v)) { if (BADKEY.has(k) || n >= L.keys || left.n <= 0) continue; const x = toPip(v[k], L, deep + 1, left); if (x !== null) { o[k] = x; n++; } }
    return o;
}

export class Runtime {
    /** host: { sdk: Map name → { min, max, fn(rt, …args), perm?, act?, mut? }, allow(perm) → bool, store: MemStore-like,
     *          rng() → 0..1, now() → ms }. Every part is optional (tests run an app with none of it). */
    constructor(ast, host = {}, limits = LIMITS) {
        this.ast = ast; this.L = limits; this.host = host; this.sdk = host.sdk || new Map();
        this.store = host.store || new MemStore(null, limits.store);
        this.rng = host.rng || Math.random; this.now = host.now || (() => Date.now());
        this.t0 = this.now();
        this.g = new Scope(null); this.fns = new Map(); this.screens = new Map(); this.every = [];
        for (const d of ast.decls) { if (d.t === "fn") this.fns.set(d.name, d); if (d.t === "screen") this.screens.set(d.name, d); if (d.t === "every") this.every.push(d); }
        this.nav = []; this.timers = []; this.handlers = []; this.out = null; this.boxes = null;
        this.err = null; this.herr = null; this.dead = null; this.denied = new Set(); this.acted = [];
        this.steps = 0; this.cap = 0; this.calls = 0; this.ln = 0; this.mode = "idle"; this.press = null; this.pend = null;
        this.win = { t: 0, n: 0 }; this.over = []; this.acc = new Map(); this.dirty = true; this.opened = false;
    }
    // — the budget —
    tick() { if (++this.steps > this.cap) bad("limit", "This app did too much at once and was cut off.", this.ln); }
    cost(n) { this.steps += n > 0 ? n | 0 : 0; if (this.steps > this.cap) bad("limit", "This app did too much at once and was cut off.", this.ln); }
    str(s) { if (s.length > this.L.str) bad("limit", "That text got too long (" + this.L.str + " letters at most).", this.ln); this.cost(s.length >> 6); return s; }
    /** Looking for one text inside another: it can cost their two lengths multiplied, so that is what it is charged. */
    scan(s, t) { this.cost(1 + ((s.length * Math.min(s.length, Math.max(1, t.length))) >> 9)); }
    list(a) { if (a.length > this.L.list) bad("limit", "That list got too long (" + this.L.list + " things at most).", this.ln); this.cost(a.length >> 3); return a; }
    /** One guarded entry into the app. Returns true when it ran to its end. NEVER throws. */
    run(fn, mode) {
        if (this.dead) return false;
        const t = this.now(); if (t - this.win.t >= 1000 || t < this.win.t) { this.win.t = t; this.win.n = 0; }
        const clock = typeof performance !== "undefined" ? performance.now() : 0;
        this.steps = 0; this.calls = 0; this.cap = Math.min(this.L.steps, this.L.perSecond - this.win.n); this.mode = mode; this.err = null;
        let ok = true;
        try {
            if (this.cap <= 0) bad("limit", "This app is doing too much every second.", 0);
            fn();
            if (mode !== "render" && this.weigh() > this.L.heap) { this.dead = "This app tried to remember too much and was closed."; ok = false; }
        } catch (e) {
            ok = false;
            this.err = e instanceof PipError ? e : new PipError(e instanceof RangeError ? "limit" : "internal", e instanceof RangeError ? "This app went too deep and was cut off." : "Pip tripped (" + (e && e.message) + ").", this.ln);
            if (!this.err.ln) this.err.ln = this.ln;
            if (mode !== "render") this.herr = this.err;          // (what a press / a timer tripped over stays on screen until her next press)
            if (this.err.kind === "limit") { this.over = this.over.filter(x => t - x < 60000); this.over.push(t); if (this.over.length >= this.L.overruns) this.dead = "This app stopped responding."; }
        }
        // (whatever the steps didn't see: a handler this slow in REAL time is an overrun like any other, three in a minute close the app)
        if (clock && performance.now() - clock > this.L.slowMs && !(this.err && this.err.kind === "limit")) { this.over = this.over.filter(x => t - x < 60000); this.over.push(t); if (this.over.length >= this.L.overruns) this.dead = "This app stopped responding."; }
        this.win.n += this.steps; this.mode = "idle"; this.press = null;
        return ok;
    }
    weigh() {
        let n = 0; const cap = this.L.heap;
        const w = v => { if (n > cap) return; if (typeof v === "string") n += v.length + 8; else if (isList(v)) { n += 8; for (const x of v) w(x); } else if (isRec(v)) { n += 8; for (const k in v) { n += k.length + 8; w(v[k]); } } else n += 8; };
        for (const k in this.g.v) w(this.g.v[k]);
        for (const e of this.nav) for (const k in e.scope.v) w(e.scope.v[k]);
        for (const t of this.timers) for (let s = t.scope; s && s !== this.g; s = s.p) for (const k in s.v) w(s.v[k]);          // (an `after` that is waiting holds its variables)
        return n;
    }
    // — values —
    eq(a, b, d = 0) {
        this.tick();
        if (a === b) return true;
        if (a == null || b == null) return a == null && b == null;
        if (isList(a) && isList(b)) { if (a.length !== b.length || d > 8) return false; for (let i = 0; i < a.length; i++) if (!this.eq(a[i], b[i], d + 1)) return false; return true; }
        if (isRec(a) && isRec(b)) { const ka = Object.keys(a); if (ka.length !== Object.keys(b).length || d > 8) return false; for (const k of ka) if (!(k in b) || !this.eq(a[k], b[k], d + 1)) return false; return true; }
        return false;
    }
    look(s, name) { for (; s; s = s.p) if (name in s.v) return s; return name in this.g.v ? this.g : null; }
    // — expressions —
    ev(e, s) {
        this.tick();
        switch (e.t) {
            case "num": case "str": case "bool": return e.v;
            case "nil": return null;
            case "id": { const h = this.look(s, e.name); if (!h) bad("runtime", "Pip doesn't know `" + e.name + "` here.", e.ln); return h.v[e.name]; }
            case "list": { const a = []; for (const x of e.items) a.push(this.ev(x, s)); return this.list(a); }
            case "rec": { if (e.keys.length > this.L.keys) bad("limit", "A record has " + this.L.keys + " parts at most.", e.ln); const o = Object.create(null); for (let i = 0; i < e.keys.length; i++) { const v = this.ev(e.vals[i], s); if (v !== null) o[e.keys[i]] = v; } return o; }
            case "dot": { const o = this.ev(e.obj, s); if (isRec(o)) return field(o, e.key); if (o === null) return null; return bad("runtime", "Only a record has parts like ." + e.key + " — this is " + aType(o) + ".", e.ln); }          // (nothing.part is nothing: a read she said no to shows blanks, it doesn't trip the app)
            case "idx": {
                const o = this.ev(e.obj, s), i = this.ev(e.i, s);
                if (isList(o)) { if (typeof i !== "number") bad("runtime", "A place in a list is a number, not " + aType(i) + ".", e.ln); const v = o[Math.floor(i) - 1]; return v === undefined ? null : v; }
                if (isRec(o)) { if (typeof i !== "string") bad("runtime", "A part of a record is named with text, not " + aType(i) + ".", e.ln); return field(o, i); }
                if (o === null) return null;
                return bad("runtime", "Only a list or a record can be looked inside with [ ] — this is " + aType(o) + ".", e.ln);
            }
            case "un": {
                const a = this.ev(e.a, s);
                if (e.op === "not") return a === false || a === null;
                if (e.op === "#") return a === null ? 0 : typeof a === "string" ? a.length : isList(a) ? a.length : isRec(a) ? Object.keys(a).length : bad("runtime", "# counts a list or text, not " + aType(a) + ".", e.ln);
                return typeof a === "number" ? -a : bad("runtime", "Only a number can have a minus in front, not " + aType(a) + ".", e.ln);
            }
            case "bin": return this.bin(e, s);
            case "call": return this.call(e, s);
            case "sdk": return this.sdkCall(e, s, false);
        }
        return null;
    }
    bin(e, s) {
        const op = e.op;
        if (op === "and") { const a = this.ev(e.a, s); return a === false || a === null ? a : this.ev(e.b, s); }
        if (op === "or") { const a = this.ev(e.a, s); return a === false || a === null ? this.ev(e.b, s) : a; }
        const a = this.ev(e.a, s), b = this.ev(e.b, s);
        if (op === "==") return this.eq(a, b);
        if (op === "~=") return !this.eq(a, b);
        if (op === "..") return this.str(show(a) + show(b));
        if (op === "<" || op === "<=" || op === ">" || op === ">=") {
            if (!((typeof a === "number" && typeof b === "number") || (typeof a === "string" && typeof b === "string"))) bad("runtime", "Pip can compare two numbers or two texts, not " + aType(a) + " with " + aType(b) + ".", e.ln);
            return op === "<" ? a < b : op === "<=" ? a <= b : op === ">" ? a > b : a >= b;
        }
        if (typeof a !== "number" || typeof b !== "number") bad("runtime", "`" + op + "` works on two numbers, not " + aType(a) + " and " + aType(b) + "." + (op === "+" && (typeof a === "string" || typeof b === "string") ? " To join text use  .." : ""), e.ln);
        let r;
        if (op === "+") r = a + b; else if (op === "-") r = a - b; else if (op === "*") r = a * b;
        else { if (b === 0) bad("runtime", "Pip can't divide by zero.", e.ln); r = op === "/" ? a / b : a - Math.floor(a / b) * b; }
        return Number.isFinite(r) ? r : bad("runtime", "That number got too big.", e.ln);
    }
    call(e, s) {
        const g = GLOBAL_FN[e.name];
        if (g) {
            const a = this.ev(e.args[0], s);
            if (e.name === "len") return typeof a === "string" ? a.length : isList(a) ? a.length : isRec(a) ? Object.keys(a).length : 0;
            if (e.name === "str") return this.str(show(a));
            if (e.name === "num") return toNum(a);
            return typeOf(a);
        }
        const f = this.fns.get(e.name); if (!f) bad("runtime", "There is no function called " + e.name + ".", e.ln);
        if (++this.calls > this.L.depth) bad("limit", "Functions are calling each other too deep.", e.ln);
        const fs = new Scope(null);
        for (let i = 0; i < f.params.length; i++) fs.v[f.params[i]] = i < e.args.length ? this.ev(e.args[i], s) : null;
        const ln = this.ln, r = this.exec(f.body, fs); this.calls--; this.ln = ln;
        return r && r !== BRK ? r.ret : null;
    }
    sdkCall(e, s, asStmt) {
        const core = CORE.get(e.name), row = core || this.sdk.get(e.name);
        if (!row) bad("runtime", "Pip doesn't know " + e.name + "( ) on this phone.", e.ln);
        const max = row.max == null ? row.min : row.max;
        if (e.args.length < (row.min || 0) || e.args.length > max) bad("runtime", e.name + "( ) was given the wrong number of things.", e.ln);
        const args = []; for (const a of e.args) args.push(this.ev(a, s));
        let r;
        if (core) r = core.fn(this, ...args);
        else {
            this.cost(row.cost || 20);
            if (row.perm && !(this.host.allow && this.host.allow(row.perm))) { this.denied.add(row.perm); return null; }
            if (row.act) {
                if (!this.press) bad("runtime", e.name + "( ) only works when she presses a button.", e.ln);
                if (this.press.acts >= 1) bad("runtime", "One press can do one thing in the game: " + e.name + "( ) is the second.", e.ln);
                this.press.acts++;
            }
            const left = { n: 2000 }, given = args.map(a => toPip(a, this.L, 0, left)); this.cost((2000 - left.n) >> 2);          // (what it hands the game: 2,000 cells at most, and the copy is paid for)
            let raw; try { raw = row.fn(this, ...given); } catch (x) { if (x instanceof PipError) throw x; raw = null; }
            r = toPip(raw, this.L);
        }
        if (r === undefined) r = null;
        if (asStmt && row.mut && e.args.length) { const tg = e.args[0]; if (tg.t === "id" || tg.t === "dot" || tg.t === "idx") this.assign(tg, s, r); }
        return r;
    }
    // — statements —
    assign(lv, s, val) {
        if (lv.t === "id") { const h = this.look(s, lv.name); if (!h) bad("runtime", "Pip doesn't know `" + lv.name + "` here.", lv.ln); h.v[lv.name] = val; return; }
        const keys = []; let root = lv;
        while (root.t !== "id") { keys.unshift(root.t === "dot" ? root.key : this.ev(root.i, s)); root = root.obj; }
        const h = this.look(s, root.name); if (!h) bad("runtime", "Pip doesn't know `" + root.name + "` here.", lv.ln);
        h.v[root.name] = this.setPath(h.v[root.name], keys, 0, val, lv.ln);
    }
    setPath(cur, keys, i, val, ln) {
        if (i === keys.length) return val;
        const k = keys[i];
        if (typeof k === "number") {
            if (!isList(cur)) bad("runtime", "Only a list has numbered places — this is " + aType(cur) + ".", ln);
            const n = Math.floor(k); if (n < 1 || n > cur.length + 1) bad("runtime", "This list has " + cur.length + " thing" + (cur.length === 1 ? "" : "s") + ": place " + n + " is too far.", ln);
            const c = cur.slice(); c[n - 1] = this.setPath(n <= cur.length ? cur[n - 1] : null, keys, i + 1, val, ln); return this.list(c);
        }
        if (typeof k !== "string") bad("runtime", "A part is named with text or a number.", ln);
        if (BADKEY.has(k)) bad("runtime", "Nothing can have a part called " + k + ".", ln);
        if (!isRec(cur)) bad("runtime", (cur === null ? "There is nothing here yet: make it a record first, like  { " + k + " = … }" : "Only a record has named parts — this is " + aType(cur)) + ".", ln);
        const c = Object.create(null); let n = 0; for (const key in cur) { c[key] = cur[key]; n++; }
        const v = this.setPath(k in cur ? cur[k] : null, keys, i + 1, val, ln);
        if (v === null) delete c[k]; else { if (!(k in c) && n >= this.L.keys) bad("limit", "A record has " + this.L.keys + " parts at most.", ln); c[k] = v; }
        this.cost(n >> 3); return c;
    }
    exec(list, parent) {
        const s = new Scope(parent);
        for (const st of list) { const r = this.st(st, s); if (r) return r; }
        return null;
    }
    truthy(v) { return !(v === false || v === null); }
    st(st, s) {
        this.tick(); this.ln = st.ln;
        switch (st.t) {
            case "note": return null;
            case "var": s.v[st.name] = this.ev(st.init, s); return null;
            case "set": this.assign(st.target, s, this.ev(st.value, s)); return null;
            case "do": if (st.e.t === "sdk") this.sdkCall(st.e, s, true); else this.ev(st.e, s); return null;
            case "if": for (const a of st.arms) if (this.truthy(this.ev(a.cond, s))) return this.exec(a.body, s); return st.els ? this.exec(st.els, s) : null;
            case "each": {
                const xs = this.ev(st.list, s); if (xs === null) return null;
                const items = isList(xs) ? xs : isRec(xs) ? Object.keys(xs) : bad("runtime", "`for each` walks a list, not " + aType(xs) + ".", st.ln);
                for (let i = 0; i < items.length; i++) { this.tick(); const ls = new Scope(s); ls.v[st.v] = items[i]; if (st.i) ls.v[st.i] = i + 1; const r = this.exec(st.body, ls); if (r === BRK) break; if (r) return r; }
                return null;
            }
            case "for": {
                const a = this.ev(st.from, s), b = this.ev(st.to, s), step = st.step ? this.ev(st.step, s) : 1;
                if (typeof a !== "number" || typeof b !== "number" || typeof step !== "number" || step === 0) bad("runtime", "A counting loop needs numbers (and a step that isn't 0).", st.ln);
                for (let i = a; step > 0 ? i <= b : i >= b; i += step) { this.tick(); const ls = new Scope(s); ls.v[st.v] = i; const r = this.exec(st.body, ls); if (r === BRK) break; if (r) return r; }
                return null;
            }
            case "while": while (this.truthy(this.ev(st.cond, s))) { this.tick(); const r = this.exec(st.body, s); if (r === BRK) break; if (r) return r; } return null;
            case "return": return { ret: st.value ? this.ev(st.value, s) : null };
            case "break": return BRK;
            case "go": this.goTo(st, s); return null;
            case "back": if (this.mode === "render") bad("runtime", "A screen can't go back while it is being drawn: put `back` under a button.", st.ln); this.pend = { back: true }; return null;
            case "after": {
                if (this.mode === "render") bad("runtime", "`after` belongs under a button or in `on open`, not straight on a screen.", st.ln);
                const secs = this.ev(st.secs, s); if (typeof secs !== "number") bad("runtime", "`after` needs a number of seconds.", st.ln);
                if (this.timers.length + this.every.length >= this.L.timers) bad("limit", "An app can have " + this.L.timers + " timers going at once.", st.ln);
                this.timers.push({ left: Math.max(this.L.timerMin, secs), body: st.body, scope: s }); return null;
            }
            case "ui": this.ui(st, s); return null;
        }
        return null;
    }
    goTo(g, s) {
        if (this.mode === "render") bad("runtime", "A screen can't jump to another while it is being drawn: put `go` under a button (or use  -> " + g.screen + ").", g.ln);
        const sc = this.screens.get(g.screen); if (!sc) bad("runtime", "There is no screen called " + g.screen + ".", g.ln);
        const ns = new Scope(null); for (let i = 0; i < sc.params.length; i++) ns.v[sc.params[i]] = i < g.args.length ? this.ev(g.args[i], s) : null;
        this.pend = { name: g.screen, scope: ns };
    }
    // — things on the screen —
    emit(item) { if (++this.count > this.L.items) bad("limit", "This screen has too many things on it (" + this.L.items + " at most).", this.ln); this.boxes[this.boxes.length - 1].push(item); return item; }
    ui(st, s) {
        if (this.mode !== "render") bad("runtime", "`" + st.k + "` puts something on the screen, so it belongs in a screen, not under a button.", st.ln);
        const a = st.args.map(x => this.ev(x, s)), k = st.k, txt = v => show(v, 0, { n: 400 }).slice(0, 400);          // (what a screen shows of a value: its first 400 letters)
        const handler = (body, go) => { this.handlers.push({ body, go, scope: s, bind: st.bind || null, ln: st.ln }); return this.handlers.length - 1; };
        const num = (v, d) => (typeof v === "number" ? v : d);
        switch (k) {
            case "title": this.title = txt(a[0]).slice(0, 40); break;
            case "text": this.emit({ k, text: txt(a[0]), style: typeof a[1] === "string" ? a[1] : "" }); break;
            case "button": this.emit({ k, text: txt(a[0]).slice(0, 60), style: typeof a[1] === "string" ? a[1] : "", id: handler(st.body, st.go) }); break;
            case "row": this.emit({ k, text: txt(a[0]).slice(0, 80), sub: a.length > 1 ? txt(a[1]).slice(0, 80) : "", right: a.length > 2 ? txt(a[2]).slice(0, 24) : "", id: st.body || st.go ? handler(st.body, st.go) : -1 }); break;
            case "input": { const v = this.ev(st.bind, s); this.emit({ k, value: v === null ? "" : show(v).slice(0, 200), hint: a.length ? txt(a[0]).slice(0, 40) : "", id: handler(st.body, null) }); break; }
            case "number": { const v = this.ev(st.bind, s); this.emit({ k, value: num(v, 0), min: num(a[0], 0), max: num(a[1], 999999), step: num(a[2], 1) || 1, id: handler(st.body, null) }); break; }
            case "toggle": { const v = this.ev(st.bind, s); this.emit({ k, value: this.truthy(v), text: txt(a[0]).slice(0, 60), id: handler(st.body, null) }); break; }
            case "slider": { const v = this.ev(st.bind, s); const lo = num(a[0], 0), hi = Math.max(lo, num(a[1], 100)); this.emit({ k, value: Math.min(hi, Math.max(lo, num(v, lo))), min: lo, max: hi, step: num(a[2], 1) || 1, id: handler(st.body, null) }); break; }
            case "pick": { const v = this.ev(st.bind, s); const opts = isList(a[0]) ? a[0].slice(0, 40).map(x => show(x, 0, { n: 40 })) : []; this.count += opts.length >> 1; this.emit({ k, value: v === null ? "" : show(v, 0, { n: 40 }), options: opts, id: handler(st.body, null) }); break; }
            case "progress": { const hi = num(a[1], 1) || 1; this.emit({ k, value: Math.min(1, Math.max(0, num(a[0], 0) / hi)) }); break; }
            case "icon": this.emit({ k, glyph: txt(a[0]).slice(0, 24), colour: typeof a[1] === "string" ? a[1].slice(0, 9) : "" }); break;
            case "space": this.emit({ k }); break;
            case "line": this.emit({ k }); break;
            case "columns": {
                if (this.boxes.length > 3) bad("limit", "Columns inside columns go 3 deep at most.", st.ln);
                const box = this.emit({ k, n: Math.min(6, Math.max(1, num(a[0], 2) | 0)), items: [] });
                this.boxes.push(box.items); const r = this.exec(st.body, s); this.boxes.pop(); if (r) bad("runtime", "`return` and `break` can't leave a columns block.", st.ln);
                break;
            }
        }
    }
    // — the host's handles —
    /** Start the app: variables, `on open`, the first screen. */
    open() {
        if (this.opened) return !this.dead; this.opened = true;
        const ok = this.run(() => {
            for (const d of this.ast.decls) if (d.t === "var") { this.ln = d.ln; this.g.v[d.name] = this.ev(d.init, null); }
            const first = this.screens.has("main") ? "main" : this.screens.keys().next().value;
            if (first === undefined) bad("runtime", "This app has no screen.", 0);
            this.nav.push({ name: first, scope: new Scope(null) });
            for (const d of this.ast.decls) if (d.t === "on" && d.ev === "open") this.exec(d.body, null);
        }, "handler");
        if (!ok && !this.dead && !this.nav.length) this.dead = this.err ? this.err.message : "This app could not start.";
        this.navApply(); this.dirty = true;
        return ok;
    }
    close() { if (!this.opened || this.dead) return; this.run(() => { for (const d of this.ast.decls) if (d.t === "on" && d.ev === "close") this.exec(d.body, null); }, "handler"); this.timers = []; }
    navApply() {
        const p = this.pend; this.pend = null; if (!p) return;
        if (p.back) { if (this.nav.length > 1) this.nav.pop(); return; }
        if (this.nav.length >= this.L.nav) this.nav.splice(1, 1);
        this.nav.push(p);
    }
    /** Draw the screen she is on → { title, items, error, dead, screen, depth }. Plain data; the game draws it. */
    render() {
        this.dirty = false;
        if (this.dead) return { title: this.ast.name, items: [], error: null, dead: this.dead, screen: "", depth: 0 };
        const top = this.nav[this.nav.length - 1], sc = top && this.screens.get(top.name);
        this.handlers = []; this.title = this.ast.name; this.count = 0; const items = []; this.boxes = [items];
        if (sc) this.run(() => { this.exec(sc.body, top.scope); }, "render");
        const error = this.err || this.herr || null; this.boxes = null;
        return { title: this.title, items, error, dead: this.dead, screen: top ? top.name : "", depth: this.nav.length };
    }
    /** She pressed thing `id` (a button, a row). */
    fire(id) {
        const h = this.handlers[id]; if (!h || this.dead) return false;
        this.herr = null;
        const ok = this.run(() => { this.press = { acts: 0 }; if (h.go) this.goTo(h.go, h.scope); else if (h.body) this.exec(h.body, h.scope); }, "handler");
        this.navApply(); this.dirty = true; return ok;
    }
    /** She changed the value of thing `id` (a text box, a switch, a slider…). */
    setBind(id, value) {
        const h = this.handlers[id]; if (!h || !h.bind || this.dead) return false;
        this.herr = null;
        const ok = this.run(() => { this.press = { acts: 0 }; this.assign(h.bind, h.scope, toPip(value, this.L)); if (h.body) this.exec(h.body, h.scope); }, "handler");
        this.navApply(); this.dirty = true; return ok;
    }
    /** `dt` seconds went by with the app on screen. Returns true when something ran (draw again). */
    tick_(dt) {
        if (this.dead || !this.opened || !(dt > 0)) return false;
        let ran = false; dt = Math.min(dt, 1);
        for (const d of this.every) {
            let acc = (this.acc.get(d) || 0) + dt; const secs = Math.max(this.L.timerMin, d.secs); this.acc.set(d, acc);
            if (acc >= secs) { this.acc.set(d, Math.min(acc - secs, secs)); this.run(() => { this.exec(d.body, null); }, "handler"); this.navApply(); ran = true; }
        }
        for (let i = this.timers.length - 1; i >= 0; i--) {
            const tm = this.timers[i]; tm.left -= dt;
            if (tm.left <= 0) { this.timers.splice(i, 1); this.run(() => { this.exec(tm.body, tm.scope); }, "handler"); this.navApply(); ran = true; }
        }
        if (ran) this.dirty = true;
        return ran;
    }
    /** The phone's back button: one screen back. false = already on the first screen (the phone leaves the app). */
    back() { if (this.dead || this.nav.length <= 1) return false; this.nav.pop(); this.dirty = true; return true; }
}
