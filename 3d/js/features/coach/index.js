// ─────────────────────────────────────────────────────────────────────────
//  features/coach — 🚌 MAZEL TRAILS (ci/coach; the owner 2026-12-06: "some parody of a Monsey trails bus that goes from
//  Brooklyn to Lakewood and vice versa where the player can actually ride the bus to those places").
//
//  A parody intercity coach between Midwood and Lakewood, both ways, that she really RIDES:
//   • A STOP in each town on the street the interchange's cross road runs straight into (Midwood: Avenue P by Ocean
//     Pkwy · Lakewood: Route 9 by the Welcome sign): a shelter (rides' rides_busstop) with its bench (useit's seats), a
//     departures board counting down on the world clock, an ARRIVALS post across the street.
//   • THE TIMETABLE (data.js TIMES): a departure from each town every few minutes on `railNow()` — the world clock online,
//     the device's offline — the coach standing at the stop with its doors open for a while before. No service on Shabbos
//     / Yom Tov (the board says so); the last Friday coach is a joke on the board. Nothing in Dina's mode.
//   • THE RIDE is one world-space path (path.js) from fixed exit metres — down the street, the cross road, the on-ramp,
//     the highway's right lane, the other town's exit, a STOP at the T, its street — and the coach's pose is a pure function
//     of (path, the clock): the same on every screen, so friends on one departure ride ONE coach and see each other in
//     their seats (foot's pose 11 + a seat id; useit's moving-seat `spot`).
//   • She rides as foot's `script` (as the Q): hidden in a window seat, her foot position riding along, so the world
//     streams around her, the towns hand over at their lines (town/index.js's foot line), her car stays where she left it
//     (features/cars), law keeps its file on her (a chase can't board: the driver's line). A seated camera at the window,
//     a look-around (right stick / drag). ✋ before it leaves = off; after napAfter s ✋ = 😴 a nap → a soft cut to the
//     last stretch (her own offset on the clock; the town ahead is waited for at the T if it isn't built yet).
//   • Money: a small sink — the fare (garage/buy.js buyExtra, taken as the coach pulls out, never below 0), the ten-ride
//     punch card (the 10th free), the snack lady's knish (🍽️ fed). A nap = 😴 rested, once a real day. No coins out.
//
//  ctx.coach = { stops(town?) · next(town) → { dep, in, boarding } · riding · service() · ride(…tests) · debug }
//  Events: coach:board {from, to} · coach:depart · coach:arrive {town} · coach:off {why} · coach:nap
// ─────────────────────────────────────────────────────────────────────────
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx, on, emit, hook, pick } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { dissolve } from "../../core/transition.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels, needAtHome } from "../../models.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { LAP } from "../../world.js";
import { gfx } from "../../core/quality.js";
import { freeTree } from "../../core/kept.js";
import { railNow } from "../town/rail.js";
import { buyExtra } from "../garage/buy.js";
import { hebrewOf, classify, isYomTov, DAYS, now as calNow } from "../seasons/calendar.js";
import { build, poseAt, stopAt, stopLocalOf, pathDebug } from "./path.js";
import { buildCoach, buildInside, DIM } from "./model.js";
import { HUSH } from "../foot/bubbles.js";
import { Lens, playbill, lampPerson, lampLulu, lampFrame } from "./cabin.js";
import { NAME, TO, TOWN_NAME, TIMES, RIDE, FARE, SNACK, NAP, CAST, DRIVER, L, BOARD, SERVICE, PIN, LINK, SHOTS, SCENE } from "./data.js";
import { hourNow } from "../../core/daytime.js";

needAtHome(["rides_busstop"]);       // (the coach stop near her house: there when she walks out, on a slow line too)

export const CS = store("coach", { v: 1, rides: 0, punch: 0, napDay: "", snackDay: "", spent: 0, late: 0 });
const CO = {
    town: null, exitS: 0, stop: null, props: null, lastT: 0, boardKey: "",
    inst: new Map(), pool: [], wantT: 0, ride: null, force: { service: null, hour: null },
    seatProv: false, log: [],
};
const SEAT_BENCH = 3950, SEAT_COACH = 3960;               // (foot pose 11 prop ids: the shelter benches; coach seats 3960–3991)
/** Her seats on board (coach local: −x = the window on the kerb side): solo = the first; friends spread by their uid. */
const SEATS = [{ x: -1.0, z: 0.8 }, { x: -1.0, z: -0.15 }, { x: 1.0, z: -0.15 }, { x: 1.0, z: -1.1 }];

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const live = () => ctx.enabled("coach") && !dina();
const now = () => railNow();
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const note = (ev, d = {}) => { CO.log.push(Object.assign({ ev, t: +now().toFixed(1) }, d)); if (CO.log.length > 60) CO.log.shift(); };
const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
const say = (obj, text, sec = 2.8, opts) => { try { if (obj && ctx.foot && ctx.foot.say) ctx.foot.say(obj, text, sec, opts); } catch (e) { /* no bubbles here */ } };

