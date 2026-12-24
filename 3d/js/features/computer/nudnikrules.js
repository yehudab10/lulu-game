// features/computer/nudnikrules.js — 🤖 INSIDE A MACHINE, the whole game of it and the money (roadmap 118; pure: node tests import it; no ctx, no page).
//
//   A made-up machine's inside is a board of pipes. The Nudnik's little light goes in at the bottom and runs. She turns pipes; it goes where they lead, waits at an edge that leads nowhere, and rides
//   along when she turns the pipe it's in. In the middle somewhere is the machine's HEART: there, the machine does what she wants. Crumbs lie off the way, and every floor under the heart has more.
//   Some seconds behind it comes THE VACUUM: gray, slow, it never waits, and it follows the lit way. Turn a pipe behind the light and it has to look around (each time a bit less long).
//   OUT is always there. What she carries is hers when she's out; if the vacuum has the light, it's nobody's.
// Nothing here is a real method, or looks like one: it's light, pipes and a vac.
export const N = 1, E = 2, S = 4, W = 8, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], bit = d => 1 << d, opp = d => (d + 2) & 3, turnMask = (m, n = 1) => { n &= 3; return ((m << n) | (m >> (4 - n))) & 15; };
const SHAPE = { I: N | S, L: N | E, T: N | E | S, X: 15 };

/** What she can talk into something. g: what is different inside (bolts: pipes that don't turn · warm: hot pipes hurry the light, cold ones slow it · guest: somebody else is after the same crumbs · eye: a lamp goes from side to side, and while the light is in it the vacuum runs · gears: a pipe in the first or the third column turns the one to its right with it · hush: every turn makes a noise, and too much of it brings the vacuum a step · blink: the lights go out) · n: how many a town has · fed: always a federal note · base: what the heart pays · crumb: what one crumb pays (floor 1) · note: what it leaves in her computer. */
export const TARGETS = {
    meter: { name: "The parking meter", n: 10, g: "plain", w: 4, h: 5, crumbs: 3, base: 9, crumb: 3, weight: 0.5, note: "A parking meter that gave change" },
    vend: { name: "Shloimy's vending machine", n: 2, g: "bolts", w: 4, h: 6, crumbs: 4, base: 14, crumb: 4, weight: 0.75, note: "A vending machine that was generous" },
    therm: { name: "Kumquat's thermostat", g: "warm", w: 5, h: 5, crumbs: 4, base: 15, crumb: 5, weight: 0.75, n: 1, note: "A store that got very warm" },
    payroll: { name: "The paving company's payroll", g: "guest", w: 5, h: 6, crumbs: 5, base: 21, crumb: 6, weight: 1.25, n: 1, fed: true, note: "A payroll that counted one person twice" },
    garage: { name: "The garage door", g: "gears", w: 4, h: 6, crumbs: 0, base: 0, crumb: 0, weight: 0.75, floors: 1, note: "A garage door that opened by itself" },
    alarm: { name: "The gallery's alarm", g: "hush", w: 5, h: 6, crumbs: 0, base: 0, crumb: 0, weight: 1.25, floors: 1, fed: true, note: "An alarm that fell asleep" },
    cam: { name: "The speed camera", g: "eye", w: 5, h: 5, crumbs: 0, base: 0, crumb: 0, weight: 0.75, floors: 1, note: "A camera that looked away" },
    board: { name: "The billboard", g: "blink", w: 5, h: 5, crumbs: 0, base: 0, crumb: 0, weight: 0.5, floors: 1, note: "A billboard with a different face on it" },
};
export const T = {
    price: 1900, dearer: 1.25, food: 4,          // Baila's price · each new one after one was taken · what it eats before it works (it wants a snack)
    speed: 1.15, head: 9, vac: 0.62, lose: 2.6, learn: 0.72, near: 0.45,          // cells a second, the light · seconds before the vacuum comes in · cells a second, the vacuum · how long a turned pipe holds it up, each time × learn
    deep: { pay: 1.45, head: 0.65, vac: 1.35, crumbs: 1, max: 5 },          // each floor further down: more to take, less of a start, a quicker vacuum
    lock: { head: 0.94, vac: 1.05, pay: 0.9, max: 8, fade: 0.35 },          // a place she has been in buys a better lock; it forgets half of it in a played day
    pot: { keep: 0.98, floor: 0.35, refill: 40 },                           // the town's machines have less and less in them, and fill up again while she plays (coins a played day are not capped, only thinner)
    caught: { fine: 30, deep: 35, weight: 2.5, cop: 0.32 },                  // what it costs when the vacuum has it (a repair bill, never more than she has) · how often a policeman was already on his way
    hush: { turn: 0.26, calm: 0.3, step: 1.2, left: 0.35 },          // the alarm sleeps lightly: noise a turn makes · how much of it dies away a second · how far the vacuum jumps when it is too much · what is left after
    warm: { hot: 1.7, cold: 0.6 }, eye: { step: 1.1, fast: 1.8 }, guest: { first: 4, step: 1.15 },
    help: 9,                                                                  // how often it "helps", from the second floor on
    bag: { stop: 0.35, raid: 0.5 },                                          // they look in her bag at the booking desk · two agents find it under the bed
    day: 1800,
};
export const lockOf = (P, key) => { const l = P.locks[key]; return l ? l.n * Math.pow(T.lock.fade, Math.max(0, P.t - l.t) / T.day) : 0; };
export const worn = P => Math.max(0, P.k - T.pot.refill * Math.max(0, P.t - P.at0) / T.day);
/** What this place's inside pays now: { base, crumb } on a floor (0 = the first). */
export function pay(P, id, key, floor = 0) { const t = TARGETS[id], k = Math.max(T.pot.floor, Math.pow(T.pot.keep, worn(P))) * Math.pow(T.lock.pay, lockOf(P, key)) * Math.pow(T.deep.pay, floor); return { base: Math.round(t.base * k), crumb: t.crumb ? Math.max(1, Math.round(t.crumb * k)) : 0 }; }

