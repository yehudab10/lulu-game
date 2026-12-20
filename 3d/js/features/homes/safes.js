// features/homes — 🔐 SAFES IN SOME HOUSES, AND THE HUNT FOR THE CODE (owner 2026-11-29). About one house in five has a
// small safe that fits the family (behind the dining-room picture, under the sink, behind the big books, at the bottom of
// the toy box, in Bubbe's freezer). Its code is one of the family's own facts (safes-data.js FACTS) — found in pieces:
// inside the house (the fridge door, under the phone, the homework, the mail, the album), at the door and around the
// street (safes-talk.js, stage 2), or worked out on the dial (a wrong try clicks once per digit in the right place).
// What she's found lives in 📱 💬 Messages › 🔐 Notes (a pinned row — no new app, no pop-ups).
//
// Hooks (house.js / index.js): build(rt, V, api) lays the peek + look spots and the safe; exitPay(L, home) pays what
// she walked out with (the money is hers only once she's out of the door) and says what court hears.
// Pure + seeded (the door's stable id): every screen agrees which houses have a safe and where.
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import * as H from "../../hud.js";
import { glyph } from "../../input.js";
import { tone, sfx } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { tween } from "../../core/tween.js";
import { SH, SHARED, claim, hold, drop, shareOpen, openByOther, pot } from "./safes-shared.js";
import { SAFE, NOTES, MONTHS, FACTS, PLACES, LOOKS, CLUE_TEXT, DIAL, KEEPSAKES, SAFE_CHARGE, SAFE_COURT, SAFE_DEFENSE, LEAD, WARM } from "./safes-data.js";

export const SF = { log: [], force: {}, cur: null };
const S = store("safes", { h: {}, day: { d: "", n: 0 }, off: {} });
const log = (ev, d = {}) => { SF.log.push(Object.assign({ ev }, d)); if (SF.log.length > 60) SF.log.shift(); emit("safes:" + ev, d); };

