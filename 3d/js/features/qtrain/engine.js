// features/qtrain/engine.js — 🚇 THE Q PAST THE LAST STATION IN TOWN: one ride engine, each line a small table (ci/qtrain, out of
// ci/coney's ride.js). Two lines so far: Coney Island (features/coney/ride.js, on at KINGS HWY) and Manhattan (./manhattan.js, on at
// AVENUE J).
//   • in Midwood, at the line's own station: while the Q that LEAVES TOWN stands there, ✋. (On that same train from another
//     station: ✋ stay on.) useit/station.js runs the trains in town; nothing of it changes.
//   • the ride is a train car she's really in (a small code-built room on the interiors engine): she sits by the window; she may
//     stand up and walk about, or doze to the last stop. Friends who get on the same train share the car (together/rooms.js ›
//     SHARED: the train's own departure).
//   • the far end is built a few ms a frame during the ride (ctx.town.prebuildFar), Midwood on the way home (prebuild).
//   • free both ways, every day of the year: she can always get home. On foot at both ends; her car stays where she parked it
//     (features/cars' own record).
//
// makeLine(L) → { Q, CAR, board, find, outbound, go, goHome }.  L = {
//   id, room, event            "coney" (also Q.to on the way out; "home" on the way back) · the room's id · the event's name
//   on(), here()               is the line running · is she at its far end now
//   ride: { stop, time, dozeAfter, label, homeLabel, stayOn, doze }
//   say:  { moving, out, back: [{ at, who, say }], arrive, home: [lines], ads, chased? }   (chased: with the law right behind her the
//                              Q isn't a way out — this line instead of the ride)
//   card: { out: [[line, sub] getting on, [line, sub] getting off], back: [the same, home] }
//   room: { short, title, tagline, sign(out) → [lines] }
//   view(rt, d, out) → tick(dt, u, sx)      what's outside: put it in the room; u = 0 … 1 of the ride, sx = the picture's step
//   far:  { town, at(where) → { x, z, h } world, back() → { x, z, r } world | null (the ✋ home, for her place P), away: { x, z } }
//   takesCar?: true            her car can be at the far end too: it's left there when she takes the Q home
//   up?(done), down?(done)     the last steps at the far end, on foot (Manhattan's stairs): done() exactly once
//   first?: [id, line]         ctx.earn.first, once
// }
import * as THREE from "three";
import { ctx, on, emit, hook, registerState, setState, css } from "../../core/ctx.js";
import { defineInterior, current } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { kit } from "../abroad/kit.js";
import { input, glyph } from "../../input.js";
import * as H from "../../hud.js";
import { railNow } from "../town/rail.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const ST = () => ctx.useit && ctx.useit.debug && ctx.useit.debug.station;
export const footF = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
export const night = () => ((ctx.atmos && ctx.atmos.night) || 0) > 0.5;
/** Every line, and the one she's riding now (one at a time). */
export const LINES = [];
const riding = () => LINES.some(l => l.Q.to);
const chased = () => !!((ctx.law && ctx.law.chasing) || (ctx.foot && ctx.foot.chasing));

// ── the card between the street and the car: the doors closing (never a frame of the wrong street) ──
css("qRide", `
#qCard { position: fixed; inset: 0; background: #14181C; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
  opacity: 0; pointer-events: none; transition: opacity .35s; font: 700 26px var(--font, Fredoka, Arial, sans-serif); text-align: center; padding: 0 24px; }
#qCard.on { opacity: 1; pointer-events: auto; }
#qCard svg { width: 84px; height: 84px; }
#qCard small { font-weight: 600; font-size: 16px; opacity: .75; }
body.tv #qCard { font-size: 40px; } body.tv #qCard small { font-size: 24px; }
`);
const card = document.createElement("div");
card.id = "qCard";
document.body.insertBefore(card, document.getElementById("screen"));
function cardShow([line, sub]) {
    card.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FCCC0A"/><path d="M32 15a17 17 0 1 0 0 34 17 17 0 0 0 0-34zm0 7a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm3 13 5-4 9 11-5 4z" fill="#111"/></svg><div>${line}</div><small>${sub || ""}</small>`;
    card.classList.add("on");
}
const cardHide = () => card.classList.remove("on");
const WAIT = { fn: null, t: 0 };
registerState("qRide", { hud: false, touch: false, pausable: false, world: false, driving: false,
    update(dt) { WAIT.t += dt; if (WAIT.fn && WAIT.t > (ctx.TEST ? 0.1 : 0.4)) { const f = WAIT.fn; WAIT.fn = null; Promise.resolve().then(f).catch(e => { for (const l of LINES) if (l.Q.to) l.Q.err = String(e && e.stack || e); console.error("[q] ride", e); }); } } });
