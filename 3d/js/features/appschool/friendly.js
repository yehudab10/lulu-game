// features/appschool/friendly.js — 🌱 cards a beginner can read and fill in with a thumb (roadmap 82). PURE: no page, no ctx.
//
// The Workshop's Steps (features/apps/steps.js) shows an app as cards. This file gives the steps she meets first a plainer card and
// plainer blanks; everything else keeps the Workshop's own. It is plugged into steps.js through one object, FRIENDLY:
//   words with a number in them   text "Lost " .. count .. " times"   ⇄   Lost {count} times
//   a choice                      if count > 3 then                    ⇄   [count] [is more than] [3]
//   things an app does            map.ping("home:ima") · sound.play("pick") · radio.play("simcha") · store.set("count", count)
// and a few ready-made steps for the list ("Count one more", "Put a place on my Map"…).
// It is for every app, not only in a lesson. Nothing here changes Pip: every card still is one line of it, and a card she did not touch
// is written back exactly as it was.
import { printExpr as pe, quote as q } from "../apps/lang.js";
import { FRIENDLY, PALETTE } from "../apps/steps.js";

const SLOT = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const isStr = e => !!e && e.t === "str", isId = e => !!e && e.t === "id", isNum = e => !!e && e.t === "num";
const NUM = /^-?\d+(\.\d+)?$/;

// ── words with things in them ──────────────────────────────────────────────────────────────────────────────────────────
/** "Lost " .. count .. " times" → "Lost {count} times" · null = not something Words can show (it stays Pip). */
export function toWords(e, vars) {
    const parts = [], flat = x => { if (x.t === "bin" && x.op === "..") { flat(x.a); flat(x.b); } else parts.push(x); };
    if (!e) return null; flat(e);
    let out = "";
    for (const p of parts) {
        if (isStr(p)) { SLOT.lastIndex = 0; for (let m; (m = SLOT.exec(p.v));) if (vars.includes(m[1])) return null; out += p.v; }
        else if (isId(p) && vars.includes(p.name)) out += "{" + p.name + "}";
        else return null;
    }
    return out;
}
/** …and back. A {name} the app does not know stays plain words. */
export function toPip(text, vars) {
    const parts = []; let at = 0; SLOT.lastIndex = 0;
    const words = s => { if (s) parts.push(q(s)); };
    for (let m; (m = SLOT.exec(text));) if (vars.includes(m[1])) { words(text.slice(at, m.index)); parts.push(m[1]); at = m.index + m[0].length; }
    words(text.slice(at));
    return parts.length ? parts.join(" .. ") : '""';
}
/** What goes in a blank: a number stays a number, anything else is words. */
const value = s => (NUM.test(String(s).trim()) ? String(Number(s)) : q(String(s)));

// ── a choice ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export const OPS = [{ v: ">", label: "is more than" }, { v: "<", label: "is less than" }, { v: "==", label: "is exactly" }, { v: "~=", label: "is not" }];
/** Things about the world a choice may ask, whole. */
export const FACTS = [
    { v: "night", label: "it is night", pip: "world.time().night" },
    { v: "rain", label: "it is raining", pip: 'world.weather() == "rain"' },
    { v: "friday", label: "it is Friday", pip: "world.date().friday" },
];
/** A condition Steps can show as three taps: { what, op, val } · { fact } · null. */
export function readChoice(e, vars) {
    const f = FACTS.find(x => x.pip === pe(e)); if (f) return { what: "fact:" + f.v, op: ">", val: "3" };
    if (e.t === "bool" && e.v) return { what: vars[0] ? vars[0] : "fact:night", op: ">", val: "3", fresh: true };
    if (e.t === "bin" && OPS.some(o => o.v === e.op) && isId(e.a) && (isNum(e.b) || (isStr(e.b) && e.b.v.trim() && !NUM.test(e.b.v.trim())))) return { what: e.a.name, op: e.op, val: String(e.b.v) };
    return null;
}

