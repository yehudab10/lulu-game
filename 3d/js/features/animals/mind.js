// features/animals/mind.js — 🐐 WHAT A GOAT IS THINKING. The pet system walks it (pets/companion.js); this decides when it has better things
// to do, and does them as an `errand` (pets/world.js W.errand): eat the paper on the wall, stand on a car, eat a room's paperwork.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import * as A from "../../audio.js";
import { floater } from "../foot/bubbles.js";
import { voice } from "../farm/voices.js";
import { PK } from "../town/parked.js";
import { nearCarObject } from "../town/carshape.js";
import { models } from "../../models.js";
import { TUNE, L } from "./data.js";
import * as PAPER from "./paper.js";

const rnd = ([a, b]) => a + Math.random() * (b - a), pickOf = a => a[Math.floor(Math.random() * a.length)];
export const M = { hungry: 5, still: 0, climbCd: 0, meh: 9, scraps: new PAPER.Scraps(), ate: 0, climbs: 0, log: [] };
const note = (ev, o = {}) => { M.log.push(Object.assign({ ev }, o)); if (M.log.length > 30) M.log.shift(); };
export const herSay = (text, sec = 2.4) => { const o = ctx.foot && ctx.foot.obj; if (o && text) try { ctx.foot.say(o, text, sec, { own: true }); } catch (e) { /* no bubbles */ } };
export const bleat = (c, gain = 1) => { voice("meh", c.group, gain); c.act("speak", 0.9); };

/** Teeth in it, off it comes, and then a good long chew. at: { x, z } where it stands · to: { x, y, z } the paper. */
export function eatErrand(at, to, { scene, onOff, onEnd, run = 3.4 } = {}) {
    let ph = "go", t = 0, tot = 0, mouth = null, pull = 0;
    return {
        kind: "eat",
        step(dt, her, c, clamp) {
            t += dt; tot += dt; const An = c.animal; An.wag(0); An.lookAt(null);
            if (ph === "go") {
                const d = c.goto(at.x, at.z, run, dt, 0.12); if (clamp) clamp(c);
                if (c.v > 0.15) An.move(c.v); else c.face(to.x, to.z, dt, 9);
                if (d < 0.22 || (t > 3 && d < 0.8)) { c.face(to.x, to.z, dt, 9); c.v = 0; if (t > 0.35) { ph = "yank"; t = 0; pull = 0; An.set("yank", { restart: true, once: true }); } }
                return tot < 7;
            }
            if (ph === "yank") {
                c.face(to.x, to.z, dt, 12);
                if (t > 0.55) { t = 0; pull++; if (pull < 2) { An.set("yank", { restart: true, once: true }); A.sfxFoley("whoosh"); } else {
                    if (onOff && onOff() === false) return false;
                    A.sfxFoley("crunch"); mouth = PAPER.mouthful(An); ph = "chew"; An.set("chew"); M.scraps.puff(scene || ctx.scene, to.x, to.y, to.z, 6); M.ate++; note("ate"); { const n = Math.atan2(at.x - to.x, at.z - to.z), hh = Math.atan2(her.x - c.x, her.z - c.z), d1 = Math.atan2(Math.sin(hh - n), Math.cos(hh - n)); c._h = hh + (d1 > 0 ? -1.2 : 1.2); } } }
                return true;
            }
            // (it turns side-on to chew: everybody can see what it's got)
            c.h += Math.atan2(Math.sin(c._h - c.h), Math.cos(c._h - c.h)) * Math.min(1, dt * 3.5);
            const k = 1 - t / 3.2; if (mouth) mouth.set(k);
            const beat = Math.floor(t / 0.8); if (beat !== pull) { pull = beat; A.sfxFoley("crunch"); const h = An.bone("jaw") || An.bone("head"), v = new THREE.Vector3(); h.getWorldPosition(v); M.scraps.puff(scene || ctx.scene, v.x, v.y, v.z, 2); }
            if (t > 3.2) { if (mouth) mouth.dispose(); mouth = null; bleat(c); if (onEnd) onEnd(c); return false; }
            return true;
        },
        stop() { if (mouth) mouth.dispose(); mouth = null; },
    };
}

