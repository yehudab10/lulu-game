// features/houseitems — 🎬 WHAT USING A THING LOOKS LIKE (the owner, 2026-11-29: "almost every item usable in different
// creative ways but nothing happens visually really which isn't satisfying").
//
// Every use plays a short ACTION you can see and hear, on top of its speech bubble:
//   • a GESTURE on Lulu (core/people.js › GESTURES — it blends over walking, so she can do it on the move)
//   • the THING moves: it's swung, thrown in an arc, handed over, eaten bite by bite, popped onto her head, held up
//   • the HIT: stars, water, feathers, crumbs, dust, sparkles (the world's one particle pool on the street, the room's
//     own in a room) + a comic word over whoever got it (BONK! · PSSHT! · THWUMP!) + their reaction (a dazed cop sways)
//   • a SOUND
// index.js decides WHAT a use does (and does it at once, as before); this file only shows it: play(kind, opts).
// Kinds: BONK SPRITZ THWUMP BLOW SPLOOSH SWEEP · EAT DROP SQUEAK GIVE WEAR UNWEAR SHOW · STOW TAKE OFFER · CRUMBS FLIP PUSH STEAM
// · ROLL RING NAP DRY (ci/props part 2)
// (contexts.js rows name one with `fx`). Cheap: no new draw calls but the thing in flight; nothing runs when idle.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { tone, noise } from "../interiors/fx.js";
import { floater } from "../foot/bubbles.js";
import { GESTURES } from "../../core/people.js";
import { rumble } from "../../input.js";
import { handOver } from "../../core/handover.js";

const RUN = [];          // actions in progress: { t, dur, beats: [[at, fn]], i, each, e0, e1 }
const FLY = [];          // things in the air / just landed: { o, vx, vy, vz, g, spin, t, land, keep, down }
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const rnd = (a, b) => a + Math.random() * (b - a);
const N = { puffs: 0, played: 0 };
const PAL = {
    water: [[0.45, 0.78, 1], [0.8, 0.93, 1], [1, 1, 1]],
    feather: [[1, 1, 1], [0.96, 0.96, 0.99], [0.93, 0.9, 0.97]],
    dust: [[0.8, 0.74, 0.62], [0.87, 0.82, 0.72]],
    crumb: [[0.86, 0.66, 0.36], [0.76, 0.53, 0.26], [0.96, 0.82, 0.52]],
    star: [[1, 0.85, 0.3], [1, 1, 0.75], [1, 0.95, 0.5]],
    leaf: [[0.86, 0.5, 0.15], [0.7, 0.36, 0.1], [0.92, 0.72, 0.2], [0.9, 0.9, 0.9]],
    spark: [[1, 0.95, 0.6], [1, 1, 1], [1, 0.75, 0.88]],
    steam: [[1, 1, 1], [0.92, 0.92, 0.92]],
    heart: [[1, 0.42, 0.62], [1, 0.7, 0.8]],
    pepper: [[0.95, 0.45, 0.2], [1, 0.7, 0.35]],
};
const hex = c => "#" + c.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");

// ── where it happens: the street (on foot) or a room ─────────────────────
/** The street: Lulu on foot, the world's particle pool, comic words as floaters. */
export function streetEnv() {
    const f = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    if (!f || !f.lulu) return null;
    return {
        person: f.lulu, room: null,
        puff(x, y, z, vx, vy, vz, size, life, rgb) { N.puffs++; const fx = ctx.car && ctx.car.fx; if (fx && fx.emit) fx.emit(x, y, z, vx, vy, vz, size, life, rgb); },
        pop(anchor, text, color = "#FFE082", y = 2.2) { try { floater(anchor, text, color, 1.1, y); } catch (e) { /* no bubbles layer */ } },
        add(o) { ctx.scene.add(o); },
    };
}
/** A room (the interiors engine's runtime): her room body, the room's own particles. */
export function roomEnv(rt) {
    if (!rt || !rt.lulu) return null;
    return {
        person: rt.lulu, room: rt,
        puff(x, y, z, vx, vy, vz, size, life, rgb) { N.puffs++; try { rt.particles.emit(x, y, z, vx, vy, vz, size * 0.085, life, hex(rgb), 4); } catch (e) { /* a room without particles */ } },
        pop(anchor, text) { /* (a room's words are its bubbles) */ },
        add(o) { rt.lulu.obj.parent.add(o); },
    };
}

