// features/computer/evidence.js — 🧾 WHAT A COMPUTER KEEPS, and the raid's whole story in numbers (roadmap 93 d; pure: node tests import it; no ctx, no page).
//
//   EVIDENCE   short notes about things she DID ("a city box that went beep"), each with a weight. Never anything she typed, made, or keeps in an app.
//              It fades: whole for half of ET.fade played days, then less and less, then gone.
//   THE CASE   0 nobody cares → 1 "two men asked me which floor" → 2 the flower van down the block → 3 a letter with a morning in it → the raid
//              Before the letter a computer with little in it makes them lose interest. After it they come, for however little there is.
//   AFTERWARDS a box in Evidence, and NO CLOCK on it (the owner, 2026-12-23: "if there's actual ways for her to get it back then let that be the way"): it stays there till she gets it.
//              The evidence room always works and costs nothing (raidrooms.js: the form, the stamp, the shelf); a lawyer, cookies for the clerk, or walking out with it are the others.
// THE CLOCK is hers: P.t = seconds she has PLAYED (raid.js adds them; a night she sleeps counts as the night). Real days never count.
export const DAY = 1800;                    // a played day: the game's own (core/daytime.js › DAY_S, 30 minutes)
export const ET = {
    max: 12, fade: 10, line: 6,             // notes kept · days a note lasts · under this nobody is interested
    gap: 5,                                 // days between two raids, and between a raid and the Bureau's own knock (they have one van)
    step: 1,                                // days from one warning to the next
    come: 0.3, morning: [5, 12],            // the letter → at the earliest (days) · between these hours ("there was traffic")
    old: 4,                                 // days they keep coming to a door nobody opens; then the case is old
    wipe: { keep: 0.5, bad: [0.25, 0.4, 0.55, 0.7], heavy: 2 },        // half of it goes; a file hides the more often the more she wipes, and weighs double
    getzel: { bad: 0.25, cut: 0.4 },        // he holds the box for a night: he may talk · else what they find weighs this much less
    decoy: { latke: 0.7, babka: 0.35, more: 2, cut: 0.6 },             // an old Latke fools them, a babka box with keys drawn on it, less often
    lawyer: 0.5,                            // how much of a lawyer's skill comes off the size of the case
};
/** What a case of this size costs, once she has "come quietly". pct of pocket + bank, never more than she has. */
export const BILLS = [
    { from: 0, id: "none", pct: 0, min: 0, max: 0, hold: false, stay: 0 },
    { from: 6, id: "small", pct: 0.08, min: 60, max: 500, hold: false, stay: 0 },
    { from: 11, id: "middle", pct: 0.13, min: 120, max: 1000, hold: true, stay: 0 },
    { from: 17, id: "big", pct: 0.18, min: 200, max: 1500, hold: true, stay: 40 },
];
export const FED_FROM = 24;                 // this big AND two notes a federal judge would read → Shlufy Pines, if it is there
export const WAYS = { lawyer: 1.4, clerk: { p: [0.7, 0.55, 0.4], base: 60, per: 5 }, floor: 90, grab: 0.75 };          // the lawyer's own fee × · the clerk who looks away: less likely each time it went wrong · Getzel's floor model · walking out with it unseen

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), str = (v, n) => String(v == null ? "" : v).replace(/[<>&"]/g, "").slice(0, n);
/** Dice that don't change when she reloads: the n-th throw of this save. */
export function dice(P) { let x = ((P.seed | 0) ^ Math.imul(P.n = (P.n | 0) + 1, 0x9E3779B1)) >>> 0; x = Math.imul(x ^ (x >>> 15), 0x85EBCA6B) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }

export const blank = (seed = 1) => ({ v: 1, t: 0, seed: seed | 0, n: 0, items: [], stage: 0, at: 0, last: -1e9, wiped: 0, held: "", decoy: "", box: null, floor: false, raids: 0, told: 0, asks: 0, askAt: 0, word: "", asked: false, wait: 0, gigs: { at: -1e9, k: 0, plays: 0 } });
/** Any save → one that holds. */
export function sane(s, seed = 1) {
    const b = blank(seed), o = s && typeof s === "object" && !Array.isArray(s) ? s : {};
    b.t = Math.max(0, num(o.t)); b.seed = num(o.seed, b.seed) | 0; b.n = Math.max(0, num(o.n) | 0); b.last = num(o.last, -1e9); b.at = clamp(num(o.at), 0, b.t); if (b.last > b.t) b.last = b.t;
    b.items = (Array.isArray(o.items) ? o.items : []).filter(i => i && typeof i === "object" && i.what).slice(-ET.max).map(i => ({ what: str(i.what, 60), w: clamp(num(i.w, 1), 0, 12), t: clamp(num(i.t), 0, b.t), fed: !!i.fed, by: str(i.by, 16), hid: !!i.hid }));
    b.stage = [0, 1, 2, 3].includes(o.stage) ? o.stage : 0; b.wiped = Math.max(0, num(o.wiped) | 0); b.held = o.held === "yes" || o.held === "told" ? o.held : ""; b.decoy = o.decoy === "latke" || o.decoy === "babka" ? o.decoy : "";
    b.floor = !!o.floor; b.raids = Math.max(0, num(o.raids) | 0); b.told = o.told ? 1 : 0; b.asks = Math.max(0, num(o.asks) | 0); b.askAt = clamp(num(o.askAt), 0, b.t); b.wait = clamp(num(o.wait), 0, b.t + DAY); b.asked = !!o.asked; b.word = o.word === "ask" || o.word === "said" ? o.word : "";
    if (o.box && typeof o.box === "object" && !Array.isArray(o.box)) b.box = { ids: (Array.isArray(o.box.ids) ? o.box.ids : []).filter(x => typeof x === "string").slice(0, 8), phone: o.box.phone !== false, size: clamp(num(o.box.size), 0, 200), step: [0, 1, 2].includes(o.box.step) ? o.box.step : 0, tries: clamp(num(o.box.tries) | 0, 0, 99) };          // (a box from the day it had a clock: the clock is dropped)
    const g = o.gigs && typeof o.gigs === "object" ? o.gigs : {}; b.gigs = { at: Math.min(b.t, num(g.at, -1e9)), k: Math.max(0, num(g.k)), plays: Math.max(0, num(g.plays) | 0) };
    return b;
}

// ── the notes ──
/** What one note weighs now: whole for half its life, then less and less. */
export const weigh = (P, i) => { const d = (P.t - i.t) / DAY; return d >= ET.fade ? 0 : i.w * Math.min(1, (ET.fade - d) / (ET.fade / 2)); };
export const size = P => P.items.reduce((n, i) => n + weigh(P, i), 0);
export const feds = P => P.items.filter(i => i.fed && weigh(P, i) > 0).length;
/** One more. The same thing again weighs half as much again, not twice. o: { what, weight 1…4, fed, by } → bool */
export function add(P, o) {
    if (!o || typeof o !== "object") return false; const what = str(o.what, 60).trim(); if (!what) return false; const w = clamp(num(o.weight, 1), 0.5, 4), had = P.items.find(i => i.what === what && weigh(P, i) > 0);
    if (had) { had.w = Math.min(8, weigh(P, had) + w * 0.5); had.t = P.t; had.fed = had.fed || !!o.fed; return true; }
    P.items.push({ what, w, t: P.t, fed: !!o.fed, by: str(o.by, 16), hid: false }); if (P.items.length > ET.max) P.items.splice(P.items.indexOf(P.items.slice().sort((a, b) => weigh(P, a) - weigh(P, b))[0]), 1); return true;
}
export function fade(P) { const n = P.items.length; P.items = P.items.filter(i => weigh(P, i) > 0.05); return n - P.items.length; }
/** She answered for it in a court already: what that feature wrote weighs half. */
export function answered(P, by) { for (const i of P.items) if (!by || i.by === by) i.w *= 0.5; }

// ── the case ──
/** o: { quiet: nothing may move now (Shabbos, abroad, a party…), theirs: the Bureau is busy with its own case } → "" | "word" | "van" | "letter" | "cold" (they lost interest) | "old" (nobody was ever home) */
export function roll(P, o = {}) {
    fade(P); if (o.quiet) return ""; const n = size(P), since = (P.t - P.at) / DAY, go = (s, ev) => { P.stage = s; P.at = P.t; return ev; };
    if (P.stage === 0) return n >= ET.line && !P.box && !o.theirs && P.t - P.last >= ET.gap * DAY ? go(1, "word") : "";
    if (P.stage < 3 && n < ET.line) { shut(P); return "cold"; }
    if (P.stage === 1) return since >= ET.step ? go(2, "van") : "";
    if (P.stage === 2) return since >= ET.step ? go(3, "letter") : "";
    if (since >= ET.old) { for (const i of P.items) i.w *= 0.5; shut(P); return "old"; }
    return "";
}
/** The case is closed (whatever it ended with). */
export function shut(P) { P.stage = 0; P.at = P.t; P.wiped = 0; P.held = ""; P.decoy = ""; }
/** Do they knock now? o: { home, hour (null: no clock), quiet } */
export const knock = (P, o) => P.stage === 3 && !!o.home && !o.quiet && !P.box && P.t - P.at >= ET.come * DAY && P.t >= (P.wait || 0) && (o.hour == null || (o.hour >= ET.morning[0] && o.hour < ET.morning[1]));

// ── what she can do about it (each can go wrong) ──
/** Wipe it. → { ok, gone } or { ok: false } (a file hid) */
export function wipe(P, r = dice(P)) {
    if (!P.items.length) return { ok: true, gone: 0 }; const bad = ET.wipe.bad[Math.min(P.wiped, ET.wipe.bad.length - 1)], was = size(P); P.wiped++;
    if (r < bad) { const i = P.items.slice().sort((a, b) => weigh(P, b) - weigh(P, a)).find(x => !x.hid) || P.items[0]; i.w = Math.min(12, i.w * ET.wipe.heavy); i.hid = true; return { ok: false, what: i.what }; }
    for (const i of P.items) if (!i.hid) i.w *= ET.wipe.keep; fade(P); return { ok: true, gone: was - size(P) };
}
export function getzel(P, r = dice(P)) { P.held = r < ET.getzel.bad ? "told" : "yes"; return P.held; }
/** kind: "latke" (an old one of hers on the desk) | "babka" (a box with keys drawn on it). Whether it fools them is thrown at the desk, not before. */
export function decoy(P, kind) { P.decoy = kind; }

/** She shut the door: they come again tomorrow, and it goes in the file. */
export function shutDoor(P) { P.wait = P.t + DAY * 0.8; add(P, { what: "A door closed on a clipboard", weight: 2, by: "raid" }); }
/** The raid itself. o: { cut: how much of it lies somewhere else (features/weave: the other book) · lawyer: 0…1 (how good), seen? (a throw) } → what they found and what it costs. Nothing of hers is changed here. */
export function find(P, o = {}, r = dice(P)) {
    let n = size(P), took = true, fooled = false, told = false;
    if (P.held === "yes") { n *= 1 - ET.getzel.cut; took = false; } else if (P.held === "told") { n += 2; told = true; }
    if (took && P.decoy) { fooled = r < ET.decoy[P.decoy]; if (fooled) { n *= 1 - ET.decoy.cut; took = false; } else n += ET.decoy.more; }
    n *= (1 - ET.lawyer * clamp(num(o.lawyer), 0, 1)) * (1 - clamp(num(o.cut), 0, 0.6)); const bill = BILLS.slice().reverse().find(b => n >= b.from) || BILLS[0], fed = n >= FED_FROM && feds(P) >= 2;
    return { size: n, took, fooled, told, bill, fed };
}
/** The fine on `total` (pocket + bank); off: 0…1 for coming quietly or a lawyer. */
export function fine(bill, total, off = 0.25) { const t = Math.max(0, Math.floor(num(total))); if (!bill.pct) return 0; return Math.min(t, Math.round(clamp(Math.round(t * bill.pct), bill.min, bill.max) * (1 - clamp(num(off), 0, 0.9)))); }
/** They carry it out: her things are in the box, the notes are theirs now. step: 0 no form yet · 1 it is filled in · 2 it is stamped. */
export function take(P, f, ids) { P.box = { ids: f.took ? ids.slice() : [], phone: true, size: f.size, step: 0, tries: 0 }; P.told = 0; P.asks = 0; P.askAt = P.t; P.items = []; P.last = P.t; P.raids++; shut(P); return P.box; }

// ── getting it back ──
export function home(P) { P.box = null; P.floor = false; }
/** The clerk who looks away. → { ok } (not ok: raidrooms.js › the sergeant, in the room) */
export function clerk(P, r = dice(P)) { const p = WAYS.clerk.p, ok = r < p[Math.min(P.box.tries, p.length - 1)]; if (!ok) P.box.tries++; return { ok }; }
export const clerkPrice = P => Math.round(WAYS.clerk.base + WAYS.clerk.per * (P.box ? P.box.size : 0));
