// features/fivemin/ringhall.js — THE RING (chapter 3.7) AND NOTHING PULLS ANY MORE (3.9), state "smRing": the Ballroom from inside (ringroom.js).
// Everybody sits, the floor is empty. One hand, held out long enough: "I have a knee." "All right. One." From then on whoever Lulu runs past comes along, and with every hand somebody more in the band plays. At twelve the first one takes the last one's hand, and it's a ring.
// ✋ on the beat: all of them in, arms up, and out again. The bride pulls Lulu into the middle; round the two of them it gets bigger and bigger, till it pushes the tables to the wall. Then it has to go out: ringstreet.js.
// Nothing can be done wrong: whoever does nothing is fetched by the bride. In 3.9 the last song ends, coats, chairs, and a man wiping a table.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { hear, fetchHome } from "./ears.js";
import * as FOLK from "./people.js";
import { knit } from "./neighbors.js";
import { fade } from "./stage.js";
import * as P from "./props.js";
import { room, R } from "./ringroom.js";
import { Crowd } from "./ringfolk.js";
import { Thread } from "./ringway.js";
import * as MUSIC from "./ringmusic.js";
import { A as TUNE, notes, hz, BEAT } from "./tune.js";
import { Headway } from "./headway.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r), rnd = i => { const q = Math.sin(i * 57.3 + 1.7) * 43758.5453; return q - Math.floor(q); };
/** v: metres a second, by itself · gap: from one to the next · reach: how near a hand has to be · hold: seconds until the knee gives in · alone: seconds until the bride comes · ring: at how many hands it closes · alone in the ring, in the middle, growing: seconds · most: how many at the end · beat: how far off it a ✋ may be */
export const GO = { v: 3.2, top: 4.2, turn: 3.2, gap: 0.78, reach: 1.75, hold: 1.5, alone: 8, ring: 12, round: 9.5, middle: 13, most: 34, beat: 0.13, late: 34 };
const SCALE = notes(TUNE).map(n => n[1]), COL = [["#b23a4c", "#fff4e6"], ["#3b6ea5"], ["#e3b85a"], ["#3f8f80"], ["#7d5596"], ["#e58c9c"], ["#34406b", "#e7c26a"], ["#d9784c"], ["#74aed0"], ["#8c3a5c"], ["#6d8f5a"], ["#efe2cc", "#b23a4c"]];
/** Where they stand when they've got up: which way from the middle. Not in front of the band. */
const SPOTS = [-0.36, -0.02, 0.33, 0.70, 1.06, 1.42, 1.78, 2.13, 2.46, -2.46, -2.13, -1.80, 0.52, 1.24], KNEE = -0.86, DOOR = -PI / 2 + 0.15;
let N = null; export const now = () => N;
export const need = () => { fetchHome("ring"); return Promise.all([FOLK.ready("lulu", "bride", "aunt", "knee", "guest", "gent", "accordion", "cook", "benchBubby", "getz", "coatSeat", "mirel")]); };
const withher = () => ["with", "back"].includes(facts().came), on = (a, k = 1) => [Math.sin(a) * R.floor[0] * k, Math.cos(a) * R.floor[1] * k];

export function enter(id) {
    HUD.prompt(""); const still = /still/.test(id || ""), S = room({ tiers: facts().cake === "four" ? 4 : 6, squashed: !withher() }), sc = S.set.scene, low = ctx.gfx && ctx.gfx.tier === "low", L = FOLK.lulu(), all = [], put = (f, x, z, h, y = 0) => { f.obj.position.set(x, y, z); f.obj.rotation.set(0, h, 0); sc.add(f.obj); all.push(f); return f; };
    N = { S, L, still, low, white: !facts().again, t: 0, ht: 0, phase: still ? "last" : "in", goes: new Headway(), p: { x: -10.0, z: 2.9 }, h: PI / 2 + 0.2, v: 0, w: 0, idle: 0, th: new Thread(60), order: [], links: [], five: 0, combo: 0, comboT: 9, near: null, held: 0, pulse: -9, snap: true, cam: new V3(), look: new V3(), done: new Set(), log: [], band: MUSIC.get(), dusk: facts().again ? 0.78 : 0, all, spin: 0, A: 0, W: 0, Rr: 2.4, log0: talk.log.length, C: { x: 0, z: 0.2 }, pre: 0 };
    put(L, N.p.x, N.p.z, N.h); L.feel("smile"); L.confetti(still); const who = (name, f, a, o = {}) => { const [x, z] = on(a), [sx, sz] = on(a, 1.10); return { name, folk: f, a, x: sx, z: sz, h: a + PI, ex: x, ez: z, ox: 0, oz: 0, w: 0, in: false, ...o }; };
    N.knee = who("knee", FOLK.knee(), KNEE); N.women = [N.knee]; const some = low ? 9 : 14; for (let i = 0; i < some; i++) { const f = i === 4 ? FOLK.cousin() : i === 9 ? FOLK.cook() : FOLK.guest(i % 12, COL[i % 12][1] ? { a: COL[i % 12][0], d: COL[i % 12][1] } : { a: COL[i % 12][0] }); if (i > 5) f.every = 2; N.women.push(who("w" + i, f, SPOTS[i], { lap: i % 3 === 1 ? 1 : 0, n: i })); }
    for (const d of N.women) { put(d.folk, d.x, d.z, d.h); d.folk.feel("calm" in (d.folk.def.moods || {}) ? "calm" : "smile"); d.sat = d !== N.knee && !still; d.folk.pose(d.sat ? "sit" : "stand", 0); }
    N.bride = who("bride", FOLK.bride(), 2.75, { x: 4.4, z: -5.4, h: -0.4 }); put(N.bride.folk, N.bride.x, N.bride.z, N.bride.h); N.bride.folk.pose("stand", 0); N.aunt = put(FOLK.aunt(), -8.3, 0.9, 1.9); N.aunt.pose("point", 0);
    { const a = 2.36, x = 6.9, z = -4.3; N.bubby = put(FOLK.benchBubby(), x, z, a + PI + 0.25); N.bubby.dine(); N.bseat = [x, z]; }
    // the band: the accordion, and three with something in their hands
    { const y = R.stage[4], z = R.stage[1]; N.acc = put(FOLK.accordion(), -0.4, z + 0.1, 0, y); N.men = [["clarinet", 0, 1.35, 5], ["fiddle", 1, -2.05, 8], ["bass", 2, 2.75, 12]].map(([k, i, x, n]) => { const f = put(FOLK.gent(i), x, z + 0.05, x > 0 ? -0.15 : 0.15, y), g = plays[k](); sc.add(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; S.set.own(o.geometry, o.material); } }); return { k, f, g, n, u: 0 }; }); }
    if (withher() && !still) { N.M = FOLK.mirel(); N.M.wear({ coat: false, bag: true }); knit(N.M); put(N.M, -8.8, 0.8, 1.2);          // (not behind the cake)
         N.M.pose("stand", 0); }
    N.crowd = new Crowd({ n: 40, near: low ? 6 : 20, shadow: !low }); N.lads = new Crowd({ n: 12, near: 4, men: true, shadow: false }); sc.add(N.crowd.group, N.lads.group); N.more = Array.from({ length: GO.most - 14 }, (_, i) => { const u = (i * 2.399 + 0.4) % (2 * PI), a = Math.abs(u - PI) < 0.65 ? u + (u < PI ? -0.75 : 0.75) : u, [x, z] = on(a, 1.34); return { name: "m" + i, a, x, z: Math.max(-6.2, z), h: a + PI, ox: 0, oz: 0, w: 0, in: false, look: i }; });
    if (still) last(); else { if (N.M && facts().rg) goingOn(facts().rg); N.th.lay([[-14, 0, 2.2]]); for (let x = -13.6; x < N.p.x; x += 0.3) N.th.go(x, 0, lerp(2.2, N.p.z, cl((x + 12) / 2))); N.band.at("hall"); N.band.hands(0); S.dusk(N.dusk); }          // (back from the bench: as late in the windows as it was there)
    A.setMusic(null); setState("smRing");
}
registerState("smRing", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; MUSIC.leave(); n.crowd.dispose(); n.lads.dispose(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "rgHall", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!N && (N.order.length > 1 || !!N.near) });

