// features/ruckus — 🥒 LAUNCHERS, TRAPS AND A PIANO (step 4). Made-up, silly things only, each with an owner, a price, a crooked way to get it and a way to
// go wrong. The rows are in data.js (WEAPONS with `launch` / `trap`, TOYS). Here: what a launcher does when she lets go (`fire`), when it goes off the
// wrong way (`R.boom`, played on her next frame), what lies on the sidewalk, 🧳 Fishel and his suitcase, 🎹 the piano on its rope.
// A child near → nobody slips, nothing drops, Fishel sells homework. Never near a shul / a school, on Shabbos, in gentle. Nothing here pays a coin.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { footCrime, copWatching } from "../crime/common.js";
import { Character, ask } from "../crime/street.js";
import { TOYS, WEAPONS } from "./data.js";
import { ACT, HER, animals, hitPed, impact, solid, say1, tell, shake } from "./engine.js";
import { offers, placeSays, childNear, quietDay } from "./people.js";
import { guests } from "./guests.js";
import { throwIt, feed, onFace, bake } from "./food.js";
import { LIST, SPOTS, smash, thingAt } from "./things.js";
import { clamp } from "./moves.js";
import { snd } from "./sound.js";
import * as fx from "./fx.js";

export const TY = { S: null, R: null, force: {}, live: () => false };
const say = t => { try { ctx.foot.say(ctx.foot.obj, t, 2.8, { own: true }); } catch (e) { /* */ } };
const useUp = id => { try { ctx.houseitems.useUp(id); } catch (e) { /* a hand without a bag */ } };
const open = () => TY.live() && !TY.R.gentle() && !quietDay();

