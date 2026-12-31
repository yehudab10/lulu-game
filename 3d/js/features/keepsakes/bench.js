// features/keepsakes/bench.js — THE BENCH ON OCEAN PARKWAY, AND WHO GETS UP FROM IT (fetched only for whoever has somebody sitting there: index.js; the three of them only near it: folk.js)
//   drive by          nobody looks up · honk hello (hello.js): an arm goes up, and she comes to the kerb with it, till the car is past
//   stop              she's at the passenger's door: her own car, with that seat free. Any other car, a friend in the seat, somebody else in it: she stays where she is
//   on the way        she has something to say, rarely: LINES. One at a time, each of them once a ride, never over anybody
//   Lulu gets out     she comes along, on foot too, and gets in again when Lulu does. Out by the bench: she sits down again
// Shabbos and Yom Tov: nobody on the bench but the one who always is, nobody in the car. Whoever drives off without her, is arrested, flies away: she's on the bench again.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { input } from "../../input.js";
import { holyNow } from "../storefronts/hours.js";
import { bubble } from "../roadevents/common.js";
import { live } from "../roadevents/state.js";
import { hourNow } from "../../core/daytime.js";
import { LAP } from "../../world.js";
import { sfxCarDoor } from "../../audio.js";
import * as FOLK from "./folk.js";
import { onHello } from "./hello.js";

export const LINES = {
    front: ["I sit in the front."], friend: ["Say hello to them. Long, short, short.", "There, you see?"], missed: ["You missed one. It's fine. It was right there, but it's fine."],
    wrong: ["Not those, that's the wrong side.", "Well, now you're here, take them."], out: ["Where are you going?", "Five minutes.", "I'll come with you."], jump: ["Oh! Oh, I didn't like that.", "Do it again."],
    again: ["We passed this already. We passed it twice. I'm just saying."], hitch: ["Stop for him. Ask him if he ate.", "I sound like Ettie."], four: ["I like it at this hour. You can hear the traffic lights."], home: ["You can take me home whenever. No rush. There's a light on."],
};
/** Where they sit, along the bench (m, her left is +) and on it; how near one must stop; how far she still is there */
const AT = { bubby: 0.62, mirel: 0.0, bunim: -0.62, z: 0 }, GROUND = 0.05, STOP = 17, FAR = 95, FETCH = 170, GAP = 75, SEAT = [0, -0.33, 0.02], DECK = [0, 0.27, -0.88];
const D = { how: "", g: null, who: null, coming: null, tries: 0, spot: null, st: "bench", t: 0, m: null, way: [], up: 0, door: false, ride: null, quiet: 0, talk: null, holy: false, hid: null, wrap: null };
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const driving = () => ctx.state === "playing" && !!ctx.car && !(ctx.foot && ctx.foot.active), afoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);

// ── the bench ──
function fetch() { if (D.g || D.coming || D.tries > 2) return; D.coming = FOLK.ready().then(() => {
    const g = D.g = new THREE.Group(), w = D.who = { mirel: FOLK.figure("mirel"), bubby: FOLK.figure("bubby"), bunim: FOLK.figure("bunim") }; g.name = "KeepBench"; g.visible = false; D.m = w.mirel; g.add(w.bubby.obj, w.bunim.obj);
    w.bubby.obj.position.set(AT.bubby, 0, AT.z); w.bunim.obj.position.set(AT.bunim, 0, AT.z); w.bubby.feel({ smile: 0.35 }); w.bunim.feel({ smile: 0.3, squint: 0.15 }); w.mirel.feel({ smile: 0.42, squint: 0.1 }); w.bubby.pose("sit", 0); w.bunim.pose("sit", 0); sit(); ctx.scene.add(g);
}).catch(e => { D.coming = null; D.tries++; console.error("[keepsakes] bench", e); }); }
/** She's on it, as if she'd never been away */
function sit() { const m = D.m; if (!m) return; unseat(); D.st = "bench"; D.t = 0; D.ride = null; D.way = []; D.up = 0; m.walk = 0; m.says = false; m.look(null); m.pose("bench", 0); m.obj.scale.setScalar(1); D.g.add(m.obj); m.obj.position.set(AT.mirel, 0, AT.z); m.obj.rotation.set(0, 0, 0); m.obj.visible = true; }
/** The bubby who always sits there is the same one: with company she's drawn by folk.js (what she says is hers either way) */
function alone(yes) {
    const L = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.LIFE, r = !yes && L && L.people.find(p => p.id === "bubby"), o = r ? r.p.obj : null; if (o === D.hid) return;
    if (D.hid) D.hid.traverse(q => q.layers.set(0)); if (o) o.traverse(q => q.layers.set(31)); D.hid = o;
}
function place() {
    const T = ctx.town, s = D.how && !D.holy && T && T.active && T.id === "midwood" ? T.spot("bench") : null, c = ctx.camera && ctx.camera.position, d = s && c ? Math.hypot(c.x - s.x, c.z - s.z) : 1e9; D.spot = s; if (d < FETCH) fetch(); if (!D.g) return;
    if (s) { D.g.position.set(s.x, GROUND, s.z); D.g.rotation.y = s.rot; } D.g.visible = !!s && d < FAR; alone(!D.g.visible);
    if (D.holy || !D.how) { if (D.st !== "bench") sit(); }
}

