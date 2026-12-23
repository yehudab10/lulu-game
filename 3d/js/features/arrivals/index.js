// features/arrivals — 🧳 ARRIVING SOMEWHERE (ci/polish-away). Every place away from home was built by somebody else, and she
// simply stood in it: at Times Square-ish she came up the stairs with her BACK to the square. Now a place shows itself the
// first time she comes (one slow camera move, five seconds, over at the first touch of a stick), and after that she says
// something true about today: the pet beside her, the hour, the rain, that people know her face, that she's on the run.
//
//   · where + what: data.js (a place = a predicate, a shot, lines). One more place = one more row.
//   · never: Dina's mode, a chase / a talk / a cutscene (it waits, then lets it go), with the camera setting off (Settings ›
//     reduced motion), twice within TUNE.gap seconds; the shot once a place a save, the line at most once an arrival.
//   · nothing sent: the camera + the line are her own; other players see her stand and look up.
//
// Service: ctx.arrivals { on, takes(id) → does this place greet her itself (the ride's own line stays home), debug }
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { input } from "../../input.js";
import { SWITCH, TUNE, PLACES } from "./data.js";

const SAVE = store("arrivals", { n: {} });
const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("arrivals");
const isOn = () => SWITCH.on && QS !== "0" && ctx.enabled("arrivals") && !(ctx.G && ctx.G.mode === "dina");
const A = { cur: null, t: 0, wait: 0, left: {}, shot: null, last: null, said: null };
const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
const tryOr = (f, d) => { try { return f(); } catch (e) { return d; } };
const pick = a => a[Math.floor(Math.random() * a.length)];

/** What's true about her + today, strongest first. */
function facts(n) {
    const out = [], L = ctx.law, pet = tryOr(() => ctx.pets && ctx.pets.live() && ctx.pets.active(), null), fame = tryOr(() => ctx.adspend.fame(), 0);
    if (L && (L.chasing || L.fugitive || L.wanted)) out.push("chased");
    if (n <= 1) out.push("first");
    if (tryOr(() => ctx.il && ctx.il.regionNow() === "il" && ctx.il.shabbosIL(), false)) out.push("shabbos");
    const day = [];
    if (pet && pet.name) day.push("pet");
    if (fame >= TUNE.famous) day.push("famous");
    if (/rain|storm/.test((ctx.atmos && ctx.atmos.weather) || "")) day.push("rain");
    if (((ctx.atmos && ctx.atmos.night) || 0) > 0.6) day.push("night");
    // (several true at once: a different one each time she comes)
    for (let i = 0; i < day.length; i++) out.push(day[(i + n) % day.length]);
    out.push("again", "first");
    return { list: out, pet: pet && pet.name };
}
export function lineFor(P, n) {
    const F = facts(n);
    for (const k of F.list) { const a = P.say[k]; if (a && a.length && !(k === "first" && n > 1 && P.say.again)) return { k, text: pick(a).replace("{pet}", F.pet || "") }; }
    return null;
}
const free = () => ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.phase === "walk" && !ctx.dialogOpen && !ctx.transitioning;

const _f = new THREE.Vector3(), _l = new THREE.Vector3(), ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
/** An upright phone sees a third as far to each side: whoever stands in the picture sideways (Lulu, by the stairs) was cut off at the edge
 *  or behind the walking stick. Turn the lens just enough that she's in it; a shot that isn't about her stays as it is. */