// ── 💥 she lets go ────────────────────────────────────────────────────────
/** Does it go off the wrong way? (overwound = twice as likely: it rattles, she can hear it) */
export const goesWrong = (W, P) => (TY.force.back != null ? TY.force.back : Math.random() < W.back * (P > 0.92 ? 2 : 1));
/** W.launch: → how long both stop dead (s) | false = there's a child over there: nothing leaves her hand. */
export function fire(wid, W, t, d, S, power) {
    const R = TY.R, sx = Math.sin(S.h), sz = Math.cos(S.h);
    if (t && childNear(t.x, t.z, 4.5)) return false;
    useUp(wid);
    if (goesWrong(W, R.P)) {                                                                   // (a beat, then it's hers)
        snd("fizzle"); fx.burst(S.x + sx * 0.6, 1.3, S.z + sz * 0.6, W.pal, 8, 1.5, 0.4, 0.5); R.boom = { t: 0.16, wid, dx: -sx, dz: -sz }; tell("backfire", { what: wid }); return 0;
    }
    if (W.kick) R.kick = W.kick;
    const from = { x: S.x, z: S.z }, mouth = { x: S.x + sx * 0.8, y: 1.3, z: S.z + sz * 0.8 };
    if (W.throws) {
        snd(wid === "cannon" ? "foomp" : "twang"); if (wid === "cannon") { fx.burst(mouth.x, 1.3, mouth.z, "flour", 14, 3, 0.7, 0.8, 0.6); fx.word(mouth.x, 2.3, mouth.z, "FOOMP!", false); shake(0.25); }
        const far = W.far * 0.85, at = t ? { x: t.x, y: t.thing ? 0.9 : 1.4, z: t.z } : { x: S.x + sx * far, y: 0.1, z: S.z + sz * far };
        // (a wall in the way: whatever stands or hangs there gets it — a shop window, say)
        const wall = (x, z) => { const o = thingAt(x, z, 2.2, true); return o ? smash(o, "hit", W, power) : false; };
        throwIt(wid, mouth, at, () => {
            const o = t && t.thing ? t.o : thingAt(at.x, at.z, 0.8); if (o && (!t || t.thing)) return smash(o, "hit", W, power);
            if (!t || t.stunt || Math.hypot(t.x - at.x, t.z - at.z) > 1.3) { tell("miss"); return false; }
            return !!feed(t, wid, power, from);
        }, wall);
        return 0;
    }
    if (W.jet) {
        snd("hiss"); snd("hiss"); const f = ctx.car && ctx.car.fx, n = Math.min(W.far, d + 1.5);
        if (f && f.emit && !ctx.skipping) for (let i = 0; i < 46; i++) { const u = i / 46, sp = 11 + Math.random() * 4, a = (Math.random() - 0.5) * 0.3, vx = sx + sz * a, vz = sz - sx * a; f.emit(S.x + sx * (0.7 + u * n * 0.5), 1.2 + Math.random() * 0.2, S.z + sz * (0.7 + u * n * 0.5), vx * sp, 0.8 + Math.random(), vz * sp, 0.5, n / sp * (0.6 + 0.4 * u), i % 3 ? [0.8, 0.93, 1] : [1, 1, 1]); }
        const L = t && !t.thing && d < W.far + 0.5 ? [t] : []; if (t && t.thing) smash(t.o, "hit", W, power);
        for (const o of offers(S.x, S.z, W.far)) if (L.length < W.wide && o.p !== t && (o.d < 1 || ((o.p.x - S.x) * sx + (o.p.z - S.z) * sz) / o.d > 0.88) && !childNear(o.p.x, o.p.z, 4.5)) L.push(o.p);
        let n1 = 0; for (const p of L) if (hitPed(p, W, Math.max(0.35, power * 0.85), from)) n1++;
        if (!n1 && !(t && t.thing)) tell("miss"); return n1 ? 0.05 : 0;
    }
    if (W.spring) {
        const got = t && d < W.far + 0.5, at = got ? { x: t.x, z: t.z } : { x: S.x + sx * W.far * 0.8, z: S.z + sz * W.far * 0.8 };
        springOut({ x: S.x + sx * 0.7, y: 1.25, z: S.z + sz * 0.7 }, { x: at.x, y: 1.3, z: at.z }); if (!got) { tell("miss"); return 0; }
        if (t.thing) { smash(t.o, "hit", W, power); return 0.06; }
        const a = hitPed(t, W, power, from); return a ? a.tum.stop : 0;
    }
    if (W.gift) {                                                                              // (she holds it out. They lift the lid. Everybody knows.)
        fx.word(S.x + sx, 2.5, S.z + sz, "FOR YOU!", false); springOut({ x: S.x + sx * 0.9, y: 1.2, z: S.z + sz * 0.9 }, { x: S.x + sx * 1.3, y: 2.5, z: S.z + sz * 1.3 });
        fx.burst(S.x + sx * 1.1, 1.4, S.z + sz * 1.1, "cream", 26, 3, 0.5, 0.8, 1.2); if (!t || d > W.far + 0.4) { tell("miss"); return 0; }
        if (t.thing) { smash(t.o, "hit", W, power); return 0.05; } const a = feed(t, wid, Math.max(0.5, power), from); return a ? 0.08 : 0;
    }
    return 0;
}
/** Called while she's free (hands.js): what was coming to her. */
export function boom(dt) {
    const R = TY.R, b = R.boom; if (!b || (b.t -= dt) > 0) return; R.boom = null;
    const W = WEAPONS[b.wid], me = ctx.foot.pos;
    if (b.wid === "cannon") snd("foomp"); if (W.spring || b.spring) springOut({ x: me.x - b.dx * 1.4, y: 1.2, z: me.z - b.dz * 1.4 }, { x: me.x, y: 1.35, z: me.z });
    const ok = HER.hit({ dx: b.dx, dz: b.dz, W, power: b.up ? 0.5 : 0.28 + W.weight * 0.24, up: b.up });          // (never a heart: under 0.55)
    if (ok && b.wid === "cake") onFace("her", () => { const f = ctx.foot.debug.F; if (!f || !ctx.foot.active) return null; if (R.body) { R.body.S.tall = 1.5; return R.body.S; } return { x: f.pos.x, y: 0.05, z: f.pos.z, h: f.lulu.obj.rotation.y, tall: 1.5 }; }, "cake", 7);
    if (ok) R.line = say1(b.lines || TOYS.back[b.wid]); else say(say1(b.lines || TOYS.back[b.wid]));
}

