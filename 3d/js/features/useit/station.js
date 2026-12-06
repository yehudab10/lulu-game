// features/useit — 🚇 MIDWOOD'S B/Q STATIONS (town/rail.js builds the line; the trains run on its timetable — the world clock
// online, the device's clock offline — railNow / railEta). At every station house down at street level:
//   📋 a departures board on the wall between the doors: the next Q (and the B, on weekdays, where it stops) counting down
//   🪑 a bench beside the doors (a seat: friends see her sitting)
//   🚇 ✋ RIDE THE Q while the Q stands in this station: up the stairs, on the train (hidden inside; friends see her seated
//      on it — seat id 3720 + the train), and off at the NEXT station on that train's way (a Q runs each way: the ✋ and
//      the board name where it goes), out of its door. Free (no turnstile drama — it's a
//      ride, not a crime). Her car stays where she parked it (features/cars).
// Light: the boards repaint once a second only while she's within 70 m; nothing runs per frame when nobody's near.
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { toWorld, toLocal, wH } from "../town/plan.js";
import { railAt, railEta, railNow, weekday } from "../town/rail.js";
import { addUse, U, footF, pose, cue } from "./index.js";

const SEAT_TRAIN = 3720, SEAT_BENCH = 3730;
const LRIDE = ["Stand clear of the closing doors! …that's me. I'm the doors.", "Window seat on the Q. Living the dream.", "It smells like… the Q. Exactly like the Q."];
const LOFF = ["My stop! Excuse me. EXCUSE me.", "That was fast. For the Q.", "Out the doors, down the stairs, back on the street."];
const ST = { town: null, list: [], group: null, lastT: 0, riding: null };
/** A town's own line (ci/jerusalem's light rail): def.rail.ride = { icon, name, seat, ride: [lines], off: [lines], first: [id, text] }
 *  — the labels + lines of THIS town's trains; null = the B/Q's (above). */
const RD = () => (ctx.town && ctx.town.def && ctx.town.def.rail && ctx.town.def.rail.ride) || null;

