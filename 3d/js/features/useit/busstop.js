// features/useit — BATCH 3: 🚏 THE CITY BUS STOPS (Midwood's line 18, online — the town's loop traffic: openworld/
// towntraffic.js plans two stops on the city bus's loop, and every car on that loop waits STOP_DWELL s at each: a pure
// function of the world clock, the same on every screen). Here: the shelters (rides' rides_busstop model), their seats
// (✋ SIT), a timetable that counts down to the bus from the same clock, and ✋ RIDE THE BUS while it waits — she gets on,
// rides to the next stop and steps off there. Free, no coins either way; others see her seated on the bus (pose 11).
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import * as H from "../../hud.js";
import { glyph } from "../../input.js";
import { TT, loopAt, loopEta } from "../openworld/towntraffic.js";
import { addUse, useAt, U, footF, pose, TUNE, cue } from "./index.js";

// seat ids for other screens (ctx.foot.pose props are 0–4095): the stops' seats, the bus itself
export const SEAT_STOP = 3600, SEAT_BUS = 3700;          // (3640–3699: features/chopper)
const B = { key: null, shelters: [], asked: false, lastT: 0, riding: null };
const LSIT = ["Next bus in {t}. Allegedly.", "Line 18, in {t}. In theory.", "{t} of people-watching. Elite.", "{t}. I can wait. I'm patient. I'm not patient."];
const LRIDE = ["Free ride! The People's Bus.", "Window seat. Living the dream.", "Next stop: wherever this goes."];
const LOFF = ["Thanks, driver!", "My stop! …I think.", "That was the nicest five minutes of my day."];
const _w = {}, _la = {};

/** The city bus's loop on this screen (online town traffic) → { L, car } | null. */
function busLoop() {
    if (!ctx.town || !ctx.town.active || !TT.plan || TT.town == null) return null;
    for (const L of TT.loops) if (L.stops) { const car = L.cars.find(c => c.kind === "town_citybus"); if (car) return { L, car }; }
    return null;
}
const clockS = () => (TT.clock ? TT.clock() : ctx.party && ctx.party.clock ? ctx.party.clock() : ctx.time * 1000) / 1000;
/** Local → world through the town traffic's plan. */
function world(x, z) { TT.plan.world(x, z, _w); return { x: _w.x, z: _w.z }; }

