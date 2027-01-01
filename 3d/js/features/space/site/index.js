// features/space/site: 🏗️ the place, as much of it as everybody has from the start: where it stands (nobody else builds there), its signs by the road, its floor, what the clock says happened, and what others may ask of it.
//   The place itself, the ship, its people, the rooms and the launch are 45 KB more: launchsite.js, fetched when she's within 2 km, or when a launch she could see is about to go; never with the switch off.
//   Late too: build.js parts.js mat.js art.js rocket.js fx.js light.js show.js folk.js folk-data.js rooms.js rooms-data.js watch.js neighbors.js. Nothing that is there from the start may import those (it would bring all of it along).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../../core/ctx.js";
import { LAP } from "../../../world.js";
import { paved } from "../../../core/driving.js";
import * as clock from "../clock.js";
import { SITE, SWITCH, N } from "../data.js";
import { along, frame } from "../place.js";
import { T } from "../path.js";
import { GATE, SCRUBS, hardAt, heightAt, inYard } from "./site-data.js";

let S = null, M = null, coming = null, again = 0; const LOAD = 2000, SEEN = 9000;
export const R = { it: null, S: null, ship: null, f: null, base: null, sky: null, pad: null, t: -1e9, phase: "idle", n: null, lift: 0, arm: 1, holds: new Set(), D: 1e9, me: { x: 0, z: 0 }, q: { x: 0, z: 0 }, bar: 0, board: null, boardS: "", lamps: null, seen: null, shake: 0, late: [], ms: 0, longest: 0, empty: false, fire: { p: new THREE.Vector3(), k: 0 }, folk: null, quiet: () => api.hush || (ctx.space.ride && ctx.space.ride.on), day: r => { const h = hour(); return h >= 7 && h < 21 ? true : r < 0.4; } };
const hour = () => { try { const w = ctx.atmos && ctx.atmos.hour; return typeof w === "function" ? w() : typeof w === "number" ? w : new Date().getHours(); } catch (e) { return 12; } };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), o3 = {}, live = () => !!(ctx.space && ctx.space.live()), roadMode = () => ["cruise", "party"].includes((ctx.G && ctx.G.mode) || ""), inTown = () => !!(ctx.world && ctx.world.district) || !!(ctx.town && ctx.town.active);

/** The ship and the ride's hand on it. */
export const api = {
    built: () => !!R.S, rocket: () => (R.ship && R.ship.obj.visible ? R.ship : null),
    hold(who) { if (M && !R.holds.size) M.repaint(true); R.holds.add(who || "?"); return !!R.ship; }, release(who) { R.holds.delete(who || "?"); },
    lift(k) { if (k != null) R.lift = clamp(k); return R.lift; }, arm(k) { if (k != null) R.arm = clamp(k); return R.arm; }, hush: false,
    /** One of ours as they stand there now (a person of core/people.js), or null. Whoever hides them (obj.visible = false) has them until they're shown again. */
    person: id => (R.folk && R.folk.p[id]) || null,
};

// ── the rest of it, when it's needed ──
/** → the late part (once). A line that failed (no signal) is tried again a little later. */
export function load() { return M ? Promise.resolve(M) : coming || (coming = import("./launchsite.js").then(m => { m.init(S); M = m; return m; }).catch(e => { console.warn("[space] site", e); coming = null; again = performance.now() + 8000; return null; })); }
/** Is she near, or is there about to be something in the sky she could see? */
function wanted(A) { const far = Math.abs(along(ctx.car.s)), town = inTown(); if (!town && far < LOAD) return true; const id = ctx.town && ctx.town.active && ctx.town.id; return !A.rest && A.flight.end !== "scrub" && A.t > -75 && A.t < 178 && (town ? id === "midwood" || id === "lakewood" : far < SEEN); }

