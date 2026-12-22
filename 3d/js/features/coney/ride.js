// features/coney/ride.js — 🚇 THE Q TO THE LAST STOP, and home again (ci/coney).
//   • Midwood, KINGS HWY: while the Q the board calls "→ CONEY ISLAND" stands in the station, ✋ RIDE TO CONEY ISLAND. (On that
//     same train from Avenue J or M: ✋ stay on past Kings Hwy.) useit/station.js runs the line; nothing of it changes.
//   • the ride is a train car she's really in (a small code-built room on the interiors engine): she sits by the window, the
//     roofs of Brooklyn go by, then the sea and the wheel; she may stand up and walk about, or doze to the last stop.
//     Friends who get on the same train share the car (together/rooms.js › SHARED: the train's own departure).
//   • Coney Island is built a few ms a frame during the ride (ctx.town.prebuildFar), Midwood on the way home (prebuild).
//   • the last stop: out of the terminal's doors onto Surf Ave. Home: ✋ at the same doors — a Q is always waiting — and she
//     walks out of KINGS HWY's station house. Free both ways, every day of the year: she can always get home.
//   • her car stays where she parked it (features/cars' own record); on foot at both ends (foot.start › noCar).
import * as THREE from "three";
import { ctx, on, emit, hook, registerState, setState, css } from "../../core/ctx.js";
import { defineInterior, current } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { kit } from "../abroad/kit.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { railNow } from "../town/rail.js";
import { wH } from "../town/plan.js";
import { SPOTS, STATION, ORIGIN, toWorld } from "./layout.js";
import { TOWN, RIDE, SAY } from "./data.js";
import { C, coneyOn, here, night, winter, herLocal } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const ST = () => ctx.useit && ctx.useit.debug && ctx.useit.debug.station;
const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
export const Q = { to: null, key: "", exitS: null, n: 0, last: null, err: null };

// ── the card between the street and the car: the doors closing (never a frame of the wrong street) ──
css("coneyRide", `
#coneyCard { position: fixed; inset: 0; background: #14181C; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
  opacity: 0; pointer-events: none; transition: opacity .35s; font: 700 26px var(--font, Fredoka, Arial, sans-serif); text-align: center; padding: 0 24px; }
#coneyCard.on { opacity: 1; pointer-events: auto; }
#coneyCard svg { width: 84px; height: 84px; }
#coneyCard small { font-weight: 600; font-size: 16px; opacity: .75; }
body.tv #coneyCard { font-size: 40px; } body.tv #coneyCard small { font-size: 24px; }
`);
const card = document.createElement("div");
card.id = "coneyCard";
document.body.insertBefore(card, document.getElementById("screen"));
function cardShow(line, sub) {
    card.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FCCC0A"/><path d="M32 15a17 17 0 1 0 0 34 17 17 0 0 0 0-34zm0 7a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm3 13 5-4 9 11-5 4z" fill="#111"/></svg><div>${line}</div><small>${sub || ""}</small>`;
    card.classList.add("on");
}
const cardHide = () => card.classList.remove("on");
const WAIT = { fn: null, t: 0 };
registerState("coneyRide", { hud: false, touch: false, pausable: false, world: false, driving: false,
    update(dt) { WAIT.t += dt; if (WAIT.fn && WAIT.t > (ctx.TEST ? 0.1 : 0.4)) { const f = WAIT.fn; WAIT.fn = null; Promise.resolve().then(f).catch(e => { Q.err = String(e && e.stack || e); console.error("[coney] ride", e); }); } } });
function behind(line, sub, fn) { cardShow(line, sub); WAIT.fn = fn; WAIT.t = 0; setState("coneyRide"); }