// ── up on a car ──
const RC = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), _v = new THREE.Vector3(), TOP = new Map();
/** How high the car is `f` m ahead of its middle (measured once per shape: a ray down onto it). */
function heightAt(key, obj, f) {
    const k = key + ":" + f; if (TOP.has(k)) return TOP.get(k);
    const o = obj(); let y = 0;
    if (o) { const e = new THREE.Euler(0, 0, 0), pos = o.position.clone(), rot = o.rotation.clone(), par = o.parent; if (par) par.remove(o); o.position.set(0, 0, 0); o.rotation.copy(e); o.updateMatrixWorld(true); RC.set(_v.set(0, 4, f), DOWN); RC.far = 5; const h = RC.intersectObject(o, true).find(q => q.object.visible && q.point.y > 0.4); y = h ? h.point.y : 0; o.position.copy(pos); o.rotation.copy(rot); if (par) par.add(o); o.updateMatrixWorld(true); }
    TOP.set(k, y); return y;
}
/** A car it could stand on near (x, z): { x, z, h, hood: y, roof: y | 0 }. */
export function carNear(x, z, r) {
    let best = null, bd = r;
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, st = F && F.car && F.car.stub;      // (hers: the one she got out of)
    if (st && st.obj && st.obj.parent) { const d = Math.hypot(st.x - x, st.z - z); if (d < bd && d > 1) { bd = d; best = { hers: true, x: st.x, z: st.z, h: st.h, key: "hers:" + F.car.key, obj: () => st.obj }; } }
    const pcs = (ctx.town && ctx.town.active && PK.T && PK.T.pcars) || [];
    for (const pc of pcs) {
        if (pc.gone || !pc.cols[1]) continue;
        const a = pc.cols[0], b = pc.cols[1], cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, d = Math.hypot(cx - x, cz - z);
        if (d < bd) { bd = d; best = { x: cx, z: cz, h: Math.atan2(a.x - b.x, a.z - b.z), key: (pc.shape ? JSON.stringify(pc.shape).slice(0, 80) : pc.key), obj: () => { try { return pc.shape ? nearCarObject(pc.shape, pc.paint, false) : models[pc.key] && models[pc.key].clone(); } catch (e) { return null; } } }; }
    }
    if (!best) return null;
    best.hood = heightAt(best.key, best.obj, 1.45); best.roof = best.hers ? 0 : heightAt(best.key, best.obj, -0.35);
    if (best.roof < best.hood + 0.2) best.roof = 0;
    return best.hood > 0.4 && best.hood < 1.6 ? best : null;
}
export function climbErrand(K, { roof = false, forever = false } = {}) {
    let ph = "go", t = 0, from = null, tot = 0; const stand = rnd(TUNE.standT), fx = Math.sin(K.h), fz = Math.cos(K.h);
    const at = (f, y) => ({ x: K.x + fx * f, z: K.z + fz * f, y }), foot = at(3.3, 0), hood = at(1.45, K.hood), top = K.roof ? at(-0.35, K.roof) : null;
    const arc = (c, to, dur, dt) => { t += dt; const k = Math.min(1, t / dur), e = k * k * (3 - 2 * k); c.x = from.x + (to.x - from.x) * e; c.z = from.z + (to.z - from.z) * e; c.y = from.y + (to.y - from.y) * e + Math.sin(k * Math.PI) * 0.45; if (k >= 1) { c.y = to.y; A.sfxFoley(to.y > 0 ? "thud" : "click"); } return k >= 1; };
    const leap = c => { from = { x: c.x, z: c.z, y: c.y }; t = 0; c.v = 0; c.animal.set("leap", { restart: true, fade: 0.1 }); };
    return {
        kind: "climb",
        step(dt, her, c) {
            tot += dt; const An = c.animal; if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; }
            if (ph === "go") {
                const d = c.goto(foot.x, foot.z, 4.2, dt, 0.15); An.lookAt(null); if (c.v > 0.15) An.move(c.v);
                if (d < 0.3) { c.h += Math.atan2(Math.sin(K.h + Math.PI - c.h), Math.cos(K.h + Math.PI - c.h)) * Math.min(1, dt * 9); if ((t += dt) > 0.4) { ph = "up"; leap(c); } }
                return tot < 9;
            }
            if (ph === "up") { if (arc(c, hood, 0.5, dt)) { c.up = "h"; if (top) { t = 0; ph = "mid"; An.set("lord"); } else { ph = "on"; t = 0; An.set("lord"); M.climbs++; note("climb", { hers: !!K.hers });  this.say = K.hers && !forever; } } return true; }
            if (ph === "mid") { if ((t += dt) > 0.7) { ph = "up2"; leap(c); } return true; }
            if (ph === "up2") { if (arc(c, top, 0.45, dt)) { c.up = "r"; ph = "on"; t = 0; An.set("lord"); M.climbs++; note("climb", { roof: true }); } return true; }
            if (ph === "on") {
                t += dt; if (this.say && t > 1.9) { this.say = false; herSay(pickOf(L.climb)); }      // (a beat to look at it first)
                const want = K.h + (top ? 1.2 : 0.75);      // (side-on to the street: a statue of itself)
                c.h += Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)) * Math.min(1, dt * 3);
                const far = Math.hypot(her.x - c.x, her.z - c.z);
                An.lookAt(far < 9 ? _v.set(her.x, 1.4, her.z) : null); if (!c.busy && An.clip !== "lord" && An.clip !== "speak") An.set("lord");
                if (!forever && (far > 9 || t > stand) || this.down) { ph = "down"; leap(c); c.up = null; c.h = K.h + 1.57; }
                return true;
            }
            const off = this.off || (this.off = { x: from.x + Math.sin(K.h + 1.57) * 2.1, z: from.z + Math.cos(K.h + 1.57) * 2.1, y: 0 });
            if (arc(c, off, 0.5, dt)) { c.y = 0; c.up = null; return false; }
            return true;
        },
        stop(c) { if (c) { c.y = 0; c.up = null; } },
    };
}