const TT = () => ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
function drop() { if (ST.group) { ST.group.removeFromParent(); ST.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); } Object.assign(ST, { town: null, list: [], group: null }); }
function ensure() {
    const T = TT();
    if (!T || !T.rail || !T.rail.stations || !T.rail.stations.length || !ctx.enabled("useit")) { if (ST.town) drop(); return false; }
    if (ST.town === ctx.town.id && ST.group) return true;
    drop();
    ST.town = ctx.town.id;
    const g = new THREE.Group(); g.name = "useit_stations";
    const wood = new THREE.MeshStandardMaterial({ color: "#6D4C41", roughness: 0.8 }), iron = new THREE.MeshStandardMaterial({ color: "#37474F", metalness: 0.4, roughness: 0.6 });
    T.rail.stations.forEach((s, i) => {
        const sp = s.spot, fz = sp.nz, sz = sp.z - fz * 2.4, x = T.rail.x;
        const W = (lx, lz) => toWorld(lx, lz, {});
        const face = wH(sp.rot);
        // the board on the wall between the doors
        const can = document.createElement("canvas"); can.width = 320; can.height = 160;
        const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
        const board = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
        // (a street-level stop names its own board + bench places — town/rail.js › buildTramway)
        const bd = s.board, bp = bd ? W(bd.x, bd.z) : W(x, sz + fz * 0.47); board.position.set(bp.x, bd ? bd.y : 2.05, bp.z); board.rotation.y = bd ? wH(bd.rot) : face; g.add(board);
        // the bench by the house's end
        const bn = s.bench, bc = bn ? W(bn.x, bn.z) : W(x - 5.1, sz + fz * 0.75), bench = new THREE.Group(); bench.position.set(bc.x, 0, bc.z); bench.rotation.y = bn ? wH(bn.rot) : face; g.add(bench);
        const box = (m, w, h, d, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; bench.add(o); };
        box(wood, 1.6, 0.07, 0.42, 0, 0.45, 0); box(wood, 1.6, 0.4, 0.06, 0, 0.72, -0.22);
        for (const lx of [-0.7, 0.7]) box(iron, 0.06, 0.45, 0.4, lx, 0.22, 0);
        const door = W(sp.x, sp.z), seatW = bn ? W(bn.x + Math.sin(bn.rot) * 0.05, bn.z + Math.cos(bn.rot) * 0.05) : W(x - 5.1, sz + fz * 0.75 + fz * 0.05);
        ST.list.push({ i, name: s.name, zc: s.zc, express: s.express, door, face, can, tex, last: "",
            seat: { x: seatW.x, z: seatW.z, rot: bn ? wH(bn.rot) : face, kind: "bench", id: SEAT_BENCH + i, seat: 0.05, label: RD() ? RD().seat : "🪑 SIT AND WAIT FOR THE Q" } });
    });
    ctx.scene.add(g);
    ST.group = g;
    paint(true);
    return true;
}
const fmt = s => (!isFinite(s) ? "—" : s <= 0 ? "NOW" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
const trains = () => (TT() && TT().trains) || [];
function paint(force = false) {
    const t = railNow();
    for (const s of ST.list) {
        const rows = [];
        for (const tr of trains()) {
            if (!tr.cfg.local && !s.express) continue;
            if (tr.cfg.weekdays && !weekday()) continue;
            const to = nextStop(tr, s);
            if (RD() && !to) continue;                     // (a tram at the end of its line: not on this stop's board)
            rows.push([tr.cfg.line, tr.cfg.color, railEta(tr, s.zc, t), to ? to.name : BEYOND[s.name] || "LAST STOP"]);
        }
        const key = rows.map(r => r[0] + r[3] + fmt(r[2])).join("|");
        if (!force && key === s.last) continue;
        s.last = key;
        const g = s.can.getContext("2d");
        g.fillStyle = "#101418"; g.fillRect(0, 0, 320, 160);
        g.fillStyle = "#FFFFFF"; g.font = "bold 22px monospace"; g.textAlign = "left"; g.fillText(s.name, 12, 30);
        rows.forEach((r, k) => {
            const y = 70 + k * 40;
            g.fillStyle = r[1]; g.beginPath(); g.arc(28, y - 8, 14, 0, Math.PI * 2); g.fill();
            g.fillStyle = r[0] === "Q" ? "#111" : "#FFF"; g.font = "bold 18px sans-serif"; g.textAlign = "center"; g.fillText(r[0], 28, y - 2);
            // where it goes next (the station she'd get off at) · when
            g.textAlign = "left"; g.fillStyle = "#E8EEF2"; g.font = "bold 17px sans-serif"; g.fillText("→ " + r[3], 52, y - 2);
            g.textAlign = "right"; g.fillStyle = r[2] <= 0 ? "#69F0AE" : "#FFD54F"; g.font = "bold 20px monospace";
            g.fillText(r[2] <= 0 ? "NOW" : fmt(r[2]), 310, y - 1);
        });
        if (!rows.length) { g.fillStyle = "#90A4AE"; g.font = "18px monospace"; g.fillText("no trains. it happens.", 12, 90); }
        s.tex.needsUpdate = true;
    }
}
hook("prerender", () => {
    if (!ensure()) return;
    const P = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!P || ctx.time - ST.lastT < 1) return;
    ST.lastT = ctx.time;
    if (ST.list.some(s => Math.hypot(s.door.x - P.x, s.door.z - P.z) < 70)) paint();
});
on("town:leave", drop);
if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => ST.list.map(s => s.seat));