// ── 🥊 the spring: out, a wobble, back in ─────────────────────────────────
let sp = null, SP = null; const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function springOut(a, b) {
    snd("sproing"); if (ctx.skipping) return;
    if (!sp) {
        class Coil extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const w = t * 6.283 * 9; return v.set(Math.cos(w) * 0.085, t, Math.sin(w) * 0.085); } }
        sp = new THREE.Group(); sp.name = "ruckusSpring"; sp.coil = new THREE.Mesh(new THREE.TubeGeometry(new Coil(), 110, 0.016, 5), new THREE.MeshLambertMaterial({ color: "#B0BEC5" }));
        const R1 = [0.9, 0.2, 0.18]; sp.fist = new THREE.Mesh(bake([[new THREE.SphereGeometry(0.27, 12, 9), R1, 0, 0.17, 0, 1, 0.95, 0.9], [new THREE.SphereGeometry(0.09, 8, 6), [0.96, 0.33, 0.3], 0.23, 0.14, 0.06, 1, 1.5, 1], [new THREE.CylinderGeometry(0.12, 0.13, 0.12, 10), [1, 0.97, 0.88], 0, -0.02, 0]]), new THREE.MeshLambertMaterial({ vertexColors: true })); sp.add(sp.coil, sp.fist);
    }
    if (!sp.parent) ctx.scene.add(sp); SP = { t: 0, a, b, L: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) }; sp.position.set(a.x, a.y, a.z); sp.quaternion.setFromUnitVectors(_up, _d.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize()); sp.visible = true; tickSpring(0.02);
}
function tickSpring(dt) {
    if (!SP) return; const s = SP; s.t += dt; const T = 1.15; if (s.t >= T) { SP = null; sp.visible = false; if (sp.parent) sp.parent.remove(sp); return; }
    const o = s.t < 0.07 ? s.t / 0.07 : s.t < 0.75 ? 1 + Math.sin((s.t - 0.07) * 42) * 0.16 * Math.exp(-(s.t - 0.07) * 7) : 1 - (s.t - 0.75) / 0.4, L = Math.max(0.06, s.L * o); sp.coil.scale.set(1, L, 1); sp.fist.position.y = L;
}

// ── 🍌 what lies on the sidewalk ──────────────────────────────────────────
export const TR = [];          // { kind, x, z, h, t, m, up, left }
/** The item button with a peel / a rake in hand. */
export const canLay = () => open();
export function lay(id) {
    const f = ctx.foot.debug.F, me = ctx.foot.pos, h = f.lulu.obj.rotation.y, why = TY.R.force.place != null ? TY.R.force.place : placeSays(me.x, me.z);
    if (why) { TY.refuse(why); return false; }
    let x = me.x + Math.sin(h) * 0.95, z = me.z + Math.cos(h) * 0.95; if (solid(x, z)) { x = me.x; z = me.z; }
    useUp(id); try { f.lulu.act("give"); } catch (e) { /* */ } put(id, x, z, h + 0.6); snd("slip"); tell("laid", { what: id }); return true;
}
export function put(kind, x, z, h) {
    const m = ctx.ruckus.prop(kind); if (!m) return null; m.name = "ruckusTrap"; m.rotation.order = "YXZ"; ctx.scene.add(m);
    if (TR.length >= TOYS.trap.most) off(TR[0]);                                                       // (the block sweeps up the oldest)
    const o = { kind, x, z, h, t: 0, m, up: 0, left: kind === "rake" ? 4 : 1, kidT: 0, kid: false }; TR.push(o); pose(o); return o;
}
// (the rake lies tines up, its handle toward whoever comes; stepped on, it swings up about its head)
function pose(o) { if (o.kind === "rake") { const a = -1.5 + 1.42 * o.up; o.m.rotation.set(a, o.h, 0); const q = 0.53; o.m.position.set(o.x - Math.sin(o.h) * Math.sin(a) * -q, 0.07 + Math.cos(a) * q, o.z - Math.cos(o.h) * Math.sin(a) * -q); } else { o.m.position.set(o.x, 0.04, o.z); o.m.rotation.set(0, o.h, 0); } }
function off(o) { const i = TR.indexOf(o); if (i >= 0) TR.splice(i, 1); if (o.m.parent) o.m.parent.remove(o.m); }
/** Somebody's foot. p | null = hers. */
function sprung(o, p, h) {
    const T = TOYS.trap, W = WEAPONS[o.kind], sx = Math.sin(h), sz = Math.cos(h), slip = o.kind === "peel", me = ctx.foot && ctx.foot.active && ctx.foot.pos, unseen = !me || Math.hypot(me.x - o.x, me.z - o.z) > 15;
    const s = slip ? -1 : 1, at = p ? { x: p.x, z: p.z } : me;
    if (p) { const a = hitPed(p, W, 0.46, { x: at.x + sx * s, z: at.z + sz * s }, false, { slip, unseen }); if (!a) return; if (a.nat !== "cop") setTimeout(() => { if (a.p.stunt) a.b.say(say1(T.lines[o.kind]), 2.4); }, 1500); }
    else { if (!HER.hit({ dx: sx * -s, dz: sz * -s, W, power: 0.4, slip })) return; TY.R.line = say1(TOYS.back.trap); }
    snd(slip ? "slip" : "knock", 1); tell("trap", { what: o.kind, her: !p });
    if (--o.left <= 0) { fx.burst(o.x, 0.3, o.z, W.pal, 6, 2.4, 0.3, 0.6, 1.4); off(o); } else { o.up = 1; o.t = 0; }
}
function tickTraps(dt) {
    const T = TOYS.trap, me = ctx.foot && ctx.foot.active && ctx.foot.phase === "walk" && !ctx.foot.airborne && ctx.foot.pos, day = TR.length && quietDay();
    for (let i = TR.length - 1; i >= 0; i--) {
        const o = TR[i]; o.t += dt; if (o.up > 0) { o.up = Math.max(0, o.up - dt * 1.6); pose(o); }
        if (day || o.t > T.stay) { off(o); continue; }
        if (o.t < T.arm) continue; if ((o.kidT -= dt) <= 0) { o.kidT = 0.5; o.kid = childNear(o.x, o.z, 5); } if (o.kid) continue;          // (a child coming: it's just a peel)
        const v = me && ctx.foot.debug.F.vel, q = me && Math.hypot(me.x - o.x, me.z - o.z) < T.r - 0.06 && Math.hypot(v.x, v.z) > 1; if (q) { sprung(o, null, Math.atan2(v.x, v.z)); continue; }
        const L = offers(o.x, o.z, T.r), g = L.length ? null : guests(o.x, o.z, 0.8)[0], p = L.length ? L[0].p : g && g.p; if (p && ACT.length < 9) sprung(o, p, p.h);
    }
}