// ── what the clock says, told to whoever listens (near or not) ──
const E = { t: -1e9, phase: "idle", n: null, id: null };
function news(A) {
    const t = A.t, f = A.flight, was = E.t, hit = s => was < s && t >= s && t - was < 2.5; E.t = t;
    if (A.phase !== E.phase || f.n !== E.n || (f.id || null) !== E.id) { const fresh = t - was < 5 && t >= was; if ((A.phase === "wake" || (A.phase === "count" && E.phase === "idle")) && E.phase !== "wake") emit("space:launch", { n: f.n, t0: f.t0, end: f.end, crewed: !!f.crewed }); if (A.phase === "scrubbed" && E.phase !== "scrubbed" && fresh) { const w = SCRUBS[Math.floor(f.why * SCRUBS.length)]; emit("space:scrub", { why: w[1], who: w[0], n: f.n }); } E.phase = A.phase; E.n = f.n; E.id = f.id || null; }
    if (A.phase === "idle" || A.phase === "scrubbed") return; if (hit(0)) emit("space:zero", { n: f.n, t0: f.t0, end: f.end, crewed: !!f.crewed }); if (hit(T.down)) emit("space:booster", { end: f.end, n: f.n });
}
/** A rocket in the air, or one that goes up within minutes, is in the sky over her own street: on the title it's fetched and built, or the first seconds after ▶ PLAY wait for it. */
function soonUp() { const now = performance.now(); if (coming || now < again || !SWITCH.on) return; again = now + 1000; const A = clock.at(clock.now()); if (!A.rest && A.flight.end !== "scrub" && A.t > -240 && A.t < 178) load(); }
function frameTick(dt, cam) {
    if (!cam || !ctx.world || !ctx.world.highway) return; if (!live() || !roadMode() || ctx.state === "title") { if (M) M.frameTick(dt, cam); else if (ctx.state === "title") soonUp(); E.phase = "idle"; E.t = -1e9; return; }
    const A = clock.at(clock.now()); news(A); if (M) M.frameTick(dt, cam); else if (!coming && performance.now() > again && wanted(A)) { R.why = { off: Math.round(along(ctx.car.s)), t: Math.round(A.t), state: ctx.state }; load(); }
}
function reset() { if (M) M.all(); E.phase = "idle"; E.t = -1e9; }

// ── the road knows it's there ──
const AT = []; for (let n = -25; n * LAP < 400000; n++) AT.push(n * LAP + SITE.lap);
on("boot", () => { const w = ctx.world; if (SWITCH.on && w && w.reserve) for (const s of AT) w.reserve(s + SITE.x0 - 14, s + SITE.x1 + 14, -1, 7.5, 330); if (ctx.foot && ctx.foot.addFloor) ctx.foot.addFloor((x, z) => { if (!R.S || inTown()) return 0; const q = R.f.to(x, z, o3); return inYard(q.x, q.z) ? heightAt(q.x, q.z) : 0; }); if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => (R.S && R.D < 330 && !inTown() && !clock.rest() ? R.lamps : null)); if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => { if (!live() || inTown() || Math.abs(along(ctx.car ? ctx.car.s : 0)) > 400) return false; const q = frame().to(x, z, o3); return inYard(q.x, q.z, 1.5) || (q.z > 0 && q.z < 142 && Math.abs(q.x - GATE.x) < 12); }); });
const P = {}; paved.push((s, d) => { if (!SWITCH.on || d > -8.6 || d < -330 || Math.abs(along(s)) > 110 || !live()) return 0; ctx.world.highway.point(s, d, P); const q = frame(s).to(P.x, P.z, o3); return (inYard(q.x, q.z) || (Math.abs(q.x - GATE.x) < 12 && q.z > 120)) ? (hardAt(q.x, q.z) ? 2 : 2) : 0; });
on("chunk:build", ({ chunk, world, s0, s1 }) => {
    if (!SWITCH.on || world.district || !live()) return; for (const s of AT) { if (s + 1200 < s0 || s - 1200 > s1) continue; for (const [u, d, lines, bg] of [[-520, -10.6, ["SCHLEP-X", "ROCKETS · 500 M", "ON THE LEFT"], "#2F8F8B"], [-150, -10.4, ["ROCKETS", "NEXT LEFT", "bring a sweater"], "#D8432E"], [330, -10.6, ["YOU PASSED", "THE ROCKETS", "how?"], "#2F8F8B"]]) if (s + u >= s0 && s + u < s1) chunk.sign(world, { s: s + u, d, lines, bg, w: 5, h: 2.6 }); }
    if (M && R.S) M.solids();
});

export function init(save) {
    S = save; if (!SWITCH.on) return;
    const pin = hook("hud", () => { if (!ctx.pins || !ctx.pins.add) return; pin(); try { ctx.pins.add({ id: N.addr, name: N.company, icon: "🚀", cat: "town", lap: SITE.lap + GATE.x, d: -5.2, sub: N.tag }); } catch (e) { /* the registry's own rules */ } });
    hook("prerender", (dt, cam) => { const a = performance.now(); frameTick(dt, cam); const m = performance.now() - a; R.cost = m; if (m > (R.peak || 0)) R.peak = m; }, -30); on("run:start", reset); on("title", reset); }
export const rooms = { get DOORS() { return M ? M.DOORS : []; }, buy: id => !!M && M.buy(id), enter: id => M && M.enterRoom(M.DOORS.find(d => d.id === id)) };
export const siteDebug = { R, api, N, load, get M() { return M; }, get W() { return M && M.watchDebug; }, all: reset, townSky: () => (M ? M.townSky() : null) };