export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ── a board ──
/** A walk from the door to a heart in the upper half that never crosses itself: [cell…] */
function walk(w, h, R) {
    for (let tries = 0; tries < 400; tries++) {
        const x0 = Math.floor(R() * w), seen = new Set(), out = []; let x = x0, y = h - 1; const len = w + h - 1 + Math.floor(R() * 3);
        while (true) { const c = y * w + x; seen.add(c); out.push(c); if (out.length >= len && y <= h / 2 - 0.5) return out; const O = [0, 1, 2, 3].filter(d => { const nx = x + DIR[d][0], ny = y + DIR[d][1]; return nx >= 0 && ny >= 0 && nx < w && ny < h && !seen.has(ny * w + nx); }); if (!O.length || out.length > len + 5) break; const d = O[Math.floor(R() * O.length)]; x += DIR[d][0]; y += DIR[d][1]; }
    }
    const out = []; for (let y = h - 1; y >= 0; y--) out.push(y * w); return out;
}
const dirTo = (w, a, b) => (b === a - w ? 0 : b === a + 1 ? 1 : b === a + w ? 2 : 3);
/** A new floor. o: { seed, floor, lock } */
export function board(id, o = {}) {
    const t = TARGETS[id], f = o.floor | 0, R = rng((o.seed | 0) * 7919 + f * 104729 + 17), w = t.w, h = t.h, way = walk(w, h, R), n = w * h, tiles = [], heart = way[way.length - 1], on = new Map(way.map((c, i) => [c, i]));
    for (let c = 0; c < n; c++) {
        const i = on.get(c); let kind; if (c === heart) kind = "X"; else if (i != null) { const a = i ? dirTo(w, c, way[i - 1]) : 2, b = dirTo(w, c, way[i + 1]); kind = a === opp(b) ? "I" : "L"; const r = R(), was = kind; if (r < 0.3) kind = "T"; else if (r < 0.36) kind = "X"; if (!canLead(kind, a, b)) kind = was; } else { const r = R(); kind = r < 0.34 ? "L" : r < 0.6 ? "I" : r < 0.9 ? "T" : "X"; }
        tiles.push({ kind, m: turnMask(SHAPE[kind], Math.floor(R() * 4)), fixed: c === heart });
    }
    // (some pipes are bolted down: on the way they already lead the right way)
    if (t.g === "bolts") for (let c = 0; c < n; c++) if (c !== heart && c !== way[0] && R() < 0.24) { const i = on.get(c), q = tiles[c]; if (i != null) { const a = dirTo(w, c, way[i - 1]), b = dirTo(w, c, way[i + 1]); for (let k = 0; k < 4 && !(q.m & bit(a) && exit(q.m, a) === b); k++) q.m = turnMask(q.m); } q.fixed = true; }
    // crumbs: off the way, but where the light can get to and on from
    const crumbs = {}, want = t.crumbs ? t.crumbs + f * T.deep.crumbs : 0, free = []; for (let c = 0; c < n; c++) if (!on.has(c) && !tiles[c].fixed) free.push(c); for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; } for (const c of free.slice(0, want)) crumbs[c] = 1;
    // (some pipes are hot and some are cold: never the door or the heart)
    if (t.g === "warm") for (let c = 0; c < n; c++) if (c !== heart && c !== way[0]) { const r = R(); tiles[c].warm = r < 0.28 ? 1 : r < 0.52 ? -1 : 0; }
    const L = Math.min(T.lock.max, o.lock || 0), guest = t.g === "guest" ? { c: Math.floor(R() * w), to: -1, k: 0, got: 0 } : null;
    return { id, g: t.g, w, h, tiles, way, start: way[0], heart, crumbs, floor: f, t: 0, got: 0, state: "run", seed: o.seed | 0,
        light: { c: -1, from: 2, to: 0, k: 0, wait: true, d: 0 }, trail: [], vac: { d: -1, stuck: 0, tries: 0, head: T.head * Math.pow(T.deep.head, f) * Math.pow(T.lock.head, L), v: T.vac * Math.pow(T.deep.vac, f) * Math.pow(T.lock.vac, L), cut: new Set() }, guest, noise: 0, turns: 0, helpAt: T.help * 0.7, helped: -1, ev: [] };
}
const near = (s, c, d) => { const x = c % s.w + DIR[d][0], y = Math.floor(c / s.w) + DIR[d][1]; return x < 0 || y < 0 || x >= s.w || y >= s.h ? -1 : y * s.w + x; };
/** Which way out of a pipe for something that came in by `from`: straight on, else to its right, else to its left, else back. */
export function exit(m, from) { for (const d of [opp(from), (from + 3) & 3, (from + 1) & 3]) if (m & bit(d)) return d; return from; }
/** The pipe that turns with this one (gears), or −1. */
export const mate = (s, c) => (s.g === "gears" && (c % s.w) % 2 === 0 && c % s.w + 1 < s.w && !s.tiles[c + 1].fixed ? c + 1 : -1);
/** She turns a pipe (a quarter, clockwise). → bool */
export function turn(s, c) {
    const q = s.tiles[c]; if (s.state !== "run" || !q || q.fixed) return false; const L = s.light, one = i => { s.tiles[i].m = turnMask(s.tiles[i].m); if (L.c === i) { L.from = (L.from + 1) & 3; L.to = (L.to + 1) & 3; } }; one(c); s.turns++; const m = mate(s, c); if (m >= 0) one(m); if (s.g === "hush") s.noise += T.hush.turn;          // (the light rides along in whichever turned)
    return true;
}
/** Where the light will go if nothing is turned: [cell…] (for the dotted line). */
export function ahead(s, max = 12) { const out = []; let { c, from, to, k } = s.light, seen = new Set(); if (c < 0) { if (!(s.tiles[s.start].m & S)) return out; c = s.start; from = 2; out.push(c); to = exit(s.tiles[c].m, from); } else if (k < 0.5) to = exit(s.tiles[c].m, from); while (out.length < max) { const n = near(s, c, to); if (n < 0 || !(s.tiles[n].m & bit(opp(to))) || seen.has(n * 4 + to)) break; seen.add(n * 4 + to); out.push(n); if (n === s.heart) break; from = opp(to); c = n; to = exit(s.tiles[c].m, from); } return out; }
/** Time goes by. Everything that happened is in s.ev ("in" the light went in · "crumb" · "vac" it came in · "cut" it lost the way · "heart" · "caught"). */
export function step(s, dt) {
    if (s.state !== "run") return; s.t += dt; const L = s.light; if (s.guest) visitor(s, dt); if (s.g === "hush") { if (s.noise > 1) { s.noise = T.hush.left; if (s.vac.d >= 0) s.vac.d += T.hush.step; else s.vac.head = Math.max(s.t, s.vac.head - 3); s.ev.push("loud"); } s.noise = Math.max(0, s.noise - T.hush.calm * dt); } if (s.floor && s.t >= s.helpAt) help(s); let go = T.speed * dt * (L.c >= 0 && s.tiles[L.c].warm ? (s.tiles[L.c].warm > 0 ? T.warm.hot : T.warm.cold) : 1), guard = 0;
    while (go > 1e-6 && guard++ < 8 && s.state === "run") {
        if (L.c < 0) { if (!(s.tiles[s.start].m & S)) break; L.c = s.start; L.from = 2; L.k = 0; L.wait = false; s.trail.push([L.c, -1]); s.ev.push("in"); }
        const goal = L.k < 0.5 ? 0.5 : 1, d = Math.min(go, goal - L.k); L.k += d; L.d += d; go -= d;
        if (L.k >= 0.5 && goal === 0.5) { L.to = exit(s.tiles[L.c].m, L.from); if (s.crumbs[L.c]) { delete s.crumbs[L.c]; s.got++; s.ev.push("crumb"); } if (L.c === s.heart) { s.state = "heart"; s.ev.push("heart"); return; } if (L.to === L.from) L.k = 0.5; }
        if (L.k >= 1) { const n = near(s, L.c, L.to); if (n >= 0 && s.tiles[n].m & bit(opp(L.to))) { L.from = opp(L.to); L.c = n; L.k = 0; L.wait = false; s.trail.push([n, L.from]); } else { if (!(s.tiles[L.c].m & bit(L.to))) L.k = 0.5; L.wait = true; break; } }
    }
    // the vacuum: along the way the light took; where a pipe no longer leads there it turns about
    const Z = s.vac; dt *= (s.slow || 1) * (inEye(s) ? T.eye.fast : 1); if (Z.d < 0) { if (s.trail.length && s.t >= Z.head) { Z.d = 0; s.ev.push("vac"); } return; }
    if (Z.stuck > 0) { Z.stuck -= dt; return; }
    const i = Math.floor(Z.d), nx = Z.d + Z.v * dt, a = s.trail[i], b = s.trail[i + 1]; if (b && Math.floor(nx) > i && !Z.cut.has(i)) { Z.cut.add(i); const out = opp(b[1]); if (!(s.tiles[a[0]].m & bit(out)) || !(s.tiles[b[0]].m & bit(b[1]))) { Z.stuck = T.lose * Math.pow(T.learn, Z.tries++); Z.d = i + 0.999; s.ev.push("cut"); return; } }
    Z.d = nx; const D = s.trail.length - 1 + Math.min(1, L.k); if (D - Z.d < T.near) { s.state = "caught"; s.ev.push("caught"); }
}
/** The camera's eye: which column its lamp is on (it goes from side to side), and is the light in it? */
export const eyeAt = s => { const p = (s.t / T.eye.step) % (2 * (s.w - 1)); return Math.round(p <= s.w - 1 ? p : 2 * (s.w - 1) - p); };
export const inEye = s => s.g === "eye" && s.light.c >= 0 && s.light.c % s.w === eyeAt(s);
/** Somebody else is in there. He has his own ladder (pipes are nothing to him), he goes to the nearest crumb and takes it. */
function visitor(s, dt) {
    const V = s.guest, L = Object.keys(s.crumbs).map(Number); if (s.t < T.guest.first || !L.length) return; const at = c => [c % s.w, Math.floor(c / s.w)], [x, y] = at(V.c), d = c => Math.abs(at(c)[0] - x) + Math.abs(at(c)[1] - y);
    if (V.to < 0 || !s.crumbs[V.to]) V.to = L.sort((a, b) => d(a) - d(b) || a - b)[0]; V.k += dt / T.guest.step; if (V.k < 1) return; V.k = 0; const [gx, gy] = at(V.to); if (gx !== x) V.c += Math.sign(gx - x); else if (gy !== y) V.c += Math.sign(gy - y) * s.w; if (s.crumbs[V.c]) { delete s.crumbs[V.c]; V.got++; V.to = -1; s.ev.push("snatch"); }
}
/** It has a mind of its own: from the second floor on it "helps", and turns a pipe she never asked it to (never the one the light is in, nor one it has been through). */
function help(s) { s.helpAt = s.t + T.help; const been = new Set(s.trail.map(x => x[0])), L = s.tiles.map((q, i) => i).filter(i => !s.tiles[i].fixed && !been.has(i)); if (!L.length) return; const c = L[(Math.abs(s.seed * 31) + Math.floor(s.t * 7)) % L.length]; s.tiles[c].m = turnMask(s.tiles[c].m); s.helped = c; s.ev.push("help"); }
/** The billboard's bulbs: out for a moment, now and then (she can turn in the dark, and not see what). */
export const dark = s => s.g === "blink" && s.t > 2 && s.t % 4.2 > 3;
/** Somebody whistled (a friend who keeps watch): it stops and listens. */
export const listen = (s, sec) => { if (s.vac.d >= 0 && s.state === "run") s.vac.stuck = Math.max(s.vac.stuck, sec); };
/** How near it is: 0 (not there yet) … 1 (on her heels). */
export const breath = s => (s.vac.d < 0 ? 0 : Math.max(0.05, Math.min(1, 1 - (s.trail.length - 1 + s.light.k - s.vac.d) / 7)));
/** What she has in hand on this floor. */
export const worth = (P, s, key) => { const p = pay(P, s.id, key, s.floor); return s.got * p.crumb + (s.state === "heart" ? p.base : 0); };