// ── 🧳 Fishel ─────────────────────────────────────────────────────────────
export const FI = { g: null, m: null, at: null, hey: 0, busy: false, cop: false, copT: 0 };
const box = () => { const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), S = (r, n = 8) => new THREE.SphereGeometry(r, n, 6), LEA = [0.45, 0.26, 0.14], LIN = [0.75, 0.2, 0.25], p = [];
    for (const [x, r] of [[-0.42, 0.35], [-0.42, -0.35], [0.42, 0.35], [0.42, -0.35]]) p.push([B(0.05, 0.8, 0.05), [0.6, 0.42, 0.24], x, 0.37, 0, 1, 1, 1, r]);
    p.push([B(1.15, 0.16, 0.7), LEA, 0, 0.8, 0], [B(1.07, 0.03, 0.62), LIN, 0, 0.885, 0], [B(1.15, 0.7, 0.12), LEA, 0, 1.2, -0.4, 1, 1, 1, -0.2], [B(1.05, 0.6, 0.03), LIN, 0, 1.21, -0.325, 1, 1, 1, -0.2], [B(0.24, 0.05, 0.06), [0.2, 0.12, 0.08], 0, 0.8, 0.39]);
    p.push([C(0.11, 0.09, 0.3, 12), [0.78, 0.16, 0.16], -0.3, 0.98, 0.05, 1, 1, 1, 1.2, 0.5], [C(0.17, 0.1, 0.09, 12), [1, 0.76, 0.05], -0.23, 1.04, 0.18, 1, 1, 1, 1.2, 0.5], [S(0.11), [0.9, 0.2, 0.2], 0.12, 1.02, 0.1], [C(0.06, 0.06, 0.12), [0.8, 0.84, 0.86], 0.12, 0.92, 0.1], [S(0.07), [1, 0.86, 0.2], 0.36, 0.95, 0.16, 1.7, 0.5, 1]);
    for (let i = 0; i < 4; i++) p.push([C(0.035, 0.035, 0.18, 7), [0.4, 0.6, 0.2], 0.3 + i * 0.06, 0.96, -0.12, 1, 1, 1, 1.3, i * 0.3]); for (let i = 0; i < 3; i++) p.push([S(0.05), [[1, 0.6, 0.7], [0.5, 0.8, 1], [1, 0.9, 0.3]][i], -0.32 + i * 0.3, 1.32, -0.28]); return bake(p); };