// ── little helpers ───────────────────────────────────────────────────────
/** Her right hand in the world (where the thing is). */
function hand(env, out) {
    const p = env.person, arm = p.limbs && p.limbs.Arm_R;
    if (arm) { arm.updateWorldMatrix(true, false); out.set(0, -0.5, 0.08); arm.localToWorld(out); }
    else { p.obj.getWorldPosition(out); out.y += 1.0; }
    return out;
}
function facing(env) { const y = env.person.obj.rotation.y; return { x: Math.sin(y), z: Math.cos(y) }; }
/** Where the hit lands: the target's chest / head, or a spot in front of her. → out */
function hitPoint(env, target, out, dist = 1.0, y = 1.25) {
    if (target && target.obj) { target.obj.getWorldPosition(out); out.y += target.y != null ? target.y : 1.45; return out; }
    const f = facing(env);
    env.person.obj.getWorldPosition(out);
    out.x += f.x * dist; out.z += f.z * dist; out.y += y;
    return out;
}
function burst(env, at, pal, n, speed, size, life, up = 1) {
    for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, s = speed * rnd(0.35, 1);
        env.puff(at.x, at.y, at.z, Math.cos(a) * s, up * rnd(0.3, 1.4), Math.sin(a) * s, size * rnd(0.7, 1.3), life * rnd(0.6, 1.2), pal[i % pal.length]);
    }
}
/** A stream from her hand, forward (a spray, the blower's wind): call every frame while it's on. */
function stream(env, pal, n, speed, spread, size, life, drop = 0) {
    const h = hand(env, _a), f = facing(env);
    for (let i = 0; i < n; i++) {
        const s = speed * rnd(0.7, 1.15);
        env.puff(h.x + f.x * 0.15, h.y, h.z + f.z * 0.15, f.x * s + rnd(-spread, spread), rnd(-spread, spread) * 0.6 - drop, f.z * s + rnd(-spread, spread), size * rnd(0.7, 1.3), life * rnd(0.7, 1.1), pal[(Math.random() * pal.length) | 0]);
    }
}
function thump(strong = 0.5, ms = 110) { try { rumble(strong * 0.6, strong, ms); } catch (e) { /* no pad */ } }
function react(target, how, dur = 0) { try { if (target && target.person && target.person.act) target.person.act(how, dur); } catch (e) { /* not a rigged person */ } }
/** Somebody of the crowd as a taker (core/handover.js): their hand, where the point pose holds it. */
function pedHand(ped, me) {
    const obj = new THREE.Object3D(); ctx.scene.add(obj);
    const tick = () => { const p = me.position; obj.position.set(ped.x, 0, ped.z); obj.rotation.y = Math.atan2(p.x - ped.x, p.z - ped.z); obj.updateMatrixWorld(true); };
    tick();
    return { obj, palm(out) { tick(); return obj.localToWorld(out.set(-0.2, 1.22, 0.5)); }, drop() { ctx.scene.remove(obj); } };
}
function word(env, target, text, color, self = false) {
    const anchor = !self && target && target.obj ? target.obj : env.person.obj;
    env.pop(anchor, text, color, !self && target && target.y != null ? target.y + 0.9 : 2.35);
}
function turnTo(env, target) {
    if (!target || !target.obj) return;
    const o = env.person.obj;
    target.obj.getWorldPosition(_b);
    const dx = _b.x - o.position.x, dz = _b.z - o.position.z;
    if (dx * dx + dz * dz > 0.04) o.rotation.y = Math.atan2(dx, dz);
}

// ── sounds (the tiny synth) ──────────────────────────────────────────────
const SFX = {
    whoosh() { tone(520, 0.13, "sine", 0.05, 170); },
    bonk() { tone(170, 0.16, "triangle", 0.2, 80); tone(1150, 0.35, "sine", 0.06, 900, 0.01); },
    air() { tone(300, 0.1, "sine", 0.04, 140); },
    hiss(d = 0.6) { noise(d, 0.07, 3400); },
    thwump() { tone(130, 0.2, "sine", 0.16, 60); noise(0.18, 0.05, 700); },
    blower() { tone(105, 1.0, "sawtooth", 0.05, 150); tone(2300, 1.0, "sawtooth", 0.011, 2500); noise(1.0, 0.035, 1400); },
    splash() { tone(170, 0.25, "sine", 0.1, 70); noise(0.4, 0.12, 900); },
    swish(when = 0) { setTimeout(() => noise(0.22, 0.05, 1900), when * 1000); },
    nom(when = 0) { tone(250, 0.08, "triangle", 0.1, 170, when); },
    yum() { tone(660, 0.1, "sine", 0.08); tone(880, 0.18, "sine", 0.08, 0, 0.1); },
    tok() { tone(210, 0.07, "triangle", 0.1, 120); },
    squeak(when = 0) { tone(950, 0.16, "square", 0.07, 1700, when); tone(1500, 0.18, "square", 0.05, 760, when + 0.16); },
    chime() { tone(784, 0.1, "sine", 0.08); tone(1047, 0.2, "sine", 0.08, 0, 0.1); },
    pop() { tone(420, 0.07, "sine", 0.12, 900); },
    tada() { tone(523, 0.1, "triangle", 0.08); tone(659, 0.1, "triangle", 0.08, 0, 0.1); tone(784, 0.28, "triangle", 0.09, 0, 0.2); },
    sizzle() { noise(0.5, 0.05, 5200); },
};
const snd = (name, ...a) => { try { if (!ctx.skipping) SFX[name](...a); } catch (e) { /* no audio yet */ } };

// ── things in the air ────────────────────────────────────────────────────
/** Throw `o` from (x, y, z) with a velocity; it spins, falls, and on the ground calls land(x, z) once and stays `keep` s. */
export function fly(env, o, x, y, z, vx, vy, vz, { land = null, keep = 0, g = 9.8, spin = 6, floor = 0.05 } = {}) {
    if (!o) return null;
    o.position.set(x, y, z);
    env.add(o);
    const f = { o, vx, vy, vz, g, spin, t: 0, land, keep, down: false, floor };
    FLY.push(f);
    return f;
}
/** The velocity that takes a thrown thing from a to b in `secs` (a simple arc). */
function lob(a, b, secs, g = 9.8) { return { x: (b.x - a.x) / secs, y: (b.y - a.y) / secs + 0.5 * g * secs, z: (b.z - a.z) / secs }; }
function tickFly(dt) {
    for (let i = FLY.length - 1; i >= 0; i--) {
        const f = FLY[i], o = f.o;
        f.t += dt;
        if (!f.down) {
            f.vy -= f.g * dt;
            o.position.x += f.vx * dt; o.position.y += f.vy * dt; o.position.z += f.vz * dt;
            o.rotation.x += f.spin * dt; o.rotation.z += f.spin * 0.6 * dt;
            if (o.position.y <= f.floor && f.vy < 0) {
                o.position.y = f.floor; o.rotation.x = 0; o.rotation.z = 0; f.down = true; f.t = 0;
                if (f.land) { try { f.land(o.position.x, o.position.z); } catch (e) { console.error("[houseitems] land", e); } }
            } else if (f.t > 6) { f.down = true; f.t = f.keep; }
        } else if (f.t >= f.keep) { if (o.parent) o.parent.remove(o); FLY.splice(i, 1); }
    }
}