// ── 🚇 ride the Q ──
const _w = new THREE.Vector3(), _r = {};
const passengerEye = new THREE.Vector3(), windowView = new THREE.Vector3();
// (beyond the last station in town a train is leaving for somewhere she can't ride to)
const BEYOND = { "AVENUE J": "MANHATTAN", "KINGS HWY": "CONEY ISLAND" };
/** The station train tr stops at NEXT after station s (the one she'd get off at) | null when it leaves town from s. */
function nextStop(tr, s) {
    const dir = tr.cfg.dir;
    let best = null;
    for (const o of ST.list) {
        if (o === s || (!tr.cfg.local && !o.express)) continue;
        const d = (o.zc - s.zc) * dir;
        if (d > 1 && (!best || d < (best.zc - s.zc) * dir)) best = o;
    }
    return best;
}
/** A local train (a Q) standing in station s right now → { tr, i, to } | null. `ride` = only one with a next station in
 *  town (the Q about to leave town from the last station isn't a ride: the other Q, the other way, is). */
function qIn(s, ride = false) {
    const t = railNow();
    let i = 0;
    for (const tr of trains()) {
        if (tr.cfg.local) {
            const r = railAt(tr, t, _r);
            if (r.on && r.dwell && Math.abs(r.z - s.zc) < 1) { const to = nextStop(tr, s); if (to || !ride) return { tr, i, to }; }
        }
        i++;
    }
    return null;
}
function rideSpot() {
    if (ST.riding || !ensure()) return null;
    const P = ctx.foot.pos;
    for (const s of ST.list) {
        if (Math.hypot(s.door.x - P.x, s.door.z - P.z) > 3) continue;
        const q = qIn(s, true);
        if (!q) continue;
        return { x: s.door.x, z: s.door.z, s, q, label: (RD() ? `${RD().icon} RIDE` : "🚇 RIDE THE Q") + " → " + q.to.name };
    }
    return null;
}
addUse({ id: "train", short: "RIDE", label: c => c.label || "🚇 RIDE THE Q", find: rideSpot, act(c) {
    const Fd = footF(), L = Fd && Fd.lulu;
    if (!L) return;
    U.busy = true;
    const from = c.s, tr = c.q.tr, to = c.q.to;
    ST.riding = { from: from.i, to: to.i, tr };
    let t = 0, phase = "in", offT = 0, said = false, out = null;
    const end = o => { o.visible = true; o.position.y = 0; ST.riding = null; U.busy = false; pose(0); };
    ctx.foot.script({
        update(dt) {
            t += dt;
            const o = L.obj, r = railAt(tr, railNow(), _r);
            if (phase === "in") {
                // into the station house and up the stairs
                o.position.x += (from.door.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (from.door.z - o.position.z) * Math.min(1, dt * 5);
                L.update(dt, { walk: 1.3 });
                if (t > 0.7) {
                    phase = "ride"; o.visible = false; cue("hiss");
                    pose(11, { prop: SEAT_TRAIN + c.q.i });
                    emit("useit:train", { from: from.name, to: to.name });
                    if (ctx.earn && ctx.earn.first) { const R = RD(); if (R && R.first) ctx.earn.first(R.first[0], R.first[1]); else ctx.earn.first("qTrain", "Your first ride on the Q"); }
                }
            } else if (phase === "ride") {
                if (!r.on) { out = to.door; phase = "out"; offT = t; o.position.set(out.x, 0, out.z); o.visible = true; pose(0); }   // (a safety net: never back where she got on)
                else {
                    tr.obj.getWorldPosition(_w);
                    o.position.copy(_w);
                    L.update(dt, { sit: true });
                    if (!said && t > 3) { said = true; if (ctx.foot.say) ctx.foot.say(o, pick((RD() && RD().ride) || LRIDE), 2.4); }
                    // (off at the NEXT station on this train's way — fixed when she got on, named on the ✋ and the board)
                    if (r.dwell && Math.abs(r.z - to.zc) < 1) {
                        const s = to;
                        out = s.door; phase = "out"; offT = t; cue("hiss");
                        o.position.set(out.x, 0, out.z); o.visible = true; pose(0);
                    }
                }
            } else {
                // out of the door and a step onto the sidewalk
                const q = { x: out.x + Math.sin(to.face) * 1.2, z: out.z + Math.cos(to.face) * 1.2 };
                o.position.x += (q.x - o.position.x) * Math.min(1, dt * 4); o.position.z += (q.z - o.position.z) * Math.min(1, dt * 4);
                L.update(dt, { walk: 1.2 });
                if (t - offT > 1.0) {
                    if (ctx.foot.say && Math.random() < 0.7) ctx.foot.say(o, pick((RD() && RD().off) || LOFF), 2.2);
                    Fd.pos.set(o.position.x, 0, o.position.z);
                    emit("useit:trainOff", { at: to.name });
                    end(o);
                    return false;
                }
            }
            Fd.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        camera() {
            if (phase !== "ride" || !tr.obj.visible) return false;
            // The train is an exterior mesh. Look out from its window at seated
            // eye level. Both points inherit the moving train's world transform.
            tr.obj.localToWorld(passengerEye.set(1.6, 2.1, 0));
            tr.obj.localToWorld(windowView.set(10, 2.1, 4 * tr.cfg.dir));
            ctx.camera.position.copy(passengerEye);
            ctx.camera.lookAt(windowView);
            return true;
        },
        abort() { end(L.obj); },
    });
} });
// (friends' screens: her seat on train i = that train, wherever it is here)
if (ctx.useit && ctx.useit.spot) ctx.useit.spot(id => {
    if (id < SEAT_TRAIN || id >= SEAT_TRAIN + 8) return null;
    const tr = trains()[id - SEAT_TRAIN];
    if (!tr || !tr.obj.visible) return null;
    tr.obj.getWorldPosition(_w);
    return { x: _w.x, y: _w.y + 1.0, z: _w.z, h: 0 };
});

// 🎬 a street-level tram stop frames itself (ci/jerusalem2): while she stands on the platform with a tram in or coming
// in, the camera stands down the street ahead of where the tram's nose stops — the stop's name totem, the tram's front
// and the street behind in one picture (never the side of a tram filling the screen). Walking off hands it back.
const _sf = new THREE.Vector3(), _sl = new THREE.Vector3(), _lp = {}, _tw = {}, _sr = {};
function stopShot(F) {
    const T = TT();
    if (!T || !T.rail || !T.rail.street || !F.pos || !ST.list.length) return null;
    const boarding = F.phase === "script" && ST.riding;
    if (F.phase === "script" && !boarding) return null;
    if (!boarding && F.vel && Math.hypot(F.vel.x, F.vel.z) > 0.6) return null;
    const x = T.rail.x, lp = toLocal(F.pos.x, F.pos.z, _lp);
    const st = T.rail.stations.find(s => Math.abs(lp.x - x) < (s.pw || 2.4) / 2 + 0.9 && Math.abs(lp.z - s.zc) < 15.5);
    if (!st) return null;
    const now = railNow();
    let best = null, bd = 1e9;
    for (const tr of trains()) {
        if (boarding && tr !== ST.riding.tr) continue;
        const r = railAt(tr, now, _sr);
        if (!r.on) continue;
        const ahead = (st.zc - r.z) * tr.cfg.dir;            // (metres still to come to this stop)
        if (ahead < -1 || ahead > 90) continue;
        if (ahead < bd) { bd = ahead; best = tr; }
    }
    if (!best) return null;
    const dir = best.cfg.dir, track = best.cfg.track, side = track > 0 ? -1 : 1, nose = st.zc + dir * best.half;
    toWorld(x + side * 1.6, nose + dir * 12, _tw); _sf.set(_tw.x, 2.7, _tw.z);
    toWorld(x + track * 0.35, nose - dir * 5, _tw); _sl.set(_tw.x, 1.6, _tw.z);
    return { from: _sf, look: _sl, fov: 52, rate: 2.2 };
}
if (ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(stopShot);

export const stationDebug = { ST, ensure, qIn, nextStop, rideSpot, paint, trains, stopShot };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.station = stationDebug;