function behind(words, fn) { cardShow(words); WAIT.fn = fn; WAIT.t = 0; setState("qRide"); }
on("boot", () => { if (ctx.town && ctx.town.allowState) { ctx.town.allowState("qRide"); ctx.town.allowState("interior"); } });       // (the card: the town stays up behind it)

/** She leaves the street without her car: it stays parked where it is, a borrowed one too. */
function leaveCar() {
    // (features/cars records where hers is FIRST, while it can still tell a borrowed ride from it: foot/teleport.js)
    try { if (ctx.cars && ctx.enabled("cars") && ctx.cars.leaveBehind) ctx.cars.leaveBehind("q"); } catch (e) { console.error("[q] her car", e); }
    try { if (ctx.foot.leaveRide) ctx.foot.leaveRide(); } catch (e) { /* none */ }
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

export function makeLine(L) {
    const Q = { to: null, key: "", exitS: null, n: 0, last: null, err: null }, CAR = { rt: null };
    const log = (what, e) => { Q.err = String(e && e.stack || e); console.error(`[q:${L.id}] ${what}`, e); };
    /** She came by train on purpose: no "find a car to borrow" (Coney's own index.js keeps the park free of it). */
    const quiet = () => { const F = L.takesCar && footF(); if (F && F.goal) F.goal = ""; };
    let going = false;
    /** Put her at the far end on foot (`where`: the line's own named spots) → a promise of true. */
    async function go(where) {
        if (going || !ctx.town) return false;
        going = true;
        try {
            await ctx.town.load(L.far.town);
            const w = L.far.at(where);
            if (ctx.foot && ctx.foot.active) { if (!L.here()) leaveCar(); ctx.foot.end(L.id); }
            if (!L.here()) {
                if (ctx.town.active) { if (ctx.town.attached) Q.exitS = ctx.town.highwayS; ctx.town.leave("warp"); }
                if (ctx.state !== "playing") setState("playing");
                if (!ctx.town.enter({ town: L.far.town, at: { x: w.x, z: w.z, h: w.h || 0 }, speed: 0 })) return false;
            }
            const ok = standAt(w.x, w.z, w.h || 0, pick(L.say.arrive));
            quiet();
            ctx.car.place(L.far.away.x, L.far.away.z, 0);            // (the car she isn't in: far past the city's edge)
            return ok;
        } catch (e) { log("go", e); return false; } finally { going = false; }
    }
    /** Home on the Q: she walks out of the line's station house in Midwood. → a promise of true. */
    async function goHome() {
        if (going) return false;
        going = true;
        try {
            await ctx.town.load("midwood");
            const h = ctx.town.home, exitS = Q.exitS != null ? Q.exitS : h && h.exitS;
            if (ctx.foot && ctx.foot.active) { if (L.takesCar && L.here()) leaveCar(); ctx.foot.end(L.id); }
            if (ctx.town.active) ctx.town.leave("warp");
            if (ctx.state !== "playing") setState("playing");
            const lot = ctx.town.spotOf("midwood", "luluHome", exitS);
            if (!ctx.town.warp({ town: "midwood", exitS, at: { x: lot.x, z: lot.z, h: 0 }, quiet: true })) return false;
            const S = ST(); S.ensure();
            const s = S.ST.list.find(q => q.name === L.ride.stop) || S.ST.list[0];
            const x = s.door.x + Math.sin(s.face) * 1.2, z = s.door.z + Math.cos(s.face) * 1.2;
            const ok = standAt(x, z, s.face, pick(L.say.home));
            quiet();
            ctx.car.place(L.far.away.x, L.far.away.z, 0);
            return ok;
        } catch (e) { log("home", e); return false; } finally { going = false; }
    }

    // ── the ride: street → card → the car → card → street ──
    function board(to, key) {
        if (riding()) return;
        const out = to !== "home", W = out ? L.card.out : L.card.back;
        Q.to = to; Q.key = key; Q.n++;
        if (out) { Q.exitS = ctx.town.attached ? ctx.town.highwayS : Q.exitS; }
        emit(L.event, { to, phase: "on" });
        behind(W[0], async () => {
            const I = ctx.interiors[L.room.id];
            try { await I.warm(); } catch (e) { /* the loading path */ }
            I.enter({ to, exit: () => { if (Q.to) behind(W[1], () => off(to)); } });
            const t0 = performance.now();
            const lift = () => { const r = current(); if ((r && r.ready) || performance.now() - t0 > 20000 || ctx.state !== "interior") cardHide(); else requestAnimationFrame(lift); };
            requestAnimationFrame(lift);
        });
    }
    async function off(to) {
        const out = to !== "home";
        const n = Q.n;
        let ok = out ? await go() : await goHome(), at = to;
        if (!Q.to || Q.n !== n) return;                       // (a new day began meanwhile)
        // (never stuck: the far end couldn't be put up → back out at the station in Midwood; the city couldn't → the far end again)
        if (!ok) { console.warn(`[q:${L.id}] the ride's far end failed:`, to, Q.err); at = out ? "home" : L.id; ok = out ? await goHome() : await go(); }
        Q.to = null; Q.last = { to, ok };
        if (ok && at !== "home" && L.up) { try { L.up(); } catch (e) { log("up", e); } }
        cardHide();
        if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
        emit(L.event, { to, phase: "off" });
        if (!ok) return;
        if (at === L.id && out && L.first && ctx.earn && ctx.earn.first) { try { ctx.earn.first(L.first[0], L.first[1]); } catch (e) { /* */ } }
    }

    // ── ✋ at the station in Midwood + at the far end ──
    /** With the law right behind her the doors don't close (L.say.chased) → true when she isn't let on. */
    function refused() {
        if (!L.say.chased || !chased()) return false;
        const F = footF();
        if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, L.say.chased, 2.8);
        emit(L.event, { to: null, phase: "refused" });
        return true;
    }
    let spot = null;
    function find() {
        spot = null;
        if (!L.on() || riding() || !ctx.foot || !ctx.foot.active || !ctx.foot.pos) return null;
        const P = ctx.foot.pos;
        if (L.here()) {
            const w = L.far.back(P);
            if (w) spot = { to: "home", key: "h" + Math.floor(railNow() / 45) };
            return w;
        }
        if (!ctx.town || !ctx.town.active || ctx.town.id !== "midwood") return null;
        const S = ST();
        if (!S || !S.ensure() || S.ST.riding) return null;
        const s = S.ST.list.find(q => q.name === L.ride.stop);
        if (!s || Math.hypot(s.door.x - P.x, s.door.z - P.z) > 3) return null;
        const q = outbound(s);
        if (!q) return null;
        spot = { to: L.id, key: trainKey(q) };
        return s.door;
    }
    /** The Q standing in station s that leaves town from there | null. */
    function outbound(s) {
        const S = ST(), q = S.qIn(s, false);
        if (q && !q.to) return q.tr;
        // (both Qs in the station at once: qIn answers with the first)
        for (const tr of S.trains()) if (tr.cfg.local && tr.state === "dwell" && !S.nextStop(tr, s) && Math.abs(tr.z - s.zc) < 1) return tr;
        return null;
    }
    /** This departure's own name: friends who get on the same train share its car. */
    const trainKey = tr => { const R = tr.prof; return L.id[0] + (R ? Math.floor((railNow() + R.off) / R.P) : 0); };
    function act() {
        if (!spot || refused()) return;
        const { to, key } = spot;
        if (to === "home" && L.down) L.down(() => board(to, key));
        else board(to, key);
    }

    // (on the way there from another station on that train: one ✋ keeps her on past the last one in town)
    let was = false;
    hook("hud", () => {
        const S = L.on() && !riding() && ST(), r = S && S.ST.riding;
        if (!r) { was = !!input.interactHeld; return; }
        const to = S.ST.list[r.to], now = !!input.interactHeld, tap = !!(input.pressed && input.pressed.interact) || (now && !was);
        was = now;
        if (!to || to.name !== L.ride.stop || S.nextStop(r.tr, to)) return;
        H.prompt(`${glyph("interact")} ${L.ride.stayOn}`);
        if (!tap || refused()) return;
        H.prompt("");
        const key = trainKey(r.tr), F = footF();
        if (F && F.script && F.script.abort) { try { F.script.abort(L.id); } catch (e) { /* */ } F.script = null; F.phase = "walk"; }
        board(L.id, key);
    });
    on("boot", () => {
        if (!ctx.foot || !ctx.foot.addSpot) return;
        ctx.foot.addSpot({ id: L.room.id, r: 6, pos: find, label: () => (spot && spot.to === "home" ? L.ride.homeLabel : L.ride.label), act });
    });

    // (the title, a new day: a ride broken off is over — the next train runs as ever)
    const reset = () => { if (!Q.to) return; Q.to = null; WAIT.fn = null; cardHide(); };
    on("title", reset); on("run:start", reset);

    carRoom(L, Q, CAR);
    const line = { L, Q, CAR, board, find, outbound, go, goHome };
    LINES.push(line);
    return line;
}