// ── the actions ──────────────────────────────────────────────────────────
function start(env, gesture, beats, each = null, e0 = 0, e1 = 0) {
    const G = GESTURES[gesture];
    try { if (env.person.act) env.person.act(gesture); } catch (e) { /* a body without gestures (the look test's) */ }
    const dur = Math.max(G ? G.dur : 0.6, beats.length ? beats[beats.length - 1][0] + 0.05 : 0, e1);
    const r = { t: 0, dur, beats, i: 0, each, e0, e1, env };
    RUN.push(r);
    return r;
}
const beatOf = g => (GESTURES[g] ? GESTURES[g].beat : 0.3);

/** A thing swung / sprayed / blown AT someone (or at the air): the comic word, the stuff, their reaction. */
function strike(env, o, { gesture, pre, hit, wordText, color, pal, n = 16, speed = 2.4, size = 0.5, life = 0.8, daze = "dizzy", dazeT = 1.8, missWord = "", stream: st = null }) {
    const { target } = o;
    turnTo(env, target);
    if (pre) snd(pre);
    return start(env, gesture, [[beatOf(gesture), () => {
        const at = hitPoint(env, target, _a);
        snd(!target && hit === "bonk" ? "air" : hit);
        burst(env, at, pal, target ? n : Math.ceil(n / 2), speed, size, life);
        if (target) { word(env, target, wordText, color); react(target, daze, o.dazeT || dazeT); thump(0.6); }
        else if (missWord) word(env, null, missWord, color, true);
    }]], st ? () => stream(env, st.pal, st.n, st.speed, st.spread, st.size, st.life, st.drop || 0) : null, st ? st.from : 0, st ? st.to : 0);
}