/** What the three of them play, as it's held: made of a few turned pieces. */
const plays = {
    clarinet: () => { const g = new THREE.Group(), m = "#1d1a20"; g.add(P.cyl(0.013, 0.015, 0.46, m, 0, -0.23, 0, 10), P.cyl(0.016, 0.040, 0.09, m, 0, -0.50, 0, 14)); for (let i = 0; i < 5; i++) g.add(P.cyl(0.018, 0.018, 0.010, "#d8dbe0", 0, -0.08 - i * 0.085, 0, 10)); return g; },
    fiddle: () => { const g = new THREE.Group(), w = "#9a4a22", b = (r, z, s = 1) => { const q = P.cyl(r, r, 0.045, w, 0, 0, z, 18); q.scale.x = s; return q; }; g.add(b(0.092, 0.05), b(0.068, 0.17), P.box(0.030, 0.022, 0.26, "#2a1a14", 0, 0.024, 0.36), P.box(0.05, 0.03, 0.05, "#2a1a14", 0, 0.01, 0.50)); g.bow = P.box(0.010, 0.010, 0.62, "#e8d5b0"); g.add(g.bow); return g; },
    bass: () => { const g = new THREE.Group(), w = "#8a4420", b = (r, y, h) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), P.M(w, { roughness: 0.4 })); q.scale.set(1, h, 0.42); q.position.y = y; return q; }; g.add(b(0.31, 0.42, 1.0), b(0.23, 0.86, 0.95), P.box(0.055, 0.86, 0.05, "#2a1a14", 0, 1.36, 0.05), P.box(0.08, 0.16, 0.08, "#2a1a14", 0, 1.84, 0.03)); for (let i = 0; i < 4; i++) g.add(P.box(0.005, 1.35, 0.005, "#f1e6c8", -0.018 + i * 0.012, 1.08, 0.150)); return g; },
};
export const left = () => !!N && !!N.left;
/** Out by the door she came in at: pushed against it for so long. Whoever leads a chain lets go of it there. Not with Mirel along: then there's nobody to go back to. */
function atDoor(dt, st, secs) { if (N.M || !st || N.p.x > -10.2 || Math.sin(N.h) > -0.5) { N.door = 0; return false; } if ((N.door = (N.door || 0) + dt) < secs) return false; out(); return true; }
function out() { facts().rg = N.order.length > 1 ? N.order.length : 0; if (N.phase === "chain") lets(); N.near = null; N.S.doors(1); if (!hear("ring.doors")) noise(0.2, 0.18, 300); phase("leaves"); }
/** In the ring, where the stick only makes it faster: held toward the door, all the way and for so long, she lets go. */
function wants(dt, st) { N.want = !N.M && st && st.l > 0.85 && Math.abs(wrap(st.a - Math.atan2(-10.5 - N.p.x, 2.2 - N.p.z))) < 0.55 ? (N.want || 0) + dt : 0; if (N.want < 3.2) return false; N.want = 0; lets(); phase("loose"); return true; }
/** The ring closes behind her. */
function lets() { const b = N.bride, i = N.order.indexOf(b); if (N.phase === "chain") { if (i >= 0) N.order.splice(i, 1); b.in = false; moved(() => { N.A = 0; N.lin = 1; N.loose = true; N.lw = 0; phase("loose"); }); } else { if (!N.lin) N.h = Math.atan2(-10.5 - N.p.x, 2.2 - N.p.z); N.lin = 1; N.loose = true; } N.lu = null; N.spin = Math.min(N.spin, 2.3); N.L.feel("smile"); N.L.hand = N.L.hand2 = null; b.folk.hand = b.folk.hand2 = null; news("lets go"); }
/** In between two of them. */
function again() { const p = N.p, a = Math.atan2(p.x - N.C.x, p.z - N.C.z), x = p.x, z = p.z; let bi = 0, bd = 9; N.order.forEach((d, i) => { const e = wrap(a - d.ra); if (e >= 0 && e < bd) { bd = e; bi = i; } }); moved(() => { N.order = [...N.order.slice(bi), ...N.order.slice(0, bi)]; N.A = a; N.loose = false; N.lin = 1; N.lw = 0.05; phase("ring"); }); N.ht = Math.max(0, GO.round - 6.5); N.lu = { ox: x - N.C.x - Math.sin(a) * N.Rr, oz: z - N.C.z - Math.cos(a) * N.Rr }; N.near = null; N.L.feel("laugh"); news("in again"); if (!hear("ring.hand", 3, 0)) tone(hz(SCALE[3] + 12), 0.16, "triangle", 0.10); }
/** She was here before, and went: it has gone on without her. */
function goingOn(n) { N.lin = 1; N.loose = true; N.lw = 0; N.A = 0; N.spin = 2.3; const l = N.women.slice(0, Math.max(9, Math.min(n, N.women.length))); for (const d of l) { d.in = true; d.w = 1; d.sat = false; d.t0 = -9; d.folk.feel("laugh"); N.order.push(d); } for (const d of N.women) if (!d.in) { d.sat = false; d.rise = -9; d.x = d.ex; d.z = d.ez; } N.bride.x = N.C.x; N.bride.z = N.C.z; N.bride.folk.feel("laugh"); N.Rr = Math.max(2.0, l.length * 0.92 / (2 * PI)); angles(0); N.order.forEach((d, i) => { target(d, i, _q); d.x = _q.x; d.z = _q.z; d.h = _q.h; d.slot = i + 1; }); N.aunt.pose("clap", 0).feel("laugh"); N.done.add("auntclaps"); }
function news(what) { N.log.push([+N.t.toFixed(1), what]); }
const once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f && f(); return true; } return false; }, said = id => talk.log.indexOf(id, N.log0) >= 0, phase = k => { N.phase = k; N.ht = 0; news(k); };
const go = (dt, to, v) => { const da = wrap(to - N.h); N.w = lerp(N.w, cl(da * 4.4, -GO.turn, GO.turn), tau(dt, 12)); N.h = wrap(N.h + N.w * dt); N.v = lerp(N.v, v, tau(dt, 5)); N.p.x += Math.sin(N.h) * N.v * dt; N.p.z += Math.cos(N.h) * N.v * dt; };
/** She stays on the floor: along its edge, never into a table. Whoever heads for the door comes round the tables to it. */
function edge(k = 1) { const p = N.p, a = R.floor[0] * k, b = R.floor[1] * k, q = Math.hypot(p.x / a, p.z / b); if (q > 1 && !(p.x < -5 && Math.abs(p.z - 2.4) < 1.5)) { p.x /= q; p.z /= q; if (p.x < -3 && !N.M && N.v > 0.5 && Math.abs(wrap(N.h - Math.atan2(-10.5 - p.x, 2.2 - p.z))) < (N.loose ? 1.0 : 0.6)) { const e = Math.atan2(p.x / a, p.z / b), w = Math.atan2(-5.4 / a, 2.4 / b), d = cl(wrap(w - e), -0.4, 0.4) * N.v * 0.02; p.x = Math.sin(e + d) * a; p.z = Math.cos(e + d) * b; } } const dt = Math.min(0.05, N.t - (N.et ?? N.t)); N.et = N.t;
    // (straight against a table: she doesn't run on the spot, she slides along the edge of the floor, the way she was turning already, or the way the dance goes)
    if (q > 1 && N.v > 0.5 && !(p.x < -5 && Math.abs(p.z - 2.4) < 1.5)) { const e = Math.atan2(p.x / a, p.z / b), tx = Math.cos(e) * a, tz = -Math.sin(e) * b, l = Math.hypot(tx, tz), g = (Math.sin(N.h) * tx + Math.cos(N.h) * tz) / l; N.blk = Math.min(1, (N.blk || 0) + dt * 2.5); if (!N.slid) N.slid = Math.abs(g) > 0.12 ? Math.sign(g) : 1; if (g * N.slid < -0.8) N.slid = -N.slid; if (g * N.slid < 0.55) { const d = N.slid * (0.55 - g * N.slid) * N.v * N.blk * dt / l; p.x = Math.sin(e + d) * a; p.z = Math.cos(e + d) * b; } } else if (q < 0.97) { N.blk = 0; N.slid = 0; }
    if (p.x < -10.6 && N.phase !== "out") p.x = -10.6; }