// ── seeds ────────────────────────────────────────────────────────────────
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rngOf(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const pick = (a, R = Math.random) => a[Math.floor(R() * a.length)];
const plural = n => (/(s|z|x|sh|ch)$/i.test(n) ? n + "es" : n + "s");
export function dayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
/** The real week (Sunday-based). */
export function weekNo() { return Math.floor((Date.now() + 4 * 86400000) / (7 * 86400000)); }
/** The real day as a number (local midnight to midnight). */
export function dayIdx() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
/** Cracked within the last SAFE.again real days → still empty (they restock + change the code after). */
export const emptyNow = r => !!r && r.hit != null && dayIdx() - r.hit < SAFE.again;
const people = home => (home.cast || []).filter(k => k !== "cat" && k !== "dog").length;

/** The door's own roll (pure: its stable id + how many live there). */
function rolled(home) {
    const p = Math.min(SAFE.maxChance, SAFE.chance + SAFE.perPerson * Math.max(0, people(home) - 2));
    return rngOf(hash(home.key + ":safe"))() < p;
}
const regular = h => !!h && !!h.key && !h.family && !h.special && !h.menu;
// ── never a block without one (ci/safefind): the town's doors in street order (homes' own list), in runs of ≤ block.run
//    (a gap over block.gap m starts a new run); a run where nobody rolled a safe gives one to its seeded door. The doors'
//    order + spacing are the town's data → every screen (and every lap's copy) agrees. ──
let DOORS = [], BLOCK = new Set();
/** homes/index.js: the town's doors (raw households, in street order) — on every town visit. */
export function setDoors(list) { DOORS = (list || []).filter(regular); BLOCK = blockOf(DOORS); }
export const doors = () => DOORS;
/** The runs ("block faces") of `list` → [[home…]…]. */
export function runsOf(list) {
    const B = SAFE.block, out = [];
    let run = [];
    for (const h of list) {
        const prev = run[run.length - 1];
        if (prev && (run.length >= B.run || Math.hypot(prev.ap.x - h.ap.x, prev.ap.z - h.ap.z) > B.gap)) { out.push(run); run = []; }
        run.push(h);
    }
    if (run.length) out.push(run);
    return out;
}
function blockOf(list) {
    const set = new Set();
    for (const run of runsOf(list)) {
        if (run.some(rolled)) continue;
        let best = null, bv = -1;
        for (const h of run) { const v = hash(h.key + ":block"); if (v > bv) { bv = v; best = h; } }
        if (best) set.add(best.key);
    }
    return set;
}
/** Does this door's family have a safe? → { key, cash, people } | null (pure: the door's stable id + its block). */
export function safeOf(home) {
    if (!regular(home)) return null;
    if (SF.force.all) return { key: home.key, people: people(home) };
    if (SF.force.none) return null;
    const n = people(home);
    return rolled(home) || BLOCK.has(home.key) || warmKey() === home.key ? { key: home.key, people: n } : null;
}

// ── 🌤️ the warm first time (ci/safefind): the first house she sneaks into — solo, never having found a safe — has one, with
//    the easy route (the fridge calendar's anniversary + "the safe = our anniversary" somewhere inside). Hers only (her save;
//    a 🎉 party's shared house never gets one — friends see the same safes). Once. ──
const warmKey = () => (S.warm && S.warm.key) || "";
export const isWarm = home => !!home && !!warmKey() && warmKey() === home.key && verOf(home.key) === 0;
function maybeWarm(home, V) {
    if (S.warm || (ctx.TEST && !SF.force.warm)) return;
    if (V.mode === "guest" || !regular(home) || (ctx.party && ctx.party.active)) return;
    if (Object.keys(S.h).some(k => S.h[k].seen)) { S.warm = { key: "", had: 1 }; saveSoon(); return; }      // (she's found one before)
    if (!FACTS.anniv.fits(home.cast || [])) return;                                                        // (the next house, then)
    S.warm = { key: home.key, at: Date.now() };
    saveSoon();
    log("warm", { key: home.key });
}
/** The family's facts (pure): only the ones that fit who lives there. */
export function factsOf(home) {
    const R = rngOf(hash(home.key + ":facts")), cast = home.cast || [];
    const date = () => { const d = 1 + Math.floor(R() * 28), m = 1 + Math.floor(R() * 12); return { d, m, code: String(d).padStart(2, "0") + String(m).padStart(2, "0"), label: `${d} ${MONTHS[m - 1]}` }; };
    const kidKind = cast.find(k => k === "boy" || k === "girl");
    const kid = kidKind ? ((home.names && home.names[kidKind]) || (kidKind === "boy" ? "the boy" : "the girl")) : "";
    const old = cast.includes("bubbe") || cast.includes("zeidy");
    const F = {};
    const a = date(); if (FACTS.anniv.fits(cast)) F.anniv = { code: a.code, date: a.label };
    const b = date(); if (FACTS.bday.fits(cast)) F.bday = { code: b.code, date: b.label, kid };
    let num = 101 + Math.floor(R() * 880); if (num % 10 === 0) num += 3;
    F.houseno = { code: String(num).split("").reverse().join(""), num: String(num) };
    const yr = old ? 1948 + Math.floor(R() * 32) : 1986 + Math.floor(R() * 30);
    F.year = { code: String(yr), year: String(yr), what: old ? "the year Zeidy came to America" : "the year they bought the house" };
    const ph = String(100 + Math.floor(R() * 900)); if (FACTS.phone.fits(cast)) F.phone = { code: ph, num: ph };
    return F;
}
/** Her version of this family's code (bumps when she cracks it / pushes them too hard — like the changed locks: hers). */
export const verOf = key => (S.off[key] | 0);
/** The code right now → { t (the fact), code, n }. */
export function codeOf(home) {
    const F = factsOf(home), types = Object.keys(F);
    const t = isWarm(home) && F.anniv ? "anniv" : types[(hash(home.key + ":code") + verOf(home.key)) % types.length];
    return { t, code: F[t].code, n: F[t].code.length, F };
}
/** Cash in it (seeded by the door + her version): 90–220 by how many live there. */
export function cashOf(home) {
    const C = SAFE.cash, R = rngOf(hash(home.key + ":cash:" + verOf(home.key)));
    const v = C.base + C.perPerson * Math.max(0, people(home) - 2) + (R() * 2 - 1) * C.jitter;
    return Math.round(Math.max(C.min, Math.min(C.max, v)) / 5) * 5;
}
/** Where her clue pieces are for this version: inside (two pieces from different routes + a decoy), the rest outside. */
export function planOf(home, spots) {
    const { t, F } = codeOf(home), v = verOf(home.key);
    if (isWarm(home) && t === "anniv") {          // (the warm first house: both pieces of the easy route inside)
        const inside = [];
        if (spots.includes("fridge")) inside.push({ piece: "val:anniv", spot: "fridge" });
        const w = ["phone", "mail", "album", "photo", "desk"].find(k => spots.includes(k) && textFor("which", k));
        if (w) inside.push({ piece: "which", spot: w });
        return { t, inside, outside: ["half:a", "half:b"], free: spots.filter(k => !inside.some(x => x.spot === k)), warm: true };
    }
    const R = rngOf(hash(home.key + ":clues:" + v));
    const r1 = R() < 0.5 ? ["which", "val:" + t] : ["val:" + t, "which"];
    const r2 = R() < 0.5 ? ["half:a", "half:b"] : ["half:b", "half:a"];
    const others = Object.keys(F).filter(x => x !== t);
    const decoy = others.length ? "val:" + others[Math.floor(R() * others.length)] : null;
    const want = [r1[0], r2[0]].concat(decoy ? [decoy] : []);
    const free = spots.slice();
    const inside = [];
    for (const piece of want) {
        const ok = free.filter(sp => textFor(piece, sp));
        if (!ok.length) continue;
        const sp = ok[Math.floor(R() * ok.length)];
        free.splice(free.indexOf(sp), 1);
        inside.push({ piece, spot: sp });
    }
    return { t, inside, outside: [r1[1], r2[1]], free };
}
function textFor(piece, spot) {
    if (piece === "which") return CLUE_TEXT.which[spot] || null;
    if (piece.startsWith("half:")) return CLUE_TEXT.half[piece.slice(5)][spot] || null;
    const t = piece.slice(4);
    return (CLUE_TEXT.val[t] && CLUE_TEXT.val[t][spot]) || null;
}
/** The pieces this version leaves for OUTSIDE the house (the door, snooping, the neighbours) — planOf's other halves. */
export function outsideOf(home) {
    if (isWarm(home) && codeOf(home).t === "anniv") return ["half:a", "half:b"];
    const { t } = codeOf(home), R = rngOf(hash(home.key + ":clues:" + verOf(home.key)));
    const r1 = R() < 0.5 ? ["which", "val:" + t] : ["val:" + t, "which"];
    const r2 = R() < 0.5 ? ["half:a", "half:b"] : ["half:b", "half:a"];
    return [r1[1], r2[1]];
}
/** Does she already hold `piece` (for this version of the code)? */
export function has(home, piece) {
    const r = S.h[home.key], v = verOf(home.key);
    if (!r) return false;
    if (piece === "which") return !!(r.c.which && r.c.which.v === v);
    if (piece.startsWith("half:")) { const k = piece.slice(5); return !!(r.c[k] && r.c[k].v === v); }
    return !!r.c[piece];
}
/** The words of a found piece, filled in. */
export function clueLine(home, piece, spot) { return fillText(home, textFor(piece, spot) || "", piece); }
/** Fill a line's {date} {kid} {num} {year} {d}… for this family (piece: which fact a {date} / {num} means, which half {d} is). */
export function fillText(home, s, piece = "which") {
    const { t, code, F } = codeOf(home);
    const n = code.length, ha = Math.ceil(n / 2);
    const vt = piece.startsWith("val:") ? piece.slice(4) : t;
    const f = F[vt] || {};
    return s.replace(/\{FACT\}/g, FACTS[t].name.toUpperCase()).replace(/\{fact\}/g, FACTS[t].name)
        .replace(/\{date\}/g, f.date || "").replace(/\{kid\}/g, (F.bday && F.bday.kid) || "the kid")
        .replace(/\{num\}/g, f.num || "").replace(/\{street\}/g, streetName(home)).replace(/\{year\}/g, f.year || "")
        .replace(/\{yearWhat\}/g, (F.year && F.year.what) || "").replace(/\{name\}/g, home.name || "")
        .replace(/\{d\}/g, piece === "half:a" ? code.slice(0, ha) : code.slice(ha));
}
function streetName(home) {
    const r = S.h[home.key];
    if (r && r.st) return r.st;
    try {
        const n = ctx.world && ctx.world.road && ctx.world.road.nearest(home.ap.x, home.ap.z, null, {});
        const st = n && n.street && (n.street.name || n.street.label);
        if (st) return st;
    } catch (e) { /* no road */ }
    return home.town === "midwood" ? "East 15th St" : "Forest Ave";
}

// ── her notes (📱 💬 Messages › 🔐 Notes) ───────────────────────────────────
export function rec(home) {
    let r = S.h[home.key];
    if (!r) {
        r = S.h[home.key] = { n: home.name, t: home.town, st: streetName(home), seen: 0, where: "", c: {}, at: Date.now() };
        const keys = Object.keys(S.h);
        if (keys.length > 24) { keys.sort((a, b) => S.h[a].at - S.h[b].at); delete S.h[keys[0]]; }
    }
    r.at = Date.now();
    return r;
}
/** She learned piece `piece` of this family's code (true if it's new). */
/** A reminder in her notes, in the words she found it in (never the worked-out code). */
export function note(home, text) {
    if (!text) return;
    const r = rec(home);
    r.notes = (r.notes || []).filter(n => n.s !== text).concat([{ s: String(text).slice(0, 220), at: Date.now() }]).slice(-NOTES.max);
    saveSoon();
}
export function learn(home, piece, text = null) {
    if (text) note(home, text);
    const r = rec(home), v = verOf(home.key), c = r.c;
    let fresh = false;
    if (piece === "which") { const t = codeOf(home).t; fresh = !(c.which && c.which.v === v); c.which = { v, t }; }
    else if (piece.startsWith("half:")) { const k = piece.slice(5); fresh = !(c[k] && c[k].v === v); c[k] = { v }; }
    else { fresh = !c[piece]; c[piece] = 1; }
    saveSoon();
    if (fresh) { log("clue", { key: home.key, piece }); emit("stat", { id: "safeClues", n: 1 }); }
    return fresh;
}
/** What she knows about this code → { full, digits: [d | null…], lines: [...] }. */
export function known(home) {
    const r = S.h[home.key], { t, code, n, F } = codeOf(home), v = verOf(home.key);
    const digits = new Array(n).fill(null), ha = Math.ceil(n / 2);
    const lines = [];
    if (!r) return { full: false, digits, lines, code: null };
    const c = r.c;
    const which = c.which && c.which.v === v ? c.which.t : null;
    if (c.which && c.which.v !== v) lines.push("✗ (they changed the code since)");
    if (which) lines.push("🔑 the code " + FACTS[which].note.replace("{kid}", (F.bday && F.bday.kid) || "the kid").replace("{yearWhat}", (F.year && F.year.what) || "a year"));
    for (const ft of Object.keys(F)) if (c["val:" + ft]) lines.push("• " + valLine(ft, F[ft]));
    const A = c.a && c.a.v === v, B = c.b && c.b.v === v;
    if (A) { for (let i = 0; i < ha; i++) digits[i] = code[i]; }
    if (B) { for (let i = ha; i < n; i++) digits[i] = code[i]; }
    if (A || B) lines.push("• digits: " + digits.map(d => d == null ? "_" : d).join(" "));
    const full = (which && c["val:" + which] && which === t) || (A && B);
    if (full) for (let i = 0; i < n; i++) digits[i] = code[i];
    return { full: !!full, digits, lines, code: full ? code : null };
}
function valLine(ft, f) {
    if (ft === "anniv") return `anniversary: ${f.date}`;
    if (ft === "bday") return `${f.kid}'s birthday: ${f.date}`;
    if (ft === "houseno") return `house number: ${f.num}`;
    if (ft === "year") return `${f.what}: ${f.year}`;
    if (ft === "phone") return `Bubbe's old number ends …${f.num}`;
    return "";
}
function notesHtml() {
    const keys = Object.keys(S.h).filter(k => S.h[k].seen || (S.h[k].notes || []).length).sort((a, b) => S.h[b].at - S.h[a].at);
    if (!keys.length) return `<div class="ph-empty">Nothing yet. Some houses have a safe… 🤫</div>`;
    return keys.map(k => {
        const r = S.h[k];
        const head = `<b>🏠 The ${esc(plural(r.n))}</b> <small>· ${esc(r.st || "")}, ${r.t === "midwood" ? "Midwood" : "Lakewood"}</small>`;
        const where = r.seen && PLACES[r.where] ? `<div>🔐 ${esc(PLACES[r.where].note)}</div>` : "";
        const notes = (r.notes || []).map(n => `<div>• ${esc(n.s)}</div>`).join("");
        return `<div class="ph-note" data-k="${esc(k)}">${head}${where}${notes}</div>`;
    }).join("");
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** A household the notes can compute from (the town's live one, else a stand-in from the note — the facts need the cast). */
function homeFor(key, r) {
    try { const h = ctx.homes && ctx.homes.debug && ctx.homes.debug.byId ? ctx.homes.debug.byId(key) : null; if (h) return h; } catch (e) { /* */ }
    return r && r.cast ? { key, name: r.n, town: r.t, cast: r.cast, names: r.names || {}, ap: { x: 0, z: 0 } } : null;
}

// ── 🔎 leads (ci/safefind): where's the nearest house with a safe? ──────────
/** Who in a family brags about the safe ("Mrs. Katz"). */
function bragger(home) {
    const k = ["mom", "dad", "bubbe", "zeidy", "boy", "girl"].find(x => (home.cast || []).includes(x));
    return (LEAD.who[k] || "the whole family").replace("{name}", home.name || "");
}
/** Fill a lead line for safe house `to` (heard at `from`). */
export function leadText(s, to, from = null) {
    const F = factsOf(to);
    return s.replace(/\{name\}s\b/g, plural(to.name || "")).replace(/\{name\}/g, to.name || "").replace(/\{num\}/g, (F.houseno && F.houseno.num) || "").replace(/\{street\}/g, streetName(to))
        .replace(/\{who\}/g, bragger(to)).replace(/\{from\}s\b/g, plural((from && from.name) || "neighbour")).replace(/\{from\}/g, (from && from.name) || "neighbour");
}
/** The nearest house with a safe she could still crack (not this one, not emptied lately) → { home, say, note } | null. */
export function leadFor(from, { r = 1e9, list = null } = {}) {
    let best = null, bd = r;
    for (const h of list || DOORS) {
        if (h.key === from.key || !safeOf(h) || emptyNow(S.h[h.key])) continue;
        const d = Math.hypot(h.ap.x - from.ap.x, h.ap.z - from.ap.z);
        if (d < bd) { bd = d; best = h; }
    }
    if (!best) return null;
    const R = rngOf(hash(from.key + ">" + best.key));
    return { home: best, d: bd, say: leadText(pick(LEAD.say, R), best, from), note: leadText(LEAD.note, best, from) };
}
/** A lead lands in her 📱 Notes (a reminder under that family — never the code). */
export function giveLead(home, text) {
    const r = rec(home);
    r.cast = r.cast || (home.cast || []).slice(); r.names = r.names || Object.assign({}, home.names || {});
    r.lead = 1;
    note(home, text);
    log("lead", { key: home.key });
}

// ── the house (house.js calls build(rt, V, api)) ─────────────────────────
/**
 * api: { surf, rooms, noise(r), D, W }  — lays the peek spot (every house: one, seeded), two or three look spots, the safe.
 */
export function build(rt, V, api) {
    maybeWarm(V.home, V);
    const home = V.home, sf = safeOf(home);
    const { surf, D } = api;
    const room = t => V.rooms.find(r => r.type === t);
    const bz = -D / 2;
    // where a peek could be in this house
    // (a piece can stand on any wall now — homes/layout.js: "in front of it" follows the way it faces)
    const fr = (p, d, sd = 0) => { const ry = p.ry || 0; return { x: p.x + Math.sin(ry) * d + Math.cos(ry) * sd, z: p.z + Math.cos(ry) * d - Math.sin(ry) * sd }; };
    const places = {};
    if (room("dining")) places.picture = { x: room("dining").cx - 1.2, z: bz + 0.75, safe: { x: room("dining").cx - 1.2, y: 1.45, z: bz + 0.12, ry: 0 } };
    if (surf.souvenir) { const s0 = surf.souvenir, b = s0.at ? Object.assign({ ry: s0.ry }, s0.at) : { x: s0.x, z: bz + 0.21, ry: 0 }, pk = fr(s0, 0.15), sa = fr(b, 0.07, -0.2);
        places.bookcase = { x: pk.x, z: pk.z, safe: { x: sa.x, y: 0.95, z: sa.z, ry: b.ry || 0 } }; }
    if (surf.sink) places.sink = { x: surf.sink.x, z: surf.sink.z + 0.75, safe: { x: surf.sink.x, y: 0.22, z: surf.sink.z + 0.05, ry: 0 } };
    if (surf.toybox) { const pk = fr(surf.toybox, 0.65); places.toybox = { x: pk.x, z: pk.z, safe: { x: surf.toybox.x, y: 0.62, z: surf.toybox.z, ry: surf.toybox.ry || 0 } }; }
    if (surf.fridge && (home.cast || []).includes("bubbe")) places.freezer = { x: surf.fridge.x - 0.1, z: surf.fridge.z + 0.1, safe: { x: surf.fridge.x, y: 1.25, z: bz + 0.55, ry: 0 } };
    const pk = Object.keys(places);
    if (!pk.length) return;
    const R = rngOf(hash(home.key + ":place"));
    const where = SF.force.where && places[SF.force.where] ? SF.force.where : pk[Math.floor(R() * pk.length)];
    const P0 = places[where];
    // where she could look for things
    const looks = {};
    if (surf.fridge) looks.fridge = { x: surf.fridge.x - 0.55, z: surf.fridge.z + 0.3 };
    if (V.phone) looks.phone = { x: V.phone.x + 0.35, z: V.phone.z + 0.15 };
    if (surf.desk) looks.desk = surf.desk.ry != null ? fr(surf.desk, 0.55, 0.35) : { x: surf.desk.x - 0.55, z: surf.desk.z + 0.35 };
    if (surf.counter) looks.mail = { x: surf.counter.x - 0.3, z: surf.counter.z + 0.8 };
    if (surf.dsouvenir || (surf.souvenir && where !== "bookcase")) { const s = surf.dsouvenir || surf.souvenir; looks.album = { x: s.x - 0.6, z: s.z + 0.2 }; }
    if (room("dining") && where !== "picture") looks.photo = { x: room("dining").cx - 1.2, z: bz + 0.75 };
    const st = SF.cur = { home, sf, where, place: P0, rt, V, api, open: false, cash: 0, cracked: false, tries: [], obj: null, door: null, dial: null, found: [] };
    V.safe = st;
    // ── the peek (every house has one — only some have a safe behind it) ──
    const pl = PLACES[where];
    const seen = sf && S.h[home.key] && S.h[home.key].seen;
    const peek = freeSpot(rt, P0.x, P0.z);
    rt.hot({ id: "safe_peek", x: peek.x, z: peek.z, r: 1.05, label: () => st.obj ? safeLabel(st) : pl.peek,
        action: r2 => st.obj ? openDial(r2, st) : doPeek(r2, st) });
    if (sf && seen) showSafe(st);
    if (sf && !seen && isWarm(home)) rt.wait(WARM.wait).then(() => { if (!rt.disposed && !rt.leaving) rt.bubble(WARM.line, rt.lulu.obj, 3.4); });
    // ── the looks: two in a house without a safe (just the family's life), three with one (two pieces + a decoy) ──
    const lk = Object.keys(looks);
    const plan = sf ? planOf(home, lk) : null;
    st.plan = plan;
    const chosen = plan ? plan.inside.map(x => x.spot) : [];
    for (const k of lk) if (chosen.length < (sf ? 3 : 2) && !chosen.includes(k) && R() < 0.6) chosen.push(k);
    for (const k of chosen) {
        const at = freeSpot(rt, looks[k].x, looks[k].z);
        const piece = plan ? (plan.inside.find(x => x.spot === k) || {}).piece : null;
        rt.hot({ id: "look_" + k, x: at.x, z: at.z, r: 1.0, label: LOOKS[k].label, action: r2 => doLook(r2, st, k, piece) });
    }
    // what she'd have found here (tests + the notes' "inside" list)
    st.looks = chosen.map(k => ({ spot: k, piece: plan ? (plan.inside.find(x => x.spot === k) || {}).piece || null : null }));
}
/** Nudge a hotspot clear of the room's others (≥ 0.9 m) along x. */
function freeSpot(rt, x, z) {
    // (clear of every other ✋ AND on free floor she can stand on — never inside furniture / a wall; QA 2026-11-29)
    const floor = (px, pz) => (ctx.usables && ctx.usables.floorOk ? ctx.usables.floorOk(rt, px, pz) : true);
    const clear = (px, pz) => !rt.hots.some(h => !h.track && Math.hypot(h.x - px, h.z - pz) < 0.9) && floor(px, pz);
    for (const dz of [0, 0.4, 0.8]) for (const dx of [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) if (clear(x + dx, z + dz)) return { x: x + dx, z: z + dz };
    for (const dx of [0, 0.5, -0.5]) if (floor(x + dx, z + 0.4)) return { x: x + dx, z: z + 0.4 };
    return { x, z: z + 0.4 };
}
function safeLabel(st) {
    const r = S.h[st.home.key];
    if (st.open && st.cracked) return "🔐 The open safe";
    if (st.other) return "🔐 The safe (open… and EMPTY — someone beat you to it)";
    if (r && emptyNow(r)) return "🔐 The safe (empty — for now)";
    if (st.open) return "🔐 The safe (open)";
    if (st.V.mode === "guest") return "🔐 The safe (not with them RIGHT THERE)";
    return "🔐 Try the safe";
}

async function doPeek(rt, st) {
    const pl = PLACES[st.where];
    await rt.wait(0.6);
    st.api.noise(SAFE.lookNoise);
    if (!st.sf) {
        // (every empty peek is a breadcrumb: the nearest house that HAS one, in her bubble + a lead in 📱 Notes — ci/safefind)
        const L = leadFor(st.home);
        rt.bubble(pick(pl.empty) + (L ? " " + L.say : ""), rt.lulu.obj, L ? 4.4 : 2.6);
        if (L) giveLead(L.home, L.note);
        log("peek", { key: st.home.key, safe: false, lead: L ? L.home.key : null, say: L ? L.say : null });
        return;
    }
    rt.bubble(pl.line, rt.lulu.obj, 2.8);
    const r = rec(st.home);
    const first = !r.seen;
    r.seen = 1; r.where = st.where; r.cast = (st.home.cast || []).slice(); r.names = Object.assign({}, st.home.names || {});
    saveSoon();
    showSafe(st);
    tone(660, 0.1, "triangle", 0.08); tone(880, 0.14, "triangle", 0.08, 0, 0.12);
    log("found", { key: st.home.key, where: st.where, first });
    if (first) emit("stat", { id: "safesFound", n: 1 });
}
async function doLook(rt, st, spot, piece) {
    rt.luluPose = { sit: false };
    await rt.wait(SAFE.lookTime);
    if (rt.disposed) return;
    st.api.noise(SAFE.lookNoise);
    if (!piece || !st.sf) { rt.bubble(pick(LOOKS[spot].flavor), rt.lulu.obj, 2.8); log("look", { key: st.home.key, spot, piece: null }); return; }
    const line = clueLine(st.home, piece, spot);
    rt.bubble(line, rt.lulu.obj, 3.6);
    // (a clue means something only once she knows there's a safe — but she remembers it either way: notes are per house)
    const r = rec(st.home); r.cast = (st.home.cast || []).slice(); r.names = Object.assign({}, st.home.names || {});
    const fresh = learn(st.home, piece, line);
    st.found.push(piece);
    log("look", { key: st.home.key, spot, piece, fresh });
    if (fresh) { tone(990, 0.06, "sine", 0.05); tone(1320, 0.08, "sine", 0.05, 0, 0.08); }
    if (st.obj) st.hot && (st.hot.label = safeLabel(st));
}

// ── the safe itself ──────────────────────────────────────────────────────
function showSafe(st) {
    if (st.obj) return;
    const s = st.place.safe;
    const k = new Kit();
    k.box(0.46, 0.44, 0.36, "#4E5258", 0, 0.22, 0, { m: "shiny" });
    k.box(0.5, 0.04, 0.38, "#3A3D42", 0, 0.02, 0);
    const doorK = new Kit();
    doorK.box(0.38, 0.36, 0.04, "#62676E", 0.19, 0, 0, { m: "shiny" });
    doorK.cyl(0.055, 0.055, 0.03, "#D4AF37", 0.26, 0.04, 0.03, { rx: Math.PI / 2, m: "shiny" });
    doorK.box(0.02, 0.07, 0.02, "#212121", 0.26, 0.04, 0.05);
    doorK.box(0.12, 0.025, 0.03, "#B0BEC5", 0.1, -0.08, 0.035, { m: "shiny" });
    k.child(doorK, { door: true });
    const o = k.build("Safe");
    o.position.set(s.x, s.y - 0.22, s.z);
    o.rotation.y = s.ry || 0;
    st.rt.add(o);
    st.obj = o;
    st.door = o.children.find(c => c.userData && c.userData.door) || null;
    if (st.door) st.door.position.set(-0.19, 0.22, 0.2);
    const r = S.h[st.home.key];
    if (r && emptyNow(r)) { st.open = true; if (st.door) st.door.rotation.y = -1.9; }
    else if (openByOther(st.home)) { st.open = true; st.other = true; if (st.door) st.door.rotation.y = -1.9; }
}

/** The dial: a small card (keypad · TRY · leave) — touch, keys, pad. Residents keep living while she turns it. */
async function openDial(rt, st) {
    const r = S.h[st.home.key], home = st.home;
    if (st.other) { rt.bubble("*peers in* …EMPTY. Somebody beat her to it. Today of all days.", rt.lulu.obj, 2.8); return; }
    if (st.open) { rt.bubble(st.cash ? "*the cash is already in her pocket* …let's not push it." : pick(KEEPSAKES).replace(/^/, "Just "), rt.lulu.obj, 2.6); return; }
    if (r && emptyNow(r)) { rt.bubble(DIAL.hit, rt.lulu.obj, 2.8); return; }
    if (st.V.mode === "guest") { rt.bubble("…not with them RIGHT THERE. Later. Maybe.", rt.lulu.obj, 2.4); return; }
    if ((dayCount() >= SAFE.dayCap || S.day.cash >= SAFE.dayCash) && !SF.force.noCap) { rt.bubble(DIAL.capped, rt.lulu.obj, 3); log("capped", { key: home.key }); return; }
    // (🌍 one cracker at a time: someone else at this very safe → wait your turn)
    if (!(await claim(home.key))) { rt.bubble("…someone's already at this safe. 👀 Not now.", rt.lulu.obj, 2.6); return; }
    const { code, n } = codeOf(home);
    const D = st.dial = { entry: "", n, code, busy: 0, done: false, ok: false };
    const card = H.showScreen(dialHtml(st), [{ label: `Leave it ${glyph("back")}`, cls: "secondary", action: () => { D.done = true; } }], { onBack: () => { D.done = true; }, cls: "safe-card", focus: 0 });
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "TRY"];
    const pad = card.querySelector(".sd-pad");
    for (const kk of keys) {
        const b = document.createElement("button");
        b.className = "btn sd-k" + (kk === "TRY" ? " primary" : "");
        b.textContent = kk;
        b.addEventListener("click", () => press(st, kk));
        pad.appendChild(b);
    }
    const onKey = e => { if (/^[0-9]$/.test(e.key)) { press(st, e.key); e.preventDefault(); } else if (e.key === "Backspace") { press(st, "⌫"); e.preventDefault(); } else if (e.key === "Enter") { press(st, "TRY"); e.preventDefault(); } };
    window.addEventListener("keydown", onKey, true);
    paintDial(st);
    log("dial", { key: home.key });
    await rt.runMode({
        update(r2, dt, P) {
            hold(dt);
            if (D.busy > 0) D.busy -= dt;
            if (!H.screenOpen() || !H.screenCard().querySelector(".sd")) D.done = true;
            else if (!D.busy) H.menuInput(P);
            if (st.V.spotted || r2.leaving) D.done = true;
            return D.done;
        },
    });
    window.removeEventListener("keydown", onKey, true);
    drop();
    if (H.screenOpen() && H.screenCard().querySelector(".sd")) H.hideScreen();
    st.dial = null;
    if (D.ok) opened(rt, st);
}
const dialHtml = st => {
    const r = S.h[st.home.key], notes = NOTES.on && r ? (r.notes || []) : [];
    return `<div class="sd"><div class="sd-head">🔐 The ${esc(plural(st.home.name))}' safe</div>
  <div class="sd-show"></div><div class="sd-notes">${notes.length ? notes.map(n => `<div>• ${esc(n.s)}</div>`).join("") : NOTES.on ? "<div>📒 No notes on this one… yet.</div>" : ""}</div>
  <div class="sd-tries"></div><div class="sd-pad"></div></div>`;
};
function paintDial(st) {
    const D = st.dial;
    if (!D || !H.screenOpen()) return;
    const c = H.screenCard();
    const show = c.querySelector(".sd-show"), tries = c.querySelector(".sd-tries");
    const shown = [];
    for (let i = 0; i < D.n; i++) shown.push(D.entry[i] != null ? D.entry[i] : "_");
    if (show) show.textContent = shown.join(" ");
    if (tries) tries.innerHTML = st.tries.slice(-4).map(t => `<span>${esc(t.s)} ${"●".repeat(t.k)}${"○".repeat(D.n - t.k)}</span>`).join("");
}
function press(st, k) {
    const D = st.dial;
    if (!D || D.done || D.busy > 0) return;
    if (k === "⌫") { D.entry = D.entry.slice(0, -1); tone(500, 0.03, "square", 0.03); }
    else if (k === "TRY") { if (D.entry.length === D.n) tryCode(st, D.entry); else tone(200, 0.06, "square", 0.04); }
    else if (D.entry.length < D.n) { D.entry += k; tone(700 + (+k) * 30, 0.03, "square", 0.03); }
    paintDial(st);
}
/** One turn of the dial: right → open; wrong → it clicks once per digit in the right place, and CLUNKs. */
export function tryCode(st, s) {
    const D = st.dial || { n: s.length, code: codeOf(st.home).code };
    const code = D.code;
    if (s === code) {
        D.ok = true; D.done = true;
        st.tries.push({ s, k: s.length });
        log("try", { key: st.home.key, ok: true, n: st.tries.length });
        return true;
    }
    let k = 0;
    for (let i = 0; i < code.length; i++) if (s[i] === code[i]) k++;
    st.tries.push({ s, k });
    D.entry = "";
    D.busy = SAFE.tryTime;
    for (let i = 0; i < k; i++) tone(1500, 0.025, "square", 0.05, 0, 0.12 + i * 0.11);
    tone(95, 0.18, "square", 0.12, 70);
    st.api.noise(SAFE.tryNoise);
    try { st.rt.bubble(pick(DIAL.wrong), st.rt.lulu.obj, 1.0); } catch (e) { /* */ }
    log("try", { key: st.home.key, ok: false, k, n: st.tries.length });
    emit("stat", { id: "safeTries", n: 1 });
    return false;
}
function dayCount() { if (S.day.d !== dayKey()) S.day = { d: dayKey(), n: 0, cash: 0 }; S.day.cash = S.day.cash | 0; return S.day.n; }
function opened(rt, st) {
    const home = st.home;
    st.open = true; st.cracked = true;
    dayCount();
    st.cash = Math.max(SF.force.noCap ? cashOf(home) : 0, Math.min(cashOf(home), SAFE.dayCash - S.day.cash));      // (≤ SAFE.dayCash a real day)
    S.day.n++; S.day.cash += st.cash;
    const r = rec(home); r.hit = dayIdx(); r.seen = 1; r.where = st.where;
    S.off[home.key] = verOf(home.key) + 1;           // (they'll change it — for her, like the locks)
    saveSoon();
    sfx.coin && sfx.coin();
    tone(523, 0.1, "triangle", 0.1); tone(659, 0.1, "triangle", 0.1, 0, 0.1); tone(784, 0.18, "triangle", 0.1, 0, 0.2);
    if (st.door) { if (ctx.anim && ctx.anim.hinge) ctx.anim.hinge(st.door, "y", -1.9, { dur: 0.7, ease: "back", key: "door" }); else tween(st.door, { "rotation.y": -1.9 }, { dur: 0.7, ease: "back", key: "door" }); }
    // the cash (a fat envelope) + the personal things she can't take
    const k = new Kit();
    k.box(0.22, 0.05, 0.12, "#81C784", 0, 0, 0); k.box(0.22, 0.05, 0.12, "#66BB6A", 0.01, 0.05, 0.005); k.box(0.24, 0.012, 0.13, "#FFF59D", 0, 0.026, 0);
    const cashO = k.build("SafeCash"); cashO.position.set(0, 0.07, 0.02); if (st.obj) st.obj.add(cashO);
    st.cashObj = cashO;
    const R = rngOf(hash(home.key + ":keep:" + verOf(home.key)));
    const keep = [pick(KEEPSAKES, R), pick(KEEPSAKES, R)].filter((x, i, a) => a.indexOf(x) === i);
    rt.bubble(pick(DIAL.open), rt.lulu.obj, 1.6);
    rt.timers.push({ once: true, t: 1.7, gate: false, fn: () => { if (!rt.disposed) rt.bubble(`💰 ${st.cash} in an envelope… and ${keep.join(", and ")}. She leaves those. Obviously.`, rt.lulu.obj, 4.2); } });
    rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { if (st.cashObj) { st.cashObj.removeFromParent(); st.cashObj = null; } } });
    try { shareOpen(home); } catch (e) { console.error("[safes] share", e); }
    log("open", { key: home.key, cash: st.cash, tries: st.tries.length });
    emit("stat", { id: "safesCracked", n: 1 });
}
/** The house is closing (house.js dispose): what the visit carries out. */
export function leave(V) {
    const st = V && V.safe;
    if (SF.cur === st) SF.cur = null;
    if (!st) return null;
    return { key: st.home.key, cracked: !!st.cracked, cash: st.cash | 0, where: st.where };
}
/** Back on the street (index.js backOutside): the money is hers now; court hears SAFE-CRACKING if they call it in. */
export function exitPay(L) {
    const s = L && L.safe;
    if (!s || !s.cracked || !(s.cash > 0)) return 0;
    let pay = s.cash;
    try { pay = pot(s.key, pay); } catch (e) { /* solo */ }
    addCoins(pay, "safe");
    sfx.coin && sfx.coin();
    H.toast(`💰 +${pay} — the ${plural(L.name || "family")}' safe`, "gold", { key: "safes:pay" });
    log("paid", { key: s.key, cash: pay });
    emit("stat", { id: "safeCash", n: pay });
    return pay;
}

// the room's note ran out while she's IN that house: the family finds it open and shuts it (never a silent reset)
SH.onShut = (key, line) => {
    const st = SF.cur;
    if (!st || st.home.key !== key || !st.obj || st.rt.disposed) return;
    const who = st.V.res.find(r => r.K && r.K.adult) || null;
    st.rt.bubble(line, who ? who.p.obj : st.obj, 3.2);
    if (st.door) tween(st.door, { "rotation.y": 0 }, { dur: 0.6, ease: "out", key: "door" });     // (absolute: a safe shown already open was SET open — anim.hinge would take that as its rest)
    st.open = false; st.other = false;
};

// ── boot: court + the notes ───────────────────────────────────────────────
on("boot", () => {
    import("../law/data.js").then(L => {
        const at = (list, key) => Math.max(0, list.findIndex(d => d.key === key));
        if (!L.CHARGE_DIALOGUE.some(d => d.key === SAFE_COURT.key)) L.CHARGE_DIALOGUE.splice(at(L.CHARGE_DIALOGUE, "BURGLARY"), 0, SAFE_COURT);
        if (!L.CHARGE_DEFENSE.some(d => d.key === SAFE_DEFENSE.key)) L.CHARGE_DEFENSE.splice(at(L.CHARGE_DEFENSE, "BURGLARY"), 0, SAFE_DEFENSE);
        if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[SAFE_CHARGE] == null) L.CHARGE_WEIGHT[SAFE_CHARGE] = 3;
    }).catch(() => { /* no law */ });
    try {
        if (ctx.phone && ctx.phone.addPin) ctx.phone.addPin({ id: "safes", order: 60, visible: () => NOTES.on && Object.values(S.h).some(r => r.seen || (r.notes || []).length),
            row: () => { const n = Object.values(S.h).filter(r => r.seen || (r.notes || []).length).length; return { icon: "🔐", color: "#6D4C41", title: "Notes", sub: `${n} house${n === 1 ? "" : "s"}` }; },
            render(el) { el.innerHTML = `<div class="ph-notes">${notesHtml()}</div>`; } });
    } catch (e) { console.warn("[safes] notes", e); }
});