/** She leaves the street without her car: it stays parked where it is, a borrowed one too. */
function leaveCar() {
    try { if (ctx.foot.leaveRide) ctx.foot.leaveRide(); } catch (e) { /* none */ }
    try { if (ctx.cars && ctx.enabled("cars") && ctx.cars.leaveBehind) ctx.cars.leaveBehind("q"); } catch (e) { console.error("[coney] her car", e); }
}
/** Stand her at world (x, z) facing h, on foot, with no car of hers (it's parked at home). */
function standAt(x, z, h, line) {
    if (ctx.state !== "playing") setState("playing");
    if (!ctx.foot.start("droveOff", { noCar: true, noIntro: true, at: { x, z }, face: h, line })) return false;
    const F = footF();
    if (F && F.pos) { F.pos.set(x, 0, z); if (F.lulu) { F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = h; } F.h = F.camYaw = h; }
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h;
    return true;
}
let going = false;
/** Put her in Coney Island on foot at a named spot (layout.js › SPOTS) or { x, z, h } local → a promise of true. */
export async function go(where = "station") {
    if (going || !ctx.town) return false;
    const at = typeof where === "string" ? SPOTS[where] || SPOTS.station : where;
    going = true;
    try {
        await ctx.town.load(TOWN);
        if (ctx.foot && ctx.foot.active) { if (!here()) leaveCar(); ctx.foot.end("coney"); }
        const w = toWorld(at.x, at.z);
        if (!here()) {
            if (ctx.town.active) { if (ctx.town.attached) Q.exitS = ctx.town.highwayS; ctx.town.leave("warp"); }
            if (ctx.state !== "playing") setState("playing");
            if (!ctx.town.enter({ town: TOWN, at: { x: w.x, z: w.z, h: at.h || 0 }, speed: 0 })) return false;
        }
        const ok = standAt(w.x, w.z, at.h || 0, pick(SAY.arrive));
        ctx.car.place(ORIGIN.x - 900, ORIGIN.z - 900, 0);            // (the car she isn't in: far past the city's edge)
        return ok;
    } catch (e) { Q.err = String(e && e.stack || e); console.error("[coney] go", e); return false; } finally { going = false; }
}
/** Home on the Q: she walks out of KINGS HWY's station house in Midwood. → a promise of true. */
export async function goHome() {
    if (going) return false;
    going = true;
    try {
        await ctx.town.load("midwood");
        const h = ctx.town.home, exitS = Q.exitS != null ? Q.exitS : h && h.exitS;
        if (ctx.foot && ctx.foot.active) ctx.foot.end("coney");
        if (ctx.town.active) ctx.town.leave("warp");
        if (ctx.state !== "playing") setState("playing");
        const lot = ctx.town.spotOf("midwood", "luluHome", exitS);
        if (!ctx.town.warp({ town: "midwood", exitS, at: { x: lot.x, z: lot.z, h: 0 }, quiet: true })) return false;
        const S = ST(); S.ensure();
        const s = S.ST.list.find(q => q.name === RIDE.stop) || S.ST.list[0];
        const x = s.door.x + Math.sin(s.face) * 1.2, z = s.door.z + Math.cos(s.face) * 1.2;
        const ok = standAt(x, z, s.face, pick(SAY.home));
        ctx.car.place(ORIGIN.x - 900, ORIGIN.z - 900, 0);
        return ok;
    } catch (e) { Q.err = String(e && e.stack || e); console.error("[coney] home", e); return false; } finally { going = false; }
}

// ── the ride: street → card → the car → card → street ──
function board(to, key) {
    if (Q.to) return;
    Q.to = to; Q.key = key; Q.n++;
    if (to === "coney") { Q.exitS = ctx.town.attached ? ctx.town.highwayS : Q.exitS; }
    emit("coney:ride", { to, phase: "on" });
    behind(to === "coney" ? "Q · to Coney Island" : "Q · to Midwood", "Stand clear of the closing doors", async () => {
        const I = ctx.interiors[ROOM];
        try { await I.warm(); } catch (e) { /* the loading path */ }
        I.enter({ to, exit: () => behind(to === "coney" ? "Coney Island" : "Kings Highway", to === "coney" ? "Last stop. Everybody off!" : "Watch your step", () => off(to)) });
        const t0 = performance.now();
        const lift = () => { const r = current(); if ((r && r.ready) || performance.now() - t0 > 20000 || ctx.state !== "interior") cardHide(); else requestAnimationFrame(lift); };
        requestAnimationFrame(lift);
    });
}
async function off(to) {
    let ok = to === "coney" ? await go("station") : await goHome();
    // (never stuck: Coney couldn't be put up → back out at Kings Hwy; the city couldn't → the terminal's doors)
    if (!ok) { console.warn("[coney] the ride's far end failed:", to, Q.err); ok = to === "coney" ? await goHome() : await go("station"); }
    Q.to = null; Q.last = { to, ok };
    cardHide();
    if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
    emit("coney:ride", { to, phase: "off" });
    if (!ok) return;
    if (to === "coney" && ctx.earn && ctx.earn.first) { try { ctx.earn.first("coneyQ", "All the way to the last stop"); } catch (e) { /* */ } }
}

