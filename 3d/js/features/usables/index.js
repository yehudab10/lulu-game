// features/usables — ✋ THE THINGS IN A ROOM THAT LOOK USABLE ARE USABLE (ci/safes stage 4; the owner 2026-11-29). One small
// engine for any room on the interiors engine (homes' houses, Ima's house, the public rooms):
//
//   ctx.usables.attach(rt, spec) → u     spec: { id (unique in the room, stable on every screen), kind (kinds.js KINDS), label?
//       (the thing's own ✋: a string or (state) → string — before its kind's),
//       what (the noun: "fridge", "couch" — the label + ci/earn's first-use id), obj (the thing), part (the bit that moves —
//       a door / a drawer front; default obj), x, z (where she stands to use it), r (reach, 0.85), seat ({ x, y, z, ry }:
//       sit / lie), hinge ({ axis "y" | "x", angle }), slide (m along the part's local z), onUse(rt, u, state) (the
//       room's own effect: the lights, the TV's noise, the family going to the door), enabled(rt),
//       uses ([…] 2–4 things to do with it, in turn — see "A THING WITH SEVERAL USES" below) }
//   ctx.usables.tick(rt, dt, P)           the room's frame (the interiors engine calls it): stand up when she moves away;
//                                         friends' states (a 🎉 party in the same room)
//   ctx.usables.use(rt, u)                what ✋ does (tests call it too)
//   ctx.usables.KINDS                     the shared table (kinds.js) — the outdoor props use the same one (ci/useit)
//
// The ✋ is the room's own (one prompt: the thing she FACES — interiors' findNear); a line only the first time a thing is
// used in a room (quiet after); motion on the shared tween (core/tween.js); her pose for friends (ctx.foot.pose: 11 SIT on
// a prop · 12 REACH · 13 TOSS · 14 LEAN); ci/earn's one-time "first go" per THING (ctx.earn.first); nothing else pays.
// Golden rule 11: a friend in the same room sees what's open / on — her party state x.uz = [room, inst, mask] (the
// update she already sends), each screen ORs the masks in.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { tween, stopTweens } from "../../core/tween.js";
import { KINDS } from "./kinds.js";
import { tone } from "../interiors/fx.js";
import { input } from "../../input.js";