/** Every frame it has nothing better to do (outdoors). */
export function think(dt, her, c, p, rt) {
    if (rt || !p || p.sp !== "goat") return null;
    M.hungry -= dt; M.climbCd -= dt; M.still = her.speed < 0.3 ? M.still + dt : 0;
    if ((M.meh -= dt) <= 0) { M.meh = rnd(TUNE.mehGap); if (her.speed < 1) { bleat(c, 0.8); floater(c.group, pickOf(L.meh), "#FFF3D6", 1.4, 1.5); } }
    if (Math.hypot(c.x - her.x, c.z - her.z) > 7) return null;
    if (M.hungry <= 0) {
        const s = PAPER.near(c.x, c.z, TUNE.paperR);
        if (s) { M.hungry = rnd(TUNE.paperGap); const ax = s.nz, az = -s.nx, sg = (her.x - s.x) * ax + (her.z - s.z) * az > 0 ? -1 : 1;      // (from the side she isn't on: she gets to watch)
            return eatErrand({ x: s.x + s.nx * 0.95 + ax * sg * 0.55, z: s.z + s.nz * 0.95 + az * sg * 0.55, side: sg }, s, { onOff: () => { const ok = PAPER.eat(s); if (ok) { emit("animals:ate", { key: s.key, kind: s.kind }); herSay(pickOf(L.ate[s.kind] || L.ate.lost)); } return ok; } }); }
        M.hungry = 1.2;
    }
    if (M.still > TUNE.climbAfter && M.climbCd <= 0) {
        M.climbCd = 2; const K = carNear(c.x, c.z, TUNE.climbR);
        if (K) { M.climbCd = 38; return climbErrand(K); }
    }
    return null;
}