// ── the car ──
const passenger = () => { const c = ctx.car; return c && c.anchors ? c.anchors.passenger : null; };
const friends = () => { try { const p = ctx.party; return !!(p && p.active && ctx.openworld && ctx.openworld.seats && ctx.openworld.seats(p.uid).riders.length); } catch (e) { return false; } };
/** That seat is hers to sit in: Lulu's own car, no friend, nobody a feature has put there (hitchhikers go up on the deck, where the second of them sits anyway) */
const room = () => { const c = ctx.car, a = passenger(), h = c && c.attached && c.attached.passenger; return !!a && !(ctx.foot && ctx.foot.shellObj) && !friends() && (!h || h.name === "re_riders" || h.name === "KeepSeat") && !(ctx.region && ctx.region.id === "il"); };
const abroad = () => !!(ctx.region && ctx.region.id === "il");
const doorOf = (c, out, k = 1.35) => out.set(c.x - Math.cos(c.h) * k - Math.sin(c.h) * 0.15, 0, c.z + Math.sin(c.h) * k - Math.cos(c.h) * 0.15), carAt = () => ({ x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h });
function seatHer() { const a = passenger(), m = D.m; m.walk = 0; m.look(null); a.add(m.obj); m.obj.position.fromArray(SEAT); m.obj.rotation.set(0, 0, 0); m.obj.visible = true; m.pose("sit", 0); D.st = "car"; D.t = 0; if (!D.ride) D.ride = { said: {}, t: 0, s0: ctx.car.s, calm: 0, track: [], next: 14 }; ctx.keepsakes.front = true; }
function unseat() { ctx.keepsakes.front = false; if (D.wrap) { D.wrap.position.set(0, 0, 0); D.wrap = null; } if (D.door) swing(0); }
function swing(k) { D.door = !!k; const C = ctx.carDoors, o = ctx.car && ctx.car.obj; try { if (C && o && C.has(o, -1)) C.swing(o, -1, k, k ? 0.25 : 0.22); } catch (e) { /* a car without one */ } }
/** She stands up from wherever she is, in the scene's own metres */
function stand(at, ry) { const m = D.m; ctx.scene.add(m.obj); m.obj.position.set(at.x, at.y || GROUND, at.z); m.obj.rotation.set(0, ry, 0); m.obj.scale.setScalar(1); }

