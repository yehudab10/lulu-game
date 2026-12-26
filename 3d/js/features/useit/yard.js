// features/useit — BATCH 2 (ci/useit): the neighbourhood's own things.
//   🪑 seats (via ctx.useit.seats): Lakewood's spot-saving LAWN CHAIR (its owner has something to say), city hall's plaza
//      benches, the yeshiva dorm's bench, a SUKKAH in season (sat at its table: "It's so nice in here." — nothing holy as a
//      prop or a joke), the Lag BaOmer LOG BENCHES round a bonfire
//   🚲 Dina's pink bike on the lawn at home: STAND IT UP (it stays up), then RING THE BELL
//   😎 LEAN on a lamp post (Main Street's, the towns') — held until she moves, like sitting
//   👀 LOOK UP at city hall's flags / the yeshiva dorm's laundry line
// One ✋ per kind (index.js › addUse), doors still win; lines through ctx.foot.say; firsts are earn "firsts".
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { GESTURES } from "../../core/people.js";
import { findNodes } from "../../models.js";
import { input } from "../../input.js";
import { home } from "../world/home.js";
import { D as SEASON } from "../seasons/dress.js";
import { addUse, facing, useAt, U, footF, pose, TUNE, cue } from "./index.js";
import { modelPt } from "./town.js";

const say = (o, text, dur = 2.6) => { if (o && ctx.foot.say) ctx.foot.say(o, text, dur); };
const first = (id, text) => { if (ctx.earn && ctx.earn.first) ctx.earn.first(id, text); };
const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.spot);
/** A point in an item's own frame (x, z, rot: +z its front) → world. */
const at = (it, mx, mz) => { const c = Math.cos(it.rot), s = Math.sin(it.rot); return { x: it.x + mx * c + mz * s, z: it.z - mx * s + mz * c }; };

// (a speaker that isn't a person on our list — the chair's owner, standing at her spot: a bubble anchor)
let anchor = null;
function speakAt(x, z, text) {
    if (!ctx.foot.say) return;
    if (!anchor) anchor = new THREE.Object3D();
    if (!anchor.parent) ctx.scene.add(anchor);
    anchor.position.set(x, 0, z);
    anchor.updateMatrixWorld(true);
    ctx.foot.say(anchor, text, 2.8);
}