const KINDS = {
    BONK: (env, o) => strike(env, o, { gesture: "swing", pre: "whoosh", hit: "bonk", wordText: "BONK! 💫", color: "#FFD54F", pal: PAL.star, n: 18, speed: 2.8, size: 0.55, missWord: "whiff!" }),
    SPRITZ: (env, o) => { snd("hiss", 0.7); return strike(env, o, { gesture: "spray", hit: "tok", wordText: "PSSHT! 💦", color: "#81D4FA", pal: PAL.water, n: 14, speed: 2, size: 0.45, daze: "flinch", dazeT: 0,
        stream: { pal: PAL.water, n: 3, speed: 5.5, spread: 0.35, size: 0.32, life: 0.45, drop: 0.6, from: 0.12, to: 0.8 } }); },
    PEPPER: (env, o) => { snd("hiss", 0.5); return strike(env, o, { gesture: "spray", hit: "tok", wordText: "ACHOO! 🌶️", color: "#FFAB91", pal: PAL.pepper, n: 12, speed: 1.6, size: 0.5, daze: "flinch", dazeT: 0,
        stream: { pal: PAL.pepper, n: 2, speed: 4, spread: 0.3, size: 0.4, life: 0.5, from: 0.12, to: 0.6 } }); },
    SLAP: (env, o) => strike(env, o, { gesture: "swat", pre: "whoosh", hit: "tok", wordText: "SHLAPP! 🐟", color: "#B3E5FC", pal: PAL.water, n: 16, speed: 2.4, size: 0.45, daze: "dizzy", dazeT: 1.4, missWord: "flop!" }),
    THWUMP: (env, o) => strike(env, o, { gesture: "swat", pre: "whoosh", hit: "thwump", wordText: "THWUMP!", color: "#FFFFFF", pal: PAL.feather, n: 30, speed: 2, size: 0.6, life: 1.6, daze: "dizzy", dazeT: 1.4, missWord: "fwump" }),
    BLOW: (env, o) => { snd("blower"); return strike(env, o, { gesture: "blow", hit: "tok", wordText: "VRRRM! 💨", color: "#E0E0E0", pal: PAL.leaf, n: 10, speed: 3, size: 0.5, daze: "flinch", dazeT: 1.1,
        stream: { pal: PAL.leaf, n: 3, speed: 9, spread: 0.9, size: 0.42, life: 0.7, from: 0.1, to: 1.15 } }); },
    SWEEP: (env, o) => {
        turnTo(env, o.target);
        snd("swish"); snd("swish", 0.3); snd("swish", 0.6);
        const puff = side => () => { const f = facing(env); env.person.obj.getWorldPosition(_a); _a.x += f.x * 0.7 + f.z * side * 0.4; _a.z += f.z * 0.7 - f.x * side * 0.4; _a.y += 0.12; burst(env, _a, PAL.dust, 8, 1.6, 0.6, 0.7, 0.5); };
        return start(env, "sweep", [[0.2, puff(1)], [0.3, () => { if (o.target) { word(env, o.target, "SWEEP! 🧹", "#FFE082"); react(o.target, "flinch"); } }], [0.5, puff(-1)], [0.8, puff(1)]]);
    },
    // a water balloon: thrown, it bursts where it lands
    SPLOOSH: (env, o) => {
        turnTo(env, o.target);
        snd("whoosh");
        return start(env, "toss", [[beatOf("toss"), () => {
            const from = hand(env, _a).clone(), to = hitPoint(env, o.target, _b, 4.2, 0.1).clone();
            const prop = o.prop && o.prop();
            const splash = (x, y, z) => { _a.set(x, y, z); snd("splash"); burst(env, _a, PAL.water, 34, 3.2, 0.6, 0.9, 1.6); if (o.target) { word(env, o.target, "SPLOOSH! 💦", "#81D4FA"); react(o.target, "flinch"); } };
            if (!prop) { splash(to.x, to.y, to.z); return; }
            const secs = 0.42, v = lob(from, to, secs);
            const f = fly(env, prop, from.x, from.y, from.z, v.x, v.y, v.z, { keep: 0, floor: o.target ? to.y - 0.05 : 0.05, land: (x, z) => splash(x, f.o.position.y + 0.1, z) });
        }]]);
    },
    // food: bite by bite, the thing shrinking in her hand, crumbs — and a heart if it did her good
    EAT: (env, o) => {
        const arm = env.person.limbs && env.person.limbs.Arm_R, prop = arm && o.prop && o.prop();
        if (prop) { prop.position.set(0, -0.47, 0.06); prop.userData.hiFx = true; arm.add(prop); }
        const bite = (k, last) => () => {
            snd("nom");
            if (prop) { if (last) { if (prop.parent) prop.parent.remove(prop); } else prop.scale.setScalar(k); }
            const h = hand(env, _a);
            burst(env, h, PAL.crumb, 6, 0.9, 0.3, 0.6, 0.4);
        };
        const r = start(env, "eat", [[0.3, bite(0.72)], [0.75, bite(0.42)], [1.18, bite(0, true)], [1.3, () => { if (o.healed) { snd("yum"); word(env, null, "❤️ +1", "#FF80AB", true); env.person.obj.getWorldPosition(_a); _a.y += 1.7; burst(env, _a, PAL.heart, 8, 1, 0.5, 0.9, 1.4); } }]]);
        r.end = () => { if (prop && prop.parent) prop.parent.remove(prop); };
        return r;
    },
    // set down on the pavement, a step ahead (it stays a while)
    DROP: (env, o) => start(env, "place", [[beatOf("place"), () => {
        const prop = o.prop && o.prop();
        const from = hand(env, _a), f = facing(env);
        if (prop) fly(env, prop, from.x, from.y, from.z, f.x * 1.4, 0.6, f.z * 1.4, { keep: o.keep != null ? o.keep : 20, spin: 0, land: (x, z) => { snd("tok"); _a.set(x, 0.08, z); burst(env, _a, PAL.dust, 6, 1, 0.45, 0.5, 0.4); } });
        else snd("tok");
    }]]),
    // the rubber chicken
    SQUEAK: (env, o) => {
        snd("squeak"); snd("squeak", 0.36);
        const sq = s => () => { const h = typeof o.held === "function" ? o.held() : o.held; if (h) h.scale.set(1 + (1 - s) * 0.5, s, 1 + (1 - s) * 0.5); };
        // (the chicken flaps: a floppy wobble while it's squeezed — ci/props "the prop itself moving")
        const flap = (dt, t) => { const h = typeof o.held === "function" ? o.held() : o.held; if (h) h.rotation.z = Math.sin(t * 38) * 0.45 * Math.max(0, 1 - t / 0.7); };
        const r = start(env, "squeeze", [[0.05, sq(0.55)], [0.16, () => { word(env, null, "SQUEEEAK! 🐔", "#FFF176", true); }], [0.26, sq(1)], [0.4, sq(0.6)], [0.6, sq(1)]], flap, 0, 0.7);
        r.end = () => { sq(1)(); const h = typeof o.held === "function" ? o.held() : o.held; if (h) h.rotation.z = 0; };
        return r;
    },
    // handed over: it travels from her hand to theirs
    GIVE: (env, o) => {
        turnTo(env, o.target);
        // (the other person: a neighbour from homes' crowd turns to her and reaches for it — their point pose — then waves thanks)
        const ped = o.target && o.target.ped;
        if (ped) { env.person.obj.getWorldPosition(_b); ped.lookAt = { x: _b.x, z: _b.z }; ped.lookAtT = 2.4; ped.pointT = 0.7; ped.chatT = Math.max(ped.chatT || 0, 2.2); }          // (a passer-by stops for it)
        const near = o.target && o.target.obj && o.prop && Math.hypot(o.target.obj.getWorldPosition(_b).x - env.person.obj.getWorldPosition(_a).x, _b.z - _a.z) < 2;
        const other = near && (o.target.person && o.target.person.limbs ? o.target.person : ped ? pedHand(ped, env.person.obj) : null);
        if (other) {
            const at = new THREE.Vector3();
            return !!handOver({ from: env.person, to: other, thing: o.prop, step: 0, then: "pocket", onPass: () => {
                if (ped) ped.pointT = 0.4;          // (their hand stays out till the thing is theirs, then they wave)
                snd("chime"); other.palm(at); burst(env, at, o.owner ? PAL.star : PAL.heart, 10, 1.2, 0.5, 0.9, 1.3);
                word(env, o.target, o.owner ? "❗" : "❤️", o.owner ? "#FFD54F" : "#FF80AB"); if (o.owner) react(o.target, "flinch");
            }, onDone: () => { if (other.drop) other.drop(); if (ped) { ped.pointT = 0; if (o.owner) { ped.jumpT = 0.4; ped.pointT = 1.2; } else { ped.waveT = 1.4; ped.hopT = 0.4; } } } });
        }
        return start(env, "give", [[beatOf("give"), () => {
            const prop = o.prop && o.prop();
            const from = hand(env, _a).clone(), to = hitPoint(env, o.target, _b, 1.2, 1.0).clone();
            if (o.target) to.y -= 0.35;
            const done = () => { if (ped) { ped.pointT = 0; if (o.owner) { ped.jumpT = 0.4; ped.pointT = 1.2; } else { ped.waveT = 1.4; ped.hopT = 0.4; } } snd("chime"); _a.copy(to); burst(env, _a, o.owner ? PAL.star : PAL.heart, 10, 1.2, 0.5, 0.9, 1.3); word(env, o.target, o.owner ? "❗" : "❤️", o.owner ? "#FFD54F" : "#FF80AB"); react(o.target, o.owner ? "flinch" : "thanks"); };
            if (!prop) { done(); return; }
            // (within reach — both their hands: it goes from one into the other; further off it's tossed, as before)
            const secs = 0.3, v = lob(from, to, secs, 3);
            fly(env, prop, from.x, from.y, from.z, v.x, v.y, v.z, { g: 3, spin: 1.5, floor: Math.max(0.05, to.y - 0.1), keep: 0, land: done });
        }]]);
    },
    // onto her head with a pop
    WEAR: (env, o) => {
        const arm = env.person.limbs && env.person.limbs.Arm_R, up = arm && o.prop && o.prop();
        if (up) { up.position.set(0, -0.47, 0.06); up.userData.hiFx = true; arm.add(up); }
        const r = start(env, "wear", [[beatOf("wear"), () => {
        if (up && up.parent) up.parent.remove(up);
        if (o.attach) o.attach();
        snd("pop");
        env.person.obj.getWorldPosition(_a); _a.y += 1.75;
        burst(env, _a, PAL.spark, 12, 1.4, 0.4, 0.7, 1.2);
        if (o.worn) { const w = o.worn(); if (w) { w.scale.setScalar(1.45); POPS.push({ o: w, t: 0 }); } }
        }]]);
        r.end = () => { if (up && up.parent) up.parent.remove(up); if (o.attach) o.attach(); };
        return r;
    },
    UNWEAR: (env, o) => start(env, "wear", [[beatOf("wear"), () => { if (o.detach) o.detach(); snd("tok"); }]]),
    // held up high: sparkles round it
    SHOW: (env, o) => {
        snd("tada");
        // (the thing hangs from her hand: held up over her head it would be upside down — turned over for the moment)
        let h = null;      // (asked for a beat in: index.js rebuilds the hand's thing at the end of a use)
        const r = start(env, "show", [[0.02, () => { h = typeof o.held === "function" ? o.held() : o.held; if (h) h.rotation.x += Math.PI; }]], () => { if (Math.random() < 0.5) { const h = hand(env, _a); env.puff(h.x + rnd(-0.25, 0.25), h.y + rnd(0, 0.35), h.z + rnd(-0.25, 0.25), 0, rnd(0.2, 0.7), 0, rnd(0.25, 0.45), rnd(0.4, 0.7), PAL.spark[(Math.random() * 3) | 0]); } }, 0.2, 1.2);
        r.end = () => { if (h) h.rotation.x -= Math.PI; };
        return r;
    },
    // ── the bag (ci/props): putting a thing away, taking it out, holding it out before a second press ──
    // into her bag: the arm goes down to her side, the thing shrinks away into it
    STOW: (env, o) => {
        const held = () => (typeof o.held === "function" ? o.held() : o.held);
        let h0 = null;
        const r = start(env, "pocket", [[0.05, () => { h0 = held(); }], [beatOf("pocket"), () => snd("tok")]], (dt, t) => { const h = h0 || held(); if (h) h.scale.setScalar(Math.max(0.05, 1 - Math.max(0, t - 0.15) / 0.3)); }, 0, 0.5);
        r.end = () => { if (h0) h0.scale.setScalar(1); };
        return r;
    },
    // out of her bag: the hand comes up from her side, the thing grows into it
    TAKE: (env, o) => {
        const held = () => (typeof o.held === "function" ? o.held() : o.held);
        snd("pop");
        const r = start(env, "pocket", [[0.6, () => { const h = held(); if (h) h.scale.setScalar(1); }]], (dt, t) => { const h = held(); if (h) h.scale.setScalar(Math.min(1, 0.1 + Math.max(0, t - 0.25) / 0.35 * 0.9)); }, 0, 0.6);
        r.end = () => { const h = held(); if (h) h.scale.setScalar(1); };
        return r;
    },
    // held out (a loss she didn't confirm yet): she offers it forward, a little wobble — "press again"
    OFFER: (env, o) => { turnTo(env, o.target); snd("air"); return start(env, "reach", [[beatOf("reach"), () => { const h = hand(env, _a); burst(env, h, PAL.spark, 5, 0.6, 0.3, 0.5, 0.8); }]]); },
    // 🍳 an egg fried on a real burner: the pan in her hand over the flame, a little stir, the sizzle, steam, the egg in the pan
    FRY: (env, o) => {
        const arm = env.person.limbs && env.person.limbs.Arm_R, pan = arm && o.prop && o.prop();
        if (pan) { pan.position.set(0, -0.47, 0.06); pan.userData.hiFx = true; arm.add(pan); }
        let egg = null;
        snd("sizzle");
        const r = start(env, "stir", [[0.3, () => {
            if (pan) { egg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 10), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 }));
                const y = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshLambertMaterial({ color: 0xFFB300 })); y.position.y = 0.012; egg.add(y); egg.position.set(0, 0.04, 0); pan.add(egg); }
            snd("sizzle");
        }], [1.0, () => snd("sizzle")], [1.9, () => { snd("yum"); if (o.healed) word(env, null, "❤️ +1", "#FF80AB", true); }]],
            () => { if (Math.random() < 0.5) { const at = pan ? pan.getWorldPosition(_a) : hand(env, _a); env.puff(at.x + rnd(-0.1, 0.1), at.y + 0.1, at.z + rnd(-0.1, 0.1), 0, rnd(0.5, 1.1), 0, rnd(0.3, 0.5), rnd(0.6, 1), PAL.steam[(Math.random() * 2) | 0]); } }, 0.3, 2.0);
        r.end = () => { if (egg) { egg.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); } if (pan && pan.parent) pan.parent.remove(pan); };
        return r;
    },
    // ── the contexts' own (contexts.js `fx`) ──
    // crumbled and scattered for the birds
    CRUMBS: (env, o) => { snd("whoosh"); return start(env, "toss", [[beatOf("toss"), () => { const h = hand(env, _a), f = facing(env); for (let i = 0; i < 22; i++) env.puff(h.x, h.y, h.z, f.x * rnd(1.5, 4) + rnd(-1, 1), rnd(0.5, 2.2), f.z * rnd(1.5, 4) + rnd(-1, 1), rnd(0.22, 0.4), rnd(0.7, 1.2), PAL.crumb[i % 3]); snd("tok"); }]]); },
    // a latke flipped off the griddle: up, a double turn, back in the pan
    FLIP: (env, o) => {
        snd("sizzle");
        return start(env, "swing", [[0.36, () => {
            const h = hand(env, _a);
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 10), new THREE.MeshLambertMaterial({ color: 0xC68E3A }));
            fly(env, disc, h.x, h.y + 0.1, h.z, 0, 4.6, 0, { keep: 0, spin: 13, floor: h.y, land: () => { snd("tok"); snd("tada"); disc.geometry.dispose(); disc.material.dispose(); } });
        }]]);
    },
    // pressed against something (the pillow on a wailing car)
    PUSH: (env, o) => start(env, "give", [[beatOf("give"), () => { snd("thwump"); const at = hitPoint(env, o.target, _a, 0.9, 1.0); burst(env, at, PAL.feather, 14, 1.4, 0.5, 1.2, 0.8); }]]),
    // a spritz on something hot: a cloud of steam
    STEAM: (env, o) => { snd("hiss", 0.8); return start(env, "spray", [[0.35, () => { const at = hitPoint(env, o.target, _a, 2.2, 0.6); for (let i = 0; i < 26; i++) env.puff(at.x + rnd(-0.5, 0.5), at.y + rnd(0, 0.5), at.z + rnd(-0.5, 0.5), rnd(-0.3, 0.3), rnd(1.2, 2.6), rnd(-0.3, 0.3), rnd(0.7, 1.2), rnd(0.9, 1.6), PAL.steam[i % 2]); }]],
        () => stream(env, PAL.water, 3, 5.5, 0.35, 0.32, 0.45, 0.6), 0.12, 0.8); },
    // ── ci/props, part 2: the thin props' own ──
    // 🪵 the rolling pin on the baker's dough: both hands back and forth, flour puffs off the counter
    ROLL: (env, o) => {
        turnTo(env, o.target);
        snd("swish"); snd("swish", 0.4); snd("swish", 0.8);
        const flour = () => { const at = hitPoint(env, o.target, _a, 0.7, 0.95); burst(env, at, PAL.feather, 8, 0.8, 0.45, 0.8, 0.6); };
        return start(env, "sweep", [[0.2, flour], [0.45, () => word(env, o.target, "roll… roll… 🥖", "#FFE0B2", !o.target)], [0.6, flour], [0.95, flour]]);
    },
    // 🔔 her pan on a brass bell: a swing, a BONG, sparks of brass
    RING: (env, o) => {
        turnTo(env, o.target);
        snd("whoosh");
        return start(env, "swing", [[beatOf("swing"), () => { const at = hitPoint(env, o.target, _a, 0.9, 1.4); tone(1180, 0.6, "sine", 0.08); tone(590, 0.5, "triangle", 0.05); burst(env, at, PAL.star, 14, 2, 0.45, 0.7); word(env, o.target, "BONGGG! 🔔", "#FFD54F", !o.target); thump(0.4); }]]);
    },
    // 🛏️ the pillow set down, she flops on it: feathers, a "Zzz"
    NAP: (env, o) => start(env, "place", [[beatOf("place"), () => { snd("thwump"); const h = hand(env, _a); burst(env, h, PAL.feather, 12, 0.8, 0.5, 1.2, 0.6); }], [0.75, () => { word(env, null, "Zzz… 💤", "#B3E5FC", true); if (o.healed) { snd("yum"); env.person.obj.getWorldPosition(_a); _a.y += 1.7; burst(env, _a, PAL.heart, 8, 0.9, 0.4, 0.9, 1.2); } }]]),
    // 🍂 the blower turned on herself (or a walk): the rain flies off in a spray
    DRY: (env, o) => {
        snd("blower");
        return start(env, "blow", [[0.5, () => word(env, o.target, o.target ? "VRRRM! 🍂" : "*fwoosh* dry! 💨", "#E0E0E0", !o.target)]],
            () => { env.person.obj.getWorldPosition(_a); for (let i = 0; i < 2; i++) env.puff(_a.x + rnd(-0.3, 0.3), _a.y + rnd(0.4, 1.6), _a.z + rnd(-0.3, 0.3), rnd(-2, 2), rnd(0.2, 1.4), rnd(-2, 2), rnd(0.25, 0.4), rnd(0.4, 0.7), (o.target ? PAL.leaf : PAL.water)[i % 3]); }, 0.1, 1.1);
    },
};
const POPS = [];         // things settling from a pop (1.45× → 1×)