// ── the save ──
export const blank = (seed = 1) => ({ v: 1, own: false, at: "", kind: 0, bought: 0, t: 0, at0: 0, k: 0, seed: seed | 0, n: 0, locks: {}, heard: 0, ins: 0, out: 0, caught: 0, best: 0, face: null, said: {} });
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export function sane(o, seed = 1) {
    const b = blank(seed), s = obj(o); b.own = !!s.own; b.at = s.own ? (["bag", "home"].includes(s.at) ? s.at : "bag") : ""; for (const k of ["bought", "ins", "out", "caught", "best", "n", "heard"]) b[k] = Math.max(0, num(s[k]) | 0); b.t = Math.max(0, num(s.t)); b.k = Math.max(0, Math.min(200, num(s.k))); b.seed = num(s.seed, seed) | 0; b.at0 = Math.min(b.t, Math.max(0, num(s.at0)));
    for (const [k, l] of Object.entries(obj(s.locks)).slice(-60)) if (/^[\w:.-]{1,48}$/.test(k) && l && Number.isFinite(+l.n)) b.locks[k] = { n: Math.max(0, Math.min(T.lock.max, +l.n)), t: Math.min(b.t, num(l.t)) }; { const f = s.face; if (f && typeof f === "object" && typeof f.town === "string") b.face = { town: f.town.slice(0, 24), i: num(f.i) | 0, t: Math.min(b.t, num(f.t)) }; } b.said = Object.assign({}, obj(s.said)); return b;
}