// ── 🪑 seats ───────────────────────────────────────────────────────────
const LCHAIR = ["Excuse me! That chair is SAVING a spot!", "You can SIT. You can't PARK.", "Comfy? Good. The spot's still taken.", "My sister-in-law is coming THURSDAY."];
const LSUK = ["It's so nice in here.", "It's so nice in here. Somebody bring me a drink.", "It's so nice in here. Five more minutes."];
const LFIRE = ["Toasty.", "Marshmallows. Somebody bring marshmallows.", "Smells like every summer camp ever."];
function townSeats(out) {
    if (!inTown()) return;
    const def = ctx.town.def;
    // the lawn chair (Lakewood, Forest Ave): placed at the street's heading + π/2
    const ch = ctx.town.spot("chair");
    if (ch && ch.cx != null && def.chair) {
        const rot = ch.rot + def.chair.side * Math.PI / 2 + Math.PI / 2;
        out.push({ x: ch.cx, z: ch.cz, rot, kind: "chair", id: 1100, front: 0.7, seat: 0.05, label: "🪑 SIT IN THE CHAIR", first: "lawnChair", firstText: "Your first sit in the spot-saving chair",
            onSit: () => speakAt(ch.x, ch.z, pick(LCHAIR)) });
    }
    // city hall's two plaza benches (cityhall/models.js: seats at (±5.6, 8.2), backs to the building)
    const sp = ctx.town.spot("cityhall");
    if (sp && sp.cx != null) [-1, 1].forEach((sx, i) => { const b = modelPt(sp, sx * 5.6, 8.2); out.push({ x: b.x, z: b.z, rot: sp.rot, kind: "bench", id: 1200 + i }); });
    // the yeshiva dorm's lawn bench (yeshiva/models.js: seat (−1.2, D/2 + 1.3), its back to the street)
    const dm = ctx.town.spot("campusDorm");
    if (dm && dm.cx != null) { const b = modelPt(dm, -1.2, 7 + 1.3); out.push({ x: b.x, z: b.z, rot: dm.rot + Math.PI, kind: "bench", id: 1210 }); }
}
function seasonSeats(out) {
    for (const [key, set] of SEASON.sets) {
        if (!set.items || (set.vis && !set.vis())) continue;
        // (seat ids for other screens, inside ctx.foot.pose's 0–4095: a chunk's items 2100 + lap chunk × 16 + j, the town's 3500 + j)
        const base = key === "town" ? 3500 : key[0] === "c" ? 2100 + ((((+key.slice(1)) % 80) + 80) % 80) * 16 : -1;
        if (base < 0) continue;
        set.items.forEach((it, j) => {
            if (j >= 16 && key !== "town") return;
            if (j >= 64) return;
            if (it.kind === "sukkah" && !(it.y > 0.5)) {
                // (assets_seasons.py: 2.6 × 2.4, the doorway on the front's +x half, a table at (0.2, −0.3): she sits at its side)
                const s = at(it, -0.8, -0.3), st = at(it, 0.45, 2.0), cf = at(it, 0.6, 3.7), cl = at(it, -0.4, -0.3);
                out.push({ x: s.x, z: s.z, rot: it.rot + Math.PI / 2, kind: "sukkah", id: base + j, seat: 0, stand: st, label: "🌿 SIT IN THE SUKKAH",
                    cam: { from: { x: cf.x, y: 2.3, z: cf.z }, look: { x: cl.x, y: 0.9, z: cl.z } },
                    first: "sukkah", firstText: "Your first sit in a sukkah", onSit: (b, L) => L && say(L.obj, pick(LSUK)) });
            } else if (it.kind === "logBench") {
                let fire = null, fd = 5;
                for (const f of set.items) if (f.kind === "bonfire") { const d = Math.hypot(f.x - it.x, f.z - it.z); if (d < fd) { fd = d; fire = f; } }
                const rot = fire ? Math.atan2(fire.x - it.x, fire.z - it.z) : it.rot;
                out.push({ x: it.x, z: it.z, rot, kind: "bench", id: base + j, seat: 0.05, onSit: (b, L) => L && Math.random() < 0.7 && say(L.obj, pick(LFIRE)) });
            }
        });
    }
}
const _v = new THREE.Vector3();
/** Drawn: the object and every parent visible (the home street hides its whole group once she's far off). */
function drawn(o) { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; }
function homeSeats(out) {
    const h = home.house;
    if (!h || !home.ready || !drawn(h)) return;
    const P = ctx.foot && ctx.foot.pos;
    if (P) { h.getWorldPosition(_v); if (Math.hypot(_v.x - P.x, _v.z - P.z) > 60) return; }
    // her own porch bench (assets_world.py › build_home: the deck 0.4 m up, the bench at house-local (−2.0, 5.9) facing the
    // street); she comes up from the foot of the porch steps
    h.updateMatrixWorld();
    { const b = h.localToWorld(_v.set(-2.0, 0, 5.9)), bx = b.x, bz = b.z, st = h.localToWorld(_v.set(0.6, 0, 9.4));      // (a metre out from the steps: their collider pushes her off any closer)
      out.push({ x: bx, z: bz, rot: h.rotation.y, kind: "bench", id: 3598, y: 0.4, stand: { x: st.x, z: st.z }, label: "🪑 SIT ON THE PORCH",
        onSit: (bb, L) => L && Math.random() < 0.6 && say(L.obj, pick(["Home sweet porch.", "Five minutes on the porch. Then the world.", "Ima's going to ask what I'm doing. Sitting, Ima."]), 2.4) }); }
    const d = home.deco && home.deco.sukkah;
    if (!d || !d.visible) return;
    // (assets_world.py: the yard sukkah's table at house-local (8.6, 7.0), open toward the street: she sits at its side)
    h.updateMatrixWorld();
    const ox = d.position.x, oz = d.position.z;      // (world/home.js moves it on the lot in town)
    const s = h.localToWorld(_v.set(7.55 + ox, 0, 7.0 + oz)), sx = s.x, sz = s.z, st = h.localToWorld(_v.set(7.55 + ox, 0, 8.9 + oz)), stx = st.x, stz = st.z;
    const cf = h.localToWorld(_v.set(8.6 + ox, 1.9, 11.6 + oz)), cfx = cf.x, cfz = cf.z;
    out.push({ x: sx, z: sz, rot: h.rotation.y + Math.PI / 2, kind: "sukkah", id: 3599, seat: 0, stand: { x: stx, z: stz }, label: "🌿 SIT IN THE SUKKAH",
        cam: { from: { x: cfx, y: 1.9, z: cfz }, look: { x: sx + 0.0, y: 0.95, z: sz } },
        first: "sukkah", firstText: "Your first sit in a sukkah", onSit: (b, L) => L && say(L.obj, pick(LSUK)) });
}
if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => { const out = []; townSeats(out); seasonSeats(out); homeSeats(out); return out; });