// ── 🚃 the car (1 unit = 1 m; z = along the train, she looks across the aisle toward −x) ─────────────────────
const PLACES = [0.35, -0.5, -1.35, -2.1];      // (the window seats kept for her + the friends on the same train)
const COATS = ["#5D4037", "#1A237E", "#B71C1C", "#37474F", "#33691E", "#6A1B9A"], LIGHT = ["#FFFFFF", "#4FC3F7", "#81C784", "#FF8A65", "#FFF59D", "#B39DDB"];
const W = 1.42, LEN = 7.2, HH = 2.35;
const winter = () => { const m = (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth(); return m >= 10 || m <= 2; };
function carRoom(L, Q, CAR) {
    const cold = L.winter || winter, dim = L.night || night;
    function build(rt) {
        rt.root.visible = false;
        const d = rt.data, B = kit(rt), set = rt.set, dark = dim(), to = rt.opts.to || L.id, out = to !== "home";
        Object.assign(d, { t: 0, to, up: false, done: false, said: 0, doze: 0, v: 0 });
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
                B.box(0.46, 0.08, 0.48, Math.round(z / 0.52) % 3 ? "#E8842C" : "#F4B62E", s * (W - 0.25), 0.4, z);
                B.box(0.07, 0.42, 0.48, Math.round(z / 0.52) % 3 ? "#D97622" : "#E5A622", s * (W - 0.05), 0.68, z);
            }
            B.box(0.4, 0.36, LEN * 2 - 1, "#7A7F84", s * (W - 0.2), 0.18, 0);
            for (let z = -LEN + 1.2; z < LEN; z += 1.9) B.cyl(0.025, 0.36, "#C62828", s * (W - 0.42), 1.88, z, 6);
            B.box(0.03, 0.03, LEN * 2 - 1, "#D7DBDE", s * (W - 0.42), 1.74, 0);
        }
        for (const z of [-4.6, -1.5, 1.7, 4.8]) B.cyl(0.028, HH, "#DDE1E4", 0, HH / 2, z, 8);
        for (const e of [-1, 1]) { B.box(W * 2 + 0.2, HH, 0.1, "#C9CDD0", 0, HH / 2, e * LEN); B.box(0.8, 1.95, 0.04, "#AEB4B9", 0, 0.98, e * (LEN - 0.06)); B.box(0.42, 0.6, 0.03, "#26333C", 0, 1.5, e * (LEN - 0.09)); }
        B.bake();
        B.sign(L.room.sign(out), 0, 2.12, -LEN + 0.08, 1.7, 0.36, { bg: "#111111", fg: "#FCCC0A", font: 60, emissive: 0.6 });
        // the car cards over the windows (drawn signs, the game's own shops)
        L.say.ads.forEach((a, i) => { const s = i % 2 ? 1 : -1; B.sign(a.lines, s * (W - 0.012), 2.08, -5.2 + Math.floor(i / 2) * 3.4, 1.6, 0.34, { bg: a.bg, fg: a.fg, font: 54, ry: -s * Math.PI / 2 }); });
        // the ceiling's light strips
        for (const s of [-1, 1]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.16, 0.02, LEN * 2 - 0.6)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF8E6" }))); m.position.set(s * 0.62, HH - 0.01, 0); rt.add(m); }
        // outside
        d.view = L.view(rt, { out, dark, cold: cold(), day: set.sun.intensity });
        // the riders: a seat each, by the train (friends on it see the same car)
        let h = 0; for (const c of Q.key + d.to) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        const seats = [[-1, -4.4], [-1, -3.3], [1, -4.9], [-1, 2.9], [1, 3.4], [-1, 3.9], [1, 5.6], [-1, 5.9], [1, -3.9]];
        d.riders = [];
        seats.forEach(([s, z], i) => {
            const r = ((h >>> (i % 16)) % 97) / 97;
            if (r > 0.86) return;
            if (d.riders.length >= (ctx.gfx && ctx.gfx.tier === "low" ? 4 : 7)) return;
            const key = ["npcMan", "npcWoman", "npcWoman", "npcKid", "npcMan"][(i + (h % 5)) % 5], cs = cold() ? COATS : LIGHT;
            const p = rt.person("rider" + i, key, { x: s * (W - 0.3), z, ry: -s * Math.PI / 2 }, { pose: { sit: true }, faceLulu: false, role: "seat", colors: { Top: cs[(i * 3 + (h % 7)) % cs.length], Bottom: "#263238" } });
            d.riders.push(p.p.obj);
        });
        d.seat = { x: W - 0.36, z: PLACES[0], ry: -Math.PI / 2 };
        rt.lulu.obj.position.set(d.seat.x, 0, d.seat.z); rt.lulu.obj.rotation.y = d.seat.ry; rt.luluPose = { sit: true };
        rt.bounds = { x0: -W + 0.62, x1: W - 0.62, z0: -LEN + 0.5, z1: LEN - 0.5 };
        d.hot = rt.hot({ id: "up", x: d.seat.x, z: d.seat.z, r: 1.3, label: () => (d.up ? "Sit by the window" : d.t > L.ride.dozeAfter ? L.ride.doze : "Stand up"), enabled: () => !d.done,
            action: () => { if (d.up) { d.up = false; rt.luluPose = { sit: true }; } else if (d.t > L.ride.dozeAfter) d.doze = 1; else { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(W - 0.75, 0, d.seat.z); } } });
        { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }      // (features/alive hangs a wall clock + a fan in a room without one: not in a train)
        rt.askLeave = async () => { await rt.say("Lulu", L.say.moving, { emoji: "🚇" }); };
        rt.updateCamera = (dt, snap) => lens(rt, dt, snap);
        CAR.rt = rt;
    }
    function tick(rt, dt) {
        const d = rt.data;
        if (!d.riders) return;
        const out = d.to !== "home";
        d.t += dt * (d.doze ? 4 : 1);
        // the far end goes up in slices while she rides
        if (!d.ready) {
            try { d.ready = out ? ctx.town.prebuildFar(L.far.town, 4) : (() => { const h = ctx.town.home, s = Q.exitS != null ? Q.exitS : h && h.exitS; return s == null || ctx.town.prebuild("midwood", s, 4); })(); }
            catch (e) { d.ready = true; Q.err = String(e); console.error("[q] ahead", e); }
        }
        const T = L.ride.time, u = d.t / T, want = d.done ? 0 : u < 0.9 || !d.ready ? 1 : 0.35;
        d.v += (want - d.v) * Math.min(1, dt * 0.7);
        d.view(dt, u, (out ? 1 : -1) * dt * d.v * (d.doze ? 2 : 1), d.v);
        // (a friend already on her seat: she slides along to the next free one)
        if (!d.up && (d.shuffle = (d.shuffle || 0.4) - dt) < 0) {
            d.shuffle = 0.5 + Math.random();
            const others = ctx.together && ctx.together.mates ? ctx.together.mates() : [], taken = z => others.some(m => Math.abs(m.z - z) < 0.5 && m.x > 0.5);
            if (taken(d.seat.z) && Math.random() < 0.6) { const f = PLACES.find(z => !taken(z)); if (f != null) { d.seat.z = f; d.hot.z = f; } }
        }
        const lines = out ? L.say.out : L.say.back;
        if (d.said < lines.length && u > lines[d.said].at && !ctx.dialogOpen) {
            const l = lines[d.said++], r = d.riders[(d.said * 3) % Math.max(1, d.riders.length)];
            rt.bubble(l.say, l.who === "rider" && r ? r : rt.lulu.obj, 3);
        }
        if (!d.done && u >= 1 && (d.ready || d.t > T + 45) && !ctx.dialogOpen) { d.done = true; emit(L.event, { to: d.to, phase: "stop" }); rt.leave(); }
    }
    function luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.seat && !d.up) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = d.seat.ry; rt.vel.set(0, 0, 0); } }
    defineInterior({
        id: L.room.id, name: "the Q", short: "the Q", emoji: "🚇", title: "THE Q", tagline: L.room.tagline,
        model: "homesKit", models: ["npcMan", "npcWoman", "npcKid"],
        music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
        cam: { fixed: true }, walkSpeed: 1.9, noWalkOut: true, sharedLife: false,
        build, tick, luluPost, dispose() { CAR.rt = null; },
    });
    SHARED[L.room.id] = () => Q.key || null;
}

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