export const UZ = { log: [], force: {}, friendT: 0 };
const log = (ev, d = {}) => { UZ.log.push(Object.assign({ ev }, d)); if (UZ.log.length > 60) UZ.log.shift(); emit("usables:" + ev, d); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const list = rt => (rt.data.usables || (rt.data.usables = []));

/** Sounds: short synth cues (no files). */
const SOUNDS = {
    creak: () => { tone(180, 0.18, "sawtooth", 0.025, 140); },
    slide: () => { tone(320, 0.12, "triangle", 0.04, 260); },
    click: () => { tone(1400, 0.02, "square", 0.05); },
    water: () => { for (let i = 0; i < 6; i++) tone(900 + Math.random() * 900, 0.05, "sine", 0.015, 0, i * 0.07); },
    tv: () => { tone(60, 0.25, "sawtooth", 0.02); tone(4000, 0.05, "sine", 0.01, 0, 0.05); },
    radio: () => { tone(500, 0.3, "sawtooth", 0.015, 1200); },
    piano: () => { const n = [523, 587, 659, 523, 784]; n.forEach((f, i) => tone(f, 0.35, "triangle", 0.07, 0, i * 0.2)); },
    page: () => { tone(2600, 0.04, "sawtooth", 0.01); tone(2200, 0.04, "sawtooth", 0.01, 0, 0.09); },
    squeak: () => { tone(1100, 0.12, "square", 0.05, 1600); },
    ring: () => { for (let i = 0; i < 4; i++) tone(1300, 0.05, "square", 0.04, 0, i * 0.09); },
    bell: () => { tone(880, 0.14, "sine", 0.1); tone(660, 0.2, "sine", 0.1, 0, 0.16); },
    blinds: () => { tone(700, 0.25, "sawtooth", 0.015, 300); },
    sweep: () => { tone(3000, 0.15, "sawtooth", 0.008, 1500); },
    rustle: () => { tone(2400, 0.12, "sawtooth", 0.008, 1800); },
    jingle: () => { [659, 784, 988].forEach((f, i) => tone(f, 0.12, "triangle", 0.05, 0, i * 0.1)); },
    plop: () => { tone(420, 0.1, "sine", 0.06, 180); },
    flap: () => { tone(260, 0.06, "square", 0.04); tone(200, 0.05, "square", 0.03, 0, 0.08); },
    coin: () => { tone(1800, 0.06, "triangle", 0.05); tone(2400, 0.08, "triangle", 0.04, 0, 0.06); },
    bounce: () => { tone(140, 0.08, "sine", 0.1, 90); tone(140, 0.06, "sine", 0.07, 90, 0.35); },
    hiss: () => { tone(6000, 0.4, "sawtooth", 0.008, 3000); },
};
export function sound(name) { try { if (SOUNDS[name]) SOUNDS[name](); } catch (e) { /* no audio */ } }

/** Put a usable thing in room `rt`. */
export function attach(rt, spec) {
    const K = KINDS[spec.kind];
    if (!rt || !K || !spec.id) return null;
    const L = list(rt);
    if (L.some(u => u.id === spec.id)) return null;
    // (its ✋ spot: on free floor inside the room, ≥ SPACING from every other ✋ — never inside furniture / a wall, never
    //  stacked on a grab item; nowhere like that → the thing simply isn't usable here. QA 2026-11-29: a plant's spot inside
    //  the wall, a chair's under the table, the leaf blower's grab on top of the plant)
    const at = placeSpot(rt, spec);
    if (!at) { log("unplaced", { id: spec.id }); return null; }
    spec = Object.assign({}, spec, at);
    const part = spec.part || spec.obj || null;
    const u = Object.assign({ r: 0.85 }, spec, { K, part, state: 0, i: L.length, used: 0, ui: 0, uses: spec.uses ? spec.uses.map(x => Object.assign({}, x)) : null, rest: part ? { px: part.position.x, py: part.position.y, pz: part.position.z, rx: part.rotation.x, ry: part.rotation.y, rz: part.rotation.z, sy: part.scale.y } : null, remote: 0 });
    L.push(u);
    // (a seat: its ✋ reaches the seat too — sitting there, the prompt is "🧍 Stand up")
    if (K.hold && spec.seat) u.r = Math.max(u.r, Math.hypot(spec.seat.x - spec.x, spec.seat.z - spec.z) + 0.25);
    u.hot = rt.hot({ id: "use_" + spec.id, x: spec.x, z: spec.z, r: u.r, label: () => labelOf(u), enabled: r2 => (!spec.enabled || spec.enabled(r2)) && !r2.data.sitting && !(K.hold && taken(r2, spec)) || r2.data.sitting === u, action: r2 => use(r2, u) });
    return u;
}
/** Somebody is in that seat already (they'd be pushed through each other, and she out of it again). */
const taken = (rt, spec) => { const s = spec.seat || spec; return (rt.people || []).some(q => q.p && q.p.obj.visible && Math.hypot(q.p.obj.position.x - s.x, q.p.obj.position.z - s.z) < 0.45); };
export const SPACING = 0.6;
/** Free floor for her (her radius, the room's colliders, inside its bounds)? */
export function floorOk(rt, x, z) {
    const B = rt.bounds;
    if (B && (x < B.x0 + 0.05 || x > B.x1 - 0.05 || z < B.z0 + 0.05 || z > B.z1 - 0.05)) return false;
    const q = { x, z };
    try { rt.collide(q, 0.32); } catch (e) { return true; }
    return Math.hypot(q.x - x, q.z - z) < 0.02;
}
/** Where a thing's ✋ goes: the asked spot if it's free floor and clear of other ✋, else the first such point around the
 *  thing (8 directions × 3 distances, starting from the asked side) → { x, z } | null. */
function placeSpot(rt, spec) {
    // (clear of every fixed ✋ — and, in a room whose people stay put (rt.data.usablesAvoidPeople: Ima at the stove), of
    //  where they stand: her ✋ follows her, so a spot on top of her is two prompts at once. A stranger's family walks
    //  about — their spawn spots aren't avoided.)
    const still = rt.data.usablesAvoidPeople ? (rt.people || []) : [];
    const clear = (x, z) => !rt.hots.some(h => !h.track && Math.hypot(h.x - x, h.z - z) < SPACING)
        && !still.some(q => q.p && q.p.obj && Math.hypot(q.p.obj.position.x - x, q.p.obj.position.z - z) < SPACING);
    if (floorOk(rt, spec.x, spec.z) && clear(spec.x, spec.z)) return { x: spec.x, z: spec.z };
    const o = spec.obj && spec.obj.position ? spec.obj.position : { x: spec.x, z: spec.z };
    const a0 = Math.atan2(spec.x - o.x, spec.z - o.z) || 0;
    for (const r of [0.7, 0.95, 1.2]) for (let k = 0; k < 8; k++) {
        const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 4, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r;
        if (floorOk(rt, x, z) && clear(x, z)) return { x, z };
    }
    return null;
}
/** The ✋ label: the thing's own (`spec.label`: a string or (state) → string — "🎳 Pick up a ball") before its kind's. */
function labelOf(u) {
    // (ci/props: a lit burner / an oven (once a visit) + her own frying pan in her bag → "🍳 Fry an egg" — features/houseitems does it)
    if ((u.kind === "stove" && u.state === 1 || u.what === "oven") && ctx.houseitems && ctx.houseitems.canFry && ctx.houseitems.canFry(u)) return "🍳 Fry an egg";
    if (u.uses && u.uses.length) { const s = curUse(u); if (s) return typeof s.label === "function" ? s.label(u) : s.label; }
    if (u.label != null) return typeof u.label === "function" ? u.label(u.state, u.what || u.kind) : u.label;
    const Lb = u.K.label; return typeof Lb === "function" ? Lb(u.state, u.what || u.kind) : Lb;
}

// ── 🔁 A THING WITH SEVERAL USES (roadmap 71 b — ci/insides): spec.uses = [{ id, label, gesture (core/people.js GESTURES:
//    reach · place · sniff · look · squeeze · dig · lean · wave · show…), pose (12 / 13 / 14 for friends), sound, line(s),
//    state (the thing's motion state after it — a hinge open = 1), noise, when(u) (offered now?), act(rt, u) }]. The ✋ says the
//    use it's on; a press does it and moves on to the next one that's offered — the fridge: open · a juice box · the magnets ·
//    close. Each its own gesture + sound + small effect; nothing pays (ci/earn's one first go per thing stays earn's). ──
function curUse(u) {
    const L = u.uses, n = L.length;
    for (let k = 0; k < n; k++) { const s = L[(u.ui + k) % n]; if (!s.when || s.when(u)) { u.ui = (u.ui + k) % n; return s; } }
    return null;
}
function useStep(rt, u) {
    const s = curUse(u);
    if (!s) return u.state;
    u.used++; s.n = (s.n | 0) + 1;
    sound(s.sound || u.K.sound);
    if (s.state != null && s.state !== u.state) { motion(u, s.state); u.state = s.state; }
    rt.useShot = { u, t: 2.8 };
    try { if (ctx.foot && ctx.foot.pose) ctx.foot.pose(s.pose || 12); } catch (e) { /* */ }
    try { if (rt.lulu && typeof rt.lulu.act === "function") rt.lulu.act(s.gesture || "reach"); } catch (e) { /* */ }
    const lines = s.lines || (s.line ? [s.line] : null);
    if (lines && lines.length && (s.n === 1 || s.again)) { try { rt.bubble(pick(lines), rt.lulu.obj, 2.6); } catch (e) { /* */ } }
    if (s.act) { try { s.act(rt, u); } catch (e) { console.error("[usables] use", u.id, s.id, e); } }
    if (u.onUse && s.state != null) { try { u.onUse(rt, u, s.state); } catch (e) { console.error("[usables] onUse", u.id, e); } }
    const nz = s.noise != null ? s.noise : u.K.noise;
    if (rt.data.noise && nz) { try { rt.data.noise(nz, u); } catch (e) { /* */ } }
    try { if (ctx.earn && ctx.earn.first) ctx.earn.first(String(u.what || u.kind).replace(/[^a-z0-9_.:-]/gi, "_").slice(0, 40), `Your first go: the ${u.what || u.kind}`); } catch (e) { /* */ }
    u.ui = (u.ui + 1) % u.uses.length;
    curUse(u);
    log("use", { id: u.id, kind: u.kind, what: u.what || null, state: u.state, use: s.id || null });
    emit("stat", { id: "thingsUsed", n: 1 });
    return u.state;
}
/** ✋ on a thing. */
export function use(rt, u) {
    if ((u.kind === "stove" && u.state === 1 || u.what === "oven") && ctx.houseitems && ctx.houseitems.canFry && ctx.houseitems.canFry(u)) { try { if (ctx.houseitems.fry(rt, u)) { log("use", { id: u.id, kind: u.kind, what: "fry", state: u.state }); return u.state; } } catch (e) { console.error("[usables] fry", e); } }
    if (u.uses && u.uses.length && !u.K.hold) return useStep(rt, u);
    const K = u.K, next = K.states > 1 ? (u.state + 1) % K.states : 0;
    u.used++;
    sound(K.sound);
    // the thing moves
    motion(u, next);
    // the room's camera frames her + the thing while she uses it (interiors' use shot — ci/roomcam; a seat: while she sits)
    rt.useShot = K.hold ? null : { u, t: 2.8 };
    // she does it
    if (K.hold) { if (next) { if (!sitDown(rt, u)) return 0; } else standUp(rt); }
    else { reach(rt, K.pose); }
    // a line only the first time in this room (then just the motion + the sound: quiet)
    if (u.used === 1 && K.lines && K.lines.length) { try { rt.bubble(pick(K.lines), rt.lulu.obj, 2.6); } catch (e) { /* */ } }
    // the room's own effect
    if (u.onUse) { try { u.onUse(rt, u, next); } catch (e) { console.error("[usables] onUse", u.id, e); } }
    if (rt.data.noise && K.noise) { try { rt.data.noise(K.noise, u); } catch (e) { /* */ } }
    // ci/earn: a first go at each kind of THING (12 once, capped a day by earn itself)
    try { if (ctx.earn && ctx.earn.first) ctx.earn.first(String(u.what || u.kind).replace(/[^a-z0-9_.:-]/gi, "_").slice(0, 40), `Your first go: the ${u.what || u.kind}`); } catch (e) { /* */ }
    u.state = next;
    log("use", { id: u.id, kind: u.kind, what: u.what || null, state: next });
    emit("stat", { id: "thingsUsed", n: 1 });
    return next;
}
/** The THING's motion for state `s` (0 = rest) — ctx.anim (core/anim.js: throttled by graphics level) when it's there,
 *  else the plain shared tween. */
const go = (p, props, o) => (ctx.anim && ctx.anim.to ? ctx.anim.to(p, props, o) : tween(p, props, o));
function motion(u, s) {
    const p = u.part, R = u.rest;
    if (!p || !R) return;
    const m = u.K.motion;
    if (m === "hinge") {
        const h = u.hinge || { axis: "y", angle: -1.6 };
        const key = "r" + h.axis;
        go(p, { [`rotation.${h.axis}`]: s ? R[key] + h.angle : R[key] }, { dur: 0.45, ease: s ? "back" : "out", key: "use" });
    } else if (m === "slide") {
        const d = u.slide != null ? u.slide : 0.32;
        go(p, { "position.z": s ? R.pz + d : R.pz }, { dur: 0.3, ease: "out", key: "use" });
    } else if (m === "lift") {
        go(p, { "scale.y": s ? 0.25 : R.sy }, { dur: 0.5, ease: "inOut", key: "use" });
    } else if (m === "rock") {
        go(p, { "rotation.z": R.rz + 0.12 }, { dur: 0.45, ease: "inOut", yoyo: true, loop: 2, key: "use" });
    } else if (m === "bob") {
        go(p, { "position.y": R.py + 0.06 }, { dur: 0.12, ease: "out", yoyo: true, key: "use" });
    } else if (m === "press") {
        go(p, { "position.y": R.py - 0.01 }, { dur: 0.06, yoyo: true, key: "use" });
    }
}
// ── her: reach / sit / lie ────────────────────────────────────────────────
const ACT = { 12: "reach", 13: "toss", 14: "lean" };
function reach(rt, code) {
    try { if (ctx.foot && ctx.foot.pose && code) ctx.foot.pose(code); } catch (e) { /* */ }
    // (core/people.js GESTURES — the look-test agent's: her arm goes to the button / the handle; a gesture is enough)
    try { if (rt.lulu && typeof rt.lulu.act === "function" && ACT[code]) { rt.lulu.act(ACT[code]); return; } } catch (e) { /* */ }
    rt.luluPose = Object.assign({}, rt.luluPose || {}, { wave: true });
    rt.timers.push({ once: true, t: 0.7, gate: false, fn: () => { if (!rt.disposed && rt.luluPose && rt.luluPose.wave) { const p = Object.assign({}, rt.luluPose); delete p.wave; rt.luluPose = p; } } });
}
// 👯 Somebody else in the room sits on this seat already → a spot beside her (a couch, a bench, a bed: toward the middle of the thing), or null: a chair for one.
const WIDE = /couch|sofa|bench|bed/, SIDE = 0.62;
const matesIn = () => { try { return ctx.together && ctx.together.mates ? ctx.together.mates().filter(m => m.sit) : []; } catch (e) { return []; } };
function freeSeat(u, M = matesIn()) {
    const s = u.seat || { x: u.x, z: u.z, ry: 0 }, on = (x, z) => M.some(m => Math.hypot(m.x - x, m.z - z) < 0.42);
    if (!on(s.x, s.z)) return s;
    if (!WIDE.test(String(u.what || ""))) return null;
    const c = Math.cos(s.ry || 0), n = -Math.sin(s.ry || 0), k = u.obj && (u.obj.position.x - s.x) * c + (u.obj.position.z - s.z) * n < -0.05 ? -1 : 1;
    for (const d of [k, -k]) { const x = s.x + c * SIDE * d, z = s.z + n * SIDE * d; if (!on(x, z)) return { x, y: s.y, z, ry: s.ry, beside: true }; }
    return null;
}
function sitDown(rt, u) {
    const s = freeSeat(u);
    if (!s) { u.state = 0; try { rt.bubble("Taken.", rt.lulu.obj, 1.6); } catch (e) { /* */ } return false; }
    const o = rt.lulu.obj;
    rt.data.sitting = u;
    rt.data.sitFrom = { x: o.position.x, z: o.position.z };
    // (the furniture's own collider would push her straight back off it: off while she sits)
    u.cols = u.col ? rt.cols.filter(c => c.id === u.col && s.x > c.x0 - 1.1 && s.x < c.x1 + 1.1 && s.z > c.z0 - 1.1 && s.z < c.z1 + 1.1 && c.on) : [];      // (from its edge, not its middle: a long sofa's end seats threw her off)
    for (const c of u.cols) c.on = false;
    // 🎞️ she eases onto the seat (0.25 s) instead of snapping there — tick() moves her; the seat hold waits (ci/animate)
    rt.data.seatGlide = { x0: o.position.x, z0: o.position.z, r0: o.rotation.y, x1: s.x, z1: s.z, r1: s.ry || 0, t: 0, dur: 0.25, lx: o.position.x, lz: o.position.z };
    rt.luluPose = { sit: true }; rt.seatY = s.y != null ? s.y : null;      // (a bar stool is higher than a chair: she sat with her lap through its top)
    rt.vel.x = 0; rt.vel.z = 0;
    // (NOT rt.lock: a locked room shows no ✋ and doesn't answer B — she must always be able to leave; the seat holds
    //  her in place in tick() instead — QA 2026-11-29, stuck in a house after "Flop on the bed")
    rt.data.seat = { x: s.x, z: s.z };
    try { if (ctx.foot && ctx.foot.pose) ctx.foot.pose(11, s.beside ? {} : { prop: u.i }); } catch (e) { /* */ }
    if (u.kind === "lie") rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { if (!rt.disposed && rt.data.sitting === u) rt.bubble("zzz…", o, 1.6); } });
    log("sit", { id: u.id, kind: u.kind });
    return true;
}
export function standUp(rt, { stay = false } = {}) {
    const u = rt.data.sitting;
    if (!u) return;
    rt.data.sitting = null; rt.data.seat = null; rt.data.seatGlide = null; rt.seatY = null;
    const o = rt.lulu.obj, f = rt.data.sitFrom;
    // 🎞️ back up onto her feet where she stood, eased (0.18 s) — the stick cuts it short
    if (f && !stay) rt.data.standGlide = { x0: o.position.x, z0: o.position.z, x1: f.x, z1: f.z, t: 0, dur: 0.18, lx: o.position.x, lz: o.position.z };
    for (const c of u.cols || []) c.on = true;
    u.cols = [];
    rt.luluPose = {};
    u.state = 0;
    try { if (ctx.foot && ctx.foot.pose) ctx.foot.pose(0); } catch (e) { /* */ }
    log("stand", { id: u.id });
}