// ── on her feet ──
/** One step toward p at v metres a second, round whatever stands in the way. → how far it still is */
function go(p, v, dt) {
    const o = D.m.obj, d = dist(p, o.position); if (d < 0.06) { D.m.walk = 0; return 0; } const k = Math.min(d, v * dt), h = Math.atan2(p.x - o.position.x, p.z - o.position.z); let x = o.position.x + Math.sin(h) * k, z = o.position.z + Math.cos(h) * k;
    try { for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) { if (c.off || c.kind === "bench") continue; const dx = x - c.x, dz = z - c.z, r = c.r + 0.26, e = Math.hypot(dx, dz); if (e >= r || e < 1e-3 || Math.hypot(p.x - c.x, p.z - c.z) < r) continue; const s = Math.sign(dx * Math.cos(h) - dz * Math.sin(h)) || 1; x = c.x + dx / e * r + Math.cos(h) * s * k * 0.8; z = c.z + dz / e * r - Math.sin(h) * s * k * 0.8; } } catch (e) { /* nothing in the way */ }
    const w = Math.atan2(x - o.position.x, z - o.position.z), y = o.rotation.y; o.rotation.y = y + Math.atan2(Math.sin(w - y), Math.cos(w - y)) * (1 - Math.exp(-dt * 9)); o.position.x = x; o.position.z = z; { const L = D.st === "with" && ctx.foot && ctx.foot.active && !ctx.foot.airborne && ctx.foot.obj; if (L) D.y = Math.min(0.6, L.position.y); o.position.y += ((L ? D.y : GROUND) - o.position.y) * (1 - Math.exp(-dt * 8)); } D.m.walk = v; return d;
}
const turn = (h, dt) => { const o = D.m.obj, y = o.rotation.y; o.rotation.y = y + Math.atan2(Math.sin(h - y), Math.cos(h - y)) * (1 - Math.exp(-dt * 8)); };
/** From where she is to that door: round the end of the bench if it's behind her, round the car's tail if it's the far one */
function wayTo(c, bench) {
    const w = [], o = D.m.obj.position, d = doorOf(c, new THREE.Vector3()), s = D.spot; if (bench && s) { const f = { x: Math.sin(s.rot), z: Math.cos(s.rot) }, l = { x: f.z, z: -f.x }, back = (d.x - s.x) * f.x + (d.z - s.z) * f.z < 0.6; w.push({ x: s.x + f.x * 0.62, z: s.z + f.z * 0.62 }); if (back) for (const q of [0.7, -0.7]) w.push({ x: s.x - l.x * 1.45 + f.x * q, z: s.z - l.z * 1.45 + f.z * q }); }
    const side = (o.x - c.x) * -Math.cos(c.h) + (o.z - c.z) * Math.sin(c.h); if (side < 0.9) { const fw = { x: Math.sin(c.h), z: Math.cos(c.h) }, r = { x: -Math.cos(c.h), z: Math.sin(c.h) }; for (const q of [-1.3, 1.35]) w.push({ x: c.x - fw.x * 2.75 + r.x * q, z: c.z - fw.z * 2.75 + r.z * q }); } return w;
}
function walkOn(dt, v, end) { while (D.way.length) { if (go(D.way[0], v, dt) > 0.3) return 9; D.way.shift(); } return go(end, v, dt); }