// ── ✋ at Kings Hwy + the terminal ──
let spot = null;
const _w = { x: 0, z: 0 };
function find() {
    spot = null;
    if (!coneyOn() || Q.to || !ctx.foot || !ctx.foot.active || !ctx.foot.pos) return null;
    const P = ctx.foot.pos;
    if (here()) {
        const D = STATION.door, w = toWorld(D.x, D.z + 1.2);
        if (Math.abs(P.x - w.x) > 5 || Math.abs(P.z - w.z) > 3) return null;
        spot = { to: "home", key: "h" + Math.floor(railNow() / 45) };
        _w.x = Math.max(w.x - 4, Math.min(w.x + 4, P.x)); _w.z = w.z;
        return _w;
    }
    if (!ctx.town || !ctx.town.active || ctx.town.id !== "midwood") return null;
    const S = ST();
    if (!S || !S.ensure() || S.ST.riding) return null;
    const s = S.ST.list.find(q => q.name === RIDE.stop);
    if (!s || Math.hypot(s.door.x - P.x, s.door.z - P.z) > 3) return null;
    const q = outbound(s);
    if (!q) return null;
    spot = { to: "coney", key: trainKey(q) };
    return s.door;
}
/** The Q standing in station s that leaves town for Coney Island | null. */
function outbound(s) {
    const S = ST(), q = S.qIn(s, false);
    if (q && !q.to) return q.tr;
    // (both Qs in the station at once: qIn answers with the first)
    for (const tr of S.trains()) if (tr.cfg.local && tr.state === "dwell" && !S.nextStop(tr, s) && Math.abs(tr.z - s.zc) < 1) return tr;
    return null;
}
/** This departure's own name: friends who get on the same train share its car. */
const trainKey = tr => { const R = tr.prof; return "c" + (R ? Math.floor((railNow() + R.off) / R.P) : 0); };

// (on the way from Avenue J / M on that train: one ✋ keeps her on past Kings Hwy)
let was = false;
hook("hud", () => {
    const S = coneyOn() && !Q.to && ST(), r = S && S.ST.riding;
    if (!r) { was = !!input.interactHeld; return; }
    const to = S.ST.list[r.to], now = !!input.interactHeld, tap = !!(input.pressed && input.pressed.interact) || (now && !was);
    was = now;
    if (!to || to.name !== RIDE.stop || S.nextStop(r.tr, to)) return;
    H.prompt(`${glyph("interact")} ${RIDE.stayOn}`);
    if (!tap) return;
    H.prompt("");
    const key = trainKey(r.tr), F = footF();
    if (F && F.script && F.script.abort) { try { F.script.abort("coney"); } catch (e) { /* */ } F.script = null; F.phase = "walk"; }
    board("coney", key);
});
on("boot", () => {
    if (ctx.town && ctx.town.allowState) { ctx.town.allowState("coneyRide"); ctx.town.allowState("interior"); }       // (the card: the town stays up behind it)
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ id: "coneyQ", r: 6, pos: find, label: () => (spot && spot.to === "home" ? RIDE.homeLabel : RIDE.label), act() { if (spot) board(spot.to, spot.key); } });
});

