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
// A line runs Midwood (0) → its first stop (1) → maybe a second (2) …: every ride is ONE LEG, to the next stop either way; in the car she
// can stay on past it (✋ near the end of the leg) as long as the line goes on. At a stop with a train each way the ✋ asks which.
//
// makeLine(L) → { L, Q, CAR, board, find, outbound, go, goHome }.  L = {
//   id, event                  "coney" · the event's name ({ to: stop id | "home", phase })
//   on(), here()               is the line running · is she in its far town now
//   ride: { stop, time, dozeAfter, label, homeLabel, stayOn, doze }      Midwood's station; the first leg's seconds; the labels
//   say:  { moving, out, back: [{ at, who: "lulu" | "rider" (a grown-up one), say }] (the first leg, each way), arrive, home: [lines], ads, chased? }
//                              (chased: with the law right behind her the Q isn't a way out — this line instead of the ride)
//   card: { out: [line, sub], back: [line, sub], home: [line, sub] }     getting on, each way · getting off in Midwood
//   room: { id, tagline, sign(out, stop) → [lines] }
//   view(rt, { out, dark, cold, day }) → tick(dt, s, sx)     what's outside: put it in the room; s = where the train is (0 = Midwood,
//                              1 = the first stop, 1.5 = half way to the second …), sx = the picture's step
//   town, away: { x, z }       the far town's id · where the car she isn't in is put
//   stops: [{ id, name, card: [line, sub],                    the stops past Midwood, in order; the first one's id is the line's
//             at(where) → { x, z, h } world, near(P) → { x, z } world | null     where she stands · the ✋, for her place P
//             time?, out?, back?       the leg from the stop before it: seconds, its lines each way (not for the first)
//             up?(done), down?(done)   the last steps on foot (a subway entrance's stairs): done() exactly once
//   }]
//   takesCar?: true            her car can be in the far town too: it's left there when she takes the Q
//   first?: [id, line]         ctx.earn.first, once
// }
import { worldAhead } from "../interiors/worldkit.js";
import * as THREE from "three";
import { ctx, on, emit, hook, registerState, setState, css } from "../../core/ctx.js";
import { defineInterior, current } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { kit } from "../abroad/kit.js";
import { input, glyph } from "../../input.js";
import { choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { railNow, railRun } from "../town/rail.js";
import { SWITCH as SUBWAY } from "../subway/data.js";
import { shell, crowd, cards, part, lens as carLens, hold } from "../subway/car.js";
import { stage } from "../subway/acts.js";
import { held, marketLine } from "../subway/moments.js";
import { NEXTCAR } from "../subway/acts-data.js";
import { holy } from "../subway/fare.js";
import { hourNow } from "../../core/daytime.js";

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
    update(dt) { WAIT.t += dt; if (WAIT.fn && WAIT.t > (ctx.TEST ? 0.1 : 0.4)) { const f = WAIT.fn; WAIT.fn = null; Promise.resolve().then(f).catch(e => { for (const l of LINES) if (l.Q.to) l.Q.err = String(e && e.stack || e); console.error("[q] ride", e); }); } },
    exit() { if (WAIT.fn) { WAIT.fn = null; cardHide(); } } });      // (taken out of it before the doors opened: abroad/kit.js)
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
    const stopNo = id => (id === "home" ? 0 : L.stops.findIndex(q => q.id === id) + 1), stopOf = id => L.stops[Math.max(0, stopNo(id) - 1)], idOf = k => (k ? L.stops[k - 1].id : "home");
    const Q = { to: null, from: null, key: "", exitS: null, n: 0, last: null, err: null }, CAR = { rt: null };
    const log = (what, e) => { Q.err = String(e && e.stack || e); console.error(`[q:${L.id}] ${what}`, e); };
    /** She came by train on purpose: no "find a car to borrow" (Coney's own index.js keeps the park free of it). */
    const quiet = () => { const F = L.takesCar && footF(); if (F && F.goal) F.goal = ""; };
    let going = false;
    /** Put her at a stop of the line on foot (`where`: that stop's own named spots; default: the first stop) → a promise of true. */
    async function go(where, stop = L.id) {
        if (going || !ctx.town) return false;
        going = true;
        try {
            await ctx.town.load(L.town);
            const w = stopOf(stop).at(where);
            if (ctx.foot && ctx.foot.active) { if (!L.here() || L.takesCar) leaveCar(); ctx.foot.end(L.id); }
            if (!L.here()) {
                if (ctx.town.active) { if (ctx.town.attached) Q.exitS = ctx.town.highwayS; ctx.town.leave("warp"); }
                if (ctx.state !== "playing") setState("playing");
                if (!ctx.town.enter({ town: L.town, at: { x: w.x, z: w.z, h: w.h || 0 }, speed: 0 })) return false;
            }
            const ok = standAt(w.x, w.z, w.h || 0, ctx.arrivals && ctx.arrivals.takes(stop) ? null : pick(L.say.arrive));      // (features/arrivals has the word there)
            quiet();
            ctx.car.place(L.away.x, L.away.z, 0);            // (the car she isn't in: far past the city's edge)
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
            ctx.car.place(L.away.x, L.away.z, 0);
            return ok;
        } catch (e) { log("home", e); return false; } finally { going = false; }
    }

    // ── the ride: street → card → the car → card → street ──
    /** Get on for stop `to` (its id | "home") at `from` (default: Midwood on the way out, the first stop on the way home). */
    function board(to, key, from = to === "home" ? L.id : "home") {
        if (riding()) return;
        const out = stopNo(to) > stopNo(from);
        Q.to = to; Q.from = from; Q.key = key; Q.car = 0; Q.n++;
        if (from === "home") { Q.exitS = ctx.town.attached ? ctx.town.highwayS : Q.exitS; }
        emit(L.event, { to, phase: "on" });
        aboard(out ? L.card.out : L.card.back);
    }
    /** Into the car (from the street, or from the car before: `keep` = where that one was on its way). */
    function aboard(words, keep = null) {
        behind(words, async () => {
            const I = ctx.interiors[L.room.id];
            try { await I.warm(); } catch (e) { /* the loading path */ }
            // (Q.to: she may have stayed on past the stop she got on for)
            I.enter({ to: Q.to, from: Q.from, keep, exit: () => { if (Q.to && Q.hop) { const k = Q.hop; Q.hop = null; aboard(NEXTCAR.card, k); } else if (Q.to) behind(Q.to === "home" ? L.card.home : stopOf(Q.to).card, () => off(Q.to)); } });
            const t0 = performance.now();
            const lift = () => { const r = current(); if ((r && r.ready) || performance.now() - t0 > 20000 || ctx.state !== "interior") cardHide(); else requestAnimationFrame(lift); };
            requestAnimationFrame(lift);
        });
    }
    const land = id => (id === "home" ? goHome() : go(undefined, id));
    async function off(to) {
        const n = Q.n, from = Q.from;
        let ok = await land(to), at = to;
        if (!Q.to || Q.n !== n) return;                       // (a new day began meanwhile)
        // (never stuck: that stop couldn't be put up → back out at the one she came from)
        if (!ok) { console.warn(`[q:${L.id}] the ride's far end failed:`, to, Q.err); at = from; ok = await land(from); }
        Q.to = Q.from = null; Q.last = { to, ok };
        const s = at === "home" ? null : stopOf(at);
        if (ok && s && s.up) { try { s.up(); } catch (e) { log("up", e); } }
        cardHide();
        if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
        emit(L.event, { to, phase: "off" });
        if (ok && s && at === to && L.first && ctx.earn && ctx.earn.first) { try { ctx.earn.first(L.first[0], L.first[1]); } catch (e) { /* */ } }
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
            for (let k = 1; k <= L.stops.length; k++) {
                const w = L.stops[k - 1].near(P);
                if (!w) continue;
                // (a train each way, while the line goes on past here)
                spot = { from: idOf(k), to: [idOf(k - 1)].concat(k < L.stops.length ? [idOf(k + 1)] : []), key: "h" + Math.floor(railNow() / 45) };
                // (🚉 a station she can go into, features/subway/far.js: the trains here have times too — `now`: the ways one stands for)
                const far = station(L.stops[k - 1]);
                if (far) { spot.now = spot.to.filter(id => far.standing(spot.from, stopNo(id) > k ? 1 : -1)); if (!spot.now.length) far.warm(); }
                return w;
            }
            return null;
        }
        if (!ctx.town || !ctx.town.active || ctx.town.id !== "midwood") return null;
        const S = ST();
        if (!S || !S.ensure() || S.ST.riding) return null;
        const s = S.ST.list.find(q => q.name === L.ride.stop);
        if (!s || Math.hypot(s.door.x - P.x, s.door.z - P.z) > 3) return null;
        const q = outbound(s);
        if (!q) return null;
        spot = { from: "home", to: [L.id], key: trainKey(q) };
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
    const trainKey = tr => L.id[0] + railRun(tr, railNow());
    const nameOf = id => (id === "home" ? "BROOKLYN" : stopOf(id).name);
    const station = s => { const f = ctx.subway && ctx.subway.far; return f && f.has(s) ? f : null; };
    const label = () => (!spot ? "" : spot.now && !spot.now.length ? "🚇 GO INTO THE STATION" : spot.from === "home" ? L.ride.label : spot.to.length > 1 ? "🚇 RIDE THE Q" : spot.to[0] === "home" ? L.ride.homeLabel : "🚇 RIDE THE Q → " + nameOf(spot.to[0]));
    async function act() {
        if (!spot || refused()) return;
        const { from, to: ways, now } = spot, s = from === "home" ? null : stopOf(from), far = now && station(s);
        let to = ways[0], key = spot.key;
        const goIn = () => { const f = () => Promise.resolve().then(() => { if (ctx.state === "footRun" && !riding()) far.enter(from); }); if (s.down) s.down(f); else f(); };
        if (far && !now.length) return goIn();
        if (ways.length > 1) {
            const i = await choose("The Q", "Which way?", ways.map(id => "To " + nameOf(id)).concat(far ? "Into the station" : [], "Not now"), { emoji: "🚇" });
            if (!(i >= 0 && i < ways.length + (far ? 1 : 0)) || ctx.state !== "footRun" || riding()) return;
            // (no train that way right now: she waits for it inside)
            if (i === ways.length || (far && !far.standing(from, stopNo(ways[i]) > stopNo(from) ? 1 : -1))) return goIn();
            to = ways[i];
        }
        if (far) key = far.key(from, stopNo(to) > stopNo(from) ? 1 : -1);
        if (s && s.down) s.down(() => board(to, key, from));
        else board(to, key, from);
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
        ctx.foot.addSpot({ id: L.room.id, r: 6, pos: find, label, act });
    });

    // (the title, a new day: a ride broken off is over — the next train runs as ever)
    const reset = () => { if (!Q.to) return; Q.to = Q.from = null; WAIT.fn = null; cardHide(); };
    on("title", reset); on("run:start", reset);

    carRoom(L, Q, CAR, { stopNo, stopOf, idOf });
    const line = { L, Q, CAR, board, find, outbound, go, goHome };
    LINES.push(line);
    return line;
}