// ── styles ─────────────────────────────────────────────────────────────────
const st0 = document.createElement("style");
st0.textContent = `.safe-card .sd{text-align:center}.safe-card .sd-head{font-weight:800;margin-bottom:6px}
.safe-card .sd-show{font:800 34px/1.1 ui-monospace,monospace;letter-spacing:6px;margin:4px 0 6px;color:#4E342E}
.safe-card .sd-notes{font-size:13px;opacity:.85;max-height:84px;overflow:auto;text-align:left;margin:0 auto 6px;max-width:320px}
.safe-card .sd-tries{font:600 13px ui-monospace,monospace;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;min-height:18px;margin-bottom:6px}
.safe-card .sd-pad{display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin-bottom:6px}
.safe-card .sd-k{min-width:0;padding:8px 0;font-size:20px}
@media (max-height:520px){.safe-card .sd-head{margin-bottom:2px}.safe-card .sd-show{font-size:24px;line-height:28px;min-height:28px;margin:0 0 4px}
.safe-card .sd-notes{max-height:44px;font-size:12px;margin-bottom:2px}.safe-card .sd-tries{min-height:14px;margin-bottom:2px;font-size:12px}
.safe-card .sd-pad{grid-template-columns:repeat(6,52px);gap:4px;margin-bottom:2px}.safe-card .sd-k{padding:5px 0;font-size:17px}}
.ph-notes .ph-note{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.1);font-size:13px;line-height:1.35}
.ph-notes .ph-note b{font-size:14px}`;
document.head.appendChild(st0);

/** API for tests + other features. */
export const SAFES = { S, SF, SH, shared: SHARED, setDoors, doors, runsOf, leadFor, giveLead, leadText, isWarm, outsideOf, has, fillText, safeOf, factsOf, codeOf, cashOf, planOf, known, learn, clueLine, verOf, weekNo, dayIdx, emptyNow, note, tryCode, dayCount: () => dayCount(), store: S };