// ── the things an app does, as something to pick ─────────────────────────────────────────────────────────────────────────
/** The game fills these in (index.js): lists of { v, label }. */
export const PICKS = {
    sounds: ["pick", "tick", "coin", "ping", "reward", "nope", "msg", "start"].map((v, i) => ({ v, label: ["Click", "Tick", "Coin", "Ping", "Ta-da", "Nope", "Message", "Start"][i] })),
    places: () => [{ v: "home:ima", label: "Ima's house" }],
    stations: () => [],
};
const CALLS = {
    "sound.play": { chip: "Sound", tone: "do", ask: "Which sound", list: () => PICKS.sounds },
    "map.ping": { chip: "Map", tone: "do", ask: "Which place", list: () => PICKS.places(), say: x => "show the way to " + x },
    "radio.play": { chip: "Radio", tone: "do", ask: "Which station", list: () => PICKS.stations() },
};
const labelOf = (list, v) => { const o = list.find(x => x.v === v); return o ? o.label : v; };
const call = n => (n.t === "do" && n.e.t === "sdk" ? n.e : null);
/** store.set("count", count) → "count" */
const keeps = n => { const c = call(n); return c && c.name === "store.set" && c.args.length === 2 && isStr(c.args[0]) && isId(c.args[1]) && c.args[0].v === c.args[1].name ? c.args[1].name : null; };
/** count = store.get("count", 0) → "count" */
const brings = n => (n.t === "set" && isId(n.target) && n.value.t === "sdk" && n.value.name === "store.get" && isStr(n.value.args[0]) && n.value.args[0].v === n.target.name ? n.target.name : null);
/** count = count + 2 → { name, by } */
const counts = n => (n.t === "set" && isId(n.target) && n.value.t === "bin" && n.value.op === "+" && isId(n.value.a) && n.value.a.name === n.target.name && isNum(n.value.b) ? { name: n.target.name, by: n.value.b.v } : null);

// ── what a card says: [chip, tone, text] or null (the Workshop's own) ────────────────────────────────────────────────────
function say(n, vars) {
    const c = call(n);
    if (c && CALLS[c.name] && isStr(c.args[0])) { const K = CALLS[c.name], l = labelOf(K.list(), c.args[0].v); return [K.chip, K.tone, K.say ? K.say(l) : l]; }
    if (c && c.name === "map.clear") return ["Map", "do", "take the pin off"];
    if (keeps(n)) return ["Keep", "keep", keeps(n) + ", for next time"];
    if (brings(n)) return ["Bring back", "keep", brings(n) + ", from last time"];
    const k = counts(n); if (k) return ["Count", "keep", k.name + " goes up by " + (k.by === 1 ? "one" : k.by)];
    if (n.t === "var" && isNum(n.init)) return ["Remember", "keep", n.name + ", " + n.init.v + " at first"];
    if (n.t === "screen" && n.name === "main" && !n.params.length) return ["Screen", "part", "the first thing you see"];
    if (n.t === "if") { const r = readChoice(n.arms[0].cond, vars); if (r && r.fresh) return ["If", "flow", "…"]; if (r) return ["If", "flow", choiceText(r)]; }
    if (n.t === "ui" && (n.k === "text" || n.k === "button" || n.k === "title")) {
        const w = toWords(n.args[0], vars); if (w == null) return null;
        return [n.k === "text" ? "Text" : n.k === "button" ? "Button" : "Title", "see", (w || "(no words yet)") + (n.go ? "  →  " + n.go.screen : "")];
    }
    return null;
}
export function choiceText(r) {
    if (r.what.startsWith("fact:")) return FACTS.find(f => "fact:" + f.v === r.what).label;
    return r.what + " " + OPS.find(o => o.v === r.op).label + " " + r.val;
}