/** the stick, as one sees the room */
const stick = () => { const x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)); return l > 0.25 ? { l, a: Math.atan2(x, -y) } : null; };
/** by itself: round the floor, a little inside the hands that are held out */
function roundWay() { const p = N.p, a = Math.atan2(p.x / R.floor[0], p.z / R.floor[1]) + 0.42, [x, z] = on(a, 0.80); return Math.atan2(x - p.x, z - p.z); }

function tick(dt, Pr) {
    if (!N.t && !N.still) fade(0, 0.8, N.white ? "#fff" : "#000");      // (the last picture was a flash)
    N.t += dt; N.ht += dt; N.band.update(dt); const use = !!(Pr.interact || Pr.confirm), st = stick(); if (st || use) N.idle = 0; else N.idle += dt; if (use) N.lastUse = N.t;
    const f = N.still ? stillTick : PH[N.phase]; f && f(dt, st, use); if (N && !N.still && N.order.length > 1 && use) up(); people(dt); if (N.S.push && (N.phase === "grow" || N.phase === "middle") && N.S.push(N.C.x, N.C.z, N.Rr, dt)) { if (once("tables")) news("tables"); if (N.t - (N.scr || -9) > 0.55) { N.scr = N.t; if (!hear("ring.chair", N.scrs = (N.scrs || 0) + 1, Math.sin(N.t))) noise(0.18, 0.07, 700); } } N.S.tick(dt); view(dt);
}
const PH = {
    in(dt, st) { go(dt, PI / 2 + 0.25, N.ht < 1.9 ? 1.6 : 0); if (N.ht > 0.5) once("cake", () => { if (!hear("ring.cake")) noise(0.12, 0.10, 500); }); if (N.M) { if (N.ht > 1.0) once("whose", () => { talk.say("whoseside"); talk.say("thedriver"); }); } if (N.loose) { if (N.ht > 2.1 && said("thedriver") || N.ht > 6) phase("loose"); return; } if (N.ht > (N.M ? 1.2 : 0.9)) once("nobody", () => talk.say("nobodydances")); if (N.ht > 2.1 && (said("nobodydances") || N.ht > 6)) phase("free"); },
    /** An empty floor, and everybody looks at their plates. */
    free(dt, st, use) {
        const p = N.p, K = N.knee, d = Math.hypot(p.x - K.x, p.z - K.z); if (st) { go(dt, st.a, GO.v * st.l * (d < 1.6 ? 0.5 : 1)); edge(); } else if (N.kn && d < 2.2) go(dt, Math.atan2(K.x - p.x, K.z - p.z), 0); else if (N.bridal) { const to = [K.x + 0.9, K.z - 0.7]; go(dt, Math.atan2(to[0] - p.x, to[1] - p.z), Math.hypot(to[0] - p.x, to[1] - p.z) > 0.4 ? 2.3 : 0); } else N.v = lerp(N.v, 0, tau(dt, 8)); { const dx = p.x - K.x, dz = p.z - K.z, q = Math.hypot(dx, dz); if (q < 0.72) { p.x = K.x + dx / q * 0.72; p.z = K.z + dz / q * 0.72; } }
        if (atDoor(dt, st, 0.35)) return;
        const M = N.M, md = M ? Math.hypot(p.x - M.obj.position.x, p.z - M.obj.position.z) : 9; if (M && md < 1.9) { N.near = { folk: M, x: M.obj.position.x, z: M.obj.position.z }; once("watching", () => { talk.say("imwatching"); news("watching"); }); } else N.near = d < 2.3 ? K : null;
        if (d < 2.0) { N.held += dt; once("knee", () => { N.kn = true; talk.say("badknee"); K.folk.pose("nono", 0.25); news("knee"); }); if (N.kn && said("badknee") && talk.idle()) { N.wait = (N.wait || 0) + dt * (use ? 6 : 1); if (N.wait > GO.hold * 0.6) once("one", () => { talk.say("allrightone"); K.folk.pose("allright", 0.3); }); } if (said("allrightone") && !K.in) { join(K); phase("chain"); } } else { N.held = 0; N.wait = Math.max(0, (N.wait || 0) - dt); }
        // nobody does anything, or nothing that gets her anywhere: the bride does
        N.goes.tick(dt, d); if (!N.bridal && N.ht > GO.alone && (N.idle > 4 || N.goes.gone) && !N.kn) { N.bridal = true; news("bride"); } if (N.bridal && !N.bride.in) { const b = N.bride, dx = p.x + 0.7 - b.x, dz = p.z - b.z, q = Math.hypot(dx, dz); if (q > 0.5) { b.x += dx / q * Math.min(q, 3.4 * dt); b.z += dz / q * Math.min(q, 3.4 * dt); b.h = Math.atan2(dx, dz); b.v = 3.4; } else join(b, true); }
    },
    /** She has let go, and they've closed the ring without her. To the door, or in again: near them, or when nobody steers, she's back in it. */
    loose(dt, st) {
        const p = N.p, r = Math.hypot(p.x - N.C.x, p.z - N.C.z), M = N.M; let to = N.h, v = 0; if (st) { to = st.a; v = GO.v * st.l; } else if (N.idle > 1.6) { to = Math.atan2(N.C.x - p.x, N.C.z - p.z); v = 2.6; } go(dt, to, v); edge(); N.spin = lerp(N.spin, 2.3, tau(dt, 2)); N.near = null; if (M && Math.hypot(p.x - M.obj.position.x, p.z - M.obj.position.z) < 1.9) { N.near = { folk: M, x: M.obj.position.x, z: M.obj.position.z }; once("watching", () => { talk.say("imwatching"); news("watching"); }); }
        if (atDoor(dt, st, 0.35)) return; const off = st && !M && Math.abs(wrap(st.a - Math.atan2(-10.5 - p.x, 2.2 - p.z))) < 0.8;          // (whoever is on the way to the door runs through under their arms)
        if (!off && N.ht > 0.9 && Math.abs(r - N.Rr) < 0.55 && (Math.cos(N.h - Math.atan2(N.C.x - p.x, N.C.z - p.z)) * (r > N.Rr ? 1 : -1) > 0.2 || N.idle > 1.6)) again();
    },
    /** Out by herself. The music stays in there. */
    leaves(dt) { const p = N.p, to = p.x > -9.4 ? [-9.8, 2.1] : [-14, 2.2]; go(dt, Math.atan2(to[0] - p.x, to[1] - p.z), 3.0); N.spin = lerp(N.spin, 2.3, tau(dt, 2)); N.band.hands(Math.max(0, Math.round((N.order.length + 1) * (1 - N.ht / 1.6)))); if (N.ht > 0.7) once("dark", () => { fade(1, 0.8); }); if (N.ht > 1.6) N.left = true; },
    /** Whoever holds a hand out as she runs past. */
    chain(dt, st) {
        if (atDoor(dt, st, 0.8)) return;
        const p = N.p, way = roundWay(); let to = way, v = GO.v; if (st) { to = st.a; const off = wrap(way - to); if (Math.abs(off) < 1.1) to += off * 0.25; v = lerp(2.2, GO.top, st.l); } go(dt, to, v - Math.min(1, Math.abs(N.w) * 0.3)); edge(0.94); N.th.go(p.x, 0, p.z);
        let best = null, bd = GO.reach; N.near = null; let nd = 2.6; const lap = N.order.length > 6 || N.ht > 11; N.women.forEach((d, i) => { if (d.in) return; if (d.sat && (!d.lap || lap) && N.ht > 0.3 + (i % 4) * 0.35) { d.sat = false; d.rise = N.t; } if (d.sat || N.t - (d.rise || 0) < 0.4) return; const q = Math.hypot(d.x - p.x, d.z - p.z); if (q < nd) { nd = q; N.near = d; } if (q < bd) { bd = q; best = d; } }); if (best && N.comboT > 0.78) join(best);
        const n = N.order.length; if (n > 5 && Math.hypot(p.x - N.bseat[0], p.z - N.bseat[1]) < 4.2 && !N.M) once("bubby", () => { talk.say("leftbench"); news("bubby"); }); if (n > 8 && (N.M || said("leftbench"))) once("more", () => talk.say("moreofthis")); if (n >= GO.ring - 1 || N.ht > GO.late) ring();
    },
    ring(dt, st) { if (wants(dt, st)) return; N.spin = lerp(N.spin, 2.3 + (st ? 0.7 * st.l : 0), tau(dt, 2)); if (!st && !N.done.has("up") && N.ht > 5.5 && beatNow()) up(true); fill(dt, 15, 0.8); if (N.ht > GO.round) { phase("middle"); toMiddle(); } },
    middle(dt, st) { N.spin = lerp(N.spin, 2.6, tau(dt, 2)); N.pairW = lerp(N.pairW || 2.4, 3.0 + (st ? 2.6 * st.l : 0.6 * Math.sin(N.t * 0.9)), tau(dt, 2.2)); fill(dt, 18, 1.6); if (N.ht > 1.3) once("conf", () => { N.S.confetti(0, 0.2); N.L.confetti(true); news("confetti"); if (!hear("ring.confetti")) noise(0.16, 0.16, 900); }); if (N.ht > 7.4) once("conf2", () => { N.S.confetti(0.6, 0.4); news("confetti"); }); if (N.ht > GO.middle) phase("grow"); },
    grow(dt, st) { if (N.ht < 8 && wants(dt, st)) return; N.spin = lerp(N.spin, 3.1, tau(dt, 1)); N.pairW = lerp(N.pairW, 4.2 + (st ? 1.5 * st.l : 0), tau(dt, 1)); fill(dt, GO.most, 0.42); if (N.ht > 8.2) once("hot", () => { talk.say("everybodyout"); N.aunt.pose("out", 0.25).feel("calls"); news("out"); }); if (N.ht > 9.6) once("doors", () => { N.S.doors(1); if (!hear("ring.doors")) { noise(0.25, 0.25, 300); tone(80, 0.3, "triangle", 0.2, 46); } rumble(0.7, 0.4, 200); }); if (N.ht > 10.4) { phase("out"); open(); } },
    /** Out of the door, past the photos. */
    out(dt, st) { const p = N.p; let to; if (N.lead < N.path.length) { const q = N.path[N.lead]; if (Math.hypot(q[0] - p.x, q[1] - p.z) < 0.9) N.lead++; to = Math.atan2(q[0] - p.x, q[1] - p.z); } else to = -PI / 2; go(dt, to, 4.6); N.th.go(p.x, 0, p.z); N.S.push(0, 0, 0, dt); if (p.x < -13.2 && N.t - (N.boardT || N.t) > 3.3) N.gone = true; },
};
const beatNow = () => { const b = N.band.beat(); return Math.abs(b - Math.round(b)) * BEAT < 0.04; };
/** She takes Lulu's hand, or the last one's. */
function join(d, quiet) {
    const p = N.p; d.in = true; d.w = 0; d.t0 = N.t; d.sat = false; if (N.phase === "free" || N.phase === "chain") N.order.unshift(d); else N.order.push(d); d.slot = 1; d.v = GO.v; const s = N.order.length; if (!N.band0) { N.band0 = true; }
    N.band.hands(s + 1); N.combo = N.comboT < 2.6 ? N.combo + 1 : 0; N.comboT = 0; N.five = 0.25; target(d, 0, _q); d.ox = d.x - _q.x; d.oz = d.z - _q.z; if (d.folk) d.folk.feel("laugh"); news("hand"); if (quiet) return; const wait = N.band.next(0.5) % (BEAT / 2); if (!hear("ring.hand", N.combo, wait)) { noise(0.04, 0.10, 1900, wait); tone(hz(SCALE[N.combo % SCALE.length] + 12), 0.16, "triangle", 0.10, 0, wait); } rumble(0.12, 0.35, 40); if (s === 1) N.L.feel("laugh"); void p;
}
/** From the edge into the ring, one after the other, between two who let go for a moment. */
function fill(dt, most, every) { N.fillT = (N.fillT || 0) + dt; if (N.order.length >= most || N.fillT < every) return; N.fillT = 0; const d = N.women.find(q => !q.in) || N.more.find(q => !q.in); if (!d) return; d.in = true; d.w = 0; d.sat = false; d.t0 = N.t; let bi = 1, bd = 1e9; N.order.forEach((q, i) => { const e = Math.hypot(q.x - d.x, q.z - d.z); if (i && e < bd) { bd = e; bi = i; } }); N.order.splice(bi, 0, d); N.fresh = d; if (d.folk) d.folk.feel("laugh"); N.band.hands(N.order.length + 1); if (N.order.length % 3 === 0) news("hand"); if (!hear("ring.hand", N.order.length, 0)) tone(hz(SCALE[N.order.length % SCALE.length] + 12), 0.12, "triangle", 0.05); }
/** All in: everybody to the middle with their arms up, and out again. */
function up(quiet) { if (N.t - N.pulse < 0.85) return; const b = N.band.beat(), good = quiet || Math.abs(b - Math.round(b)) * BEAT < GO.beat; N.pulse = N.t; N.good = good; once("up"); if (!quiet) { news("up"); rumble(good ? 0.7 : 0.25, 0.4, good ? 120 : 50); } if (!hear("ring.hop", good)) { if (good) { tone(98, 0.16, "sine", 0.28, 46); noise(0.07, 0.16, 1700); } else noise(0.05, 0.07, 1100); } }
/** 0 … 1 … 0: how far they're in just now */
const inn = () => { const u = (N.t - N.pulse) / 0.9; return u < 0 || u > 1 ? 0 : Math.sin(PI * ease(u)) * (N.good ? 1 : 0.35); };