// ── 🚗 at the wheel (ci/props): her arm comes up out of the driver's seat holding the thing — a code-built arm (a capsule +
//    a hand, like friends' waving arm in party/remote.js), made once, on her car's head anchor's parent, hidden when idle ──
const CAR = { arm: null, run: null };
function carArm() {
    const car = ctx.car, head = car && car.anchors && car.anchors.head;
    if (!head || !head.parent) return null;
    if (!CAR.arm) {
        const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: "#F2C4A0", roughness: 0.7 });
        const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.36, 4, 8).translate(0, 0.24, 0), mat), h = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8).translate(0, 0.5, 0), mat);
        g.add(a, h); g.name = "hiCarArm"; g.visible = false;
        CAR.arm = g;
    }
    if (CAR.arm.parent !== head.parent) head.parent.add(CAR.arm);
    CAR.arm.position.set(head.position.x + 0.24, head.position.y - 0.42, head.position.z + 0.04);
    return CAR.arm;
}
/** The arm's path: [t, rotZ (out to her side −, across to the passenger +), rotX (forward to the wheel +)] keyframes. */
const CAR_KINDS = {
    TOSS: { dur: 0.7, keys: [[0, 0, 0], [0.25, -1.3, -0.3], [0.38, -2.1, 0.2], [0.7, 0, 0]], beat: 0.36 },
    GIVE: { dur: 0.9, keys: [[0, 0, 0], [0.35, 1.35, 0.5], [0.6, 1.35, 0.5], [0.9, 0, 0]], beat: 0.4 },
    HORN: { dur: 0.9, keys: [[0, 0, 0], [0.3, 0.2, 1.25], [0.45, 0.25, 1.35], [0.6, 0.2, 1.25], [0.9, 0, 0]], beat: 0.4 },
    WEAR: { dur: 0.8, keys: [[0, 0, 0], [0.35, -0.5, -2.5], [0.5, -0.5, -2.5], [0.8, 0, 0]], beat: 0.4 },
    SHOW: { dur: 0.9, keys: [[0, 0, 0], [0.3, -0.25, -0.9], [0.6, -0.25, -0.9], [0.9, 0, 0]], beat: 0.3 },
};
/** Play the arm at the wheel: kind (CAR_KINDS) · opts { prop: () => a copy of the thing in her hand, beat() at the beat,
 *  keepProp: the thing stays with the arm till the end }. → true if it played. */