// ── what she says ──
const busy = () => !!(ctx.dialogOpen || ctx.paused || D.talk || ctx.phone && ctx.phone.active || ctx.law && ctx.law.chasing || ctx.banter && ctx.banter.line || ctx.roadevents && ctx.roadevents.passengers > 0 || document.querySelector(".re-bub:not(.calm-off), .fbub:not(.calm-off)"));
/** Says the parts one after the other ({ lulu: true }: Lulu's), the pause between them hers. sure: it answers what Lulu just did, so it isn't one of the street's rationed lines. → was it said? */
function say(id, { sure = false, from = 0, to = 99, lulu = [] } = {}) {
    const l = LINES[id].slice(from, to); if (!over(l[0], D.m.head, 0.42, sure)) return false;
    D.talk = { id, l, lulu, i: 0, t: secs(l[0]), gap: 0 }; D.m.says = true; D.quiet = 0; if (D.ride) D.ride.said[id] = 1; (D.log || (D.log = [])).push(id); return true;
}
/** A line over somebody, on foot or at the wheel. → does one see it? */
function over(text, at, y, sure) { if (ctx.foot && ctx.foot.active) { const b = ctx.foot.say(at, text, secs(text), { y, own: sure }); return !!b && !b.el.classList.contains("calm-off"); } const b = D.bub = bubble(text, at, { t: secs(text), y }), no = b.el.classList.contains("calm-off"); if (no && sure) b.el.classList.remove("calm-off"); return !no || sure; }
const secs = s => 1.3 + s.length * 0.045;
function speak(dt) {
    const q = D.talk; if (!q) { D.m.says = false; return; } q.t -= dt; const hers = !q.lulu.includes(q.i); D.m.says = hers && q.t > 0.5 && !q.gap; if (q.t > 0) return; if (++q.i >= q.l.length) { D.talk = null; D.m.says = false; return; }
    const s = q.l[q.i], him = q.lulu.includes(q.i), foot = ctx.foot && ctx.foot.active; over(s, him ? (foot ? ctx.foot.obj : ctx.car.obj) : D.m.head, him ? 2.05 : 0.42, true); q.t = secs(s);
}
/** What there is to say just now, while she sits in front */
function think(dt) {
    const R = D.ride, c = ctx.car, v = c.speed; R.t += dt; R.calm += dt; D.quiet += dt; if (R.friend && (R.friend -= dt) <= 0) R.friend = 0;
    if ((R.next -= dt) > 0) return; R.next = 0.4; mark(); if (busy() || D.quiet < (R.first ? GAP : 25)) return; const s = R.said, tell = (id, o) => { if (s[id]) return false; if (say(id, o)) { R.first = true; return true; } R.next = 2.5; return false; };
    if (R.near > 0 && ctx.time - R.nearAt < 1.5) { R.near = 0; if (tell("jump", { sure: true })) return; }
    if (!s.friend && beside()) { if (tell("friend", { sure: true, to: 1 })) { R.friend = 9; return; } }
    if (!s.hitch && live("hitchhiker") > 0 && v > 6 && tell("hitch")) return;
    const co = v > 6 && !(s.wrong && s.missed) ? coins() : ""; if (co && tell(co)) return;
    if (!s.again && R.twice && tell("again")) return; R.twice = false;
    const h = hourNow(); if (!s.four && h != null && h >= 3.5 && h < 5 && v > 3 && tell("four")) return;
    if (!s.home && R.t > 300 && R.calm > 70 && D.quiet > 110 && v > 5) tell("home");
}
/** A friend's car next to hers, going the same way for a moment */
function beside() {
    const P = ctx.party; if (!P || !P.active || !P.remoteCar) return (D.ride.by = 0, false); const c = ctx.car; let ok = false; for (const u of P.members()) { if (u === P.uid) continue; const r = P.remoteCar(u); if (r && r.shown && !r.foot && Math.hypot(r.x - c.pos.x, r.z - c.pos.z) < 7.5) ok = true; } D.ride.by = ok ? (D.ride.by || 0) + 0.4 : 0; return D.ride.by > 1;
}
/** "missed": one lay just beside her way, and she has gone past it · "wrong": the ones over there, and she's over there too */
function coins() {
    const c = ctx.car, fx = Math.sin(c.h), fz = Math.cos(c.h); let out = ""; try { for (const ch of ctx.world.activeChunks()) for (const k of ch.coins) { if (k.taken) continue; const dx = k.x - c.pos.x, dz = k.z - c.pos.z, a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx); if (!D.ride.said.wrong && k.value > 1 && k.d < 0 && c.d < -0.6 && a > 8 && a < 60 && b < 3.5) return "wrong"; if (!D.ride.said.missed && a < -3 && a > -15 && b > 2 && b < 4.2) out = "missed"; } } catch (e) { /* no coins here */ } return out;
}
/** Where they've been: a place seen a third time, on the same way, is worth a word (on the highway: the third lap) */
function mark() {
    const R = D.ride, c = ctx.car, T = R.track, l = T[T.length - 1], p = { x: c.pos.x, z: c.pos.z, t: R.t, h: c.h }; if (l && dist(l, p) < 30) return; if (!(ctx.town && ctx.town.active)) { T.length = 0; if (c.s - R.s0 > 2 * LAP) { R.twice = true; R.s0 = c.s; } return; } R.s0 = c.s;
    T.push(p); if (T.length > 240) T.shift(); let n = 0, was = p.t; for (let i = T.length - 2; i >= 0; i--) { const q = T[i]; if (dist(q, p) < 18 && Math.cos(q.h - p.h) > 0.6 && was - q.t > 20) { n++; was = q.t; } } if (n >= 2) R.twice = true;
}
on("closeCall", () => { const R = D.ride; if (R && D.st === "car") { R.near = 1; R.nearAt = ctx.time; R.next = 0; } }); on("crash", () => { if (D.ride) D.ride.calm = 0; });
onHello(() => {
    if (!D.g || !D.how) return; const R = D.ride; if (D.st === "car" && R && R.friend) { R.friend = 0; if (!D.talk) say("friend", { sure: true, from: 1 }); return; }
    if (D.g.visible && D.st === "bench" && D.spot && Math.hypot(ctx.car.pos.x - D.spot.x, ctx.car.pos.z - D.spot.z) < 60) { D.up = 0.9; { const s = D.spot, p = ctx.car.pos; D.side = Math.sign((p.x - s.x) * Math.cos(s.rot) - (p.z - s.z) * Math.sin(s.rot)) || 1; } D.waved = (D.waved || 0) + 1; D.m.pose("wave", 0.35); D.m.look(ctx.car.obj); }
});

