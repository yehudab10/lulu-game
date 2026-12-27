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
import { railAt, railEta, railNow, weekday, rests } from "../town/rail.js";
import { addUse, U, footF, pose, cue } from "./index.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import * as SFX from "../town/sfx.js";
import { freeTree } from "../../core/kept.js";

const SEAT_TRAIN = 3720, SEAT_BENCH = 3730;
const LRIDE = ["Stand clear of the closing doors! …that's me. I'm the doors.", "Window seat on the Q. Living the dream.", "It smells like… the Q. Exactly like the Q."];
const LOFF = ["My stop! Excuse me. EXCUSE me.", "That was fast. For the Q.", "Out the doors, down the stairs, back on the street."];
const ST = { town: null, list: [], group: null, lastT: 0, riding: null };
/** A town's own line (ci/jerusalem's light rail): def.rail.ride = { icon, name, seat, ride: [lines], off: [lines], first: [id, text] }
 *  — the labels + lines of THIS town's trains; null = the B/Q's (above). */
const RD = () => (ctx.town && ctx.town.def && ctx.town.def.rail && ctx.town.def.rail.ride) || null;

const TT = () => ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
function drop() { freeTree(ST.group); Object.assign(ST, { town: null, list: [], group: null }); }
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
        const box = (m, w, h, d, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; o.userData.standing = true; bench.add(o); };          // (standing: she can't walk through it — town/standing.js)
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
            if ((tr.cfg.weekdays && !weekday()) || rests(tr)) continue;
            const to = nextStop(tr, s);
            if (RD() && !to) continue;                     // (a tram at the end of its line: not on this stop's board)
            const eta = railEta(tr, s.zc, t), name = to ? to.name : BEYOND[s.name] || "LAST STOP", same = tr.cfg.twin && rows.find(r => r[0] === tr.cfg.line && r[3] === name);
            if (same) same[2] = Math.min(same[2], eta); else rows.push([tr.cfg.line, tr.cfg.color, eta, name]);          // (two Qs that way: one row, the next one)
        }
        const rest = !rows.length && trains().some(rests);
        const key = (rest ? "rest" : "") + rows.map(r => r[0] + r[3] + fmt(r[2])).join("|");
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
        if (!rows.length) { g.fillStyle = "#90A4AE"; g.font = "18px monospace"; g.fillText(rest ? ctx.il.restSay("no trams. it's Shabbos.") : "no trains. it happens.", 12, 90); }
        s.tex.needsUpdate = true;
        // (ci/jlm3: a street tram stop's bench says when the next one comes — "🪑 WAIT FOR THE TRAM · 0:40")
        if (RD() && s.seat) { const nx = rows.reduce((m, r) => Math.min(m, r[2]), Infinity); s.seat.label = rest ? "🪑 SIT" : `${RD().seat}${isFinite(nx) && nx > 0 ? " · " + fmt(nx) : ""}`; }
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
// (beyond the last station in town: features/qtrain rides her on, a line each — with a line off, the train just leaves)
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
 *  town (the Q about to leave town from the last station is features/qtrain's ride; the other Q, the other way, is ours). */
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
/** Is world point P on street stop s's platform (or right at its edge)? (ci/jlm3: ✋ RIDE from anywhere on it) */
const _op = {};
function onPlatform(s, P, pad = 0.9) {
    const T = TT();
    if (!T || !T.rail || !T.rail.street) return false;
    const st = T.rail.stations[s.i], lp = toLocal(P.x, P.z, _op);
    return !!st && Math.abs(lp.x - T.rail.x) < (st.pw || 2.4) / 2 + pad && Math.abs(lp.z - st.zc) < 15.5;
}
function rideSpot() {
    if (ST.riding || !ensure()) return null;
    const P = ctx.foot.pos;
    for (const s of ST.list) {
        const plat = onPlatform(s, P);
        if (!plat && Math.hypot(s.door.x - P.x, s.door.z - P.z) > 3) continue;
        const q = qIn(s, true);
        if (!q) continue;
        // (on a street platform the ✋ is where she stands: the whole island is the stop — it outranks the bench)
        return { x: plat ? P.x : s.door.x, z: plat ? P.z : s.door.z, s, q, label: (RD() ? `${RD().icon} RIDE` : "🚇 RIDE THE Q") + " → " + q.to.name };
    }
    return null;
}
/** The stops after s on tram tr's way, nearest first (ci/jlm3: she can stay on past the next one). */
function stopsAfter(tr, s) {
    const out = [];
    for (let o = nextStop(tr, s); o; o = nextStop(tr, o)) out.push(o);
    return out;
}
/** The open door of tram tr nearest world point P → world { x, z } (a street tram; else null). */
const _dw = new THREE.Vector3();
function nearDoor(tr, P) {
    const D = tr.obj.userData && tr.obj.userData.doors;
    if (!D || !D.z || !D.z.length) return null;
    let best = null, bd = 1e9;
    for (const dz of D.z) {
        tr.obj.localToWorld(_dw.set(D.side * (D.w / 2 + 0.45), 0, dz));
        const d = Math.hypot(_dw.x - P.x, _dw.z - P.z);
        if (d < bd) { bd = d; best = { x: _dw.x, z: _dw.z }; }
    }
    return best;
}
// (a ✋ tap this frame — the input's edge or the held state rising — as the swings read it, useit/play.js)
const tapped = (() => { let was = false, lastT = -1; return () => { const edge = !!(input.pressed && input.pressed.interact); const now = !!input.interactHeld; const r = (edge || (now && !was)) && ctx.time !== lastT; was = now; if (r) lastT = ctx.time; return r; }; })();
const TRAIN = addUse({ id: "train", short: "RIDE", label: c => c.label || "🚇 RIDE THE Q", find: rideSpot, act(c) {
    const Fd = footF(), L = Fd && Fd.lulu;
    if (!L) return;
    U.busy = true;
    const from = c.s, tr = c.q.tr;
    let to = c.q.to;
    const ahead = RD() ? stopsAfter(tr, from) : [to];
    ST.riding = { from: from.i, to: to.i, tr, ahead };
    let t = 0, phase = "in", offT = 0, said = false, out = null;
    const door = RD() ? nearDoor(tr, L.obj.position) : null, inAt = door || from.door;
    const end = o => { o.visible = true; o.position.y = 0; ST.riding = null; U.busy = false; pose(0); H.prompt(""); };
    tapped();
    // (the ✋ while riding: stay on one more stop — the prompt names the stop after the one she's set for)
    const stayLabel = () => { const k = ahead.indexOf(to); return k >= 0 && k < ahead.length - 1 ? `${glyph("interact")} STAY ON → ${ahead[k + 1].name}` : ""; };
    ctx.foot.script({
        get hand() { return phase === "ride" && !!RD() && !!stayLabel(); }, handWord: "STAY ON",
        update(dt) {
            t += dt;
            const o = L.obj, r = railAt(tr, railNow(), _r);
            if (phase === "in") {
                // into the station house and up the stairs
                o.position.x += (inAt.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (inAt.z - o.position.z) * Math.min(1, dt * 5);
                L.face(inAt.x, inAt.z, dt, 10);
                L.update(dt, { walk: 1.3 });
                if (t > (door ? 0.9 : 0.7)) {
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
                    if (RD()) {
                        H.prompt(stayLabel());
                        if (tapped()) { const k = ahead.indexOf(to); if (k >= 0 && k < ahead.length - 1) { to = ahead[k + 1]; ST.riding.to = to.i; cue("tick"); if (ctx.foot.say) ctx.foot.say(o, `Staying on — ${to.name}!`, 1.6); } }
                    }
                    // (off at the NEXT station on this train's way — named on the ✋ and the board; on a street tram she can stay on)
                    if (r.dwell && Math.abs(r.z - to.zc) < 1) {
                        const s = to;
                        out = (RD() && nearDoor(tr, s.door)) || s.door; phase = "out"; offT = t; cue("hiss"); H.prompt("");
                        o.position.set(out.x, 0, out.z); o.visible = true; pose(0);
                    }
                }
            } else {
                // out of the door and a step onto the sidewalk (a street tram: a step onto the island, away from the doors)
                const q = { x: out.x + Math.sin(to.face) * 1.2, z: out.z + Math.cos(to.face) * 1.2 };
                if (RD()) { const T = TT(), c = toWorld(T.rail.x, toLocal(out.x, out.z, _op).z, {}); q.x = out.x + (c.x - out.x) * 0.6; q.z = out.z + (c.z - out.z) * 0.6; }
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

// 🎬 a street-level tram stop (ci/jerusalem2 → ci/jlm3). It USED to take the camera 20–28 m down the street for a framed
// shot whenever she stood still on a platform with a tram coming, and hand it back the moment she took a step — the owner:
// "the light rail moves the camera too much". Now her own camera stays hers, at its own distance: standing still a moment on
// the island with a tram coming in (and the player not steering the look), it only TURNS, slowly (≤ 0.5 rad/s), to look up the
// track at it — her in front, the tram sliding in behind her. Walking, looking, boarding: nothing at all.
const _lp = {}, _sr = {};
const TURN = { still: 1.0, idle: 2.5, rate: 0.5, off: 0.32 };
let stillT = 0, lastT = 0;
function stopShot(F) {
    const T = TT();
    if (!T || !T.rail || !T.rail.street || !F.pos || !ST.list.length) return null;
    const now0 = ctx.time, dt = Math.min(0.1, Math.max(0, now0 - lastT)); lastT = now0;
    const moving = F.phase !== "walk" || (F.vel && Math.hypot(F.vel.x, F.vel.z) > 0.3);
    stillT = moving ? 0 : stillT + dt;
    if (stillT < TURN.still) return null;
    const x = T.rail.x, lp = toLocal(F.pos.x, F.pos.z, _lp);
    const st = T.rail.stations.find(s => Math.abs(lp.x - x) < (s.pw || 2.4) / 2 + 0.9 && Math.abs(lp.z - s.zc) < 15.5);
    if (!st) return null;
    const now = railNow();
    let best = null, bd = 1e9;
    for (const tr of trains()) {
        const r = railAt(tr, now, _sr);
        if (!r.on) continue;
        const ahead = (st.zc - r.z) * tr.cfg.dir;            // (metres still to come to this stop)
        if (ahead < -1 || ahead > 90) continue;
        if (ahead < bd) { bd = ahead; best = tr; }
    }
    if (!best) return null;
    // (look up the track, toward where it comes from — a little off its side, so the island + the tram's front both show)
    const dir = best.cfg.dir, side = best.cfg.track > 0 ? -1 : 1;
    const want = wH(dir > 0 ? Math.PI : 0) + side * dir * TURN.off;
    const turn = y => { let d = want - y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return y + Math.max(-TURN.rate * dt, Math.min(TURN.rate * dt, d)); };
    const fr = ctx.cam && ctx.cam.free;
    if (fr && fr.on) { if (fr.idle > TURN.idle) fr.yaw = turn(fr.yaw); }
    else if (F.camYaw != null) F.camYaw = turn(F.camYaw);
    return null;           // (never a shot of its own)
}
if (ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(stopShot);

// 🪑→🚋 sitting on a stop's bench when the tram comes in: the ✋ is the tram's (one press: up and on) — ci/jlm3
let benchSaid = null;
hook("hud", () => {
    if (!RD() || !ST.list.length || ST.riding || !U.sitting || !ctx.foot || !ctx.foot.pos) return;
    const P = ctx.foot.pos;
    const s = ST.list.find(q => Math.hypot(q.seat.x - P.x, q.seat.z - P.z) < 1.2);
    if (!s) return;
    const q = qIn(s, true);
    if (!q) { if (benchSaid === s) H.prompt(""); benchSaid = null; tapped(); return; }
    H.prompt(`${glyph("interact")} ${RD().icon} RIDE → ${q.to.name}`);
    if (benchSaid !== s) {
        benchSaid = s; tapped();
        const L = footF() && footF().lulu;
        if (L && ctx.foot.say) ctx.foot.say(L.obj, "My tram! Up, up —", 1.6);
        return;
    }
    if (tapped()) {
        benchSaid = null;
        U.sitting = null; pose(0); emit("useit:stand", { kind: "bench" });
        TRAIN.act({ s, q });
    }
});

// 🛤️ the tram's right of way (ci/jlm3 — "it goes through things"): the tram is solid to her (inside its body she's put
// back out of the side she's nearer), and someone on its track ahead hears the bell (at 35 m, again at 14 m) and, as the
// nose reaches her, is nudged aside with a hop and a line — comic, never hit. (The tram keeps the shared timetable — a
// friend's tram is the same tram — so it rings instead of braking for her.)
const RIGHT = { her: 0.35, bell1: 35, bell2: 14, nudge: 3.2, push: 5.5 };
const _hl = {}, _hw = {};
hook("prerender", dt => {
    const T = TT();
    if (!T || !T.rail || !T.rail.street || ST.riding || !ctx.foot || !ctx.foot.active) return;
    const F = footF();
    if (!F || !F.pos || F.phase !== "walk") return;
    const lp = toLocal(F.pos.x, F.pos.z, _hl), now = railNow();
    for (const tr of trains()) {
        const r = railAt(tr, now, _sr);
        if (!r.on || !tr.obj.visible) { tr.bellK = 0; continue; }
        const D = tr.obj.userData.doors, hw = ((D && D.w) || 2.65) / 2, cx = T.rail.x + tr.cfg.track, dx = lp.x - cx, dir = tr.cfg.dir;
        const along = (lp.z - r.z) * dir;              // (+ : ahead of its middle, the way it goes)
        if (Math.abs(dx) > hw + RIGHT.her + 0.4) { tr.bellK = 0; continue; }
        const gap = along - tr.half;                    // (metres from its nose to her)
        if (gap > -tr.half * 2 - 0.3 && gap < 0.3) {
            // inside (or touching) its body: out of the nearer side
            const sd = dx >= 0 ? 1 : -1, nx = cx + sd * (hw + RIGHT.her + 0.05);
            if (Math.abs(dx) < hw + RIGHT.her) {
                toWorld(nx, lp.z, _hw);
                F.pos.x = _hw.x; F.pos.z = _hw.z;
                if (F.lulu) { F.lulu.obj.position.x = _hw.x; F.lulu.obj.position.z = _hw.z; }
            }
            continue;
        }
        if (r.v < 0.6 || gap < 0 || gap > RIGHT.bell1) { if (gap > RIGHT.bell1 + 5) tr.bellK = 0; continue; }
        if ((tr.bellK || 0) < 1 || (tr.bellK < 2 && gap < RIGHT.bell2)) {
            tr.bellK = gap < RIGHT.bell2 ? 2 : 1;
            SFX.tramBell(1);
            emit("town:tramBell", { at: Math.round(gap) });
        }
        if (gap < RIGHT.nudge + r.v * 0.45 && Math.abs(dx) < hw + RIGHT.her + 0.2) {
            // the nudge: a quick sidestep, clear of its side (≤ RIGHT.push m/s: the camera glides with her)
            const sd = dx >= 0 ? 1 : -1, tx = cx + sd * (hw + RIGHT.her + 0.25), mv = Math.min(Math.abs(tx - lp.x), (dt || 0.016) * RIGHT.push);
            toWorld(lp.x + Math.sign(tx - lp.x) * mv, lp.z, _hw);
            F.pos.x = _hw.x; F.pos.z = _hw.z;
            if (F.lulu) { F.lulu.obj.position.x = _hw.x; F.lulu.obj.position.z = _hw.z; }
            if (!tr.nudged || ctx.time - tr.nudged > 6) {
                tr.nudged = ctx.time;
                if (ctx.foot.say && F.lulu) ctx.foot.say(F.lulu.obj, pick(["Okay okay OKAY! Ding-ding to you too!", "The tram wins. The tram always wins.", "Slicha! Moving! Moved!"]), 2.0);
                emit("town:tramNudge", {});
            }
        }
    }
});

export const stationDebug = { ST, ensure, qIn, nextStop, rideSpot, paint, trains, stopShot, onPlatform, nearDoor, stopsAfter, TURN, RIGHT, get TRAIN() { return TRAIN; } };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.station = stationDebug;