// ── who is where ──
const _q = {}, moved = f => { for (const d of N.order) { d.wx = d.x; d.wz = d.z; } N.lx = N.p.x; N.lz = N.p.z; f(); angles(0); N.order.forEach((d, i) => { target(d, i, _q); d.ox = d.wx - _q.x; d.oz = d.wz - _q.z; }); };
function ring() { moved(() => { const p = N.p; N.A = Math.atan2(p.x - N.C.x, p.z - N.C.z); N.Rr = Math.hypot(p.x - N.C.x, p.z - N.C.z); N.spin = N.v; phase("ring"); N.lin = 1; }); N.lu = { ox: 0, oz: 0 }; }
/** The bride runs in and takes Lulu with her into the middle. */
function toMiddle() { const b = N.bride, i = N.order.indexOf(b); if (i >= 0) N.order.splice(i, 1); b.in = false; N.lin = 0; N.phi = Math.atan2(N.p.x - N.C.x, N.p.z - N.C.z); N.pairW = 2.4; N.pairK = 0; N.b0 = { x: b.x, z: b.z }; N.l0 = { x: N.p.x, z: N.p.z }; N.pairR = Math.hypot(N.p.x - N.C.x, N.p.z - N.C.z); b.folk.feel("laugh"); }
/** The ring opens at the door side; Lulu in front, the bride's hand in hers. */
function open() {
    const C = N.C, r = N.Rr, k0 = N.order.length, b = N.bride, a0 = -2.35; let bi = 0, bd = 9; N.order.forEach((d, i) => { const e = Math.abs(wrap(Math.atan2(d.x - C.x, d.z - C.z) - a0)); if (e < bd) { bd = e; bi = i; } }); N.order = [...N.order.slice(bi), ...N.order.slice(0, bi)]; N.order.unshift(b); b.in = true; b.w = 1; if (N.M) { const o = N.M.obj; N.order.unshift({ name: "mirel", folk: N.M, x: o.position.x, z: o.position.z, h: o.rotation.y, ox: 0, oz: 0, w: 1, in: true }); } const long = (k0 + 2) * GO.gap; N.th.lay([[C.x + Math.sin(a0 - long / r) * r, 0, C.z + Math.cos(a0 - long / r) * r]]); for (let s = long; s >= 0; s -= 0.25) { const a = a0 - s / r; N.th.go(C.x + Math.sin(a) * r, 0, C.z + Math.cos(a) * r); }
    N.lead = 0; N.path = [on(-1.92, 0.93), [-7.0, 0.9], [-9.6, 2.1], [-12, 2.2]]; const lx = N.p.x, lz = N.p.z; for (const d of N.order) { d.wx = d.x; d.wz = d.z; } N.p.x = C.x + Math.sin(a0) * r; N.p.z = C.z + Math.cos(a0) * r; N.h = a0 + PI / 2; N.v = 2.2; N.lu = { ox: lx - N.p.x, oz: lz - N.p.z }; N.order.forEach((d, i) => { d.slot = i + 1; target(d, i, _q); d.ox = d.wx - _q.x; d.oz = d.wz - _q.z; });
    N.band.at("street");
}
/** Where each of the ring stands: its angle, from how much room each of them already has. */
function angles(dt) { N.lw = cl((N.lw ?? 1) + (N.loose ? -1.6 : 1.6) * dt); let W = N.lin ? Math.max(0.001, N.lw) : 0; for (const d of N.order) { if (dt) d.w = Math.min(1, (d.w || 0) + dt * 2); W += Math.max(0.001, d.w); } N.sum = W; const inc = N.lin ? 1 : 0.5; let a = N.lin ? N.lw : 0; for (const d of N.order) { d.ra = N.A - (a + d.w * 0 - (N.lin ? 0 : 0) + (N.lin ? 0 : inc * 0)) * 2 * PI / W; a += Math.max(0.001, d.w); } }
const lin = () => N.lin && !N.loose;          // (she's one of the ring)
const isRing = () => N.loose || N.phase === "ring" || N.phase === "middle" || N.phase === "grow" || N.still;
function target(d, i, o) { if (isRing()) { const r = N.Rr * (1 - 0.36 * inn()), a = d.ra; o.x = N.C.x + Math.sin(a) * r; o.z = N.C.z + Math.cos(a) * r; o.h = a + PI / 2; } else { N.th.at(N.th.head - d.slot * GO.gap, _t); o.x = _t.x; o.z = _t.z; o.h = _t.h; } return o; }
const _t = {}, _o = {}, _L = new V3(), _R = new V3(), mid = (o, x, y, z, left, w = 1) => { o = o || {}; o.x = x; o.y = y; o.z = z; o.w = w; o.left = left; return o; };
function people(dt) {
    const L = N.L, p = N.p, b = N.band.beat(), O = N.order, rg = isRing(), k = tau(dt, 3.4), hopping = inn(), who = talk.speaking(); N.comboT += dt; N.five = Math.max(0, N.five - dt);
    if (rg) { const n = N.sum || 12, want = Math.max(N.still ? 1.5 : 2.0, n * (N.phase === "middle" ? 1.15 : 0.92) / (2 * PI)); N.Rr = lerp(N.Rr, want, tau(dt, 1.4)); N.A = wrap(N.A + N.spin / Math.max(1.6, N.Rr) * dt); angles(dt); }
    // Lulu
    const pair = N.phase === "middle" || N.phase === "grow" || N.still && N.pairOn; if (N.lu) { N.lu.ox -= N.lu.ox * k; N.lu.oz -= N.lu.oz * k; } if (rg && lin()) { const r = N.Rr * (1 - 0.36 * hopping); p.x = N.C.x + Math.sin(N.A) * r; p.z = N.C.z + Math.cos(N.A) * r; N.h = N.A + PI / 2; }
    if (pair) { N.pairK = Math.min(1, (N.pairK || 0) + dt / 1.3); N.phi += N.pairW * dt * ease(N.pairK) * (N.still ? 1 : 1.3 + 0.9 * Math.cos(2 * (N.phi - (N.eye || 0))));          // (quick where one would hide the other from the picture, slow where one sees both their faces)
        const q = ease(N.pairK), r = lerp(N.pairR, 0.43, q), B = N.bride; p.x = N.C.x + Math.sin(N.phi) * r; p.z = N.C.z + Math.cos(N.phi) * r; N.h = wrap(N.phi + PI); const bx = N.C.x - Math.sin(N.phi) * 0.43, bz = N.C.z - Math.cos(N.phi) * 0.43; B.x = lerp(N.b0.x, bx, q); B.z = lerp(N.b0.z, bz, q); B.h = q < 0.6 ? Math.atan2(bx - N.b0.x, bz - N.b0.z) : N.phi; B.v = q < 0.7 ? 3 : 0; }
    const lx = p.x + (N.lu ? N.lu.ox : 0), lz = p.z + (N.lu ? N.lu.oz : 0), hp = hopping * 0.20 + (O.length && !N.still ? 0.03 * Math.max(0, Math.sin(b * PI)) : 0); N.at = N.at || {}; N.at.x = lx; N.at.z = lz; L.obj.position.set(lx, hp, lz); L.obj.rotation.set(0, N.h, 0);
    // the others
    const seq = rg && lin() ? [{ x: lx, z: lz }, ...O] : rg ? O : [{ x: lx, z: lz }, ...O], n = O.length; O.forEach((d, i) => { d.slot = lerp(d.slot ?? i + 1, i + 1, tau(dt, 6)); target(d, i, _q); const e = Math.exp(-dt * 3.4); d.ox *= e; d.oz *= e; const x = _q.x + d.ox, z = _q.z + d.oz; d.v = Math.min(5, Math.hypot(x - d.x, z - d.z) / Math.max(dt, 1e-3)); d.x = x; d.z = z; d.h = d.h + wrap(_q.h - d.h) * tau(dt, 9); d.hop = hp * 0.9; });
    const link = i => { const a = seq[i], c = seq[(i + 1) % seq.length]; if (!c || !rg && i === seq.length - 1) return null; const dd = Math.hypot(a.x - c.x, a.z - c.z); return dd > 1.7 || (c.t0 && N.t - c.t0 < 0.25) ? null : { x: (a.x + c.x) / 2, y: 0.98 + hp + 0.52 * hopping + 0.02 * Math.sin(b * PI + i) + (N.loose ? 0.62 * cl(1.7 - Math.hypot((a.x + c.x) / 2 - lx, (a.z + c.z) / 2 - lz)) : 0), z: (a.z + c.z) / 2 }; };
    const links = seq.map((_, i) => link(i)), pose = hopping > 0.35 && N.good ? "hop" : "chain", off = rg && !lin() ? 0 : 1; O.forEach((d, i) => { const f = d.folk, s = i + off, front = links[(s - 1 + seq.length) % seq.length], back = links[s]; if (!f) { d.F = front; d.B = back; return; } f.obj.position.set(d.x, d.hop, d.z); f.obj.rotation.set(0, d.h, 0); if (d.pose !== pose) f.pose(d.pose = pose, 0.14); f.hand = front ? mid(f.hand, front.x, front.y, front.z, false) : null; f.hand2 = back ? mid(f.hand2, back.x, back.y, back.z, true) : null; f.look(null); f.update(dt, { walk: d.v, wind: d.v * 0.5 }); });
    // Lulu's hands
    const free = N.phase === "free" || N.phase === "in" || !!N.loose, c = Math.cos(N.h), s = Math.sin(N.h); if (pair && N.pairK > 0.55) { const y = 1.12 + 0.06 * Math.sin(b * PI) + 0.45 * hopping; L.hand = mid(L.hand, N.C.x - c * 0.34, y, N.C.z + s * 0.34, false); L.hand2 = mid(L.hand2, N.C.x + c * 0.34, y, N.C.z - s * 0.34, true); const B = N.bride.folk; B.hand2 = mid(B.hand2, L.hand.x, y, L.hand.z, true); B.hand = mid(B.hand, L.hand2.x, y, L.hand2.z, false); }
    else { const back = O.length && !N.loose ? links[0] : null, front = rg && lin() ? links[seq.length - 1] : null; L.hand2 = back ? mid(L.hand2, back.x, back.y, back.z, true) : null; if (front) L.hand = mid(L.hand, front.x, front.y, front.z, false); else { let w = 0; const d = N.near; if (d) { const dx = d.x - lx, dz = d.z - lz, l = Math.hypot(dx, dz) || 1; _L.set(lx + dx / l * 0.50, 0.98, lz + dz / l * 0.50); w = cl((2.6 - l) / 0.6); } if (w < 0.03 && O.length && !free) { _L.set(lx - c * 0.36, 1.54 + 0.07 * Math.sin(b * PI), lz + s * 0.36); w = 0.95; } const g = N.lh || (N.lh = _L.clone()); if (g.distanceTo(_L) > 1.2) g.copy(_L); else g.lerp(_L, tau(dt, 14)); L.hand = w > 0.02 ? mid(L.hand, g.x, g.y, g.z, false, w) : null; } }
    const lp = pair ? "dance" : N.still ? N.lpose || "stand" : free ? (N.near ? "holdout" : "stand") : hopping > 0.35 && N.good ? "hop" : "chain"; if (N.pose !== lp) L.pose(N.pose = lp, 0.2); L.look(free && N.near ? head(N.near.folk) : null); L.update(dt, { walk: pair ? 0 : rg && lin() ? N.spin : N.v, talk: who === "lulu", wind: pair ? 2.5 : N.v * 0.5 });
    // who isn't in it yet
    for (const d of N.women) if (!d.in) { const f = d.folk, me = Math.hypot(d.x - lx, d.z - lz) < 5.5; if (!N.still && d !== N.knee) { const q = d.sat ? "sit" : N.t - (d.rise || 0) < 0.5 ? "stand" : N.near === d || Math.hypot(d.x - lx, d.z - lz) < 5 ? "holdout" : "clap"; if (d.pose !== q) { f.pose(d.pose = q, 0.35); if (q !== "sit") f.feel("smile"); } if (!d.sat) { const g = tau(dt, 3); d.x = lerp(d.x, d.ex, g); d.z = lerp(d.z, d.ez, g); } } f.obj.position.set(d.x, 0, d.z); if (!d.sat && !N.still) d.h += wrap(Math.atan2(lx - d.x, lz - d.z) - d.h) * tau(dt, 4); f.obj.rotation.set(0, d.h, 0); if (d === N.knee && d.in) continue; f.hand = null; f.look(me ? head(L) : null); f.update(dt, { talk: d === N.knee && who === "knee" }); }
    { const B = N.bride; if (!B.in) { const f = B.folk; f.obj.position.set(B.x, pair && N.pairK > 0.55 ? hp : 0, B.z); f.obj.rotation.set(0, B.h, 0); const q = N.still && !N.pairOn ? "stand" : pair && N.pairK > 0.55 ? "dance" : N.bridal || pair ? "chain" : O.length > 4 ? "cheer" : O.length ? "clap" : "stand"; if (B.pose !== q) f.pose(B.pose = q, 0.25); if (!pair) f.hand = f.hand2 = null; f.look(pair && N.pairK > 0.55 ? head(L) : null); f.update(dt, { walk: B.v || 0, wind: pair ? 2.2 : 0 }); if (!pair && !N.bridal) B.v = 0; } }
    if (!N.still) { const f = N.aunt; if (N.phase === "chain" && N.ht > 1) once("auntclaps", () => f.pose("clap", 0.4).feel("laugh")); f.look(head(L)); f.update(dt, { talk: who === "aunt" }); const Y = N.bubby; Y.look(Math.hypot(lx - N.bseat[0], lz - N.bseat[1]) < 4.5 ? head(L) : null); Y.update(dt, { talk: who === "bubby", sit: true }); if (N.M && N.phase !== "out") { if (O.length > 3) once("mclap", () => N.M.pose("clap", 0.5).feel("laugh")); N.M.look(head(L)); N.M.update(dt, { talk: who === "mirel" }); } }
    band(dt, b); rest(b, hopping);
}
const _h = new V3(), head = f => f && f.B && f.B.head ? f.B.head.getWorldPosition(_h).setY(_h.y + 0.12).clone() : null;
/** Whoever's part it is lifts what he has and plays. */
function band(dt, b) {
    const n = N.quiet ? 0 : N.order.length + (N.order.length ? 1 : 0), a = N.acc, on_ = n >= 2, y0 = R.stage[4]; a.squeeze = on_ ? 0.5 + 0.5 * Math.sin(b * PI / 2) : 0.1; if (N.acc.on_ !== on_) { a.on_ = on_; a.feel(on_ ? "laugh" : "smile"); } a.obj.position.y = y0 + (on_ ? 0.025 * Math.abs(Math.sin(b * PI)) : 0); a.update(dt, {});
    for (const m of N.men) {
        const go_ = n >= m.n; if (go_ && !m.on) { m.on = true; m.f.feel("laugh"); news(m.k); } if (!go_) m.on = false; m.u = lerp(m.u, go_ ? 1 : 0, tau(dt, 6)); const o = m.f.obj, u = m.u, g = m.g, h = o.rotation.y, c = Math.cos(h), s = Math.sin(h), at = (x, y, z) => ({ x: o.position.x + c * x + s * z, y: o.position.y + y, z: o.position.z - s * x + c * z }); o.position.y = y0 + 0.03 * u * Math.abs(Math.sin(b * PI + 1)); const q = (p, left) => ({ ...p, w: 1, left });
        if (m.k === "clarinet") { const t = at(0, lerp(1.05, 1.52, u), lerp(0.20, 0.24, u)); g.position.set(t.x, t.y, t.z); g.rotation.set(lerp(-0.15, -0.75 + 0.25 * Math.sin(b * PI / 2), u), h, 0, "YXZ"); const l = -g.rotation.x, y = d => at(0, lerp(1.05, 1.52, u) - Math.cos(l) * d, lerp(0.20, 0.24, u) + Math.sin(l) * d); m.f.hand = q(y(0.33), false); m.f.hand2 = q(y(0.17), true); }
        else if (m.k === "fiddle") { const y = lerp(1.0, 1.40, u), t = at(lerp(0.24, 0.13, u), y, lerp(0.08, 0.14, u)); g.position.set(t.x, t.y, t.z); g.rotation.set(lerp(0.6, -0.10, u), h + 0.55, 0, "YXZ"); const bow = 0.17 * Math.sin(b * PI) * u; g.bow.position.set(-0.06 - bow * 0.9, 0.055, 0.19); g.bow.rotation.set(0, PI / 2 - 0.08, 0); m.f.hand2 = q(at(lerp(0.26, 0.38, u), y + 0.02, lerp(0.12, 0.52, u)), true); m.f.hand = q(at(-0.20 - bow * 0.8, y - 0.03, 0.40 - bow * 0.35), false); }
        else { const t = at(0.02, 0, 0.36); g.position.set(t.x, t.y, t.z); g.rotation.set(-0.10, h + 0.1 * Math.sin(b * PI / 2) * u, 0, "YXZ"); m.f.hand2 = q(at(0.05, 1.45 + 0.10 * Math.sin(b * PI / 4), 0.31), true); m.f.hand = q(at(-0.08 + 0.05 * Math.sin(b * PI) * u, 0.92, 0.52), false); }
        m.f.update(dt, {});
    }
}
/** Everybody without a name: those who come into the ring late, and on the other side of the plants the men. */
function rest(b, up_) {
    const C = N.crowd, cam = N.S.set.camera; C.begin(cam); N.more.forEach((d, i) => { if (N.still) return; const s = Math.sin(d.h), c = Math.cos(d.h), hop = d.in ? d.hop || 0 : 0.03 * Math.max(0, Math.sin(b * PI + i)) * (N.order.length > 3 ? 1 : 0); if (d.in) { const F_ = d.F, B_ = d.B; if (F_) _R.set(F_.x, F_.y, F_.z); else _R.set(d.x + s * 0.4, 1.05, d.z + c * 0.4); if (B_) _L.set(B_.x, B_.y, B_.z); else _L.set(d.x - s * 0.4, 1.0, d.z - c * 0.4); Object.assign(_o, { twist: 0.62, v: d.v }); } else { const k = 0.03 + 0.15 * Math.abs(Math.sin(b * PI + i)) * (N.order.length > 2 ? 1 : 0); _L.set(d.x + c * k + s * 0.27, 1.16 + hop, d.z - s * k + c * 0.27); _R.set(d.x - c * k + s * 0.27, 1.16 + hop, d.z + s * k + c * 0.27); Object.assign(_o, { twist: 0, v: 0 }); } Object.assign(_o, { ph: b * 0.5, hop, glow: 0, ground: 0, size: 1.06, L: _L, R: _R, turn: 0, cut: 0 }); C.put(d.look, d.x, 0, d.z, d.h, _o); }); C.end();
    const M = N.lads; M.begin(cam); if (!N.still) for (let i = 0; i < 11; i++) { const x = 9.9 + (i % 2) * 0.9, z = lerp(-6.6, 6.0, i / 10), h = -PI / 2, on_ = N.order.length > 3, k = 0.03 + 0.15 * Math.abs(Math.sin(b * PI + i)) * (on_ ? 1 : 0), hop = on_ ? 0.05 * Math.max(0, Math.sin(b * PI + i * 2)) : 0; _L.set(x - 0.28, 1.22 + hop, z + k); _R.set(x - 0.28, 1.22 + hop, z - k); Object.assign(_o, { ph: b * 0.5, v: 0, twist: 0, hop, glow: 0, ground: 0, size: 1, L: _L, R: _R, turn: 0, cut: 0 }); M.put(i, x, 0, z, h, _o); } M.end(); void up_;
}