// ── from one place to the other ──
on("foot:start", e => {
    if (D.st === "door" || D.st === "up" || D.st === "hail") { if (D.door) swing(0); D.st = "back"; D.way = []; return; } if (D.st !== "car") return; if (D.bub) { D.bub.t = D.bub.dur + 1; D.bub = null; } unseat(); if (!e || !/^(parked|droveOff)$/.test(e.reason)) { sit(); return; }
    const c = ctx.foot.parkedCar || carAt(); doorOf(c, _v); stand(_v, c.h - Math.PI / 2); D.m.pose("stand", 0); D.st = "with"; D.t = 0; D.way = []; if (D.spot && dist(_v, D.spot) < 26) { D.st = "back"; return; } if (!D.ride.said.out) { D.m.look(ctx.foot.obj); say("out", { sure: true, lulu: [1] }); }
});
on("foot:getin", () => { if (D.st === "with") D.st = "in"; });
on("state", ({ to }) => {
    if (D.st === "bench" || !D.m) return; if (/^(title|lawArrest|lawJail|cameosAmbulance|cameosER)$/.test(to)) sit(); else if (to !== "playing" && to !== "footRun" && D.st === "with") { const h = ctx.home && ctx.home.debug && ctx.home.debug.home && ctx.home.debug.home.house; if (h && Math.hypot(D.m.obj.position.x - h.position.x, D.m.obj.position.z - h.position.z) < 30) sit(); }
});
const ways = {
    bench(dt) { if (D.up > 0 && (D.up -= dt) <= 0) { D.up = 0; const q = D.spot; if (q) { const f = { x: Math.sin(q.rot), z: Math.cos(q.rot) }, l = { x: f.z, z: -f.x }, at = (a, b) => ({ x: q.x + l.x * a * D.side + f.x * b, z: q.z + l.z * a * D.side + f.z * b }); D.m.obj.getWorldPosition(_w); _w.y = GROUND; stand(_w, q.rot); D.m.pose("stand", 0.4); D.way = [at(0, 0.62), at(1.5, 0.55)]; D.kerb = at(1.5, -0.62); D.st = "hail"; D.t = 0; return; } } const c = ctx.car; if (!D.g.visible || !D.spot || !driving() || !room() || c.speed > 0.7 || Math.hypot(c.pos.x - D.spot.x, c.pos.z - D.spot.z) > STOP || ctx.dialogOpen) { D.t = 0; return; } if ((D.t += dt) < 0.25) return; D.up = 0; D.m.obj.getWorldPosition(_w); _w.y = GROUND; stand(_w, D.spot.rot); D.m.pose("stand", 0.45); D.way = wayTo(carAt(), true); D.st = "up"; D.t = 0; },
    /** At the kerb, by that end of the bench the car comes from, one arm up till it's past */
    hail(dt) { const c = ctx.car, q = D.spot, o = D.m.obj; D.t += dt; if (!q || !D.g.visible) { sit(); return; } const p = c.pos, d = dist(p, o.position), gone = !driving() || d > 75 || (o.position.x - p.x) * Math.sin(c.h) + (o.position.z - p.z) * Math.cos(c.h) < -5; if (driving() && room() && c.speed < 0.7 && d < STOP) { D.m.pose("stand", 0.3); D.way = wayTo(carAt(), false); D.st = "up"; D.t = 0; return; } if (gone || D.t > 14) { D.m.pose("stand", 0.4); D.st = "back"; D.way = []; D.home = true; return; } if (D.t < 0.35 || walkOn(dt, 2.3, D.kerb) > 0.1) return; D.m.walk = 0; D.m.pose("hail", 0.3); turn(Math.atan2(p.x - o.position.x, p.z - o.position.z), dt); },
    // (she's quick: one stops, and she's there)
    up(dt) { const c = ctx.car; D.t += dt; if (!driving() || !room() || c.speed > 1.6) { D.st = "back"; D.way = []; return; } if (D.t < 0.3) return; const d = walkOn(dt, 2.5, doorOf(carAt(), _v)); if (D.t > 12) { D.m.obj.position.set(_v.x, GROUND, _v.z); D.way = []; } if (d < 0.12 && !D.way.length) { D.st = "door"; D.t = 0; D.m.walk = 0; swing(1); try { sfxCarDoor("open"); } catch (e) { /* muted */ } D.m.look(ctx.car.obj); say("front", { sure: true }); } },
    door(dt) { const c = ctx.car; D.t += dt; turn(c.h + Math.PI / 2, dt); if (!driving() || !room() || c.speed > 1.6) { swing(0); D.st = "back"; return; } if (D.t > 1.1) { seatHer(); swing(0); try { sfxCarDoor("shut"); } catch (e) { /* muted */ } } },
    back(dt) { const s = D.spot; if (!s || !D.g.visible) { sit(); return; } if (D.home) { D.home = false; D.m.walk = 0; const q = D.kerb; if (q) D.way = [{ x: q.x + Math.sin(s.rot) * 1.2, z: q.z + Math.cos(s.rot) * 1.2 }]; } D.t = 0; if (driving() && room() && ctx.car.speed < 0.5 && dist(ctx.car.pos, s) < STOP) { D.st = "up"; D.way = wayTo(carAt(), false); return; } _v.set(s.x + Math.sin(s.rot) * 0.6, 0, s.z + Math.cos(s.rot) * 0.6); if (walkOn(dt, 1.6, _v) < 0.15) { const y = s.rot, o = D.m.obj; turn(y, dt); D.m.walk = 0; if (Math.cos(o.rotation.y - y) > 0.985) { sit(); D.m.pose("stand", 0); D.m.pose("bench", 0.6); } } },
    /** On foot she's two steps behind, on the side where there's room. Too far away and nobody looking: she has caught up */
    with(dt) {
        if (!afoot()) { D.m.walk = 0; if (driving()) { if (room() && dist(D.m.obj.position, ctx.car.pos) < 60) seatHer(); else sit(); } return; } const p = ctx.foot.pos, L = ctx.foot.obj, o = D.m.obj, d = dist(o.position, p), y = L ? L.rotation.y : 0; if (D.spot && dist(p, D.spot) < 14 && d < 14) { D.st = "back"; return; }
        if (d > 34) { D.lost = (D.lost || 0) + dt; if (D.lost > 1.5) { D.lost = 0; if (d > 160) { sit(); return; } o.position.set(p.x - Math.sin(y) * 9, L ? Math.min(0.6, L.position.y) : GROUND, p.z - Math.cos(y) * 9); } } else D.lost = 0;
        if (d > (D.m.walk ? 1.7 : 2.6)) { _v.set(p.x - Math.sin(y) * 1.2 + Math.cos(y) * 0.8, 0, p.z - Math.cos(y) * 1.2 - Math.sin(y) * 0.8); if (D.t > 2.6 || !D.talk) go(_v, Math.min(3.4, 1.1 + (d - 1.4) * 0.55), dt); } else { D.m.walk = 0; turn(Math.atan2(p.x - o.position.x, p.z - o.position.z), dt); } D.t += dt; D.m.look(d < 9 ? _w.set(p.x, 1.4, p.z).clone() : null);
    },
    in(dt) { if (driving()) { if (room()) seatHer(); else sit(); return; } if (afoot() && (D.t += dt) > 8) { D.st = "with"; return; } const k = ctx.foot && ctx.foot.parkedCar; if (k) go(doorOf(k, _v), 3, dt); },
    car(dt) {
        const h = ctx.car.attached && ctx.car.attached.passenger, a = passenger(), o = D.m.obj; if (!room() || !a) { sit(); return; } if (o.parent !== a) a.add(o); if (h && h.name === "re_riders") { if (D.wrap !== h) { D.wrap = h; h.position.fromArray(DECK); } } else D.wrap = null;
        o.visible = true; if (driving()) think(dt);
    },
};
ctx.keepsakes.full = p => !!(D.g && D.g.visible && D.spot && dist(p, D.spot) < 1);
export function look(how) { D.how = how; D.holy = holyNow() || (abroad() && D.st !== "bench"); place(); }
export function tick(dt) {
    if (!D.m) return; dt = Math.min(dt, 0.1); if (ctx.paused) return; if (D.st !== "bench" || D.g.visible) { ways[D.st](dt); speak(dt); D.m.tick(dt); } if (D.g.visible) { D.who.bubby.tick(dt); D.who.bunim.tick(dt); }
}
export const debug = { D, LINES, AT, say, room, think, sit, busy };