// ── 🚃 the car (1 unit = 1 m; z = along the train, she looks across the aisle toward −x) ─────────────────────
export const ROOM = "coneyQ";
const PLACES = [0.35, -0.5, -1.35, -2.1];      // (the window seats kept for her + the friends on the same train)
const COATS = ["#5D4037", "#1A237E", "#B71C1C", "#37474F", "#33691E", "#6A1B9A"], LIGHT = ["#FFFFFF", "#4FC3F7", "#81C784", "#FF8A65", "#FFF59D", "#B39DDB"];
const W = 1.42, LEN = 7.2, HH = 2.35;
defineInterior({
    id: ROOM, name: "the Q", short: "the Q", emoji: "🚇", title: "THE Q", tagline: "Next stop: the ocean",
    model: "homesKit", models: ["npcMan", "npcWoman", "npcKid"],
    music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
    cam: { fixed: true }, walkSpeed: 1.9, noWalkOut: true, sharedLife: false,
    build, tick, luluPost, dispose,
});
SHARED[ROOM] = () => Q.key || null;
export const CAR = { rt: null };

/** What's outside: two long pictures, painted once a ride — Brooklyn's roofs, then the shore. */
function outside(rt, shore) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
    const g = c.getContext("2d"), dark = night(), R = (() => { let s = shore ? 7 : 3; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const sky = g.createLinearGradient(0, 0, 0, 256);
    const cols = dark ? ["#0B1330", "#1B2A52", "#33406B"] : winter() ? ["#9DB7CC", "#C9D8E2", "#EBE6DA"] : ["#5FB4E8", "#A9DBF5", "#F4EBD3"];
    cols.forEach((h, i) => sky.addColorStop(i / 2, h)); g.fillStyle = sky; g.fillRect(0, 0, 1024, 256);
    const lit = () => (dark ? (R() < 0.45 ? "#FFD98A" : "#1A2340") : "#6E8496");
    if (!shore) {
        for (const [y0, h, n, hs] of [[120, 70, 26, dark ? ["#1B2340", "#222B4C"] : ["#A9B4BC", "#B9BFC2"]], [150, 110, 15, dark ? ["#2A2436", "#33283A", "#262A40"] : ["#B0674C", "#C58A62", "#A7583F", "#D0AE84"]]]) {
            for (let i = 0; i < n; i++) {
                const w = 1024 / n, x = i * w, t = y0 - R() * h * 0.55; g.fillStyle = hs[Math.floor(R() * hs.length)]; g.fillRect(x, t, w + 1, 256 - t);
                if (n < 20) {
                    for (let wy = t + 14; wy < 240; wy += 24) for (let wx = x + 9; wx < x + w - 12; wx += 18) { g.fillStyle = lit(); g.fillRect(wx, wy, 9, 13); }
                    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, t, w, 4);
                    if (R() < 0.45) { const tx = x + w * 0.5; g.fillStyle = dark ? "#1C1720" : "#6B4A36"; g.fillRect(tx - 9, t - 26, 18, 16); g.beginPath(); g.moveTo(tx - 11, t - 26); g.lineTo(tx, t - 36); g.lineTo(tx + 11, t - 26); g.fill(); g.fillRect(tx - 8, t - 10, 2, 10); g.fillRect(tx + 6, t - 10, 2, 10); }
                }
            }
        }
    } else {
        const sea = g.createLinearGradient(0, 118, 0, 200); sea.addColorStop(0, dark ? "#1A2C4E" : winter() ? "#5F8296" : "#2E86B5"); sea.addColorStop(1, dark ? "#24395C" : winter() ? "#86A5B0" : "#4FC3D0");
        g.fillStyle = sea; g.fillRect(0, 118, 1024, 90);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.35})`; g.fillRect(R() * 1024, 124 + R() * 74, 8 + R() * 26, 1.5); }
        g.fillStyle = dark ? "#4B4238" : "#E6D2A4"; g.fillRect(0, 200, 1024, 26);
        g.fillStyle = dark ? "#3A2C22" : "#9A6F4B"; g.fillRect(0, 222, 1024, 34);
        // the wheel + the coaster's hills, standing against the sea
        g.strokeStyle = dark ? "#FFCF6B" : "#E53935"; g.lineWidth = 4; g.beginPath(); g.arc(330, 128, 76, 0, 7); g.stroke();
        g.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(330, 128); g.lineTo(330 + Math.cos(a) * 76, 128 + Math.sin(a) * 76); g.stroke(); }
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillStyle = ["#FDD835", "#1E88E5", "#43A047"][k % 3]; g.fillRect(325 + Math.cos(a) * 76, 126 + Math.sin(a) * 76, 11, 10); }
        g.strokeStyle = dark ? "#FFB3A0" : "#FAFAFA"; g.lineWidth = 5; g.beginPath(); g.moveTo(520, 226); g.bezierCurveTo(580, 226, 590, 70, 650, 70); g.bezierCurveTo(700, 70, 700, 205, 745, 205); g.bezierCurveTo(790, 205, 785, 120, 830, 120); g.bezierCurveTo(870, 120, 880, 226, 940, 226); g.stroke();
        g.lineWidth = 2; for (let x = 560; x < 920; x += 14) { g.beginPath(); g.moveTo(x, 226); g.lineTo(x, x < 650 ? 226 - (x - 560) * 1.6 : x < 745 ? 80 + (x - 650) * 1.3 : x < 830 ? 205 - (x - 745) : 120 + (x - 830) * 1.1); g.stroke(); }
    }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.55, 1);
    return t;
}
function build(rt) {
    rt.root.visible = false;
    const d = rt.data, B = kit(rt), set = rt.set, dark = night();
    Object.assign(d, { t: 0, to: rt.opts.to || "coney", up: false, done: false, said: 0, doze: 0, v: 0 });
    set.hemi.color.set("#FFF6E4"); set.hemi.groundColor.set("#9A948A"); set.hemi.intensity = 1.7; set.sun.intensity = dark ? 0.5 : 1.1; set.sun.position.set(-5, 9, 3);
    // the shell: floor, ceiling, the walls below + above the windows, the pillars between them
    B.box(W * 2 + 0.2, 0.1, LEN * 2, "#5C6166", 0, -0.05, 0); B.box(0.8, 0.012, LEN * 2, "#6F757B", 0, 0.006, 0);
    B.box(W * 2 + 0.2, 0.1, LEN * 2, "#ECEBE6", 0, HH + 0.05, 0);
    for (const s of [-1, 1]) {
        const x = s * (W + 0.05);
        B.box(0.1, 0.98, LEN * 2, "#D9D6CD", x, 0.49, 0); B.box(0.1, HH - 1.86, LEN * 2, "#ECEBE6", x, 1.86 + (HH - 1.86) / 2, 0);
        for (let z = -LEN; z <= LEN + 0.01; z += 1.8) B.box(0.12, 0.9, z % 5.4 === 0 ? 0.5 : 0.22, "#C9CDD0", x, 1.42, z);
        // the benches (a bucket seat each: warm orange + yellow), backs, the panel by each door
        for (let z = -LEN + 0.9; z < LEN - 0.6; z += 0.52) {
            if (Math.abs(((z + LEN) % 4.8) - 4.3) < 0.62) continue;                      // (the doors)
            B.box(0.46, 0.08, 0.48, Math.round(z / 0.52) % 3 ? "#E8842C" : "#F4B62E", s * (W - 0.25), 0.46, z);
            B.box(0.07, 0.42, 0.48, Math.round(z / 0.52) % 3 ? "#D97622" : "#E5A622", s * (W - 0.05), 0.72, z);
        }
        B.box(0.4, 0.42, LEN * 2 - 1, "#7A7F84", s * (W - 0.2), 0.21, 0);
        for (let z = -LEN + 1.2; z < LEN; z += 1.9) B.cyl(0.025, 0.36, "#C62828", s * (W - 0.42), 1.88, z, 6);
        B.box(0.03, 0.03, LEN * 2 - 1, "#D7DBDE", s * (W - 0.42), 1.74, 0);
    }
    for (const z of [-4.6, -1.5, 1.7, 4.8]) B.cyl(0.028, HH, "#DDE1E4", 0, HH / 2, z, 8);
    for (const e of [-1, 1]) { B.box(W * 2 + 0.2, HH, 0.1, "#C9CDD0", 0, HH / 2, e * LEN); B.box(0.8, 1.95, 0.04, "#AEB4B9", 0, 0.98, e * (LEN - 0.06)); B.box(0.42, 0.6, 0.03, "#26333C", 0, 1.5, e * (LEN - 0.09)); }
    B.bake();
    B.sign(["CONEY ISLAND", d.to === "coney" ? "LAST STOP · bring a sweater" : "THIS TRAIN GOES THE OTHER WAY NOW"], 0, 2.12, -LEN + 0.08, 1.7, 0.36, { bg: "#111111", fg: "#FCCC0A", font: 60, emissive: 0.6 });
    // the car cards over the windows (drawn signs, the game's own shops)
    SAY.ads.forEach((a, i) => { const s = i % 2 ? 1 : -1; B.sign(a.lines, s * (W - 0.012), 2.08, -5.2 + Math.floor(i / 2) * 3.4, 1.6, 0.34, { bg: a.bg, fg: a.fg, font: 54, ry: -s * Math.PI / 2 }); });
    // the ceiling's light strips
    for (const s of [-1, 1]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.16, 0.02, LEN * 2 - 0.6)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF8E6" }))); m.position.set(s * 0.62, HH - 0.01, 0); rt.add(m); }
    // outside: a wall of picture each side, the city's + the shore's
    d.tex = [outside(rt, false), outside(rt, true)];
    d.walls = [];
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(44, 8.5)), rt.own(new THREE.MeshBasicMaterial({ map: d.tex[k], transparent: k === 1, opacity: k ? 0 : 1, fog: false })));
        m.position.set(s * (7 - k * 0.05), 2.4, 0); m.rotation.y = -s * Math.PI / 2; m.renderOrder = k; rt.add(m); d.walls.push({ m, k });
    }
    // the riders: a seat each, by the train (friends on it see the same car)
    let h = 0; for (const c of Q.key + d.to) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const seats = [[-1, -4.4], [-1, -3.3], [1, -4.9], [-1, 2.9], [1, 3.4], [-1, 3.9], [1, 5.6], [-1, 5.9], [1, -3.9]];
    d.riders = [];
    seats.forEach(([s, z], i) => {
        const r = ((h >>> (i % 16)) % 97) / 97;
        if (r > 0.86) return;
        if (d.riders.length >= (ctx.gfx && ctx.gfx.tier === "low" ? 4 : 7)) return;
        const key = ["npcMan", "npcWoman", "npcWoman", "npcKid", "npcMan"][(i + (h % 5)) % 5], cs = winter() ? COATS : LIGHT;
        const p = rt.person("rider" + i, key, { x: s * (W - 0.3), z, ry: -s * Math.PI / 2 }, { pose: { sit: true }, faceLulu: false, role: "seat", colors: { Top: cs[(i * 3 + (h % 7)) % cs.length], Bottom: "#263238" } });
        d.riders.push(p.p.obj);
    });
    d.seat = { x: W - 0.3, z: PLACES[0], ry: -Math.PI / 2 };
    rt.lulu.obj.position.set(d.seat.x, 0, d.seat.z); rt.lulu.obj.rotation.y = d.seat.ry; rt.luluPose = { sit: true };
    rt.bounds = { x0: -W + 0.62, x1: W - 0.62, z0: -LEN + 0.5, z1: LEN - 0.5 };
    d.hot = rt.hot({ id: "up", x: d.seat.x, z: d.seat.z, r: 1.3, label: () => (d.up ? "Sit by the window" : d.t > RIDE.dozeAfter ? RIDE.doze : "Stand up"), enabled: () => !d.done,
        action: () => { if (d.up) { d.up = false; rt.luluPose = { sit: true }; } else if (d.t > RIDE.dozeAfter) d.doze = 1; else { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(W - 0.75, 0, d.seat.z); } } });
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }      // (features/alive hangs a wall clock + a fan in a room without one: not in a train)
    rt.askLeave = async () => { await rt.say("Lulu", SAY.moving, { emoji: "🚇" }); };
    rt.updateCamera = (dt, snap) => lens(rt, dt, snap);
    CAR.rt = rt;
}
function tick(rt, dt) {
    const d = rt.data;
    if (!d.riders) return;
    d.t += dt * (d.doze ? 4 : 1);
    // the far end goes up in slices while she rides
    if (!d.ready) {
        try { d.ready = d.to === "coney" ? ctx.town.prebuildFar(TOWN, 4) : (() => { const h = ctx.town.home, s = Q.exitS != null ? Q.exitS : h && h.exitS; return s == null || ctx.town.prebuild("midwood", s, 4); })(); }
        catch (e) { d.ready = true; Q.err = String(e); console.error("[coney] ahead", e); }
    }
    const T = RIDE.time, u = d.t / T, want = d.done ? 0 : u < 0.9 || !d.ready ? 1 : 0.35;
    d.v += (want - d.v) * Math.min(1, dt * 0.7);
    const sx = (d.to === "coney" ? 1 : -1) * dt * d.v * 0.055 * (d.doze ? 2 : 1);
    for (const t of d.tex) t.offset.x = (t.offset.x + sx * (t === d.tex[1] ? 0.35 : 1) + 1) % 1;
    const sh = Math.max(0, Math.min(1, d.to === "coney" ? (u - 0.58) / 0.12 : (0.36 - u) / 0.12));
    for (const w of d.walls) if (w.k) { w.m.material.opacity = sh; w.m.visible = sh > 0.01; }
    // (a friend already on her seat: she slides along to the next free one)
    if (!d.up && (d.shuffle = (d.shuffle || 0.4) - dt) < 0) {
        d.shuffle = 0.5 + Math.random();
        const others = ctx.together && ctx.together.mates ? ctx.together.mates() : [], taken = z => others.some(m => Math.abs(m.z - z) < 0.5 && m.x > 0.5);
        if (taken(d.seat.z) && Math.random() < 0.6) { const f = PLACES.find(z => !taken(z)); if (f != null) { d.seat.z = f; d.hot.z = f; } }
    }
    const L = d.to === "coney" ? SAY.out : SAY.back;
    if (d.said < L.length && u > L[d.said].at && !ctx.dialogOpen) {
        const l = L[d.said++], r = d.riders[(d.said * 3) % Math.max(1, d.riders.length)];
        rt.bubble(l.say, l.who === "rider" && r ? r : rt.lulu.obj, 3);
    }
    if (!d.done && u >= 1 && (d.ready || d.t > T + 45) && !ctx.dialogOpen) { d.done = true; emit("coney:ride", { to: d.to, phase: "stop" }); rt.leave(); }
}
function luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.seat && !d.up) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = d.seat.ry; rt.vel.set(0, 0, 0); } }
function dispose() { CAR.rt = null; }

// ── the lens: sitting, across the aisle on her with the window behind her; standing, down the car behind her ──
const V = new THREE.Vector3(), A = new THREE.Vector3(), AT = new THREE.Vector3();
function lens(rt, dt, snap) {
    const d = rt.data, cam = rt.set.camera, P = rt.lulu.obj.position, tall = cam.aspect < 1, sway = Math.sin(d.t * 2.3) * 0.012 * d.v, lx = input.lookX || 0, ly = input.lookY || 0;
    if (!d.up) { V.set(-W + 0.16, 1.42 + sway, d.seat.z + (tall ? 0.95 : 1.15)); A.set(W - 0.1, (tall ? 1.02 : 1.12) + ly * 0.3, d.seat.z - (tall ? 0.18 : 0.5) + lx * 1.2); }
    else { V.set(P.x * 0.35, 1.78 + sway, Math.min(LEN - 0.3, P.z + 2.6)); A.set(P.x * 0.5 + lx, 1.05 + ly * 0.5, P.z - 2.2); }
    const fov = tall ? 72 : d.up ? 62 : 56, k = snap ? 1 : 1 - Math.exp(-dt * 5);
    cam.position.lerp(V, k); AT.lerp(A, k); if (snap) AT.copy(A);
    cam.lookAt(AT); cam.rotation.z += sway * 0.4;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}

ctx.coney.go = go; ctx.coney.goHome = goHome;
Object.assign(ctx.coney.debug, { Q, CAR, board, find, outbound });