// ── the picture ──
const _e = new V3(), _l = new V3();
function view(dt) {
    const c = N.S.set.camera, tall = c.aspect < 1, p = N.at || N.p, C = N.C; let fov = tall ? 62 : 50, r = 3, cut = false;
    if (N.still) { fov = seeStill(tall, _e, _l) || fov; r = 2; }
    else if (N.phase === "in") { const k = ease(N.ht / 3.5); _e.set(tall ? -11.3 : lerp(-11.6, -11.0, k), tall ? 2.6 : 2.15, tall ? 6.6 : lerp(6.1, 5.6, k)); _l.set(tall ? -5.5 : -4.5, 0.9, tall ? -1.5 : -1.2); fov = tall ? 70 : 58; }
    else if (N.phase === "free" || N.phase === "chain" || N.loose) { const far = N.phase === "free" ? 0 : cl(N.order.length / 9); _e.set(p.x * 0.72, lerp(tall ? 4.4 : 3.2, tall ? 6.6 : 4.4, far), p.z * 0.45 + lerp(tall ? 7.4 : 5.6, tall ? 10.8 : 8.6, far)); _l.set(p.x * 0.86, tall ? 0.6 : 0.85, p.z * 0.75 - 0.4); if (_e.z > 8 && _e.y < 3.6) _e.y = 3.6; }
    else if (N.phase === "ring") { const a = 0.5 * Math.sin(N.ht * 0.33); _e.set(C.x + Math.sin(a) * (tall ? 9.8 : 7.3), tall ? 5.0 : 3.0, C.z + Math.cos(a) * (tall ? 9.8 : 7.3)); _l.set(C.x, tall ? 0.7 : 0.95, C.z); r = 1.6; }
    // from in between: the two of them, and behind them everybody goes by
    else if (N.phase === "middle") { const a = 0.35 - N.ht * 0.42, q = Math.min(N.Rr * (1 - 0.36 * inn()) - 0.95, tall ? 2.8 : 2.4); N.eye = a; _e.set(C.x + Math.sin(a) * q, tall ? 1.95 : 1.75, C.z + Math.cos(a) * q); _l.set(C.x, tall ? 1.05 : 1.12, C.z); fov = tall ? 70 : 60; r = N.ht < 1.6 ? 2.4 : 7; }
    else if (N.phase === "grow") { const k = ease(N.ht / 6); N.eye = Math.atan2(-1.5 * k, lerp(tall ? 7 : 5, tall ? 10 : 8.2, k)); _e.set(C.x - 1.5 * k, lerp(tall ? 5 : 3.6, tall ? 11.5 : 8.4, k), C.z + lerp(tall ? 7 : 5, tall ? 10 : 8.2, k)); _l.set(C.x - 0.6 * k, 0.3, C.z - 0.2); fov = tall ? 72 : 58; r = 1.7; if (N.ht > 8.4) { _l.x -= 3.0 * ease((N.ht - 8.4) / 1.2); } }
    // past the board, out of the door
    else { if (N.ht > 0.9) once("board", () => { cut = true; N.boardT = N.t; news("photo"); }); const k = ease((N.ht - 0.9) / 2.6); if (!N.done.has("board")) { _e.set(-3.6, tall ? 9 : 6.4, 8); _l.set(-4, 0.4, 0.4); } else { _e.set(tall ? -3.4 : lerp(-8.1, -8.5, k), tall ? 1.75 : 1.55, tall ? 0.7 : lerp(-0.1, 0.0, k)); _l.set(-11.4, tall ? 1.2 : 1.42, tall ? 0.72 : lerp(0.05, 0.75, k)); fov = tall ? 60 : 46; r = 9; } }
    if (!isFinite(_e.x)) return; const k = N.snap || cut ? 1 : tau(dt, r); N.cam.lerp(_e, k); N.look.lerp(_l, k); N.fov = lerp(N.fov || fov, fov, k); N.snap = false; if (N.shot) { N.cam.set(...N.shot[0]); N.look.set(...N.shot[1]); N.fov = N.shot[2]; } c.position.copy(N.cam); c.lookAt(N.look); if (c.fov !== N.fov) { c.fov = N.fov; c.updateProjectionMatrix(); }
    if (!N.still) { N.S.dusk(N.dusk = Math.min(1, N.dusk + dt / 85)); }
}