// ── 🚃 the car (1 unit = 1 m; z = along the train, she looks across the aisle toward −x) ─────────────────────
const PLACES = [0.35, -0.5, -1.35, -2.1];      // (the window seats kept for her + the friends on the same train)
const COATS = ["#5D4037", "#1A237E", "#B71C1C", "#37474F", "#33691E", "#6A1B9A"], LIGHT = ["#FFFFFF", "#4FC3F7", "#81C784", "#FF8A65", "#FFF59D", "#B39DDB"];
const W = 1.42, LEN = 7.2, HH = 2.35;
const winter = () => { const m = (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth(); return m >= 10 || m <= 2; };
function carRoom(L, Q, CAR, { stopNo, stopOf, idOf }) {
    const cold = L.winter || winter, dim = L.night || night;
    function build(rt) {
        rt.root.visible = false;
        const d = rt.data, B = kit(rt), set = rt.set, dark = dim(), to = rt.opts.to || L.id, from = rt.opts.from || (to === "home" ? L.id : "home"), out = stopNo(to) > stopNo(from);
        Object.assign(d, { t: 0, to, from, out, stay: false, up: false, done: false, said: 0, doze: 0, v: 0 });
        set.hemi.color.set("#FFF6E4"); set.hemi.groundColor.set("#9A948A"); set.hemi.intensity = 1.7; set.sun.intensity = dark ? 0.5 : 1.1; set.sun.position.set(-5, 9, 3);
        // (one car, one look, on every ride: features/subway/car.js; `?subway=0` = the first one, below)
        d.car = SUBWAY.on ? shell(rt, { ads: cards(Q.key, L.say.ads), dark, strip: ["MIDWOOD"].concat(L.stops.map(q => q.name.split(" · ")[0]))[out ? "slice" : "reverse"]() }) : null;
        if (!d.car) {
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
        B.sign(L.room.sign(out, out ? L.stops[L.stops.length - 1] : null), 0, 2.12, -LEN + 0.08, 1.7, 0.36, { bg: "#111111", fg: "#FCCC0A", font: 60, emissive: 0.6 });
        // the car cards over the windows (drawn signs, the game's own shops)
        L.say.ads.forEach((a, i) => { const s = i % 2 ? 1 : -1; B.sign(a.lines, s * (W - 0.012), 2.08, -5.2 + Math.floor(i / 2) * 3.4, 1.6, 0.34, { bg: a.bg, fg: a.fg, font: 54, ry: -s * Math.PI / 2 }); });
        // the ceiling's light strips
        for (const s of [-1, 1]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.16, 0.02, LEN * 2 - 0.6)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF8E6" }))); m.position.set(s * 0.62, HH - 0.01, 0); rt.add(m); }
        }
        // outside
        d.view = L.view(rt, { out, dark, cold: cold(), day: set.sun.intensity });
        if (d.car) { const car = Q.car ? "c" + Q.car : "", G = d.stage = stage(rt, d, { key: Q.key + car, hour: hourNow(), holy: holy(), u: () => d.t / (d.time || 1), next: () => { Q.car++; Q.hop = { t: d.t, said: d.said, ready: d.ready }; rt.leave(); } });
            G.stand = () => { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(W - 0.75, 0, d.seat.z); }; G.sit = () => { d.up = false; rt.luluPose = { sit: true }; };
            const all = crowd(rt, { seed: Q.key + d.to + car, hour: hourNow(), cold: cold(), clear: G.clear, fill: G.act && G.act.fill }); d.riders = all.map(q => q.p.obj); d.talker = d.riders[0] || null; if (G.build) G.build(); }
        else {
        // the riders: a seat each, by the train (friends on it see the same car)
        let h = 0; for (const c of Q.key + d.to) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        const seats = [[1, -3.9], [-1, -4.4], [-1, -3.3], [1, -4.9], [-1, 2.9], [1, 3.4], [-1, 3.9], [1, 5.6], [-1, 5.9]], TALK = 0;
        d.riders = []; d.talker = null;            // (the rider who talks: always a grown-up, on the seat the picture shows)
        seats.forEach(([s, z], i) => {
            const r = ((h >>> (i % 16)) % 97) / 97;
            if (r > 0.86 && i !== TALK) return;
            if (d.riders.length >= (ctx.gfx && ctx.gfx.tier === "low" ? 4 : 7)) return;
            const key = i === TALK ? (h % 2 ? "npcMan" : "npcWoman") : ["npcMan", "npcWoman", "npcWoman", "npcKid", "npcMan"][(i + (h % 5)) % 5], cs = cold() ? COATS : LIGHT;
            const p = rt.person("rider" + i, key, { x: s * (W - 0.3), z, ry: -s * Math.PI / 2 }, { pose: { sit: true }, faceLulu: false, role: "seat", colors: { Top: cs[(i * 3 + (h % 7)) % cs.length], Bottom: "#263238" } });
            d.riders.push(p.p.obj); if (i === TALK) d.talker = p.p.obj;
        });
        }
        d.seat = { x: W - 0.36, z: PLACES[0], ry: -Math.PI / 2 };
        rt.lulu.obj.position.set(d.seat.x, 0, d.seat.z); rt.lulu.obj.rotation.y = d.seat.ry; rt.luluPose = { sit: true };
        rt.bounds = { x0: -W + 0.62, x1: W - 0.62, z0: -LEN + 0.5, z1: LEN - 0.5 };
        // (near the end of a leg, while the line goes on: one ✋ keeps her on past the next stop — a second press takes it back)
        d.on = () => { const k = stopNo(d.to) + (d.out ? 1 : -1); return k >= 0 && k <= L.stops.length && d.to !== "home" ? idOf(k) : null; };
        d.offer = () => !d.done && d.t / d.time > 0.6 && !!d.on();
        d.hot = rt.hot({ id: "up", x: d.seat.x, z: d.seat.z, r: 1.3, label: () => (d.offer() ? (d.stay ? "Get off at " + stopOf(d.to).name : "STAY ON → " + (d.on() === "home" ? "BROOKLYN" : stopOf(d.on()).name)) : d.up ? "Sit by the window" : d.t > L.ride.dozeAfter ? L.ride.doze : "Stand up"), enabled: () => !d.done && !(d.stage && d.stage.open() && !d.up),
            action: () => { if (d.offer()) d.stay = !d.stay; else if (d.up) { d.up = false; rt.luluPose = { sit: true }; } else if (d.t > L.ride.dozeAfter) d.doze = 1; else { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(W - 0.75, 0, d.seat.z); } } });
        { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }      // (features/alive hangs a wall clock + a fan in a room without one: not in a train)
        rt.askLeave = async () => { await rt.say("Lulu", L.say.moving, { emoji: "🚇" }); };
        rt.updateCamera = (dt, snap) => (d.car ? carLens(rt, d, dt, snap) : lens(rt, dt, snap));
        leg(d); CAR.rt = rt;
        { const k = rt.opts.keep; if (k) { d.t = k.t; d.said = k.said; d.ready = k.ready; d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(0, 0, LEN - 1.5); rt.lulu.obj.rotation.y = Math.PI; rt.timers.push({ once: true, t: 0.7, gate: false, fn: () => rt.bubble(pick(NEXTCAR.say), rt.lulu.obj, 2.4) }); } }
    }
    /** This leg's length and lines (the first one's are the line's own). */
    function leg(d) {
        const k = Math.max(stopNo(d.from), stopNo(d.to)), s = L.stops[k - 1];
        d.time = k === 1 ? L.ride.time : s.time || L.ride.time; d.lines = (k === 1 ? (d.out ? L.say.out : L.say.back) : d.out ? s.out : s.back) || [];
        d.t = 0; d.said = 0; d.ready = false; d.stay = false;
    }
    function tick(rt, dt) {
        const d = rt.data;
        if (!d.riders) return;
        const out = d.out;
        d.t += dt * (d.doze ? 4 : 1);
        // the far end goes up in slices while she rides
        if (!d.ready) {
            if (d.to !== "home") worldAhead(L.town);          // (its shaders too, one every other frame: interiors/worldkit.js)
            try { d.ready = d.to !== "home" ? ctx.town.prebuildFar(L.town, 4) : (() => { const h = ctx.town.home, s = Q.exitS != null ? Q.exitS : h && h.exitS; return s == null || ctx.town.prebuild("midwood", s, 4); })(); }
            catch (e) { d.ready = true; Q.err = String(e); console.error("[q] ahead", e); }
        }
        const T = d.time, u = d.t / T, a = stopNo(d.from), want = d.done ? 0 : u < 0.9 || !d.ready ? 1 : 0.35;
        d.v += (want - d.v) * Math.min(1, dt * 0.7);
        d.view(dt, a + (stopNo(d.to) - a) * Math.min(1, u), (out ? 1 : -1) * dt * d.v * (d.doze ? 2 : 1), d.v);
        // (a friend already on her seat: she slides along to the next free one)
        if (!d.up && (d.shuffle = (d.shuffle || 0.4) - dt) < 0) {
            d.shuffle = 0.5 + Math.random();
            const others = ctx.together && ctx.together.mates ? ctx.together.mates() : [], taken = z => others.some(m => Math.abs(m.z - z) < 0.5 && m.x > 0.5);
            if (taken(d.seat.z) && Math.random() < 0.6) { const f = PLACES.find(z => !taken(z)); if (f != null) { d.seat.z = f; d.hot.z = f; } }
        }
        if (d.car) {
            const n = L.stops.length, i = k => (out ? k : n - k); d.car.stripAt(i(stopNo(d.to)), d.done);
            // (the stick stands her up, as in town)
            if (!d.up && !d.done && !d.doze && !ctx.dialogOpen && d.t > 0.8 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5) { d.up = true; rt.luluPose = null; rt.lulu.obj.position.set(W - 0.75, 0, d.seat.z); }
        }
        const lines = d.lines, busy = d.stage && d.stage.busy; if (d.stage) d.stage.tick(dt);
        { const at = d.offer() && d.up ? rt.lulu.obj.position : d.seat; d.hot.x = at.x; d.hot.z = at.z; }
        if (d.said < lines.length && u > lines[d.said].at && d.stage && d.stage.act) d.said++;           // (somebody else has the floor)
        else if (d.said < lines.length && u > lines[d.said].at && !ctx.dialogOpen) {
            const l = lines[d.said++];
            // (Gelt Street's people at rush hour have one subject)
            const mk = l.who === "rider" && L.id === "manhattan" && part(hourNow()) === "rush" ? marketLine() : "";
            rt.bubble(mk || l.say, l.who === "rider" && d.talker ? d.talker : rt.lulu.obj, 3);
        }
        // (at the platform's edge and it isn't up yet: "a train ahead of us")
        if (d.car && u >= 1 && !d.ready && !busy) held(rt, d, dt);
        // (she stayed on: the doors close again and the next leg begins)
        if (!d.done && u >= 1 && d.stay && d.on()) { const n = d.on(); emit(L.event, { to: n, phase: "stay" }); Q.from = d.from = d.to; Q.to = d.to = n; leg(d); return; }
        if (!d.done && u >= 1 && (d.ready || d.t > T + 45) && !ctx.dialogOpen && !busy) { d.done = true; emit(L.event, { to: d.to, phase: "stop" }); rt.leave(); }
    }
    function luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.seat && !d.up) { o.position.set(d.seat.x, 0, d.seat.z); o.rotation.y = d.seat.ry; rt.vel.set(0, 0, 0); }
        else if (d.car) { d.holdK = (d.holdK || 0) + ((Math.abs(o.position.x) > 0.3 && Math.hypot(rt.vel.x, rt.vel.z) < 0.25 && d.v > 0.12 ? 1 : 0) - (d.holdK || 0)) * 0.15; hold(rt.lulu, d.holdK); } }
    defineInterior({
        id: L.room.id, name: "the Q", short: "the Q", emoji: "🚇", title: "THE Q", tagline: () => (Q.to === "home" ? "Next stop: home" : L.room.tagline),
        model: "homesKit", models: ["npcMan", "npcWoman", "npcKid", "town_bochur"],
        music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7",
        cam: { fixed: true }, walkSpeed: 1.9, noWalkOut: true, sharedLife: false,
        build, tick, luluPost, dispose() { CAR.rt = null; },
    });
    SHARED[L.room.id] = () => (Q.key ? Q.key + (Q.car ? "c" + Q.car : "") : null);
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