export function playCar(kind, opts = {}) {
    try {
        const K = CAR_KINDS[kind], arm = K && carArm();
        if (!arm) return false;
        if (CAR.run) endCar();
        const prop = opts.prop ? opts.prop() : null;
        if (prop) { prop.position.set(0, 0.56, 0.02); prop.userData.hiFx = true; arm.add(prop); }
        arm.visible = true;
        CAR.run = { K, t: 0, beat: opts.beat || null, prop, hit: false, keep: !!opts.keepProp };
        snd(kind === "TOSS" ? "whoosh" : kind === "GIVE" ? "chime" : "pop");
        N.played++;
        return true;
    } catch (e) { console.error("[houseitems] car act", kind, e); return false; }
}
function endCar() { const r = CAR.run; if (!r) return; if (r.prop && r.prop.parent) r.prop.parent.remove(r.prop); if (CAR.arm) { CAR.arm.visible = false; CAR.arm.rotation.set(0, 0, 0); } CAR.run = null; }
function tickCar(dt) {
    const r = CAR.run;
    if (!r) return;
    r.t += dt;
    const k = r.K.keys;
    let i = 0; while (i < k.length - 2 && r.t > k[i + 1][0]) i++;
    const a = k[i], b = k[i + 1], u = Math.max(0, Math.min(1, (r.t - a[0]) / Math.max(1e-3, b[0] - a[0]))), e = u * u * (3 - 2 * u);
    if (CAR.arm) { CAR.arm.rotation.z = a[1] + (b[1] - a[1]) * e; CAR.arm.rotation.x = a[2] + (b[2] - a[2]) * e; }
    if (!r.hit && r.t >= r.K.beat) { r.hit = true; if (r.prop && !r.keep && r.prop.parent) r.prop.parent.remove(r.prop); try { r.beat && r.beat(); } catch (e) { console.error("[houseitems] car beat", e); } }
    if (r.t >= r.K.dur) endCar();
}