const F0 = () => (TY.S.fish || (TY.S.fish = { h: 0, t: 0, n: 0, st: 0 })), heat = () => { const f = F0(); return f.h * Math.exp(-Math.max(0, Date.now() - f.t) / TOYS.ease); }, warm = n => { const f = F0(); f.h = heat() + n; f.t = Date.now(); f.n++; saveSoon(); };
export const price = id => Math.round(TOYS.row[id].price * (1 + TOYS.rise * heat()));
/** What's on top in the suitcase now: three of them, others after each sale and each day. */
export const onTop = () => { const O = TOYS.order, k = (F0().n * 3 + Math.floor(Date.now() / 864e5)) % O.length; return [0, 1, 2].map(i => O[(k + i) % O.length]); };
export const stealOdds = () => TOYS.steal / (1 + 0.6 * F0().st * Math.exp(-Math.max(0, Date.now() - F0().t) / TOYS.ease));
const fsay = (t, s = 3) => { try { if (FI.g && FI.g.obj) ctx.foot.say(FI.g.obj, t, s, { own: true }); } catch (e) { /* */ } };
const fHere = () => !!(FI.at && FI.g && FI.g.p && open());
function tickFishel(dt) {
    const at = SPOTS.fishel; if (at !== FI.at) { fishelOff(); FI.at = at || null; if (at) { FI.g = new Character({ key: "uw_pickpocket", fallback: "npcMan", colors: { Coat: "#5D4A2F", Shirt: "#33691E" }, name: TOYS.name }); FI.g.place(at.x - at.u.x * 0.95 + at.n.x * 0.1, at.z - at.u.z * 0.95 + at.n.z * 0.1, at.h); } }
    if (!at || !FI.g) return; const there = open(); if (!FI.g.keep()) { if (FI.m && FI.m.parent) FI.m.parent.remove(FI.m); return; } const p = FI.g.p; p.obj.visible = there;
    if (!FI.m) FI.m = new THREE.Mesh(box(), new THREE.MeshLambertMaterial({ vertexColors: true })), FI.m.name = "ruckusSuitcase"; if (!FI.m.parent) ctx.scene.add(FI.m); FI.m.visible = there; FI.m.position.set(at.x, 0.03, at.z); FI.m.rotation.y = at.h; if (!there) return;
    const me = ctx.foot && ctx.foot.active && ctx.foot.pos, d = me ? Math.hypot(me.x - FI.g.x, me.z - FI.g.z) : 99; if ((FI.copT -= dt) <= 0) { FI.copT = 0.6; try { FI.cop = !!copWatching(at.x, at.z, TOYS.cop); } catch (e) { FI.cop = false; } }
    if (d < 9) p.face(me.x, me.z, dt, 5); p.update(dt, { talk: FI.busy }); FI.hey -= dt; if (d < TOYS.psst && FI.hey <= 0 && !FI.busy && !ctx.dialogOpen && ctx.foot.phase === "walk") { FI.hey = 75; fsay(say1(FI.cop ? TOYS.shut : TOYS.hey), 3.2); }
}
function fishelOff() { if (FI.g) FI.g.clear(); FI.g = null; FI.at = null; if (FI.m && FI.m.parent) FI.m.parent.remove(FI.m); }
export const fishelSpot = { r: 2, short: "TOYS", pos: () => (fHere() && !FI.busy ? { x: FI.at.x + FI.at.n.x * 0.3, z: FI.at.z + FI.at.n.z * 0.3 } : null), label: () => TOYS.spot, act() { deal(); } };
export async function deal() {
    const h = ctx.houseitems; if (!fHere() || !h || FI.busy || ctx.dialogOpen) return; if (FI.cop) { fsay(say1(TOYS.shut)); return; } if (childNear(FI.at.x, FI.at.z)) { fsay(TOYS.kids); return; }
    FI.busy = true; let i = -1; const L = onTop(), N = ctx.houseitems.debug.ITEMS;
    try { i = await ask(`🧳 ${TOYS.name}`, say1(TOYS.pitch), [...L.map(id => `${N[id].emoji} ${N[id].name} · ${price(id)} 💰`), TOYS.swipe, TOYS.no], "🧳"); } finally { FI.busy = false; }
    if (!fHere() || i < 0 || i > 3) return; const full = (h.bag || []).length >= 3; if (full) { fsay(TOYS.full); return; }
    if (i < 3) { const id = L[i], n = price(id); if (wallet.coins < n || !wallet.spend(n)) { fsay(TOYS.poor); return; } h.add(id, null, false); warm(1); snd("pop"); fsay(TOYS.row[id].line, 3); setTimeout(() => fsay(say1(TOYS.sold)), 3300); tell("fishel", { what: "sold", id, n }); return; }
    const ok = TY.force.steal != null ? TY.force.steal : Math.random() < stealOdds(); F0().st++; warm(ok ? 2 : 1);          // (either way he's sorer, and dearer, for a while)
    if (ok) { const id = L[Math.floor(Math.random() * 3)]; h.add(id, null, true); snd("whoosh", 0.4); fsay(say1(TOYS.got), 3); try { footCrime("ruckus", "ROBBING A SUITCASE", { x: FI.at.x, z: FI.at.z }); } catch (e) { /* no crime */ } tell("fishel", { what: "stole", id }); }
    else { fsay(say1(TOYS.caught), 3); const me = ctx.foot.pos, dx = me.x - FI.g.x, dz = me.z - FI.g.z, l = Math.hypot(dx, dz) || 1; TY.R.boom = { t: 0.5, wid: "glove", dx: dx / l, dz: dz / l }; tell("fishel", { what: "caught" }); }
}

