// features/weave/rules.js — 🕸️ THE CONNECTOR, the pure part (roadmap 117; no ctx, no page: node tests import it).
// NOTHING HERE PAYS A COIN. What she starts on a computer costs her, helps her, or gets her looked at. The clock is hers: `t` = seconds she has PLAYED, a played day = 1800 of them.
export const DAY = 1800;
export const T = {
    saw: 5,                                                              // how many things she did the town still talks about
    looks: 24, lookFor: 3 * DAY,                                         // families kept · how long a look still points at her
    lookW: 1.5,                                                          // what a look weighs in her computer once something happened in that house
    ads: 4, turn: DAY,                                                   // ads on the page · how often the page turns
    baitFrom: 2,                                                         // this much in her computer → one of the ads is the Bureau's
    price: { name: 90, plain: 35, addr: 80 },
    // a name that isn't hers: the chance that nobody looks twice. q: how straight she pressed it (0…1) · wear: a time it was shown
    pass: { chin: 0.12, base: 0.18, q: 0.5, plain: -0.16, wear: 0.1, lo: 0.05, hi: 0.72 },
    blame: 0.22,                                                         // the Line Office: "it was somebody else", with a card that says so
    addr: { p: [0.75, 0.5, 0.3], wait: 0.9, write: 0.35, know: 0.12 },   // the agents go to the mailbox first · how many days it buys
    cold: 6 * DAY,                                                       // how long the street remembers a flower
    kugel: 0.35,                                                         // she told him about the flower: how often the Bureau listens to the whole tape
    book: { cut: 0.3, find: 0.12 },                                      // the real book isn't in the computer: what they find weighs this much less · how often a day somebody finds it
    ask: { from: 4, gap: 5 * DAY, wait: 2 * DAY },                       // the Bureau writes for a file
};
export const NAMES = [
    { id: "mildred", name: "Mrs. Mildred Applebaum" }, { id: "shirley", name: "Shirley Notlulu" }, { id: "regular", name: "Captain B. Regular" }, { id: "normal", name: "Normal Person", plain: true },
];
export const nameOf = id => NAMES.find(n => n.id === id) || null;

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), obj = v => v && typeof v === "object" && !Array.isArray(v), str = (v, n) => String(v == null ? "" : v).slice(0, n);
/** Dice of the save: a reload doesn't throw them again. */
export function dice(S) { let x = ((S.seed | 0) ^ Math.imul(S.n = (S.n | 0) + 1, 0x9E3779B1)) >>> 0; x = Math.imul(x ^ (x >>> 15), 0x85EBCA6B) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
export const h01 = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

export const blank = (seed = 1) => ({ v: 1, t: 0, seed: seed | 0, n: 0, looks: {}, hall: 0, meet: null, done: {}, name: null, addr: null, addrs: 0, flower: null, helped: 0, cold: 0, owes: 0, book: "", ask: null, asked: -1e9, later: [], told: {}, chin: "", spare: 0, boss: "", nud: "", drive: 0, paid: 0, saw: [], form: null, face: null });
/** Any save → one that holds. */
export function sane(s, seed = 1) {
    const b = blank(seed), o = obj(s) ? s : {};
    for (const k of ["t", "n", "hall", "addrs", "helped", "cold", "owes"]) b[k] = Math.max(0, num(o[k])); b.seed = num(o.seed, b.seed) | 0; b.asked = num(o.asked, -1e9);
    b.chin = str(o.chin, 40); b.boss = str(o.boss, 40); b.spare = o.spare ? 1 : 0; b.nud = str(o.nud, 12); b.drive = o.drive ? 1 : 0; if (obj(o.face) && o.face.n) b.face = { n: str(o.face.n, 40), id: num(o.face.id) | 0, on: str(o.face.on, 60) }; if (obj(o.form)) b.form = { id: num(o.form.id), k: clamp(num(o.form.k) | 0, 0, 2), was: clamp(num(o.form.was, -1) | 0, -1, 2) }; b.saw = (Array.isArray(o.saw) ? o.saw : []).filter(x => typeof x === "string").slice(-T.saw).map(x => x.slice(0, 24)); b.paid = Math.max(0, num(o.paid));
    if (obj(o.looks)) for (const k of Object.keys(o.looks).slice(-T.looks)) { const r = o.looks[k]; if (obj(r)) b.looks[str(k, 40)] = { n: clamp(num(r.n, 1), 1, 99), t: clamp(num(r.t), 0, b.t), fam: str(r.fam, 40), hit: r.hit ? 1 : 0 }; }
    if (obj(o.meet) && o.meet.id) b.meet = { id: str(o.meet.id, 20), t: num(o.meet.t), v: str(o.meet.v, 20) };
    if (obj(o.done)) for (const k of Object.keys(o.done).slice(-40)) b.done[k] = num(o.done[k]);
    if (obj(o.name) && nameOf(o.name.id)) b.name = { id: o.name.id, q: clamp(num(o.name.q), 0, 1), used: Math.max(0, num(o.name.used)) };
    if (obj(o.addr)) b.addr = { t: num(o.addr.t) };
    if (obj(o.flower) && (o.flower.on === "presser" || o.flower.on === "feivel")) b.flower = { on: o.flower.on, t: num(o.flower.t) };
    b.book = ["bag", "flour", "getzel"].includes(o.book) ? o.book : ""; if (obj(o.ask) && o.ask.what) b.ask = { what: str(o.ask.what, 60), t: num(o.ask.t) };
    b.later = (Array.isArray(o.later) ? o.later : []).filter(x => obj(x) && x.id).slice(0, 12).map(x => ({ id: str(x.id, 20), at: num(x.at), v: str(x.v, 60) })); if (obj(o.told)) for (const k of Object.keys(o.told).slice(-160)) b.told[k] = 1;
    return b;
}
/** Something she did somewhere: the town keeps the last few, each once. → the new list */
export const sawIt = (L, id) => L.filter(x => x !== id).concat(id).slice(-T.saw);
/** Whose page has it: about every other family, always the same one for the same thing. → an id | "" */
export function sawBy(L, key) { if (!L.length) return ""; let h = 7; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const i = h % (L.length * 2); return L[i] || ""; }
/** Something that follows, a while later. One of a kind waits at a time. */
export function later(S, id, days, v = "") { S.later = S.later.filter(x => x.id !== id); S.later.push({ id, at: S.t + days * DAY, v }); }
/** What is due now, one at a time, oldest first. */
export function due(S) { const L = S.later.filter(x => x.at <= S.t).sort((a, b) => a.at - b.at)[0]; if (!L) return null; S.later.splice(S.later.indexOf(L), 1); return L; }

// ── Everybody ──
export function look(S, key, fam, mine) {
    if (!mine) { S.hall++; return 0; } const r = S.looks[key] || (S.looks[key] = { n: 0, t: S.t, fam, hit: 0 }); r.n = Math.min(99, r.n + 1); r.t = S.t; r.fam = fam;
    const K = Object.keys(S.looks); if (K.length > T.looks) delete S.looks[K.sort((a, b) => S.looks[a].t - S.looks[b].t)[0]]; return r.n;
}
/** She looked them up on her own computer, not long ago, and nobody has said it yet. */
export const looked = (S, key) => { const r = S.looks[key]; return r && S.t - r.t < T.lookFor ? r : null; };

// ── the Back Pages ── rows: [{ id, bait, when }] that may run now → the ones on the page. The same page for a whole played day; whatever she has answered moves to the back.
export function page(S, rows, evidence = 0) {
    const day = Math.floor(S.t / T.turn), rank = r => (r.first ? -9 : 0) + (S.done[r.id] != null ? 2 + S.done[r.id] / 1e7 : 0) + h01(`${S.seed}:${day}:${r.id}`), sort = L => L.slice().sort((a, b) => rank(a) - rank(b));
    const bait = evidence >= T.baitFrom ? sort(rows.filter(r => r.bait)).slice(0, 1) : [], all = sort(rows.filter(r => !r.bait)), dark = all.filter(r => r.dark && !r.first).slice(0, 1), L = all.filter(r => r.first || !r.dark || dark.includes(r)).slice(0, T.ads - bait.length).concat(bait);          // (one crooked ad beside the names and the bait: the rest are only odd)
    return L.sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || h01(day + a.id) - h01(day + b.id));
}