// ── service: Shabbos, Yom Tov, Friday afternoon ──
/** "ok" | "shabbos" | "yomtov" | "friday" (past the last Friday coach). */
export function service() {
    if (CO.force.service) return CO.force.service;
    const d = calNow(), wd = d.getDay(), hr = CO.force.hour != null ? CO.force.hour : d.getHours();
    if (wd === 6) return "shabbos";
    try {
        const h = hebrewOf(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
        if (h && isYomTov(h.m, h.d)) return "yomtov";
        if (h && classify(h.m, h.d, wd).some(id => DAYS[id] && DAYS[id].kind === "solemn")) return "yomtov";
    } catch (e) { /* no calendar */ }
    if (wd === 5 && hr >= SERVICE.fridayLast) return "friday";
    return "ok";
}

// ── the timetable ──
const off = town => TIMES.off[town] || 0;
const depOf = (town, n) => n * TIMES.period + off(town);
/** The next departure from `town` at (or after) t: { n, dep, in (s), boarding }. */
export function next(town, t = now()) {
    const n = Math.ceil((t - off(town)) / TIMES.period), dep = depOf(town, n), inS = dep - t;
    return { n, dep, in: inS, boarding: inS <= TIMES.dwell && inS > TIMES.close };
}
/** The exit of the town `to` the coach from (from, exitA) runs to: the next one ahead. */
function destExit(to, exitA) { const s = ctx.town && ctx.town.exitOf ? ctx.town.exitOf(to, exitA + 61) : null; return s != null && s > exitA ? s : null; }
/** The previous exit of town `from` before `exitS` (where an arriving coach came from). */
function prevExit(from, exitS) { const s = ctx.town && ctx.town.exitOf ? ctx.town.exitOf(from, exitS - LAP + 61) : null; return s != null && s < exitS && s > 0 ? s : null; }

// ── coach instances: one mesh each, from a small pool ──
function meshGet() {
    const lite = gfx.tier === "low";
    let m = CO.pool.find(p => !p.used && p.lite === lite);
    if (!m) { const b = buildCoach(lite); m = Object.assign(b, { lite, used: false }); CO.pool.push(m); }
    m.used = true;
    m.obj.visible = true;
    if (!m.obj.parent) ctx.scene.add(m.obj);
    return m;
}
function meshPut(m) { if (!m) return; m.used = false; m.obj.visible = false; }
/** The coach for departure n from (from, exitA) → { key, n, from, to, exitA, exitB, dep, P, mesh } | null. */
function instFor(from, exitA, n) {
    const key = `${from}:${exitA}:${n}`;
    const have = CO.inst.get(key);
    if (have) return have;
    const to = TO[from], exitB = destExit(to, exitA);
    if (exitB == null) return null;
    const P = build(from, exitA, to, exitB);
    if (!P) return null;
    return { key, n, from, to, exitA, exitB, dep: depOf(from, n), P, mesh: null, off: 0, pose: {} };
}
/** Which coaches this screen draws now (4 Hz): hers, the one at / leaving this town's stop, one arriving here. */
function want() {
    const keep = new Set(), add = I => { if (!I) return; keep.add(I.key); if (!CO.inst.has(I.key)) CO.inst.set(I.key, I); };
    if (CO.ride && CO.ride.I) add(CO.ride.I);
    // (the coach she just got off stands there with its doors open, and is gone only once nobody looks: after a nap it's on a clock of its own)
    if (CO.was) { if (ctx.time < CO.was.t + TIMES.arrDwell || seen(CO.was.I)) add(CO.was.I); else CO.was = null; }
    const T = CO.town, t = now();
    if (T && live() && service() === "ok" && CO.stop) {
        const nx = next(T, t);
        if (nx.in <= TIMES.dwell) add(instFor(T, CO.exitS, nx.n));
        { const k = `${T}:${CO.exitS}:${nx.n - 1}`, a = t - depOf(T, nx.n - 1); if (a < TIMES.near || (a < 150 && seen(CO.inst.get(k)))) add(instFor(T, CO.exitS, nx.n - 1)); }
        // (arriving here: a coach that left the other town's previous exit)
        const O = TO[T], ea = prevExit(O, CO.exitS);
        if (ea != null) {
            const P0 = build(O, ea, T, CO.exitS);
            if (P0) for (const m of [Math.floor((t - P0.dur - off(O)) / TIMES.period), Math.floor((t - P0.dur - off(O)) / TIMES.period) + 1]) {
                const a = t - depOf(O, m) - P0.dur;
                const k = `${O}:${ea}:${m}`;
                if (a > -TIMES.near && (a < TIMES.arrDwell || (a < 900 && seen(CO.inst.get(k))))) { const I = CO.inst.get(k) || { key: `${O}:${ea}:${m}`, n: m, from: O, to: T, exitA: ea, exitB: CO.exitS, dep: depOf(O, m), P: P0, mesh: null, off: 0, pose: {} }; add(I); }
            }
        }
    }
    for (const [k, I] of CO.inst) if (!keep.has(k)) { meshPut(I.mesh); I.mesh = null; CO.inst.delete(k); }
    for (const I of CO.inst.values()) if (!I.mesh) { I.mesh = meshGet(); I.mesh.sign(I.to === "midwood" ? "BROOKLYN" : "LAKEWOOD"); }
}
/** Is coach I on screen (or close by)? — a coach that's done is only put away where nobody's looking: nothing pops. */
const _cf = new THREE.Vector3();
function seen(I) {
    const o = I && I.mesh && I.mesh.obj, c = ctx.camera;
    if (!o || !o.visible || !c) return false;
    const dx = o.position.x - c.position.x, dz = o.position.z - c.position.z, d = Math.hypot(dx, dz);
    if (d < 14) return true;
    if (d > 220) return false;
    c.getWorldDirection(_cf);
    return (dx * _cf.x + dz * _cf.z) / d > 0.35;
}
/** Seconds since departure, on this coach (her own nap offset on hers). */
const tauOf = I => frameNow() - I.dep + (I.off || 0);
/** The clock, read once a frame: the coach, she in her seat and the lens all move by the same amount. */
let fN = -1, fT = 0;
function frameNow() { if (fN !== ctx.frames) { fN = ctx.frames; fT = now(); } return fT; }
/** She's where her seat is NOW (the ride's step runs before the coach moves on: at 60 mph she sat a row further back). */
function sitHer() {
    const R = CO.ride, F = footF();
    if (!R || !F || !R.I.mesh || (R.phase !== "wait" && R.phase !== "ride")) return;
    seatWorld(R.I, R.k, _seat);
    F.lulu.obj.position.set(_seat.x, DIM.floor + 0.02, _seat.z); F.lulu.obj.rotation.y = _seat.h;
}
function placeAll() { for (const I of CO.inst.values()) placeOne(I); }
function placeOne(I) {
    {
        const tau = tauOf(I), p = poseAt(I.P, tau, I.pose);
        // (arrived and stood its while: gone)
        if (!I.mesh) return;
        I.mesh.obj.visible = true;
        I.mesh.obj.position.set(p.x, 0, p.z);
        I.mesh.obj.rotation.y = p.h;
        // (a gentle sway at speed + a dip as it brakes: it's a coach, not a train)
        I.mesh.obj.rotation.z = Math.sin(ctx.time * 1.3 + I.n) * 0.006 * Math.min(1, p.v / 10);
    }
}
/** A seat on coach I, world. */
const _sv = new THREE.Vector3();
function seatWorld(I, k, out = {}) {
    const s = SEATS[k] || SEATS[0], o = I.mesh && I.mesh.obj;
    if (!o) { const p = I.pose; out.x = p.x; out.z = p.z; out.h = p.h; return out; }
    o.updateMatrixWorld();
    _sv.set(s.x, DIM.floor, s.z).applyMatrix4(o.matrixWorld);
    out.x = _sv.x; out.y = DIM.floor; out.z = _sv.z; out.h = o.rotation.y;
    return out;
}

// ── the stop in the town she's in: the shelter, the board, the arrivals post ──
function dropStop() {
    const S = CO.props;
    if (S) freeTree(S.g);
    CO.props = null; CO.stop = null;
}
function buildStop() {
    dropStop();
    if (!CO.town || !live()) return;
    const sp = stopAt(CO.town, CO.exitS);
    if (!sp) return;
    CO.stop = sp;
    if (!models.rides_busstop) { ensureModels(["rides_busstop"]).then(() => { if (CO.stop === sp && !CO.props) buildProps(sp); }).catch(() => {}); return; }
    buildProps(sp);
}
function buildProps(sp) {
    const g = new THREE.Group(); g.name = "coach_stop";
    // the shelter: its front (+z) to the street
    const rot = Math.atan2(sp.stand.x - sp.shelter.x, sp.stand.z - sp.shelter.z);
    const sh = models.rides_busstop ? models.rides_busstop.clone() : new THREE.Group();
    sh.position.set(sp.shelter.x, 0, sp.shelter.z); sh.rotation.y = rot; g.add(sh);
    // the departures board on its own post beside the shelter
    const can = document.createElement("canvas"); can.width = 384; can.height = 224;
    const tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8), new THREE.MeshStandardMaterial({ color: "#37474F", metalness: 0.4, roughness: 0.5 }));
    const lc = (mx, mz) => ({ x: sp.shelter.x + mx * Math.cos(rot) + mz * Math.sin(rot), z: sp.shelter.z - mx * Math.sin(rot) + mz * Math.cos(rot) });
    const bp = lc(-2.6, 0.2);
    post.position.set(bp.x, 1.45, bp.z); g.add(post);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.85), readBoth(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })));
    board.position.set(bp.x + Math.sin(rot) * 0.09, 2.35, bp.z + Math.cos(rot) * 0.09);          // (in front of its post, not round it)
    board.rotation.y = rot; board.name = "CoachBoard"; g.add(board);
    // the ARRIVALS post across the street (where she steps off)
    const can2 = document.createElement("canvas"); can2.width = 256; can2.height = 128;
    const c2 = can2.getContext("2d");
    c2.fillStyle = "#00796B"; c2.fillRect(0, 0, 256, 128); c2.fillStyle = "#E0A526"; c2.fillRect(0, 92, 256, 8);
    c2.fillStyle = "#F3EBD7"; c2.textAlign = "center"; c2.font = "italic bold 40px Georgia, serif"; c2.fillText(NAME, 128, 52);
    c2.font = "bold 20px sans-serif"; c2.fillText("ARRIVALS · " + TOWN_NAME[CO.town].toUpperCase(), 128, 84);
    const t2 = new THREE.CanvasTexture(can2); if ("colorSpace" in t2) t2.colorSpace = THREE.SRGBColorSpace;
    const pole = post.clone(); pole.position.set(sp.sign.x, 1.45, sp.sign.z); g.add(pole);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), readBoth(new THREE.MeshBasicMaterial({ map: t2, toneMapped: false, side: THREE.DoubleSide })));
    plate.position.set(sp.sign.x, 3.1, sp.sign.z); plate.rotation.y = sp.hOut + Math.PI / 2; g.add(plate);
    // a bench seat for useit (the shelter's bench: 1.15 m behind its front)
    const bs = lc(0, -1.15);
    sp.seat = { x: bs.x, z: bs.z, rot, kind: "bench", id: SEAT_BENCH + (CO.town === "lakewood" ? 1 : 0), label: "🚌 SIT AND WAIT FOR THE COACH",
        first: "coachStop", firstText: "Your first wait for the Mazel Trails",
        // (from the street side: sat down under a roof with three walls, she was behind one of them)
        cam: { from: Object.assign(lc(2.4, 3.6), { y: 2.0 }), look: Object.assign(lc(-0.5, -0.9), { y: 1.15 }) },
        // (always said, and again as it gets close: up to four minutes on a bench with nothing on the screen looked broken)
        onSit: (b, Lp) => { if (!Lp) return; const nx = next(CO.town), left = nx.in - TIMES.dwell, own = { own: true };
            const tell = (t, sec = 3) => { try { ctx.foot.say(Lp.obj, t, sec, own); } catch (e) { /* */ } };
            if (service() !== "ok") return tell(L.noService);
            if (nx.boarding) return tell("It's HERE. Why am I sitting?");
            tell(`The board says ${fmt(left)}. Boards lie, but nicely.`, 4);
            const still = f => () => { const q = ctx.useit && ctx.useit.sitting; if (q && CO.stop === sp && Math.hypot(q.x - bs.x, q.z - bs.z) < 1) f(); };
            for (const [at, t] of [[60, "One minute. I'm not getting up to check."], [12, "I hear it! That's either a coach or my stomach."]]) if (left > at + 10) setTimeout(still(() => tell(t)), (left - at) * 1000);
            setTimeout(still(() => { tell("It's here! Up, up, up."); ctx.useit.getUp(); }), left * 1000 + 1500);      // (…and she's on her feet with ✋ BOARD in reach)
        } };
    ctx.scene.add(g);
    CO.props = { g, can, tex, board, t2 };
    paint(true);
}
const fmt = s => (!isFinite(s) ? "—" : s <= 0 ? "now" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
/** The board's text right now (tests read it: the same on two screens). */
export function boardText(town = CO.town, t = now()) {
    if (!town) return "";
    const sv = service(), to = TOWN_NAME[TO[town]].toUpperCase();
    if (sv === "shabbos") return BOARD.holy;
    if (sv === "yomtov") return BOARD.yomtov;
    if (sv === "friday") return `${BOARD.fridayLast} ${BOARD.fridayNote}`;
    const nx = next(town, t), leave = nx.in;
    return nx.boarding ? `→ ${to} ${BOARD.boarding} ${fmt(leave)}` : `→ ${to} ${fmt(leave)}`;
}
function paint(force = false) {
    const S = CO.props;
    if (!S) return;
    const txt = boardText(), key = txt + (Math.floor(now()) % 2);
    if (!force && key === CO.boardKey) return;
    CO.boardKey = key;
    const g = S.can.getContext("2d"), W = 384, Hh = 224, sv = service();
    g.fillStyle = "#0E1A1F"; g.fillRect(0, 0, W, Hh);
    g.fillStyle = "#00796B"; g.fillRect(0, 0, W, 46);
    g.fillStyle = "#F3EBD7"; g.textAlign = "left"; g.font = "italic bold 28px Georgia, serif"; g.fillText(NAME, 12, 33);
    g.fillStyle = "#E0A526"; g.font = "bold 16px monospace"; g.textAlign = "right"; g.fillText(BOARD.sub, W - 12, 30);
    g.textAlign = "left";
    if (sv !== "ok") {
        g.fillStyle = "#FFB300"; g.font = "bold 24px monospace";
        if (sv === "friday") { g.fillText(BOARD.fridayLast, 14, 100); g.fillStyle = "#90A4AE"; g.font = "16px monospace"; g.fillText(BOARD.fridayNote, 14, 132); }
        else { const t = sv === "shabbos" ? BOARD.holy : BOARD.yomtov; g.fillText(t.split(" · ")[0], 14, 100); g.fillStyle = "#E3F2FD"; g.fillText(t.split(" · ")[1] || "", 14, 140); }
    } else {
        const to = TOWN_NAME[TO[CO.town]].toUpperCase(), t = now();
        for (let k = 0; k < 2; k++) {
            const n = next(CO.town, t).n + k, inS = depOf(CO.town, n) - t, y = 96 + k * 50, boarding = inS <= TIMES.dwell && inS > TIMES.close;
            g.fillStyle = "#E3F2FD"; g.font = "bold 24px monospace"; g.fillText("→ " + to, 14, y);
            g.textAlign = "right";
            g.fillStyle = boarding ? (Math.floor(t) % 2 ? "#69F0AE" : "#B9F6CA") : "#FFD54F";
            g.fillText(boarding ? BOARD.boarding : fmt(inS), W - 14, y);
            if (boarding) { g.fillStyle = "#90A4AE"; g.font = "15px monospace"; g.fillText("leaves " + fmt(inS), W - 14, y + 20); }
            g.textAlign = "left";
        }
    }
    g.fillStyle = "#607D8B"; g.font = "13px monospace"; g.fillText(BOARD.foot, 14, Hh - 12);
    S.tex.needsUpdate = true;
}

on("town:enter", e => { CO.town = e.town; CO.exitS = e.exitS; buildStop(); });
on("town:leave", () => { CO.town = null; dropStop(); if (!CO.ride) for (const I of CO.inst.values()) meshPut(I.mesh), I.mesh = null; if (!CO.ride) { CO.inst.clear(); CO.was = null; } });
on("run:start", () => { if (CO.ride) endRide(null, "reset"); });

hook("prerender", dt => {
    if (!CO.ride && !CO.town) return;
    if (CO.town && !CO.stop && live()) buildStop();
    if (CO.stop && !live() && !CO.ride) dropStop();
    if ((CO.wantT -= dt) <= 0) { CO.wantT = 0.25; try { want(); } catch (e) { console.error("[coach] want", e); } }
    placeAll();
    if (CO.ride) { sitHer(); nudgeTraffic(); overCoins(); }
    if (CO.props && ctx.time - CO.lastT > 0.5) { CO.lastT = ctx.time; paint(); }
});
// (useit's benches: the shelter's seat; a seat on a coach on friends' screens)
function seatsProvider() { return CO.stop && CO.stop.seat ? [CO.stop.seat] : []; }
function installSeats() {
    if (CO.seatProv || !ctx.useit || !ctx.useit.seats) return;
    CO.seatProv = true;
    ctx.useit.seats(seatsProvider);
    ctx.useit.spot(id => {
        if (id < SEAT_COACH || id >= SEAT_COACH + 32) return null;
        const n8 = Math.floor((id - SEAT_COACH) / 4), k = (id - SEAT_COACH) % 4;
        for (const I of CO.inst.values()) if (((I.n % 8) + 8) % 8 === n8 && I.mesh) return seatWorld(I, k, {});
        return null;
    });
}
installSeats(); on("boot", installSeats);

/** Highway cars in the coach's lane just ahead of it that are slower get out of its way (they speed up — on her screen). */
function nudgeTraffic() {
    const R = CO.ride, T = ctx.traffic;
    if (!R || R.phase !== "ride" || !T || !T.cars || (ctx.town && ctx.town.active)) return;
    const v = R.I.pose.v || 0, s0 = ctx.car.s;
    if (v < 8) return;
    for (const c of T.cars) {
        if (c.hit || c.dir <= 0 || Math.abs(c.d - 5.25) > 1.9) continue;
        const ds = c.s - s0;
        if (ds > -2 && ds < 60 && (c.speed || 0) < v + 2) { c.speed = Math.max(c.speed || 0, v + 2); c.want = Math.max(c.want || 0, v + 4); }
    }
}

/** The road's coins right under the coach aren't drawn while it stands on them. */
function overCoins() {
    const R = CO.ride, W = ctx.world;
    if (R.phase !== "ride" || !W || !W.chunks || (ctx.town && ctx.town.active)) return;
    const s0 = ctx.car.s;
    for (const c of W.chunks.values()) { if (!c.coins || c.s0 > s0 + 12 || c.s1 < s0 - 12) continue; for (const q of c.coins) if (Math.abs(q.s - s0) < 7.5 && Math.abs(q.d - 5.25) < 1.8) q.under = W.time + 0.25; }
}

// ── ✋ BOARD at the door ──
function boardSpot() {
    if (!live() || CO.ride || !CO.stop || service() !== "ok" || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun") return null;
    const nx = next(CO.town);
    if (!nx.boarding) return null;
    const P = ctx.foot.pos, b = CO.stop.board;
    if (Math.hypot(b.x - P.x, b.z - P.z) > 4.6) return null;
    return { x: b.x, z: b.z, n: nx.n };
}
let spotCur = null;
function installSpot() {
    if (CO.spotRm || !ctx.foot || !ctx.foot.addSpot) return;
    CO.spotRm = ctx.foot.addSpot({
        r: 4.6, short: "BOARD",
        pos() { spotCur = null; const F = footF(); if (!F || F.phase !== "walk") return null; try { spotCur = boardSpot(); } catch (e) { console.error("[coach] spot", e); } return spotCur ? { x: spotCur.x, z: spotCur.z } : null; },
        label() { if (!spotCur) return null; const to = TOWN_NAME[TO[CO.town]]; return CS.punch >= FARE.punch - 1 ? L.boardFree(to) : L.boardHot(to, fareNow(CO.town).n || "FREE"); },
        act() { const c = spotCur || boardSpot(); if (c) board(c.n); },
    });
}
installSpot(); on("boot", installSpot);

/** Today's fare from `town` (features/bigidea: a law about fares) → { n, say }. */
const fareNow = town => (ctx.bigidea && ctx.bigidea.till ? ctx.bigidea.till(FARE.price, "fare", town) : { n: FARE.price, say: "" });
/** Can she get on? → "" | why ("broke", "chased", "service", "dina", "none"). */
function refuse() {
    if (!live()) return "dina";
    if (service() !== "ok") return "service";
    if ((ctx.law && ctx.law.chasing) || (footF() && footF().chase)) return "chased";
    const free = CS.punch >= FARE.punch - 1;
    if (!free && wallet.coins < fareNow(CO.town).n) return "broke";
    return "";
}
const seatIdx = () => { const uid = ctx.party && ctx.party.active && ctx.party.uid; if (!uid) return 0; let h = 0; for (const ch of String(uid)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h) % SEATS.length; };

/** Who sits where on this coach, as this screen hears it: seat → true (it's hers to move over, if I'm in it too) | false (mine to stay). Friends by their
 *  id in the group, everybody else by their id in the world: the same answer the other way round on their screen (coneypark/kit.js › yields). */
function sitters(I) {
    const out = new Map(), from = SEAT_COACH + (((I.n % 8) + 8) % 8) * SEATS.length;
    const add = (f, id, me) => { if (Array.isArray(f) && f[0] === 11 && f[3] >= from && f[3] < from + SEATS.length && !out.has(f[3] - from)) out.set(f[3] - from, String(me || "") > String(id || "")); };
    try {
        const P = ctx.party, me = ctx.mp && ctx.mp.myId;
        if (P && P.active) for (const uid of P.members()) { const q = uid !== P.uid && P.peer(uid); if (q && q.x) add(q.x.f, uid, P.uid); }
        if (ctx.mp && ctx.mp.drawnPeers) for (const q of ctx.mp.drawnPeers()) if (q.foot) add(q.f, q.id, me);
    } catch (e) { console.error("[coach] seats", e); }
    return out;
}
const seatFree = (k, T) => (!T.has(k) ? k : SEATS.findIndex((q, i) => !T.has(i)));       // (−1: a full coach)
/** Two on one seat (without a group everybody got the first one, in a group a seat by her id alone: one pair in four sat in each other on every ride): one moves. */
function makeRoom(R) {
    const T = sitters(R.I); if (!T.get(R.k)) return;
    const k = seatFree(R.k, T); if (k < 0) return;
    R.k = k; R.lens.seat = SEATS[k]; seatPose(R);
}
/** Board departure n from the stop she's at (the ✋, or tests). → true | false (the driver's line says why). */
export function board(n = null) {
    const F = footF(), Lp = F && F.lulu;
    if (!Lp || CO.ride || !CO.stop) return false;
    if (n == null) { const nx = next(CO.town); if (!nx.boarding) return false; n = nx.n; }
    const I = instFor(CO.town, CO.exitS, n);
    if (!I) return false;
    const why = refuse();
    const drv = driverObj(I);
    if (why) {
        note("refused", { why });
        const line = why === "broke" ? L.broke : why === "chased" ? L.chased : why === "service" ? L.noService : "";
        if (line) say(drv || Lp.obj, line, 3.2);
        emit("coach:refused", { why });
        return false;
    }
    if (!CO.inst.has(I.key)) CO.inst.set(I.key, I);
    // (the town ahead loads its models now: on foot nothing else asks for them — driving, the interchange does from 1.5 km)
    try { if (ctx.town.load) Promise.resolve(ctx.town.load(I.to)).catch(() => {}); } catch (e) { /* */ }
    const k0 = seatIdx(), k = Math.max(0, seatFree(k0, sitters(I)));
    CO.ride = { I, k, phase: "in", t: 0, offT: 0, said: 0, paid: false, free: false, snack: false, nap: false, napT: 0, cast: [], lamps: [], lens: new Lens(SEATS[k]), scene: null, sceneAt: SCENE.first, played: 0, bill: null, wanted: !!(ctx.law && ctx.law.wanted > 0) };
    let greet = "";
    try { greet = !CO.ride.wanted && ctx.connect && ctx.connect.greet ? ctx.connect.greet("coach") : ""; } catch (e) { /* */ }
    say(drv || Lp.obj, CO.ride.wanted ? L.wanted : greet || pick(L.board), greet ? 4.2 : 3.0, drv ? { own: true, y: 1.5 } : { own: true });
    emit("coach:board", { from: I.from, to: I.to, n });
    note("board", { from: I.from, to: I.to, n, dep: I.dep });
    ctx.foot.script({ hand: true, noPickups: true, get footY() { return CO.ride && (CO.ride.phase === "wait" || CO.ride.phase === "ride") ? DIM.floor : 0; }, update: (dt, P) => rideTick(dt, P), camera: () => rideCam(), abort: why => endRide(null, why || "abort") });
    return true;
}
function driverObj(I) { return CO.ride && CO.ride.drv ? CO.ride.drv.obj : null; }

// ── the ride ──
HUSH.push((anchor, own) => !!CO.ride && !own);      // (on board only who is on board: her street thoughts came up over the scenes)
const _p = {}, _seat = {};
function rideTick(dt, P = {}) {
    const R = CO.ride, F = footF();
    if (!R || !F) return false;
    const Lp = F.lulu, o = Lp.obj, I = R.I;
    R.t += dt;
    if (!I.mesh) { try { want(); } catch (e) { /* */ } }
    if (I.mesh && !R.dressed) dress(R);
    const tau = tauOf(I);
    if (R.phase === "in") {
        // to the door and up the steps
        const b = CO.stop ? CO.stop.board : { x: o.position.x, z: o.position.z };
        o.position.x += (b.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (b.z - o.position.z) * Math.min(1, dt * 5);
        Lp.update(dt, { walk: 1.3 });
        if (R.t > 0.8) { R.phase = "wait"; R.waitT = 0; lampLulu(R, o, true); R.lens.go("driver"); seatPose(R); if (ctx.earn && ctx.earn.first) ctx.earn.first("coach", "Your first ride on the Mazel Trails"); }
        F.pos.set(o.position.x, 0, o.position.z);
        return true;
    }
    if (R.phase === "wait" || R.phase === "ride") {
        if ((R.roomT = (R.roomT || 0) + dt) > 0.6) { R.roomT = 0; makeRoom(R); }
        // the fare: as it pulls out
        if (R.phase === "wait" && tau >= 0) {
            if (!pay(R)) { putOff(R, "fare"); return true; }
            R.phase = "ride"; R.rideT = 0;
            say(R.drv && R.drv.obj, pick(L.depart).replace("{to}", TOWN_NAME[I.to]), 3.8, { own: true, y: 1.5 });
            emit("coach:depart", { from: I.from, to: I.to });
            note("depart", { from: I.from, to: I.to });
        }
        if (R.phase === "wait") {
            R.waitT += dt; if (R.waitT > SHOTS.greet && !R.lens.hold) R.lens.go("her");
            prompt(R, "Get off");
            if (P.interact) { putOff(R, "off"); return true; }
        } else {
            R.rideT += dt; direct(R, dt);
            if (R.dozeT != null && (R.dozeT += dt) > RIDE.doze) napCut(R);
            holdForTown(R, dt);
            const napOk = !R.nap && R.rideT > RIDE.napAfter && !(ctx.town && ctx.town.active) && tauOf(I) < napTo(I.P) - 12;
            // (😴 once she's out of town — the town she left is handed back first — and while there's a stretch left to skip)
            if (napOk) {
                prompt(R, L.napHot(TOWN_NAME[I.to], Math.max(1, Math.round((I.P.dur - tauOf(I)) / 60))));
                if (P.interact) nap(R);
            } else if (!R.snack && R.rideT > 5 && !R.nap) {
                prompt(R, L.snackHot(SNACK.price));
                if (P.interact) snack(R);
            } else prompt(R, "");
            if (tauOf(I) >= I.P.dur) { arrive(R); return true; }
        }
        placeOne(I);
        seatWorld(I, R.k, _seat);
        F.pos.set(_seat.x, 0, _seat.z);
        o.position.set(_seat.x, DIM.floor + 0.02, _seat.z); o.rotation.y = _seat.h; o.visible = true;
        const deep = R.dozeT != null ? Math.min(1, R.dozeT / 1.4) : 0, hd = Lp.limbs && Lp.limbs.Head;
        Lp.update(dt, { sit: true, talk: !!(R.scene && R.scene.who === "lulu") });
        if (deep && hd) hd.rotateX(0.42 * deep);      // (her chin goes down)
        lampFrame(R);
        return true;
    }
    if (R.phase === "off") {
        const q = R.offTo;
        o.position.x += (q.x - o.position.x) * Math.min(1, dt * 4); o.position.z += (q.z - o.position.z) * Math.min(1, dt * 4); o.position.y = 0;
        Lp.update(dt, { walk: 1.2 });
        if (Lp.face) Lp.face(q.x, q.z, dt, 8);
        F.pos.set(o.position.x, 0, o.position.z);
        if (R.t - R.offT > 0.9) { endRide(o, R.why); return false; }
        return true;
    }
    return false;
}
function prompt(R, text) { if (R.prompt !== text) { R.prompt = text; H.prompt(text ? `${glyph("interact")} ${text}` : ""); } }
function seatPose(R) {
    const id = SEAT_COACH + (((R.I.n % 8) + 8) % 8) * 4 + R.k;
    try { ctx.foot.pose(11, { prop: id }); } catch (e) { /* no pose sync */ }
    R.footY = DIM.floor;
}
/** The town ahead isn't standing yet (a nap straight to the last stretch, a slow phone): the coach waits at its T. */
function holdForTown(R, dt) {
    const I = R.I, tau = tauOf(I);
    if (tau < I.P.tT - 0.5 || tau > I.P.tTown + 2) return;
    const st = (ctx.town && ctx.town.standing) || [];
    const ready = st.some(s => s.town === I.to && Math.abs(s.exitS - I.exitB) < 1 && s.ready);
    const inTown = ctx.town && ctx.town.active && ctx.town.id === I.to;
    if ((tau < I.P.tTown && !ready) || (tau >= I.P.tTown && !inTown)) { I.off -= dt; R.held = (R.held || 0) + dt; }
}
function pay(R) {
    if (R.paid) return true;
    const now = fareNow(R.I.from || CO.town), law = now.say; let price = now.n;
    if (CS.punch >= FARE.punch - 1) { R.free = true; price = 0; }
    else if (price > 0 && ctx.connect && ctx.connect.waive) { const w = ctx.connect.waive("coach", price); if (w > 0) { price = 0; R.waived = true; } }
    if (price > 0) { const r = buyExtra("coach", "fare", price); if (!r.ok) { say(R.drv && R.drv.obj, L.broke, 3.2); return false; } CS.spent += price; if (ctx.pickup) ctx.pickup.paid("coach", price, { what: "to where you were going", from: NAME, secs: 60 }); }
    if (law && !R.free) say(R.drv && R.drv.obj, law, 3.6);
    CS.punch = R.free ? 0 : CS.punch + (now.n ? 1 : 0);      // (free for everybody: no stamp)
    CS.rides++;
    R.paid = true;
    saveSoon();
    emit("stat", { id: "coachRides", n: 1 });
    H.toast(R.free ? "🎟️ Your 10th ride — free! (a new card)" : R.waived ? `🚌 ${NAME} — on the house` : `🚌 ${NAME} · ${price} 💰 · 🎟️ ${CS.punch}/${FARE.punch}`, R.free ? "gold" : "", { key: "coach" });
    return true;
}
function putOff(R, why) {
    const F = footF(), o = F && F.lulu.obj;
    if (!o) return endRide(null, why);
    const sp = CO.stop;
    R.phase = "off"; R.offT = R.t; R.why = why;
    o.visible = true;
    const b = sp ? sp.board : { x: o.position.x, z: o.position.z };
    o.position.set(b.x, 0, b.z);
    R.offTo = sp ? { x: sp.board.x + (sp.shelter.x - sp.board.x) * 0.25, z: sp.board.z + (sp.shelter.z - sp.board.z) * 0.25 } : { x: b.x, z: b.z };
    if (why === "off") say(R.drv && R.drv.obj, pick(L.getOff), 2.6);
}
function arrive(R) {
    const F = footF(), o = F.lulu.obj, I = R.I;
    const sp = stopAt(I.to, I.exitB);
    R.phase = "off"; R.offT = R.t; R.why = "arrived";
    o.visible = true;
    seatWorld(I, R.k, _seat);
    // (out of the front door, kerb side, a step onto the pavement)
    const m = I.mesh.obj, door = new THREE.Vector3(-DIM.W / 2 - 0.3, 0, DIM.L / 2 - 1.3).applyMatrix4(m.matrixWorld);
    o.position.set(door.x, 0, door.z);
    R.offTo = sp ? { x: sp.off.x, z: sp.off.z } : { x: door.x, z: door.z };
    R.faceH = sp ? sp.hIn : null;
    say(R.drv && R.drv.obj, L.wake[I.to], 2.8, { own: true });
    emit("coach:arrive", { town: I.to, from: I.from });
    note("arrive", { town: I.to, held: +(R.held || 0).toFixed(1) });
    if (I.to === "midwood" && (hourNow() ?? new Date().getHours()) >= LINK.lateHour && ctx.connect && ctx.connect.did) ctx.connect.did("lateCoach");
}
function endRide(o, why) {
    const R = CO.ride;
    if (!R) return;
    CO.ride = null; CO.was = why === "arrived" && R.I ? { I: R.I, t: ctx.time } : null;
    H.prompt("");
    try { ctx.foot.pose(0); } catch (e) { /* */ }
    lampLulu(R, null, false);
    for (const m of R.lamps) m.dispose();
    if (R.I && R.I.mesh) for (const c of R.I.mesh.obj.children) if (c.name === "CoachGlass") c.visible = true;
    for (const p of R.cast) p.obj.removeFromParent();
    if (R.inside) R.inside.removeFromParent();
    const F = footF();
    if (F && F.lulu) { F.lulu.obj.visible = true; F.lulu.obj.position.y = 0; }
    if (F && o) { F.pos.set(o.position.x, 0, o.position.z); if (R.faceH != null) { o.rotation.y = R.faceH; F.camYaw = R.faceH; if (ctx.cam && ctx.cam.free && ctx.cam.free.recentre) try { ctx.cam.free.recentre(R.faceH); } catch (e) { /* */ } } }
    if (why === "arrived" && ctx.foot.say && F) say(F.lulu.obj, pick(L.off), 2.2);
    if (ctx.cam && ctx.cam.blend) ctx.cam.blend(0.6);
    if (ctx.pickup) ctx.pickup.done("coach"); emit("coach:off", { why });
    note("off", { why });
}
/** Dress the coach she's on: the inside, the driver, the passengers (people.js, the shared idles). */
function dress(R) {
    R.dressed = true;
    const m = R.I.mesh.obj, lite = gfx.tier === "low";
    R.inside = buildInside(lite); m.add(R.inside);
    const keys = ["npcMan", "npcWoman"];
    const go = () => {
        if (CO.ride !== R) return;
        const mk = (c, x, z, role) => { try { const p = spawnPerson(c.key, { colors: c.colors, role }); p.obj.position.set(x, DIM.floor + 0.02, z); p.obj.rotation.y = 0; m.add(p.obj); lampPerson(R, p.obj); R.cast.push(p); return p; } catch (e) { return null; } };
        R.drv = mk(DRIVER, 0.75, DIM.L / 2 - 1.55, "seat");
        for (const c of (lite ? CAST.slice(0, 2) : CAST)) { const p = mk(c, c.x, c.z, c.idle); if (p) p.who = c.who; }
    };
    if (keys.every(k => models[k])) go(); else ensureModels(keys).then(go).catch(() => {});
}
hook("prerender", dt => { const R = CO.ride; if (!R) return; for (const p of R.cast) { try { p.update(dt, { sit: true, talk: !!(R.scene && R.scene.obj === p.obj) }); } catch (e) { /* */ } } }, -5);
/** Who says it: a passenger, Shimon, or Lulu → their Object3D (LOW has fewer passengers: the snack lady says it). */
function voice(R, who) {
    if (who === "lulu") { const F = footF(); return F && F.lulu.obj; }
    const p = who === "driver" ? R.drv : R.cast.find(q => q.who === who) || R.cast.find(q => q.who === "snack") || R.drv;
    return p && p.obj;
}
/** The ride's picture and its little scenes, one line after the other; between them her at the window, the view, once the coach from outside. */
function direct(R, dt) {
    const Z = R.lens, t = R.rideT, look = Z.hold > 0;
    if (R.scene) {
        const q = R.scene;
        if ((q.left -= dt) > 0) return;
        const ln = q.lines[q.i++];
        if (!ln) { R.scene = null; R.sceneAt = t + SCENE.gap; Z.go("her"); return; }
        q.who = ln[0]; q.obj = voice(R, ln[0]); q.left = Math.max(SCENE.min, ln[1].length / SCENE.per) + 0.35;
        say(q.obj, ln[1], q.left, { own: true, y: 1.5 });      // (own: a scene is one talk: its second line was rationed away)
        if (!look && q.obj) Z.go(q.who === "lulu" ? "her" : q.who === "driver" ? "driver" : "who", q.who === "lulu" || q.who === "driver" ? null : R.cast.find(p => p.obj === q.obj));
        return;
    }
    if (R.nap && R.dozeT == null && !R.woke && tauOf(R.I) > R.I.P.tT - RIDE.wake + 1) { R.woke = true; R.scene = { lines: [["driver", L.ramp[R.I.to]], ["lulu", "I wasn't asleep. I was resting my whole head."]], i: 0, left: 0, who: "" }; return; }
    // (the last streets: over Shimon's shoulder, the town coming up in the windscreen)
    if (tauOf(R.I) > R.I.P.tTown - 1.5) { if (!look) Z.go("driver"); return; }
    if (R.nap || !R.dressed) { if (!look) Z.go("her"); return; }
    if (t < SHOTS.depart) { Z.go("driver"); return; }
    if (!R.bill) { const g = gossip(), w = g ? L.gossip(g) : ctx.talk && ctx.talk.line ? ctx.talk.line("street", { where: "coach" }) : ""; R.bill = playbill(R.I.n, w ? ["snack", w] : null, R.cast.map(p => p.who).filter(Boolean)); }
    if (t > R.sceneAt && R.played < R.bill.length) { R.scene = { lines: R.bill[R.played++], i: 0, left: 0, who: "" }; return; }
    if (look) return;
    // (out on the highway: once the whole coach, from the other lanes, its lamps lit)
    if (!R.seenRoad && !(ctx.town && ctx.town.active) && tauOf(R.I) > R.I.P.tHw0 + 4) { R.seenRoad = true; R.sceneAt = Math.max(R.sceneAt, t + SHOTS.road + 2); Z.go("road"); return; }
    if (Z.name === "road" ? Z.t > SHOTS.road : Z.name === "window" ? Z.t > SHOTS.window : Z.name !== "her") Z.go("her");
    else if (Z.name === "her" && Z.t > SHOTS.her) Z.go("window");
}
/** A real lead: the family of the nearest house with a safe she could still crack (homes/safes.js › leadFor). */
function gossip() {
    try { const p = ctx.foot.pos, l = ctx.homes.debug.safes.leadFor({ key: "coach", ap: { x: p.x, z: p.z } }); return l && l.home.name ? l.home.name : null; } catch (e) { return null; }
}
function snack(R) {
    R.snack = true;
    const sl = R.cast.find(p => p.who === "snack");
    const r = buyExtra("coach", "knish", SNACK.price);
    if (!r.ok) { say(sl && sl.obj, L.snackPoor, 2.8); return; }
    CS.spent += SNACK.price; saveSoon();
    if (sl && sl.act) try { sl.act("give"); } catch (e) { /* */ }
    say(sl && sl.obj, pick(L.snack), 3, { own: true, y: 1.5 }); if (sl && !R.scene) { R.lens.go("who", sl); R.sceneAt = Math.max(R.sceneAt, R.rideT + 5); }
    if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: "the snack lady" });
    emit("coach:snack", {});
}
/** When the nap ends: on the ramp, just before the stop sign, so she wakes up arriving. */
const napTo = P => P.tT - RIDE.wake;
/** 😴 a nap: she's seen dozing off, then a soft cut to the ramp (her own clock offset on this coach), 😴 rested once a real day. */
function nap(R) {
    R.nap = true; R.dozeT = 0; R.scene = null;
    R.lens.hold = 0; R.lens.go("her");
    const F = footF(); say(F && F.lulu.obj, L.nap, RIDE.doze, { own: true, y: 1.5 });
    emit("coach:nap", {});
}
function napCut(R) {
    R.dozeT = null;
    const I = R.I, to = napTo(I.P);
    const go = () => {
        const cur = tauOf(I);
        if (to > cur) I.off += to - cur;
        placeAll();
        // (she's kilometres on: foot's road search starts from her new place, the road there is built before the picture melts)
        const F = footF(), H0 = ctx.world && ctx.world.highway;
        if (F && H0) {
            seatWorld(I, R.k, _seat);
            const n = H0.nearest(_seat.x, _seat.z, I.exitB, {});
            F.pos.set(_seat.x, 0, _seat.z); F.s = n.s; F.d = n.d; ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.pos.set(_seat.x, 0, _seat.z);
        }
        if (ctx.world && ctx.world.prebuild) try { ctx.world.prebuild(ctx.car.s); } catch (e) { /* */ }
    };
    if (dissolve && !ctx.skipping) dissolve(go, { ms: 700 }); else go();
    if (CS.napDay !== dayKey()) { CS.napDay = dayKey(); saveSoon(); if (ctx.perks && ctx.perks.give) ctx.perks.give("rested", { mins: NAP.mins, from: NAME }); }
    note("nap", { to: +to.toFixed(1) });
}

// ── the lens on board (cabin.js) + the look-around (right stick / a drag) ──
const drag = { on: false, x: 0, y: 0, dx: 0, dy: 0 };
let camAt = -1;
function rideCam() {
    const R = CO.ride;
    if (!R || (R.phase !== "wait" && R.phase !== "ride") || !R.I.mesh) return false;
    placeOne(R.I); sitHer();
    const m = R.I.mesh.obj, dt = camAt < 0 ? 0 : Math.min(0.1, Math.max(0, ctx.time - camAt)); camAt = ctx.time;
    m.updateMatrixWorld();
    const look = { x: (input.lookX || 0) + drag.dx, y: (input.lookY || 0) + drag.dy };
    drag.dx *= 0.5; drag.dy *= 0.5;
    const S = R.lens.frame(dt, m, ctx.camera, look);
    // (from inside the panes are clear, from outside they're dark glass)
    for (const c of m.children) if (c.name === "CoachGlass") c.visible = !!S.out;
    return true;
}
on("boot", () => {
    const el = ctx.renderer && ctx.renderer.domElement;
    if (!el) return;
    el.addEventListener("pointerdown", e => { if (CO.ride) { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; } });
    el.addEventListener("pointermove", e => { if (!drag.on || !CO.ride) return; drag.dx += (e.clientX - drag.x) * -0.06; drag.dy += (e.clientY - drag.y) * 0.04; drag.x = e.clientX; drag.y = e.clientY; });
    addEventListener("pointerup", () => { drag.on = false; });
});
// (friends see her sat in her seat: foot sends her feet's height while a script says so — foot/index.js heightCode)

// (tests: a framed shot — { from: [x, y, z], at: [x, y, z] } world)
hook("prerender", () => { const S = CO.shot; if (S && ctx.camera) { ctx.camera.position.set(S.from[0], S.from[1], S.from[2]); ctx.camera.lookAt(S.at[0], S.at[1], S.at[2]); } }, -100);
// ── the 📍 Map: a stop in each town ──
function pins() {
    if (!ctx.pins || !ctx.pins.add) return;
    for (const town of ["midwood", "lakewood"]) {
        const sp = stopLocal(town);
        if (!sp) continue;
        ctx.pins.add({ id: `${town}:coach`, town, local: sp, cat: "town", icon: PIN.icon, name: PIN.name, sub: L.boardHot(TOWN_NAME[TO[town]], FARE.price).replace(/^🚌 /, ""),
            good: () => PIN.good(TOWN_NAME[TO[town]]) });
    }
}
/** The shelter's local point (town frame) — for the map, before any town is built. */
function stopLocal(town) {
    try { const p = stopLocalOf(town); return p ? [Math.round(p.x), Math.round(p.z)] : null; } catch (e) { return null; }
}
on("boot", () => { try { pins(); } catch (e) { console.error("[coach] pins", e); } });

// ── 🤝 a world that knows her (features/connect rows — data, delivered by a person, never coins) ──
function links() {
    const C = ctx.connect;
    if (!C || !C.add) return;
    Object.assign(C.PEOPLE, {
        shimon: { name: "Shimon", at: `the ${NAME} coach`, icon: "🚌", color: "#00796B" },
        tuvia: C.PEOPLE.tuvia || { name: "Tuvia", at: "Tuvia's Towing", icon: "🚛", color: "#F9A825" },
    });
    // a regular: the driver waives her ride (pay() asks connect.waive("coach") — the same ride she's boarding)
    C.add({ id: "coachRegular", who: "shimon", where: "greet:coach", cap: { days: LINK.regularDays }, offer: true,
        when: () => CS.rides >= LINK.regular, line: () => L.regular(CS.rides),
        effect: (c, A) => A.offer({ kind: "waive", where: "coach", min: 1, max: FARE.price, say: `🚌 on the house — Shimon`, wait: "a coach ride, on the house" }),
        knows: () => `knows your seat on the ${NAME} coach` });
    // her car's in the impound and she's on foot: Tuvia points her at the coach (a 📍 lead)
    C.add({ id: "tuviaCoach", who: "tuvia", where: "text", cap: { days: LINK.tuviaDays },
        when: () => !!(ctx.impound && ctx.impound.held && !ctx.impound.released) && ctx.state === "footRun" && !CO.ride,
        line: () => L.tuvia,
        effect: (c, A) => A.ping(`${ctx.town && ctx.town.active && STOP_TOWNS.includes(ctx.town.id) ? ctx.town.id : "midwood"}:coach`),
        knows: () => "tows your car, tells you about the bus" });
    // the late coach home: Ima heard (Shimon's mother) → soup (🍽️ fed)
    C.add({ id: "imaLateCoach", who: "ima", where: "text", cap: { days: 1 },
        when: c => !!c.word("lateCoach", 0.05), line: () => L.ima,
        effect: (c, A) => A.boost("fed", "Ima"), knows: () => "knows when you take the late coach" });
}
const STOP_TOWNS = ["midwood", "lakewood"];
on("boot", () => { try { links(); } catch (e) { console.error("[coach] links", e); } });

ctx.coach = {
    next, board, service, boardText,
    get riding() { const R = CO.ride; return R ? { phase: R.phase, from: R.I.from, to: R.I.to, tau: tauOf(R.I), dur: R.I.P.dur, nap: R.nap, held: R.held || 0 } : null; },
    get stop() { return CO.stop; },
    stops: town => stopAt(town || CO.town, !town || town === CO.town ? CO.exitS : (ctx.town.exitOf(town) || 0)),
    debug: { CO, CS, SEATS, gossip, refuse, instFor, want, placeAll, tauOf, nap: () => CO.ride && nap(CO.ride), snack: () => CO.ride && snack(CO.ride), getOff: () => CO.ride && CO.ride.phase === "wait" && putOff(CO.ride, "off"), path: pathDebug },
};