/** 🎬 EVERY VERB HAS AN ANIMATION (ci/props: the owner's "must") — what each verb a prop can do plays (KINDS / CAR_KINDS as
 *  "car:<kind>"). A function takes the item's data (data.js ITEMS[id]). scripts/tests3d/propsanim.js FAILS when a verb, a
 *  car use or a context row has no entry here — so none slips in later. */
export const VERB_ACT = {
    BONK: D => D.bonk || "BONK", EAT: "EAT", DROP: "DROP", SQUEAK: "SQUEAK", THROW: D => D.bonk || "SPLOOSH", GIVE: "GIVE",
    WEAR: "WEAR", UNWEAR: "UNWEAR", SHOW: "SHOW", STOW: "STOW", TAKE: "TAKE", ARM: "OFFER", FRY: "FRY",
    LAY: "DROP",
    "CAR:TOSS": "car:TOSS", "CAR:HORN": "car:HORN", "CAR:GIVE_AVIGAIL": "car:GIVE", "CAR:WEAR": "car:WEAR", "CAR:none": "car:SHOW", "CAR:ARM": "car:SHOW",
};
/** The animation kind for a verb (+ the item's data) → "BONK" | "car:TOSS" | … | null (no entry: a bug the test catches). */
export function actFor(verb, D = {}) { const v = VERB_ACT[verb]; return v == null ? null : typeof v === "function" ? v(D) : v; }
/** Does that animation exist? */
export function hasAct(kind) { if (!kind) return false; return kind.startsWith("car:") ? !!CAR_KINDS[kind.slice(4)] : !!KINDS[kind]; }