function drop() {
    for (const S of B.shelters) { S.obj.removeFromParent(); if (S.tt) { S.tt.material.map.dispose(); S.tt.material.dispose(); S.tt.geometry.dispose(); } }
    B.shelters = []; B.key = null;
}
function ensure() {
    const bl = busLoop();
    if (!bl) { if (B.key) drop(); return null; }
    const key = TT.town + ":" + TT.seed + ":" + bl.L.i;
    if (B.key === key) return bl;
    drop();
    if (!models.rides_busstop) { if (!B.asked) { B.asked = true; ensureModels(["rides_busstop"]).catch(() => { B.asked = false; }); } return null; }
    B.key = key;
    bl.L.stops.forEach((S, k) => {
        // (the shelter's front — the kerb, its pole — half a metre past the kerb: a sidewalk, or Ocean Parkway's tree mall)
        const off = (S.curb != null ? S.curb : S.outer) + 0.5, lx = S.cx + S.rx * off, lz = S.cz + S.rz * off;
        const p = world(lx, lz), rot = TT.plan.wh(Math.atan2(-S.rx, -S.rz));
        const obj = models.rides_busstop.clone();
        obj.position.set(p.x, 0, p.z); obj.rotation.set(0, rot, 0);
        // the timetable: a little lit panel on the glass back (model (1.05, 1.55 up, −1.42))
        const can = document.createElement("canvas"); can.width = 256; can.height = 160;
        const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
        const tt = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
        tt.position.set(1.05, 1.55, -1.42);
        obj.add(tt);
        ctx.scene.add(obj);
        const sh = { k, obj, tt, can, tex, x: p.x, z: p.z, rot, last: "" };
        const seat = local(sh, 0, -1.15);
        sh.seat = { x: seat.x, z: seat.z, rot, kind: "bench", id: SEAT_STOP + k, label: "🚏 SIT AT THE BUS STOP", first: "busStop", firstText: "Your first wait at a bus stop",
            cam: { from: Object.assign(local(sh, 2.4, 3.6), { y: 2.0 }), look: Object.assign(local(sh, -0.5, -0.9), { y: 1.15 }) },      // (from the street: she was behind the shelter's back wall)
            onSit: (b, L) => { if (L && ctx.foot.say) ctx.foot.say(L.obj, pick(LSIT).replace("{t}", fmt(eta(k))), 3, { own: true }); } };
        B.shelters.push(sh);
    });
    paint(true);
    return bl;
}
function local(sh, mx, mz) { const c = Math.cos(sh.rot), s = Math.sin(sh.rot); return { x: sh.x + mx * c + mz * s, z: sh.z - mx * s + mz * c }; }
const fmt = s => (!isFinite(s) ? "—" : s <= 0 ? "now" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
function eta(k) { const bl = busLoop(); return bl ? loopEta(bl.L, bl.car.phase, bl.car.v, clockS(), k) : Infinity; }
function paint(force = false) {
    for (const sh of B.shelters) {
        const e = eta(sh.k), txt = e <= 0 ? "BOARDING" : fmt(e);
        if (!force && txt === sh.last) continue;
        sh.last = txt;
        const g = sh.can.getContext("2d");
        g.fillStyle = "#0D2A4A"; g.fillRect(0, 0, 256, 160);
        g.fillStyle = "#FFD54F"; g.textAlign = "center";
        g.font = "bold 24px monospace"; g.fillText("LINE 18", 128, 34);
        g.fillStyle = "#E3F2FD"; g.font = "18px monospace"; g.fillText(e <= 0 ? "THE BUS IS HERE" : "NEXT BUS", 128, 66);
        g.fillStyle = e <= 0 ? "#69F0AE" : "#FFFFFF"; g.font = "bold 44px monospace"; g.fillText(e <= 0 ? "🚌" : txt, 128, 122);
        g.fillStyle = "#90A4AE"; g.font = "12px monospace"; g.fillText("times are approximate. like everything.", 128, 150, 244);
        sh.tex.needsUpdate = true;
    }
}
hook("prerender", () => {
    if (!ctx.enabled("useit")) return;
    if (!ensure()) return;
    if (ctx.time - B.lastT > 0.5) { B.lastT = ctx.time; paint(); doors(); }
});
// 🚪 the bus's doors (ci/carlook's model: Door_F + Door_R, hinged at their front edge on the kerb side, open = +y) swing
//    open while it stands at a stop and shut a moment before it pulls away — the same on every screen (the loop's clock).
//    LOW / ?carlook=0 keep the old bus with no door nodes: nothing to swing.
const BUS_DOOR = { open: 1.2, shutBefore: 0.8 };
function doors() {
    const b = busNow(), o = b && b.c && b.c.obj;
    const want = !!(o && b.stop >= 0 && b.wait > BUS_DOOR.shutBefore);
    if (o !== B.doorObj) { B.doorObj = o; B.doorsOpen = null; }
    if (!o || want === B.doorsOpen || !ctx.anim || !ctx.anim.hinge) return;
    B.doorsOpen = want;
    let any = false;
    for (const n of ["Door_F", "Door_R"]) { const d = o.getObjectByName(n); if (d) { ctx.anim.hinge(d, "y", want ? BUS_DOOR.open : 0, { dur: 0.45, key: "busdoor" }); any = true; } }
    if (any && o.visible) { const P = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos); if (P && Math.hypot(b.c.x - P.x, b.c.z - P.z) < 40) cue("hiss"); }
}
on("town:leave", drop);
if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => B.shelters.map(sh => sh.seat));