// ── 🚲 Dina's bike ─────────────────────────────────────────────────────
const BK = { house: null, node: null, up: false, q0: null, q1: null };
const LBIKE = ["Dina! Your bike! On the lawn AGAIN!", "There. Standing. Like a responsible bike.", "One day she'll put it away. Not today."];
function bike() {
    const h = home.house;
    if (!h || !home.ready || !h.visible) return null;
    if (BK.house !== h) {
        BK.house = h; BK.up = false;
        BK.node = findNodes(h, "Bike")[0] || null;
        if (BK.node) {
            BK.q0 = BK.node.quaternion.clone();
            const e = new THREE.Euler().setFromQuaternion(BK.q0, "YXZ"); e.x = 0; e.z = 0;
            BK.q1 = new THREE.Quaternion().setFromEuler(e);
        }
    }
    return BK.node;
}
function bikeSpot() {
    const n = bike();
    if (!n) return null;
    n.getWorldPosition(_v);
    const P = ctx.foot.pos, d = Math.hypot(_v.x - P.x, _v.z - P.z);
    if (d > 2.4 || d < 0.05 || !facing(_v.x, _v.z, 0.2)) return null;
    const ux = (P.x - _v.x) / d, uz = (P.z - _v.z) / d;
    return { x: _v.x + ux * 0.85, z: _v.z + uz * 0.85, px: _v.x, pz: _v.z };
}
addUse({ id: "bike", short: "BIKE", label: () => (BK.up ? "🔔 RING THE BELL" : "🚲 STAND IT UP"), find: bikeSpot, act(c) {
    const n = BK.node;
    if (!n) return;
    if (BK.up) {
        let rung = 0;
        useAt(c, { g: "tap", at: 0.25, dur: 1.4, kind: "standup",
            beat(t, o) { if (rung < 2 && t > 0.45 + rung * 0.25) { rung++; if (rung === 2) cue("bell"); if (rung === 2) say(o, "Ring ring! 🔔", 1.6); } },
            end(o) { if (o) emit("useit:bell", {}); } });
        return;
    }
    useAt(c, { g: "place", at: 0.3, dur: 1.7, code: 12,
        beat(t) { const k = Math.min(1, Math.max(0, (t - 0.5) / 0.6)); n.quaternion.slerpQuaternions(BK.q0, BK.q1, k * k * (3 - 2 * k)); },
        end(o) {
            if (!o) { n.quaternion.copy(BK.q0); return; }
            n.quaternion.copy(BK.q1); BK.up = true;
            say(o, pick(LBIKE));
            emit("useit:bike", {});
            first("dinaBike", "Your first time picking up Dina's bike");
        } });
} });