/** 🌍 ON THE WIRE (ci/props; coordinator-approved, rule 11): what she just did goes out as [code, seq] on her existing update
 *  (multiplayer `d.ha` / party `x.ha`) for ~1.2 s — code = the index here. APPEND ONLY (an old client clamps an unknown code
 *  and plays nothing). */
export const WIRE = ["BONK", "SPRITZ", "THWUMP", "BLOW", "SPLOOSH", "SWEEP", "EAT", "DROP", "SQUEAK", "GIVE", "WEAR", "UNWEAR", "SHOW", "STOW", "TAKE", "OFFER", "FRY", "CRUMBS", "FLIP", "PUSH", "STEAM", "PEPPER", "ROLL", "RING", "NAP", "DRY",
    // 💥 features/ruckus: RK:<weapon>:<1 = a big one> (drawn by ctx.ruckus.playOther; still append only)
    ...["hands", "pan", "rollingpin", "pillow", "broom", "chicken", "herring", "kugel", "trophy", "lampshade"].flatMap(w => [`RK:${w}:0`, `RK:${w}:1`]), "SLAP",
    // (ruckus, step 2: food)
    ...["pie", "seltzer"].flatMap(w => [`RK:${w}:0`, `RK:${w}:1`]),
    // (ruckus, step 4: launchers. 56 codes now — multiplayer/net.js drops anything from 64 up: raise that first, then add)
    ...["sling", "glove", "hose", "cannon", "cake"].map(w => `RK:${w}:1`)];
/** The world around ANOTHER player's walker (a Person): the street's particle pool, floaters, the scene. */
export function otherEnv(person) {
    if (!person || !person.obj) return null;
    return {
        person, room: null,
        puff(x, y, z, vx, vy, vz, size, life, rgb) { N.puffs++; const fx = ctx.car && ctx.car.fx; if (fx && fx.emit) fx.emit(x, y, z, vx, vy, vz, size, life, rgb); },
        pop(anchor, text, color = "#FFE082", y = 2.2) { try { floater(anchor, text, color, 1.1, y); } catch (e) { /* */ } },
        add(o) { ctx.scene.add(o); },
    };
}
/** Play an action: kind (KINDS) · opts { env (streetEnv() by default), target: { obj, person?, y? }, prop: () => a fresh
 *  copy of the thing (to throw / eat), held: the thing in her hand, healed, owner, attach(), detach(), worn(), keep }.
 *  → true if something played. Never throws. */
export function play(kind, opts = {}) {
    try {
        const env = opts.env || streetEnv();
        const K = KINDS[kind];
        if (!env || !K) return false;
        K(env, opts);
        N.played++;
        return true;
    } catch (e) { console.error("[houseitems] act", kind, e); return false; }
}
/** Tests / a new run: drop everything in progress (things in the air and on the pavement are removed). */
export function clearActs() {
    endCar();
    for (const r of RUN) { if (r.end) { try { r.end(); } catch (e) { /* */ } } }
    RUN.length = 0; POPS.length = 0;
    for (const f of FLY) if (f.o.parent) f.o.parent.remove(f.o);
    FLY.length = 0;
}
/** Is an action still playing (her hands are busy)? */
export const busy = () => RUN.length > 0;
export const actInfo = () => ({ running: RUN.length, flying: FLY.length, puffs: N.puffs, played: N.played, kinds: Object.keys(KINDS), car: CAR.run ? { t: +CAR.run.t.toFixed(2), rz: CAR.arm ? +CAR.arm.rotation.z.toFixed(2) : 0, prop: !!CAR.run.prop } : null, carKinds: Object.keys(CAR_KINDS) });

hook("tick", dt => {
    if (!RUN.length && !FLY.length && !POPS.length && !CAR.run) return;
    if (ctx.paused) return;
    tickCar(dt);
    for (let i = RUN.length - 1; i >= 0; i--) {
        const r = RUN[i];
        r.t += dt;
        try {
            while (r.i < r.beats.length && r.t >= r.beats[r.i][0]) r.beats[r.i++][1]();
            if (r.each && r.t >= r.e0 && r.t <= r.e1) r.each(dt, r.t);
        } catch (e) { console.error("[houseitems] act beat", e); r.i = r.beats.length; r.each = null; }
        if (r.t >= r.dur) { if (r.end) { try { r.end(); } catch (e) { /* */ } } RUN.splice(i, 1); }
    }
    tickFly(dt);
    for (let i = POPS.length - 1; i >= 0; i--) {
        const p = POPS[i];
        p.t += dt;
        const k = Math.min(1, p.t / 0.22);
        p.o.scale.setScalar(1.45 - 0.45 * (1 - Math.pow(1 - k, 3)));
        if (k >= 1) POPS.splice(i, 1);
    }
});