// ── 🎹 the piano ──────────────────────────────────────────────────────────
export const PI = { m: null, rope: null, o: null, ph: "", t: 0, armT: 0 };
const W0 = [0.4, 0.17, 0.1], W1 = [0.52, 0.24, 0.14];
/** Its parts, whole (things.js uses the broken one). */
export const pianoParts = () => { const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), p = [[B(1.6, 1.25, 0.45), W0, 0, 0.75, -0.1], [B(1.68, 0.07, 0.55), W1, 0, 1.4, -0.1], [B(1.6, 0.12, 0.36), W1, 0, 0.72, 0.28], [B(1.44, 0.03, 0.2), [0.98, 0.97, 0.92], 0, 0.795, 0.34], [B(0.09, 0.66, 0.09), W1, -0.72, 0.33, 0.38], [B(0.09, 0.66, 0.09), W1, 0.72, 0.33, 0.38], [B(1.2, 0.36, 0.02), [0.62, 0.32, 0.18], 0, 1.12, 0.13], [B(0.5, 0.3, 0.02), [1, 0.99, 0.94], 0, 1.05, 0.16, 1, 1, 1, -0.2]]; for (let i = 0; i < 15; i++) if (i % 7 !== 2 && i % 7 !== 6) p.push([B(0.045, 0.03, 0.12), [0.08, 0.07, 0.09], -0.66 + i * 0.095, 0.82, 0.3]); return p; };
function tickPiano(dt) {
    const o = LIST.find(q => q.kind === "piano"); PI.armT -= dt; if (!o || !open()) { if (PI.m) PI.m.visible = false; PI.ph = ""; PI.o = o || null; return; } PI.o = o;
    if (!PI.m) {
        PI.m = new THREE.Group(); PI.m.name = "ruckusPiano"; const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), rp = [0.86, 0.74, 0.5]; PI.box = new THREE.Mesh(bake(pianoParts()), mat); PI.box.castShadow = true;
        const H = TOYS.piano.up, up = H + 2.6, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);          // (a beam out of the wall, a pulley, the rope back down to a cleat)
        PI.beam = new THREE.Mesh(bake([[B(0.16, 0.18, 3.1), [0.35, 0.35, 0.38], 0, up + 0.18, -1.3], [new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), [0.8, 0.65, 0.2], 0, up, 0, 1, 1, 1, 0, 0, 1.57]]), mat);
        const L = Math.hypot(1.9, up - 1.1, 2.2); PI.line = new THREE.Mesh(bake([[new THREE.CylinderGeometry(0.03, 0.03, 1, 6), rp]]), mat); const a = new THREE.Vector3(0, up, 0), b = new THREE.Vector3(1.9, 1.1, -2.2); PI.line.position.copy(a).add(b).multiplyScalar(0.5); PI.line.scale.y = L; PI.line.quaternion.setFromUnitVectors(_up, b.sub(a).normalize());
        PI.hang = new THREE.Mesh(bake([[new THREE.CylinderGeometry(0.03, 0.03, 1, 6), rp, 0, 0.5, 0]]), mat); PI.m.add(PI.box, PI.beam, PI.line, PI.hang);
    }
    if (!PI.m.parent) ctx.scene.add(PI.m); PI.m.visible = true; PI.m.position.set(o.x, 0.03, o.z); PI.m.rotation.y = o.h; const H = TOYS.piano.up, up = H + 2.6;
    if (PI.ph === "fall") {
        PI.t += dt; const u = clamp(PI.t / TOYS.piano.fall, 0, 1), y = H * (1 - u * u); PI.box.position.y = y; PI.box.rotation.z = u * 0.16; PI.hang.position.y = y + 1.4; PI.hang.scale.y = Math.max(0.05, up - y - 1.4); PI.line.visible = false; if (u >= 1) land(o);
        return;
    }
    const st = o.st === "up"; PI.box.visible = PI.hang.visible = PI.line.visible = st; if (st) { const w = Math.sin(ctx.time * 1.1) * 0.035; PI.box.position.y = H; PI.box.rotation.z = w; PI.hang.position.y = H + 1.4; PI.hang.scale.y = up - H - 1.4; }
}
const under = o => offers(o.x, o.z, TOYS.piano.r);
export const ropeAt = o => ({ x: o.x + o.u.x * 1.9 - o.n.x * 1.6, z: o.z + o.u.z * 1.9 - o.n.z * 1.6 });
let ropeP = null;
export const ropeSpot = { r: 1.7, short: "LET GO", pos: () => { const o = PI.o; if (!o || o.st !== "up" || PI.ph || !open()) return null; const c = ropeAt(o); return (ropeP = c); }, label: () => TOYS.piano.label, act() { drop(); } };
export function drop() {
    const o = PI.o, P = TOYS.piano; if (!o || o.st !== "up" || PI.ph) return false; const why = TY.R.force.place != null ? TY.R.force.place : placeSays(o.x, o.z); if (why || childNear(o.x, o.z, P.kids)) { TY.refuse(why || "kids"); return false; }
    if (animals().some(a => Math.hypot(a.x - o.x, a.z - o.z) < P.pets)) { say(P.pet); return false; }          // (a goat, a dog on its leash, the raccoon: never)
    if (!under(o).length && PI.armT <= 0) { PI.armT = 5; say(P.none); return false; }          // (nobody there: once more and it drops anyway — it's sixty coins)
    PI.ph = "fall"; PI.t = 0; snd("whistle", 1.1); try { ctx.foot.debug.F.lulu.act("give"); } catch (e) { /* */ } tell("piano", { what: "falls" });
    if (TY.force.back != null ? TY.force.back : Math.random() < P.back) { const me = ctx.foot.pos; TY.R.boom = { t: 0.05, wid: "piano", dx: o.n.x, dz: o.n.z, up: 11.5 }; tell("backfire", { what: "piano" }); void me; } else say(say1(P.line));          // (her hand's still in the rope: down it comes, up she goes)
    return true;
}
function land(o) {
    const W = WEAPONS.piano, me = ctx.foot && ctx.foot.active && ctx.foot.pos; PI.ph = ""; const L = under(o).slice(0, 4).map(q => q.p); for (const g of guests(o.x, o.z, TOYS.piano.r)) L.push(g.p);
    let n = 0; for (const p of L) { const a = hitPed(p, W, 0.9, { x: p.x - o.n.x, z: p.z - o.n.z }, false, { press: true }); if (a) { n++; if (n === 1) setTimeout(() => { if (a.p.stunt) a.b.say(say1(TOYS.piano.flat), 2.4); }, 1300); } }
    PI.downT = ctx.time; smash(o, "hit", null); fx.burst(o.x, 0.4, o.z, "dust", 26, 4, 0.9, 1.1); fx.ring(o.x, o.z, 20, 5); shake(0.5); tell("piano", { what: "down", n });
    if (me && Math.hypot(me.x - o.x, me.z - o.z) < 1.2) { const dx = me.x - o.x, dz = me.z - o.z, l = Math.hypot(dx, dz) || 1; HER.hit({ dx: dx / l, dz: dz / l, W, power: 0.5 }); }
}

export function tickToys(dt) { tickSpring(dt); if (TR.length) tickTraps(dt); tickFishel(dt); tickPiano(dt); }
export function clearToys() { while (TR.length) off(TR[0]); SP = null; if (sp && sp.parent) sp.parent.remove(sp); fishelOff(); PI.ph = ""; if (PI.m && PI.m.parent) PI.m.parent.remove(PI.m); if (TY.R) TY.R.boom = null; }