// ── 😎 lean on a lamp post ─────────────────────────────────────────────
GESTURES.leanback = { dur: 1, beat: 0, fn(k, t, g) { g.armR = g.armL = -1.15; g.armRz = 0.95; g.armLz = -0.95; g.lean = -0.14; g.sway = Math.sin(t * 0.8) * 0.02; } };
const LLEAN = ["Just leaning. Looking cool. Totally normal.", "Waiting for nobody in particular.", "This is my good side.", "Lean like nobody's watching."];
const _l = [];
function lampsNear(x, z, r) {
    _l.length = 0;
    const w = ctx.world;
    if (w && w.chunks) for (const c of w.chunks.values()) if (c.useLamps) for (const p of c.useLamps) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) _l.push(p);
    const T = inTown() && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    // (town lamps: T.lamps keeps the head + its light pool, both world; the pole stands 2 m back from the head, the pool 3.6 m out)
    if (T && T.lamps) for (const l of T.lamps) { const px = l.x - (l.gx - l.x) * 1.25, pz = l.z - (l.gz - l.z) * 1.25; if (Math.abs(px - x) < r && Math.abs(pz - z) < r) _l.push({ x: px, z: pz }); }
    return _l;
}
function lampSpot() {
    const P = ctx.foot.pos;
    let best = null, bd = 2.0;
    for (const p of lampsNear(P.x, P.z, 3)) {
        const d = Math.hypot(p.x - P.x, p.z - P.z);
        if (d >= bd || d < 0.05 || !facing(p.x, p.z, 0.3)) continue;
        bd = d; best = p;
    }
    if (!best) return null;
    const ux = (P.x - best.x) / bd, uz = (P.z - best.z) / bd;
    return { x: best.x + ux * 0.42, z: best.z + uz * 0.42, px: best.x, pz: best.z };
}
function lean(c) {
    const F = footF(), L = F && F.lulu;
    if (!L) return;
    U.busy = true;
    U.wantUp = false;
    let t = 0, up = -1, said = false;
    const away = Math.atan2(c.x - c.px, c.z - c.pz);      // (her back to the post)
    const ok = ctx.foot.script({
        get hand() { return t > 1.0 && up < 0; }, handWord: "MOVE ON",
        update(dt, P) {
            t += dt;
            if (P && P.interact && t > 1.0 && up < 0) U.wantUp = true;
            const o = L.obj;
            const mv = Math.hypot(input.moveX || 0, input.moveY || 0);
            if (up < 0 && t > 1.0 && (mv > TUNE.STICK || U.wantUp)) { up = t; U.wantUp = false; L.action = null; }
            o.position.x += (c.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (c.z - o.position.z) * Math.min(1, dt * 6);
            let dy = away - o.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            o.rotation.y += dy * Math.min(1, dt * 8);
            if (up < 0 && t > 0.45 && L.acting !== "leanback") { L.act("leanback", 1e6); pose(14); }
            if (!said && t > 1.3) { said = true; if (Math.random() < 0.6) say(o, pick(LLEAN)); emit("useit:lean", {}); first("lamp", "Your first lean on a lamp post"); }
            L.update(dt, {});
            F.pos.set(o.position.x, 0, o.position.z);
            if (up < 0 || t - up < 0.3) return true;
            U.busy = false; pose(0);
            return false;
        },
        abort() { U.busy = false; pose(0); if (L.acting === "leanback") L.action = null; },
    });
    if (!ok) U.busy = false;
}
addUse({ id: "lamp", short: "LEAN", label: "😎 LEAN", r: 2.0, find: lampSpot, act: lean });

// ── 👀 look up: city hall's flags, the yeshiva's laundry line ───────────
GESTURES.lookup = { dur: 2.2, beat: 0.2, fn(k, t, g) { const u = Math.sin(Math.min(1, k / 0.95) * Math.PI); g.lean = -0.32 * Math.min(1, u * 2); g.armR = -2.35 * Math.min(1, u * 2); g.armRz = 0.95 * Math.min(1, u * 2); } };
const LFLAG = ["A flag. Flapping. Very civic.", "Somebody should iron that.", "If I squint, it says PARKING PERMIT.", "Taller than the mayor. Not hard."];
const LLAUNDRY = ["Five shirts. Four white. His mother's idea.", "Laundry out a dorm window. Very yeshiva.", "One shirt's got a mustard stain. I see you, bochur."];
function upSpot() {
    if (!inTown()) return null;
    const P = ctx.foot.pos, cand = [];
    const sp = ctx.town.spot("cityhall");
    if (sp && sp.cx != null) for (const sx of [-1, 1]) cand.push({ sp, mx: sx * 8.2, mz: 7.0, stand: 9.2, what: "flag" });
    const dm = ctx.town.spot("campusDorm");
    if (dm && dm.cx != null) cand.push({ sp: dm, mx: 0.4, mz: 8.2, stand: 10.4, what: "laundry" });
    for (const k of cand) {
        const w = modelPt(k.sp, k.mx, k.stand), a = modelPt(k.sp, k.mx, k.mz);
        if (Math.hypot(w.x - P.x, w.z - P.z) > 2.2 || !facing(a.x, a.z, 0.3)) continue;
        return { x: w.x, z: w.z, px: a.x, pz: a.z, what: k.what };
    }
    return null;
}
addUse({ id: "lookup", short: "LOOK", label: c => (c.what === "flag" ? "👀 LOOK UP AT THE FLAG" : "👀 LOOK UP"), find: upSpot, act(c) {
    let said = false;
    useAt(c, { g: "lookup", at: 0.25, dur: 2.5, kind: "lookup",
        beat(t, o) { if (!said && t > 0.9) { said = true; say(o, pick(c.what === "flag" ? LFLAG : LLAUNDRY), 2.2); } },
        end(o) { if (o) emit("useit:lookup", { what: c.what }); } });
} });

export const yardDebug = { BK, bikeSpot, lampSpot, lampsNear, upSpot, townSeats, seasonSeats, homeSeats };