function keepHer(cam, p) {
    const tan = Math.tan(cam.fov * Math.PI / 360), half = Math.atan(tan * cam.aspect), wide = Math.atan(tan * 2.1);
    const d = cam.getWorldDirection(_f), a0 = Math.atan2(d.x, d.z), a1 = Math.atan2(p.x - cam.position.x, p.z - cam.position.z), a = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), m = Math.abs(a);
    const k = Math.min(1, Math.max(0, (wide - m) / (wide * 0.25))), turn = Math.max(0, m - half * 0.5) * k * Math.sign(a);
    if (turn) cam.rotateOnWorldAxis(cam.up, turn);
}
/** The first look: the lens travels from[0] → from[1] while it looks from look[0] to look[1]; any move of hers ends it. */
function look(P) {
    const S = P.shot, F = ctx.foot.debug && ctx.foot.debug.F, o = S.her ? { x: F.pos.x, z: F.pos.z } : P.at(ctx);
    if (!F || !o || !F.lulu) return false;
    const h0 = S.her ? F.lulu.obj.rotation.y : 0, s = Math.sin(h0), c = Math.cos(h0);
    const at = (v, a, b, k) => { const x = mix(a[0], b[0], k), y = mix(a[1], b[1], k), z = mix(a[2], b[2], k); return v.set(o.x + x * c + z * s, y, o.z - x * s + z * c); };
    let t = 0, moved = false;
    const face = S.face != null ? S.face : F.lulu.obj.rotation.y, tx = F.pos.x + Math.sin(face) * 20, tz = F.pos.z + Math.cos(face) * 20;
    const done = () => { if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = face; F.h = F.camYaw = face; ctx.cam.blend(TUNE.blend); } A.shot = null; };
    const ok = ctx.foot.script({
        noPickups: true,
        update(dt) {
            t += dt; if (t > TUNE.settle) F.lulu.face(tx, tz, dt, 3); F.lulu.update(dt, { walk: 0 });
            if (t > TUNE.skipAfter && (Math.abs(input.moveX || 0) + Math.abs(input.moveY || 0) > 0.35 || input.lookDrag || Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) > 0.35 || ctx.dialogOpen)) moved = true;
            if (moved || t >= S.secs) { done(); return false; }
            return true;
        },
        camera() {
            const k = ease(Math.min(1, t / S.secs)), cam = ctx.camera; if (!cam) return false;
            cam.position.copy(at(_f, S.from[0], S.from[1], k)); cam.lookAt(at(_l, S.look[0], S.look[1], ease(Math.min(1, Math.max(0, t - 0.5) / (S.secs - 1.2)))));
            const up = cam.aspect < 1 ? 12 : 0; if (cam.fov !== S.fov + up) { cam.fov = S.fov + up; cam.updateProjectionMatrix(); }
            if (up) keepHer(cam, F.lulu.obj.position);
            return true;
        },
        abort() { A.shot = null; },
    });
    if (!ok) return false;
    if (ctx.cam) ctx.cam.blend(0.6);
    A.shot = P.id; return true;
}

function arrive(P) {
    const n = SAVE.n[P.id] = (SAVE.n[P.id] | 0) + 1; saveSoon();
    const line = lineFor(P, n), shot = n === 1 && P.shot && !still() && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) ? look(P) : false;
    A.last = { id: P.id, n, shot, line: line && line.k };
    if (line && ctx.foot.say) setTimeout2(shot ? 1.6 : 0.5, () => { if (A.cur === P.id && ctx.state === "footRun" && !ctx.dialogOpen && ctx.foot.obj) { ctx.foot.say(ctx.foot.obj, line.text, 3.4); A.said = line.text; } });
}
// (one pending line, in game time)
let later = null; const setTimeout2 = (s, f) => { later = { s, f }; };

hook("tick", dt => {
    if (!isOn()) return;
    if (later && !ctx.paused && (later.s -= dt) <= 0) { const f = later.f; later = null; f(); }
    if ((A.t -= dt) > 0) return; A.t = 0.25;
    if (ctx.state !== "footRun" || !ctx.foot || !ctx.foot.active || !ctx.foot.pos) return;
    let P = null; for (const p of PLACES) if (tryOr(() => p.here(ctx), false)) { P = p; break; }
    const id = P ? P.id : null;
    if (id !== A.cur) { if (A.cur) A.left[A.cur] = ctx.time; A.cur = id; A.wait = P ? (P.wait || 0) : 0; A.new = !!P && !(A.left[id] != null && ctx.time - A.left[id] < TUNE.gap); A.tries = 0; }
    if (!P || !A.new) return;
    if ((A.wait -= 0.25) > 0) return;
    if (!free()) { if (++A.tries > 60) A.new = false; return; }
    A.new = false; arrive(P);
});
on("run:start", () => { A.cur = null; A.new = false; A.left = {}; later = null; });

ctx.arrivals = { get on() { return isOn(); }, takes: id => isOn() && PLACES.some(p => p.id === id), debug: { A, SAVE, PLACES, TUNE, facts, lineFor, look } };