// ── 🚌 ride it: on at one stop, off at the next ──────────────────────────
/** The bus's live car on this screen (its pose) + where it is on the loop now. */
function busNow() {
    const bl = busLoop();
    if (!bl) return null;
    const c = TT.cars.get(bl.car.key);
    if (!c) return null;
    loopAt(bl.L, bl.car.phase, bl.car.v, clockS() - (c.data.lag || 0) / 1000, _la);      // (held back behind somebody: its own clock)
    return { bl, c, stop: _la.stop, wait: _la.wait };
}
/** Its front door, kerb side (the driver's right), world. */
function door(c) { const fx = Math.sin(c.h), fz = Math.cos(c.h), rx = -Math.cos(c.h), rz = Math.sin(c.h); return { x: c.x + fx * 3.6 + rx * 1.9, z: c.z + fz * 3.6 + rz * 1.9 }; }
function rideSpot() {
    if (B.riding || !B.shelters.length) return null;
    const b = busNow();
    if (!b || b.stop < 0 || b.wait < 1.6) return null;
    const P = ctx.foot.pos, d = door(b.c);
    if (Math.hypot(d.x - P.x, d.z - P.z) > 5) return null;
    return { x: d.x, z: d.z, px: b.c.x, pz: b.c.z, from: b.stop };
}
addUse({ id: "bus", short: "RIDE", label: "🚌 RIDE THE BUS", r: 5, find: rideSpot, act(c) {
    const F = footF(), L = F && F.lulu;
    if (!L) return;
    U.busy = true;
    B.riding = { from: c.from, t: 0 };
    let t = 0, phase = "board", offT = 0, said = false;
    const end = (o) => { H.prompt(""); o.visible = true; B.riding = null; U.busy = false; pose(0); };
    // (between two stops she can ring and hop off at the kerb: nobody is held on a bus)
    const hopOff = b => { phase = "off"; offT = t; H.prompt(""); cue("hiss"); const o = L.obj, d = door(b.c); o.position.set(d.x, 0, d.z); o.visible = true; pose(0); const sh = B.shelters[b.stop]; B.riding.off = sh ? local(sh, 0.9, 0.4) : { x: d.x + (d.x - b.c.x) * 0.6, z: d.z + (d.z - b.c.z) * 0.6 }; };
    ctx.foot.script({
        get hand() { return phase === "ride"; }, handWord: "HOP OFF",
        update(dt, P = {}) {
            t += dt;
            const o = L.obj, b = busNow();
            if (!b) { end(o); return false; }                      // (the town went / the bus is gone: she's just where she is)
            if (phase === "board") {
                const d = door(b.c);
                o.position.x += (d.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (d.z - o.position.z) * Math.min(1, dt * 5);
                L.face(b.c.x, b.c.z, dt, 8);
                L.update(dt, { walk: 1.3 });
                if (t > 0.8) {
                    phase = "ride"; o.visible = false; cue("hiss");
                    pose(11, { prop: SEAT_BUS });
                    emit("useit:bus", { from: c.from });
                    if (ctx.earn && ctx.earn.first) ctx.earn.first("bus", "Your first ride on the city bus");
                }
            } else if (phase === "ride") {
                o.position.set(b.c.x, 0, b.c.z); o.rotation.y = b.c.h;
                L.update(dt, { sit: true });
                if (!said && t > 2.5) { said = true; if (ctx.foot.say) ctx.foot.say(o, pick(LRIDE), 2.4); }
                // (…and while it still stands where she got on: the big ✋ said HOP OFF there too, and did nothing till the bus left)
                if (t > 2) { H.prompt(`${glyph("interact")} 🔔 Hop off here`); if (P.interact) { hopOff(b); return true; } } else H.prompt("");
                // (off at the NEXT stop: the bus waiting at a stop that isn't the one she got on at)
                if (b.stop >= 0 && b.stop !== c.from && b.wait > 1) {
                    phase = "off"; offT = t; H.prompt("");
                    const d = door(b.c); o.position.set(d.x, 0, d.z); o.visible = true; pose(0);
                    const sh = B.shelters[b.stop];      // (she walks over to that stop's shelter, onto the sidewalk / the mall)
                    B.riding.off = sh ? local(sh, 0.9, 0.4) : { x: d.x + (d.x - b.c.x) * 0.25, z: d.z + (d.z - b.c.z) * 0.25 };
                }
            } else {
                const q = B.riding.off;
                o.position.x += (q.x - o.position.x) * Math.min(1, dt * 3); o.position.z += (q.z - o.position.z) * Math.min(1, dt * 3);
                L.update(dt, { walk: 1.4 });
                L.face(q.x, q.z, dt, 8);
                if (t - offT > 1.6 || Math.hypot(q.x - o.position.x, q.z - o.position.z) < 0.15) {
                    if (ctx.foot.say && Math.random() < 0.7) ctx.foot.say(o, pick(LOFF), 2.2);
                    F.pos.set(o.position.x, 0, o.position.z);
                    emit("useit:busOff", {});
                    end(o);
                    return false;
                }
            }
            F.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        abort() { end(L.obj); },
    });
} });
// (on other screens: a friend's seat SEAT_BUS = the bus, wherever it is there)
if (ctx.useit && ctx.useit.spot) ctx.useit.spot(id => { if (id !== SEAT_BUS) return null; const b = busNow(); return b ? { x: b.c.x, y: 0, z: b.c.z, h: b.c.h } : null; });

export const busDebug = { doors, BUS_DOOR, B, busLoop, busNow, ensure, eta, door, rideSpot, clockS };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.bus = busDebug;