// ── a name on a card ──
/** The chance that it passes. c: { q, used, plain } */
export const passP = (c, chin = 0) => clamp(T.pass.base + T.pass.q * clamp(num(c.q), 0, 1) + (c.plain ? T.pass.plain : 0) + (chin ? T.pass.chin : 0) - T.pass.wear * num(c.used), T.pass.lo, T.pass.hi);
export const card = S => (S.name ? { q: S.name.q, used: S.name.used, plain: !!nameOf(S.name.id).plain, name: nameOf(S.name.id).name } : null);
/** Shown once more. ok: it passed. A card that didn't pass is gone. */
export function shown(S, ok) { if (!S.name) return; if (ok) S.name.used++; else S.name = null; }
/** How straight it went in: wob = the tilt summed over the seconds (rad·s). */
export const straight = wob => clamp(1 - wob / 1.5, 0, 1);

// ── an address where nobody lives ── → do they go there first?
export function mailbox(S, r = dice(S)) { if (!S.addr) return false; const p = T.addr.p[Math.min(S.addrs, T.addr.p.length - 1)]; S.addrs++; S.addr = null; return r < p; }

// ── the flower ──
export const cold = S => S.t < S.cold;
/** He looks at her more often every time the street has met the flower: s of talk between two looks. */
export const beat = (S, u) => Math.max(1.4, 3 - 0.45 * S.helped) + u * 1.6;
export function heard(S) { S.helped++; S.cold = S.t + T.cold; S.flower = null; S.owes = 0; }
/** She told him. → does the Bureau listen to all of it? */
export function warned(S, r = dice(S)) { S.flower = null; S.owes = 1; return r < T.kugel; }

// ── the other book ── a played day: → "" | "found"
export const bookDay = (S, r = dice(S)) => (S.book === "flour" && r < T.book.find ? "found" : "");

/** The card on the roller: it wants to turn (st: { t, a, v, wob, seed }), she pushes against it, -1…1. */
export const PRESS = { len: 6.4, fall: 1.3, wind: 1.5, push: 3.4, damp: 2.6, max: 0.85, free: 0.12 };
export function pressStep(st, dt, push) { const P = PRESS; st.v += (Math.sin(st.t * 1.9 + st.seed) * P.wind + st.a * P.fall - push * P.push) * dt; st.v *= Math.max(0, 1 - P.damp * dt); st.a = clamp(st.a + st.v * dt, -P.max, P.max); st.wob += Math.max(0, Math.abs(st.a) - P.free) * dt; }
/** A robot at the cart: late = s before its thumb answers what it sees, dead = the tilt it doesn't notice. → how straight */
export function robot({ late = 0.25, dead = 0.08, seed = 1, hands = true }) { const st = { t: 0.7, a: 0.05, v: 0, wob: 0, seed }, H = [], dt = 1 / 30; let push = 0; for (let i = 0; i < PRESS.len / dt; i++) { st.t += dt; H.push(st.a + st.v * 0.15); const seen = H[Math.max(0, H.length - 1 - Math.round(late / dt))]; push = !hands || Math.abs(seen) < dead ? 0 : Math.sign(seen); pressStep(st, dt, push); } return straight(st.wob); }