// ── 3.9 ──
/** The last song: a few are still at it, in the middle of the room. Then the chord, and it's quiet. */
function last() {
    const S = N.S; N.p.x = 0; N.p.z = 0.4; N.lin = 0; N.A = 0; N.spin = 2.2; N.phi = 0; N.pairW = 2.4; N.pairK = 1; N.pairR = 0.43; N.pairOn = true; N.b0 = { x: 0, z: 0 }; S.dusk(1); S.rain(1); S.cake.visible = false; N.aunt.obj.visible = false; N.bubby.obj.visible = false; N.L.feel("laugh"); N.bride.folk.feel("laugh"); S.set.hemi.intensity *= 0.72; for (const l of S.lights) l.intensity *= 0.8;
    const cake = S.tower(1); cake.position.set(R.cake[0], 0.77, R.cake[1]); for (let i = 0; i < 3; i++) S.confetti(rnd(i) * 3 - 1.5, rnd(i + 4) * 2 - 1); N.women.forEach((d, i) => { if (i < 7) { d.in = true; d.w = 1; d.sat = false; N.order.push(d); d.folk.feel("laugh"); } else d.folk.obj.visible = false; }); N.women = N.women.slice(0, 7); angles(0); N.order.forEach((d, i) => { target(d, i, _q); d.x = _q.x; d.z = _q.z; d.h = _q.h; });
    // somebody has begun to put the chairs up
    S.chairs.forEach((c, i) => { const t = c.t; if (t.i % 2 === 0 && t.i !== 2) { const k = i % 5; c.up = 0.02 + k * 0.17; c.sx = t.x + Math.sin(t.a) * 1.0 - 0.9; c.sz = t.z + 0.6; c.ry = t.a + PI + (rnd(i) - 0.5) * 0.12; } }); { const t = S.T[2]; N.tab = t; t.x = 4.2; t.z = 3.2; } S.lay();
    const G = N.getz = FOLK.getz(); G.obj.position.set(4.2, 0, 1.75); G.obj.rotation.y = 0; S.set.scene.add(G.obj); G.pose("stand", 0); N.rag = P.box(0.20, 0.02, 0.14, "#e9e4d6", 4.2, 0.785, 2.6); S.set.own(N.rag.geometry, N.rag.material); S.set.scene.add(N.rag);
    N.sack = sack(); N.sack.visible = false; N.sack.traverse(o => { if (o.isMesh) S.set.own(o.geometry, o.material); }); S.set.scene.add(N.sack); N.band.at("hall"); N.band.hands(12); N.doors = 0;
}
/** A little net bag of chocolate coins, tied at the top. */
function sack() { const g = new THREE.Group(), c = new THREE.Group(); for (let i = 0; i < 14; i++) { const q = FOLK.chocCoin(), a = i * 2.4, r = 0.035 * Math.sqrt((i % 7) / 6); q.position.set(Math.sin(a) * r, 0.02 + Math.floor(i / 5) * 0.026, Math.cos(a) * r); q.rotation.set(rnd(i) * 1.6, rnd(i + 3) * 3, rnd(i + 7) * 1.2); const m = new THREE.Mesh(q.geometry.clone(), q.material.clone()); m.position.copy(q.position); m.rotation.copy(q.rotation); c.add(m); } const net = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffcf5a", wireframe: true, transparent: true, opacity: 0.45 })); net.scale.y = 0.92; net.position.y = 0.05; const top = P.cyl(0.010, 0.026, 0.05, "#d9ae4a", 0, 0.128, 0, 8), bow = P.box(0.07, 0.014, 0.014, "#b23a4c", 0, 0.118, 0); g.add(c, net, top, bow); g.scale.setScalar(1.25); return g; }
function stillTick(dt, st, use) {
    const L = N.L, G = N.getz; if (N.t > 0.8) once("finish", () => { N.end = N.band.finish(); N.endT = N.t; news("last song"); }); const left = N.end ? N.endT + (N.end.last || 0) - N.t : 9; N.spin = N.end ? lerp(0.0, 2.2, cl(left / 3.5)) : 2.2; if (N.pairOn) N.pairW = N.end ? lerp(0.0, 2.8, cl(left / 4)) : 2.8;
    if (N.end && left < 0) once("stands", () => { N.quiet = true; N.pairOn = false; N.S.set.hemi.intensity *= 0.86; N.bye = N.t; N.lpose = "stand"; N.L.hand = N.L.hand2 = null; N.th.lay([[N.p.x, 0, N.p.z]]); N.bride.folk.hand = N.bride.folk.hand2 = null; N.bride.h = N.phi; N.going = [...N.order]; N.order.length = 0; for (const d of N.going) { d.in = false; d.folk.hand = d.folk.hand2 = null; d.v = 0; } N.L.feel("smile"); phase("still"); if (!hear("ring.night")) noise(0.05, 0.02, 900); });
    if (!N.quiet) return; const u = N.t - N.bye;
    // good night, good night: out by twos, and nobody hurries
    N.going.forEach((d, i) => { const t0 = 1.2 + i * 1.15, f = d.folk; if (u < 0.9) { if (d.pose !== "clap") f.pose(d.pose = "clap", 0.3); return; } if (u < t0) { if (d.pose !== "stand") f.pose(d.pose = "stand", 0.4); return; } const wp = d.wp || 0, W = [[-8.6, 2.1 + (i % 2) * 0.4], [-14.5, 2.2]], q = W[wp]; if (!q) { f.obj.visible = false; return; } const dx = q[0] - d.x, dz = q[1] - d.z, l = Math.hypot(dx, dz); if (l < 0.3) d.wp = wp + 1; d.x += dx / l * 1.35 * dt; d.z += dz / l * 1.35 * dt; d.h += wrap(Math.atan2(dx, dz) - d.h) * tau(dt, 5); d.v = 1.35; }); if (u > 3) N.S.doors(0.9); { const b = N.bride; if (u > 3.4) { const q = [[-8.6, 1.6], [-14.5, 2.2]][b.wp || 0]; if (q) { const dx = q[0] - b.x, dz = q[1] - b.z, l = Math.hypot(dx, dz); if (l < 0.3) b.wp = (b.wp || 0) + 1; b.x += dx / l * 1.5 * dt; b.z += dz / l * 1.5 * dt; b.h += wrap(Math.atan2(dx, dz) - b.h) * tau(dt, 5); b.v = 1.5; } else b.folk.obj.visible = false; } else b.v = 0; }
    { const k = 1 - 0.42 * ease((u - 1) / 9); N.dim0 = N.dim0 || [N.S.set.hemi.intensity, ...N.S.lights.map(l => l.intensity), N.S.set.sun.intensity]; N.S.set.hemi.intensity = N.dim0[0] * k; N.S.lights.forEach((l, i) => { l.intensity = N.dim0[i + 1] * k; }); N.S.set.sun.intensity = N.dim0[3] * k; }
    // she may walk about; the one thing that's left is a man wiping a table
    const p = N.p, gd = Math.hypot(p.x - 3.2, p.z - 1.5); if (!N.give) { if (st && u > 0.8) { go(dt, st.a, 2.4 * st.l); edge(1.02); } else if (u > 7 && N.idle > 4) { if (gd > 0.3) go(dt, Math.atan2(3.2 - p.x, 1.5 - p.z), 1.3); else go(dt, PI / 2, 0); } else N.v = lerp(N.v, 0, tau(dt, 8)); const d = Math.hypot(p.x - 4.2, p.z - 1.75); if (d < 0.75) { p.x = 4.2 + (p.x - 4.2) / d * 0.75; p.z = 1.75 + (p.z - 1.75) / d * 0.75; } if (d < 1.7 && u > 2.5) { N.give = N.t; news("getz"); } }
    const g = N.give ? N.t - N.give : -1, wipe = g < 0.2; { const a = N.t * 5, x = 4.2 + 0.28 * Math.cos(a) * (wipe ? 1 : 0), z = 2.62 + 0.16 * Math.sin(a) * (wipe ? 1 : 0); N.rag.position.set(x, 0.785, z); G.hand = wipe ? mid(G.hand, x, 0.84, z - 0.02, false) : null; }
    if (g >= 0) { go(dt, Math.atan2(4.2 - p.x, 1.75 - p.z), 0); N.v = 0; const want = Math.atan2(p.x - 4.2, p.z - 1.75); G.obj.rotation.y += wrap(want - G.obj.rotation.y) * tau(dt, 5); if (g > 0.5) once("take", () => talk.say("taketake")); if (g > 0.6) once("gpose", () => G.pose("timer", 0.35)); const w = ease((g - 0.7) / 0.5), mx = (p.x + 4.2) / 2, mz = (p.z + 1.75) / 2, k = ease((g - 2.0) / 0.7); if (g > 0.7) { N.sack.visible = true; const a = head(L); if (a) { const lx = p.x + Math.sin(N.h) * 0.24, lz = p.z + Math.cos(N.h) * 0.24; N.sack.position.set(lerp(mx, lx, k), lerp(0.98, 0.95, k), lerp(mz, lz, k)); } G.hand = g < 2.3 ? mid(G.hand, mx + (4.2 - mx) * 0.12, 0.97, mz + (1.75 - mz) * 0.12, false, w) : null; L.hand = mid(L.hand, N.sack.position.x, N.sack.position.y - 0.01, N.sack.position.z, false, ease((g - 1.4) / 0.5)); if (k > 0.5) L.hand2 = mid(L.hand2, N.sack.position.x + Math.cos(N.h) * 0.05, N.sack.position.y, N.sack.position.z - Math.sin(N.h) * 0.05, true, ease((k - 0.5) * 2)); } if (g > 2.0) once("bag", () => { if (!hear("ring.bag")) noise(0.09, 0.08, 4200); }); if (g > 5.4) N.over = true; }
    G.look(g >= 0 ? head(L) : null); G.update(dt, { talk: talk.speaking() === "getz" }); if (N.quiet && N.near) N.near = null; void use;
}
function seeStill(tall, e, l) {
    const p = N.p; if (!N.quiet) { e.set(tall ? -1.4 : -2.6, tall ? 3.2 : 2.3, tall ? 7.6 : 6.2); l.set(0.4, tall ? 0.8 : 0.9, 0); return tall ? 62 : 48; } if (N.give && N.t - N.give > 0.4) { const mx = (p.x + 4.2) / 2, mz = (p.z + 1.75) / 2; e.set(mx - 0.5, 1.55, mz + (tall ? 3.4 : 2.7)); l.set(mx, tall ? 0.95 : 1.02, mz); return tall ? 52 : 42; } e.set(p.x * 0.75 + 0.6, tall ? 3.6 : 2.7, p.z * 0.4 + (tall ? 8.4 : 6.6)); l.set(p.x * 0.85 + 0.9, 0.8, p.z * 0.7); return tall ? 64 : 50;
}
export const COND = { rgout: () => !N || !!N.gone, rgnight: () => !N || !!N.over };
export const SETS = { rghall: { need, enter }, "rghall still": { need, enter } };