// ── a card's blanks: a list of fields or null (the Workshop's own) ───────────────────────────────────────────────────────
const C = (key, label, v, options) => ({ key, label, type: "choice", options: options.some(o => o.v === v) ? options : options.concat([{ v, label: v }]), v });
function fields(m, card) {
    const n = card.node, vars = m.vars || []; if (!n) return null;
    if (card.kind === "do") {
        const c = call(n), K = c && CALLS[c.name];
        if (K && isStr(c.args[0]) && K.list().length) return [C("pick", K.ask, c.args[0].v, K.list())];
        if (keeps(n)) return [];
        return null;
    }
    if (card.kind === "set") {
        const k = counts(n); if (k) return [C("which", "Which one", k.name, vars.map(v => ({ v, label: v }))), { key: "by", label: "Goes up by", type: "num", v: String(k.by) }];
        return brings(n) ? [] : null;
    }
    if (card.kind === "var" && (isNum(n.init) || isStr(n.init))) return [{ key: "name", label: "Its name", type: "name", v: n.name }, { key: "start", label: "It starts as", type: "text", max: 200, v: String(n.init.v) }];
    if (card.kind === "if" || card.kind === "elseif") {
        const r = readChoice(card.kind === "if" ? n.arms[0].cond : n.arms[card.arm].cond, vars); if (!r) return null;
        const onVar = f => !String((f.fields.find(x => x.key === "what") || {}).v).startsWith("fact:");
        return [C("what", "The question", r.what, vars.map(v => ({ v, label: v })).concat(FACTS.map(f => ({ v: "fact:" + f.v, label: f.label })))), Object.assign(C("op", "", r.op, OPS), { when: onVar }), { key: "val", label: "", type: "text", max: 60, v: r.val, when: onVar }];
    }
    return null;
}
/** The card's line again from those blanks → a line of Pip · { error } · null (the Workshop writes it). */
function write(m, card, F) {
    const n = card.node, v = k => (F[k] ? F[k].v : undefined);
    if (card.kind === "do" && F.pick) return n.e.name + "(" + q(v("pick")) + ")";
    if ((card.kind === "do" || card.kind === "set") && (keeps(n) || brings(n))) return card.kind === "do" ? pe(n.e) : pe(n.target) + " = " + pe(n.value);
    if (card.kind === "set" && F.by) { const by = String(v("by")).trim(); if (!NUM.test(by)) return { error: "By how much? Write a number, like 1." }; return v("which") + " = " + v("which") + " + " + Number(by); }
    if (card.kind === "var" && F.start) return "var " + v("name") + " = " + (isStr(n.init) && String(v("start")) === n.init.v ? q(n.init.v) : value(v("start")));
    if ((card.kind === "if" || card.kind === "elseif") && F.what) {
        const w = v("what"), f = FACTS.find(x => "fact:" + x.v === w), head = card.kind === "if" ? "if " : "elseif ";
        if (!f && String(v("val")).trim() === "") return { error: "Write a number in the last box, like 3." };
        return head + (f ? f.pip : w + " " + v("op") + " " + value(v("val"))) + " then";
    }
    return null;
}

// ── ready-made steps for "Add a step" ────────────────────────────────────────────────────────────────────────────────────
const DO = "Make it do things";
const NEW = [
    { id: "count", group: DO, name: "Count one more", say: "A number the app remembers goes up by one", make: ["count", "0"], have: true, lines: ["$v = $v + 1"] },
    { id: "keep", group: DO, name: "Keep it for next time", say: "The number is still there when the app opens again", build: keepStep },
    { id: "ping", group: DO, name: "Show me the way", say: "Puts a place on your Map", lines: ['map.ping("home:ima")'] },
    { id: "ask", les: true, group: "Make it think", name: "If, otherwise", say: "It asks something, then says one thing or the other", lines: ["if true then", '  text "…"', "else", '  text "…"', "end"] },
    { id: "radio", group: DO, name: "Turn on the radio", say: "Your station comes on", lines: () => [`radio.play(${q((PICKS.stations()[0] || { v: "auto" }).v)})`] },
];
/** "Keep it for next time" is two lines: write the number down here, and read it back when the app opens. */
function keepStep(m, L, at, pad) {
    const name = m.vars.find(v => /^count\d*$/.test(v)) || (m.ast.decls.find(d => d.t === "var" && isNum(d.init)) || {}).name;
    if (!name) return { error: "There is nothing to keep yet. Give the app something to remember first." };
    const d = m.ast.decls.find(x => x.t === "var" && x.name === name), first = isNum(d.init) || isStr(d.init) ? pe(d.init) : "0", out = L.slice();
    out.splice(at, 0, pad + `store.set(${q(name)}, ${name})`); let ln = at + 1;
    const back = `  ${name} = store.get(${q(name)}, ${first})`, on = m.ast.decls.find(x => x.t === "on" && x.ev === "open");
    if (!on) { const pos = m.ast.decls.filter(x => x.t === "var").pop().ln; out.splice(pos > at ? pos + 1 : pos, 0, "", "on open", back, "end"); if (pos <= at) ln += 4; }
    else if (!on.body.some(s => brings(s) === name)) { out.splice(on.ln > at ? on.ln + 1 : on.ln, 0, back); if (on.ln <= at) ln++; }
    return { lines: out, ln };
}

let plugged = false;
/** Plug it into the Workshop's Steps (once). */
export function plug() {
    if (plugged) return; plugged = true;
    FRIENDLY.say = say; FRIENDLY.fields = fields; FRIENDLY.write = write; FRIENDLY.toWords = toWords; FRIENDLY.toPip = toPip; FRIENDLY.last = true;
    const at = PALETTE.findIndex(p => p.group === DO); PALETTE.splice(at, 0, ...NEW.filter(p => !PALETTE.some(x => x.id === p.id)));
}
export { keeps, brings, counts };