/** She begins (it has eaten): the board's dice are thrown and kept, so a reload finds the same one. */
export function begin(P, id, key) { P.n++; const seed = (P.seed ^ Math.imul(P.n, 0x9E3779B1)) | 0; return { id, key, seed, lock: lockOf(P, key), take: 0, floor: 0 }; }
export const floorOf = run => board(run.id, { seed: run.seed, floor: run.floor, lock: run.lock });
/** She's out with it. deep: how many hearts she got to. → coins */
export function done(P, run, deep) { if (deep > 0) { P.locks[run.key] = { n: Math.min(T.lock.max, lockOf(P, run.key) + deep), t: P.t }; P.k = worn(P) + deep; P.at0 = P.t; P.out++; P.best = Math.max(P.best, run.take); } return deep > 0 || run.take ? run.take : 0; }
/** The vacuum has it: → { bill, weight, cop: is somebody already on his way (r: a throw) } */
export function caught(P, run, r) { P.caught++; P.locks[run.key] = { n: Math.min(T.lock.max, lockOf(P, run.key) + 1.5), t: P.t }; return { bill: T.caught.fine + T.caught.deep * run.floor, weight: Math.min(4, T.caught.weight + run.floor * 0.5), cop: r < T.caught.cop }; }

// ── robots, for the test ──
/** The shortest way for the light from where it is to one of `goals`, any pipe turned any way: [{ c, need (mask bits that must be open) }…] or null */
export function plan(s, goals, avoid = null) {
    const L = s.light, Q = [], prev = new Map(), start = L.c < 0 ? { c: s.start, from: 2 } : L.k >= 0.5 && L.wait ? { c: L.c, from: L.from } : { c: L.c, from: L.from }, key = (c, f) => c * 4 + f; Q.push(start); prev.set(key(start.c, start.from), null);
    while (Q.length) {
        const a = Q.shift(); if (goals.has(a.c) && !(a.c === start.c && L.c >= 0)) { const out = []; let k = key(a.c, a.from), to = -1; while (k != null) { const c = k >> 2, f = k & 3; out.unshift({ c, from: f, to }); const p = prev.get(k); to = p == null ? -1 : opp(f); k = p; } return out; }
        const q = s.tiles[a.c], here = a.c === L.c; for (let d = 0; d < 4; d++) { if (d === a.from && !here) continue; const ok = here && !q.fixed ? true : q.fixed ? exit(q.m, a.from) === d : canLead(q.kind, a.from, d); if (!ok) continue; const n = near(s, a.c, d); if (n < 0 || (avoid && avoid.has(n))) continue; const m = s.tiles[n]; if (m.fixed && !(m.m & bit(opp(d)))) continue; const k = key(n, opp(d)); if (!prev.has(k)) { prev.set(k, key(a.c, a.from)); Q.push({ c: n, from: opp(d) }); } }
    }
    return null;
}
const leads = (kind, from, d) => { for (let r = 0; r < 4; r++) { const m = turnMask(SHAPE[kind], r); if (m & bit(from) && exit(m, from) === d) return r; } return -1; }, canLead = (kind, from, d) => leads(kind, from, d) >= 0;
/** How many quarter turns until pipe `q` takes something from `from` to `to` (to < 0: only let it in). */
export function turnsFor(q, from, to) { for (let i = 0; i < 4; i++) { const m = turnMask(q.m, i); if (m & bit(from) && (to < 0 || exit(m, from) === to)) return i; } return -1; }
/** One robot plays one floor. o: { tap: seconds a turn takes it, think: seconds to look at a new way, crumbs: how many it goes for, brave: how near (0…1) the vacuum may get before it takes the door, late: seconds from "I should go" to the door · slip: how often it turns once too often } → "heart" | "out" | "caught" */
export function play(s, o, R) {
    let busy = o.think, way = null, leave = -1; const dt = 0.05, want = Math.min(o.crumbs, Object.keys(s.crumbs).length);
    for (let t = 0; t < 120; t += dt) {
        step(s, dt); if (s.state !== "run") return s.state; if (s.light.c === s.heart) continue; if (leave >= 0 && (leave -= dt) < 0) return "out"; if (leave < 0 && breath(s) > o.brave && s.vac.d >= 0) { const L = s.light, close = plan(s, new Set([s.heart])); if (!close || close.length > 2 + o.brave) leave = o.late; }
        if ((busy -= dt) > 0) continue; const goals = s.got < want && breath(s) < o.brave * 0.6 ? new Set(Object.keys(s.crumbs).map(Number)) : new Set([s.heart]); way = plan(s, goals, goals.has(s.heart) ? null : new Set([s.heart])) || plan(s, new Set([s.heart])); if (!way) return "out";
        for (const p of way) { const q = s.tiles[p.c], n = q.fixed || p.to < 0 && p.c === s.light.c ? 0 : p.c === s.light.c ? (p.to - (s.light.k < 0.5 ? exit(q.m, s.light.from) : s.light.to)) & 3 : turnsFor(q, p.from, p.to); if (n > 0) { turn(s, p.c); busy = o.tap * (0.7 + R() * 0.6); if (R() < o.slip) { turn(s, p.c); busy += o.think * 0.5; } break; } }
    }
    return "out";
}
/** WHO PLAYS: careful (a floor, a second one when it went well, never near the vacuum) · careless (some of everything, the door late) · greedy (all of it, as deep as it goes) */
export const WHO = {
    careful: { tap: 0.5, think: 1.1, slip: 0.06, crumbs: 2, brave: 0.55, floors: 2, late: 0.4 },
    careless: { tap: 0.6, think: 1.5, slip: 0.18, crumbs: 4, brave: 0.93, floors: 3, late: 0.9 },
    greedy: { tap: 0.55, think: 1.2, slip: 0.12, crumbs: 9, brave: 2, floors: 9, late: 1 },
};
/** Minutes a job takes besides the board: walking to the next machine, looking round. */
export const LIFE = 10;          // hours of play a careful one lasts her before somebody looks in her bag (an assumption): what it cost her, spread over them
export const WALK = 0.75, LOSS = { cop: 0.3, take: 1900, fed: 160 };          // what a policeman who was sent costs on average: how often he gets her, the machine, the rest of it
/** n players, `mins` minutes each. → { perMin, mean, best, jobs, caught, won } */
export function simulate({ who = "careful", n = 200, mins = 60, ids = Object.keys(TARGETS).filter(k => TARGETS[k].base), force = null }) {
    const o = Object.assign({}, WHO[who], force || {}); let sum = 0, best = -1e9, jobs = 0, got = 0, won = 0, time = 0;
    for (let p = 0; p < n; p++) { const P = blank(p * 131 + 7), R = rng(p * 977 + 5); let c = 0; for (let m = 0; m < mins;) {
        const all = ids.flatMap(k => Array.from({ length: TARGETS[k].n || 1 }, (_, i) => [k, i])), [id, i] = all[Math.floor(R() * all.length)], key = id + ":" + i, run = begin(P, id, key); let deep = 0, end = "", sec = 0; c -= T.food; jobs++;
        while (true) { const s = floorOf(run); end = play(s, o, R); sec += s.t + 2; if (end === "heart") { deep++; run.take += worth(P, s, key); run.floor++; if (deep >= Math.min(o.floors, TARGETS[id].floors || T.deep.max) || (who === "careful" && s.vac.d >= 0 && breath(s) > 0.4)) break; continue; } if (end === "out" && deep) run.take += worth(P, s, key); break; }
        if (end === "caught") { got++; const x = caught(P, run, R()); c -= x.bill; if (x.cop && R() < LOSS.cop) c -= LOSS.take * 0.35 + LOSS.fed; } else { const x = done(P, run, deep); if (x) won++; c += x; } const mm = sec / 60 + WALK; m += mm; time += mm; P.t += mm * 60; }
        sum += c; best = Math.max(best, c); }
    return { perMin: sum / time, mean: sum / n, best, jobs: jobs / n, caught: got / jobs, won: won / jobs };
}