/** The room's frame: stand up when she pushes the stick (or ✋ again — the label says Stand up); friends' states. */
export function tick(rt, dt, P) {
    const L = rt.data.usables;
    if (!L || !L.length) return;
    // sitting: the stick stands her up; ○ / B stands her up AND (the room already asked) "Head back outside?" — never
    // swallowed; the seat's own ✋ says "Stand up"; anything that moved her off the seat (🆘 unstuck, a cut) ends the sit
    const sat = rt.data.sitting;
    // 🎞️ the glides onto / off the seat (sitDown / standUp): eased, then the seat hold below takes over
    const gl = sat ? rt.data.seatGlide : rt.data.standGlide;
    if (gl) {
        const o = rt.lulu.obj;
        // (someone else moved her — 🆘 unstuck, a cut, a test, the next ✋ — or she's walking off: the glide lets go)
        // (onto the seat the glide owns her, as the old hold did — the room's own nudges are overwritten; only the glide
        //  back off it lets go when something else moves her)
        const moved = !sat && gl.lx != null && Math.hypot(o.position.x - gl.lx, o.position.z - gl.lz) > 0.05;
        if (moved || (!sat && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5)) { if (sat) rt.data.seatGlide = null; else rt.data.standGlide = null; }
        else {
            gl.t += dt;
            const k = Math.min(1, gl.t / gl.dur), e = 1 - Math.pow(1 - k, 3);
            o.position.x = gl.x0 + (gl.x1 - gl.x0) * e; o.position.z = gl.z0 + (gl.z1 - gl.z0) * e; gl.lx = o.position.x; gl.lz = o.position.z;
            if (gl.r1 != null) { let d = gl.r1 - gl.r0; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y = gl.r0 + d * e; }
            rt.vel.x = 0; rt.vel.z = 0;
            if (k >= 1) { if (sat) rt.data.seatGlide = null; else rt.data.standGlide = null; }
            else if (sat) {
                if (Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5 || (P && P.back)) standUp(rt);     // (changed her mind mid-way)
                UZ.friendT += dt; if (UZ.friendT > 0.5) { UZ.friendT = 0; friends(rt); }
                return;
            }
        }
    }
    if (sat) {
        const o = rt.lulu.obj, S = rt.data.seat;
        if (S && Math.hypot(o.position.x - S.x, o.position.z - S.z) > 0.35) standUp(rt, { stay: true });
        else if (Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5 || (P && P.back)) standUp(rt);
        else if (S) { o.position.x = S.x; o.position.z = S.z; rt.vel.x = 0; rt.vel.z = 0; }
    }
    UZ.friendT += dt;
    if (UZ.friendT > 0.5) { UZ.friendT = 0; friends(rt); if (sat && rt.data.seat) clash(rt, rt.data.sitting); }
}
/** Two sat down on one spot in the same moment: the one whose name comes later moves over, or gets up. */
function clash(rt, u) {
    const S = rt.data.seat, me = ctx.party && ctx.party.active ? ctx.party.uid : ""; if (!u || !S || !me) return;
    const M = matesIn(); if (!M.some(m => !/^mp:/.test(m.uid) && m.uid < me && Math.hypot(m.x - S.x, m.z - S.z) < 0.3)) return;
    const s = freeSeat(u, M); if (!s) { standUp(rt); return; }
    S.x = s.x; S.z = s.z; rt.lulu.obj.position.x = s.x; rt.lulu.obj.position.z = s.z;
}
// ── friends in the same room (golden rule 11) ─────────────────────────────
const inst = rt => String((rt.data.V && rt.data.V.home && rt.data.V.home.key) || rt.data.inst || "");
function myMask(L) { let m = 0; for (const u of L) if (u.state && !u.remote && u.K.states > 1 && !u.K.hold && u.i < 30) m |= 1 << u.i; return m; }
function friends(rt) {
    const L = rt.data.usables, P = ctx.party;
    const mine = myMask(L), room = rt.def && rt.def.id;
    try { if (P && P.active && P.setX) { const want = mine ? [room, inst(rt).slice(0, 32), mine] : null; const was = JSON.stringify(UZ.sent || null); if (JSON.stringify(want) !== was) { UZ.sent = want; P.setX("uz", want); } } else UZ.sent = null; } catch (e) { /* */ }
    let theirs = UZ.force.mask || 0;
    try {
        if (P && P.active && P.members) for (const uid of P.members()) {
            if (uid === P.uid) continue;
            const q = P.peer(uid), x = q && q.x && q.x.uz;
            if (Array.isArray(x) && x[0] === room && x[1] === inst(rt).slice(0, 32)) theirs |= (x[2] | 0);
        }
    } catch (e) { /* */ }
    for (const u of L) {
        if (u.K.hold || u.K.states < 2 || u.i >= 30) continue;
        const on = !!(theirs & (1 << u.i));
        if (on && !u.state) { u.remote = 1; u.state = 1; motion(u, 1); if (u.onUse) { try { u.onUse(rt, u, 1, true); } catch (e) { /* */ } } }
        else if (!on && u.remote) { u.remote = 0; u.state = 0; motion(u, 0); if (u.onUse) { try { u.onUse(rt, u, 0, true); } catch (e) { /* */ } } }
    }
}
/** The seat of usable `i` in the room she's in (the friends agent: where to snap a friend sitting on prop i). */
export function seatOf(rt, i) { const u = rt && rt.data.usables && rt.data.usables[i]; const s = u && (u.seat || { x: u.x, z: u.z, ry: 0 }); return s ? { x: s.x, y: s.y || 0, z: s.z, h: s.ry || 0 } : null; }

/** A cheap code-built moving part (a drawer front, a door panel, a fridge door, an oven door) in one colour. */
export function panel(rt, w, h, d, color, at) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    rt.own(g); rt.own(m);
    const o = new THREE.Mesh(g, m);
    if (at) o.position.set(at.x || 0, at.y || 0, at.z || 0);
    return o;
}

ctx.usables = { attach, use, tick, standUp, seatOf, panel, sound, floorOk, KINDS, debug: { UZ } };
