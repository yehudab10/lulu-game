// ─────────────────────────────────────────────────────────────────────────
//  features/minimap — 🗺️ THE MINI-MAP (owner, 2026-12-27: "an optional map toggle on the corner of the game similar to how other games do it,
//  this is probably my most requested feature so far so it needs to be done well").
//
//  A round map in a corner while she drives and walks: the streets, houses, water and parks she is really among (ground.js), the way to where
//  she's going along those streets (route.js), and what matters round her (dots.js). It turns with her (⚙️: or north stays up), looks further the
//  faster she goes, gives way to everything else on the screen (spot.js), folds into a small button with a tap, L on a keyboard, View / Create held
//  on a controller, or in ⚙️. A tap on the map itself opens the 📱 Map. Places, icons and colours are the 📱 Map's own (pins, world/mapicons.js,
//  world/mapkit.js), so the two never disagree.
//
//  WHAT IT COSTS. Nothing of the 3D world is drawn twice. The ground is a canvas a little bigger than the map, drawn in slices of 1–2 ms a frame
//  into a second one that then takes its place; between two drawings it is only moved and turned by a CSS transform. The dots are one small canvas,
//  12 times a second. Off, folded or hidden: nothing at all. Nothing before she has been under way for a moment.
//
//  ctx.minimap = { on (get / set), toggle(), big, north, shown, debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, css, emit, addMenuItem } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { input, rumble, glyph } from "../../input.js";
import { ui } from "../../core/uisfx.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { warm } from "../world/mapicons.js";
import { PAL } from "../world/mapkit.js";
import { REACH, WORK } from "./data.js";
import { drawGround, forget, shapeInfo, cellCount } from "./ground.js";
import { settle, again, spotInfo } from "./spot.js";
import { follow, RT } from "./route.js";
import { SL } from "../yacht/sail.js";
import { GATES } from "../yacht/sea.js";
import { toWorld as fromConey } from "../coney/layout.js";
import { gather, draw, seen, forgetPlaces } from "./dots.js";

const S = store("minimap", { on: null, big: false, north: false });          // (on: null = she never said: yes, but not over a Clean HUD)
const M = { el: null, face: null, fold: null, dots: null, dg: null, tiles: [], front: null, job: null, D: 0, U: 1, T: 0, liveT: 0, spotT: 9, shown: false, folded: null, x: -1, y: -1, H: null, z: 0, kt: 0, fx: 0, fy: 0, dotT: 9, turn: 0, night: false, pos: { x: 0, z: 0 },
    last: { x: 1e9, z: 1e9, H: 9, z0: 0 }, view: { used: [] }, ms: { slice: 0, worst: 0, tick: 0, tiles: 0, draws: 0, frames: 0, sum: 0 }, moved: 0, usual: 16 };

css("minimap", `
#minimap { position: absolute; left: 0; top: 0; width: var(--mm, 100px); height: var(--mm, 100px); z-index: 2; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .22s ease, visibility 0s linear .22s; }
#minimap.on { opacity: 1; visibility: visible; transition: opacity .25s ease; }
#minimap.glide { transition: opacity .25s ease, transform .32s cubic-bezier(.2, .9, .25, 1); }
#minimap .mm-face { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: #DCEBD3; cursor: pointer; pointer-events: none; touch-action: manipulation; transform-origin: var(--ox, 0%) var(--oy, 100%); isolation: isolate;
  box-shadow: 0 0 0 3px #fff, 0 0 0 4.6px rgba(43, 27, 46, .55), 0 6px 14px rgba(20, 8, 26, .34); transition: transform .26s cubic-bezier(.2, .9, .25, 1.06), opacity .18s ease; padding: 0; border: 0; }
#minimap.night .mm-face { background: #33463F; box-shadow: 0 0 0 3px #EFE7F6, 0 0 0 4.6px rgba(20, 8, 26, .7), 0 6px 14px rgba(0, 0, 0, .5); }
#minimap.on .mm-face { pointer-events: auto; }
#minimap .mm-face:active { transform: scale(.96); }
#minimap .mm-ground { position: absolute; left: 0; top: 0; transform-origin: 0 0; visibility: hidden; }
#minimap .mm-ground.front { visibility: visible; will-change: transform; }
#minimap .mm-dots { position: absolute; inset: 0; width: 100%; height: 100%; }
#minimap .mm-x, #minimap .mm-open { position: absolute; border: 0; padding: 0; border-radius: 50%; background: #fff; color: #2b1b2e; display: grid; place-items: center; cursor: pointer; pointer-events: none; touch-action: manipulation; box-shadow: 0 2px 0 rgba(43, 27, 46, .22), 0 3px 8px rgba(20, 8, 26, .3); }
#minimap .mm-x { width: 26px; height: 26px; right: -3px; bottom: -3px; transition: opacity .15s ease; }
#minimap.right .mm-x { right: auto; left: -3px; }
#minimap .mm-x::before { content: ""; position: absolute; inset: -9px; border-radius: 50%; }
#minimap .mm-x i { width: 12px; height: 3.4px; border-radius: 2px; background: currentColor; }
#minimap .mm-open { width: 44px; height: 44px; left: 0; top: 0; opacity: 0; visibility: hidden; transform: scale(.4); transition: transform .24s cubic-bezier(.2, .9, .25, 1.15), opacity .15s ease, visibility 0s linear .24s; }
#minimap .mm-open .ic { width: 27px; height: 27px; }
#minimap.on:not(.fold) .mm-x, #minimap.on.fold .mm-open { pointer-events: auto; }
#minimap.fold .mm-face { transform: scale(.25); opacity: 0; pointer-events: none; }
#minimap.fold .mm-x { opacity: 0; visibility: hidden; } #minimap.fold .mm-face { visibility: hidden; transition: transform .26s ease, opacity .18s ease, visibility 0s linear .26s; }
#minimap.on.fold .mm-open { opacity: 1; visibility: visible; transform: none; transition: transform .24s cubic-bezier(.2, .9, .25, 1.15), opacity .15s ease; }
#minimap .mm-open:active, #minimap .mm-x:active { filter: brightness(.92); }
#minimap .mm-key { position: absolute; left: 50%; top: calc(100% + 3px); transform: translateX(-50%); font: 700 10px var(--font, sans-serif); color: #fff; background: rgba(20, 8, 26, .55); padding: 1px 6px; border-radius: 999px; white-space: nowrap; pointer-events: none; }
body.dev-touch #minimap .mm-key, #minimap:not(.fold) .mm-key { display: none; }
body.tv #minimap .mm-x { width: 34px; height: 34px; }
body:has(#screen:not(.hidden) > #screenCard:is(.pause-card, .settings-card, .controls-card)) #hud #minimap { opacity: 0; }
@media (prefers-reduced-motion: reduce) { #minimap, #minimap.glide, #minimap .mm-face, #minimap .mm-open { transition: none; } }
`);

// ── the pieces ───────────────────────────────────────────────────────────
const mk = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
function build() {
    if (M.el) return;
    const e = M.el = document.createElement("div"); e.id = "minimap";
    M.face = mk("button", "mm-face", e); M.face.id = "mmFace"; M.face.type = "button"; M.face.setAttribute("aria-label", "Open the Map"); M.face.tabIndex = -1;
    for (let i = 0; i < 2; i++) { const c = mk("canvas", "mm-ground", M.face); c.width = c.height = 1; M.tiles.push({ c, g: c.getContext("2d", { alpha: false }), k: 0, S: 0, cx: 0, cz: 0, ok: false }); }
    M.dots = mk("canvas", "mm-dots", M.face); M.dg = M.dots.getContext("2d");
    const x = mk("button", "mm-x", e); x.id = "mmFold"; x.type = "button"; x.innerHTML = "<i></i>"; x.setAttribute("aria-label", "Make the map small"); x.tabIndex = -1;
    M.fold = mk("button", "mm-open", e); M.fold.id = "mmOpen"; M.fold.type = "button"; M.fold.innerHTML = icon("map") + `<span class="mm-key"></span>`; M.fold.setAttribute("aria-label", "Show the map"); M.fold.tabIndex = -1;
    M.face.addEventListener("click", ev => { ev.stopPropagation(); if (ctx.phone && ctx.phone.openPhone) ctx.phone.openPhone("lapmap"); });
    x.addEventListener("click", ev => { ev.stopPropagation(); toggle(false); });
    M.fold.addEventListener("click", ev => { ev.stopPropagation(); if (isOn()) { if (ctx.phone && ctx.phone.openPhone) ctx.phone.openPhone("lapmap"); } else toggle(true); });          // (no room for it on this screen just now: the big one)
    (document.getElementById("hud") || document.body).appendChild(e);
    warm(["car", "city", "plane", "home"]);
}
const isOn = () => S.on == null ? !document.body.classList.contains("hud-clean") : !!S.on;
export function toggle(v = !isOn()) {
    S.on = !!v; saveSoon(); again(); M.spotT = 9; M.dotT = 9;
    emit("settings", { id: "minimap" }); emit("minimap", { on: S.on });
}

// ── is this a moment for a map? ──────────────────────────────────────────
// (a game played on the picture, a card, a scene, a mirror: they have the screen)
const BUSY = ["finger-play", "arcade-play", "bw-play", "bw-seat", "dentshoot", "petshow-on", "sp-bare", "space-way", "sp-ride", "cp-busy", "play-wait", "art-placing", "decor-picking", "mirror-up", "computer-open", "law-scene", "dina-run", "dina-tablet", "talkcam-box", "party-stage", "ga-show"];
function moment() {
    const st = ctx.state; if ((st !== "playing" && st !== "footRun") || ctx.view || ctx.dialogOpen || !ctx.car || !ctx.world || !ctx.G || ctx.G.mode === "dina") return false;
    if (H.screenOpen() && !ctx.paused) return false;
    if (ctx.cutscene && ctx.cutscene.active && ctx.cutscene.active()) return false;
    const c = document.body.classList; for (const b of BUSY) if (c.contains(b)) return false;
    return true;
}

// ── the ground: which picture is needed, and drawing it a slice at a time ─
const _k = Math.SQRT2;
/** The scale (canvas px per CSS metre) the next picture is drawn at: a step at or just above what's shown, so it is only ever made smaller. */
const stepOf = z => Math.pow(_k, Math.ceil(Math.log(z) / Math.log(_k) - 0.02));
function want(aim) {
    const t = M.front; if (!t || !t.ok) return true;
    if (t.night !== M.night || t.town !== townKey() || ctx.time - t.t > 15) return true;          // (…and now and then: something was built, or came down)
    const kt = stepOf(aim); if (Math.abs(Math.log(kt / t.k)) > 0.2 && (kt < t.k * 0.8 || M.z > t.k * 1.02 || aim > t.k * 1.02)) return true;
    const half = t.S / 2 / t.k, far = Math.max(Math.abs(M.pos.x - t.cx), Math.abs(M.pos.z - t.cz));
    return far > (half - M.D * 0.66 / M.z) * 0.62;
}
const townKey = () => { const T = ctx.town; return T && T.active ? T.id + (T.attached ? "@" + Math.round(T.plan.ORIGIN.x) : "") : "road"; };
function start(aim, vx, vz) {
    const t = M.tiles[0] === M.front ? M.tiles[1] : M.tiles[0], kt = stepOf(aim), Scss = Math.ceil(M.D * 2.7), U = Math.min(M.U, 1000 / Scss), px = Math.round(Scss * U);
    if (t.c.width !== px) t.c.width = t.c.height = px;
    if (t.S !== Scss) { t.S = Scss; t.c.style.width = t.c.style.height = Scss + "px"; }
    const lead = Math.min(1, 0.2 * M.D / M.z / (Math.hypot(vx, vz) * 2 + 0.01)) * 2;
    t.k = kt; t.cx = M.pos.x + vx * lead; t.cz = M.pos.z + vz * lead; t.ok = false; t.night = M.night; t.town = townKey(); t.t = ctx.time;
    const T = ctx.town, s = T && T.active ? (T.attached && T.highwayS != null ? T.highwayS : NaN) : ctx.car.s;
    M.job = { t, gen: drawGround({ g: t.g, px, k: kt * px / Scss, cx: t.cx, cz: t.cz, pal: M.night ? PAL.night : PAL.day, s }), key: t.town, ms: 0, worst: 0, steps: 0 };
}
/** ≤ ms of the picture that's being drawn. */
function work(ms) {
    const J = M.job; if (!J) return;
    if (J.key !== townKey()) { M.job = null; return; }           // (she's somewhere else now)
    const t0 = performance.now(); let a = t0, done = false;
    try { do { done = J.gen.next().done; const b = performance.now(); J.worst = Math.max(J.worst, b - a); J.steps++; a = b; } while (!done && a - t0 < ms); }
    catch (e) { console.error("[minimap] ground", e); M.job = null; J.t.ok = false; M.fail = (M.fail || 0) + 1; return; }
    J.ms += a - t0; M.ms.slice = Math.max(M.ms.slice, a - t0);
    if (!done) return;
    J.t.ok = true; M.job = null; M.ms.tiles++; M.ms.worst = Math.max(M.ms.worst, J.worst); M.ms.last = { ms: +J.ms.toFixed(2), worst: +J.worst.toFixed(2), steps: J.steps };
    if (M.front) M.front.c.classList.remove("front"); M.front = J.t; M.front.c.classList.add("front"); M.last.x = 1e9; M.dotT = 9;
}

/** (what each part of the work took at most, ms: debug.view().ms.part) */
const part = (k, t) => { const d = performance.now() - t, q = M.ms.part || (M.ms.part = {}); if (!(q[k] >= d)) q[k] = +d.toFixed(2); };
// ── a frame ──────────────────────────────────────────────────────────────
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _v = ctx.THREE ? new ctx.THREE.Vector3() : null;
function show(v) { if (v !== M.shown) { M.shown = v; M.el.classList.toggle("on", v); if (!v) { M.job = null; M.spotT = 9; } } }
/** Its place on the screen (called right after the HUD's own pass). */
function place() {
    const t1 = performance.now(), at = settle(Math.min(1, M.spotT), S.big, !isOn()); M.spotT = 0; M.at = at; M.busy = true;
    if (at) layout(at); else show(false);
    part("spot", t1);
}
function tick(dt) {
    if (!M.el) return;
    const P = input.pressed; if (P && P.minimap && !ctx.paused && moment() && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) { toggle(); rumble && rumble(0.15, 0.1, 60); P.minimap = false; }
    if (!moment()) { M.liveT = 0; if (M.shown) show(false); return; }
    if (ctx.paused) return;
    M.liveT += dt;
    // (one of its jobs a frame, and none in a frame that's late already: look for its place · a slice of the ground · the dots)
    // (late = late for THIS device: one that always runs at 15 frames a second has no late frames, it has long ones, and gets its map all the same; M.slow: a test plays such a device)
    const now = performance.now(), took = M.slow || Math.min(400, now - (M.lastT || now)); M.lastT = now; M.usual += (took - M.usual) * (took < M.usual ? 0.2 : 0.06);
    let free = !M.busy && (took < Math.max(45, M.usual * 1.4) || (ctx.TEST && !M.slow) || ++M.waited > 4); M.busy = false; if (free) M.waited = 0;
    M.spotT += dt;
    if (!M.at) return;
    if (M.at.fold) { show(true); return; }
    if (M.liveT < WORK.wait && !M.front) { show(false); return; }
    const t0 = performance.now(), sail = SL.on && SL.K ? SL.K : null, foot = !sail && !!(ctx.foot && ctx.foot.active), p = sail ? fromConey(sail.x, sail.z) : foot && ctx.foot.pos ? ctx.foot.pos : ctx.car.pos, town = !!(ctx.town && ctx.town.active);
    M.pos.x = p.x; M.pos.z = p.z;
    const v = foot || sail ? 0 : Math.abs(ctx.car.speed || 0), air = sail || !!ctx.car.aloft || document.body.classList.contains("ch-fly"), face = sail ? Math.PI / 2 - sail.a : foot && ctx.foot.facing != null ? ctx.foot.facing : ctx.car.h;
    // what's up: where the lens looks, so ahead on the screen is up on the map; her arrow says which way she faces
    let up = M.H || 0; const north = town && ctx.town.plan ? ctx.town.plan.ROT || 0 : 0;
    if (S.north) up = north;
    else if (ctx.camera && !(input.lookBack && !foot)) { ctx.camera.getWorldDirection(_v); if (Math.abs(_v.x) + Math.abs(_v.z) > 0.2) up = Math.atan2(_v.x, _v.z); }          // (a look over her shoulder, a lens straight down: it stays as it was)
    const far = M.H == null || Math.hypot(M.pos.x - (M.px || 0), M.pos.z - (M.pz || 0)) > 60; M.px = M.pos.x; M.pz = M.pos.z;
    let dH = far ? 0 : wrap(up - M.H); if (Math.abs(dH) < 0.012) dH = 0;          // (a shake isn't a turn)
    M.H = far ? up : M.H + dH * (1 - Math.exp(-dt * 7)); M.turn = Math.abs(dH) * 7;
    const K = air ? REACH.air : foot ? REACH.foot : town ? REACH.town : REACH.road, reach = Math.min(K.max, K.r + K.v * v) * (M.D < 130 ? 0.86 : 1), aim = M.D / 2 / reach;
    M.z = far || !M.z ? aim : M.z + (aim - M.z) * (1 - Math.exp(-dt * 1.8));
    const fy = M.D * (S.north ? 0.5 : foot ? 0.56 : 0.64); M.fy = M.fy == null || far ? fy : M.fy + (fy - M.fy) * (1 - Math.exp(-dt * 4)); M.fx = M.D / 2;
    const nt = ctx.atmos ? ctx.atmos.night || 0 : 0; M.night = M.night ? nt > 0.42 : nt > 0.58;
    if (!M.job && want(aim)) start(aim, foot ? 0 : ctx.car.vx || 0, foot ? 0 : ctx.car.vz || 0);
    if (M.job && free) { free = false; const t1 = performance.now(); work(Math.min(WORK.most, Math.max(WORK.ms, M.usual * WORK.share))); part("ground", t1); }
    const f = M.front, L = M.last; if (!f || !f.ok) { show(false); return; }
    show(true); if (M.nightOn !== M.night) { M.nightOn = M.night; M.el.classList.toggle("night", M.night); }
    if (Math.abs(M.pos.x - L.x) * M.z > 0.12 || Math.abs(M.pos.z - L.z) * M.z > 0.12 || Math.abs(M.H - L.H) > 0.002 || Math.abs(M.z - L.z0) > 0.0008 || L.fy !== M.fy) {
        L.x = M.pos.x; L.z = M.pos.z; L.H = M.H; L.z0 = M.z; L.fy = M.fy; M.ms.moves = (M.ms.moves || 0) + 1;
        const q = f.S / 2; f.c.style.transform = `translate(${M.fx.toFixed(2)}px,${M.fy.toFixed(2)}px) rotate(${M.H.toFixed(4)}rad) scale(${(M.z / f.k).toFixed(4)}) translate(${(-q + (M.pos.x - f.cx) * f.k).toFixed(2)}px,${(-q + (M.pos.z - f.cz) * f.k).toFixed(2)}px)`;
    }
    M.dotT += dt; if (free && M.dotT >= 1 / (M.turn > 0.5 ? WORK.turnHz : WORK.hz) - 0.004) {
        const since = Math.min(2, M.dotT); M.dotT = 0; let t1 = performance.now(); const news = gather(since, M.pos, reach, sail ? gate(sail) : null); part("gather", t1); t1 = performance.now(); follow(sail || air ? null : seen.goal, M.pos.x, M.pos.z, face, !foot, 420, since);
        part("route", t1); t1 = performance.now(); const V = M.view; V.g = M.dg; V.D = M.D; V.U = M.U; V.fx = M.fx; V.fy = M.fy; V.z = M.z; V.H = M.H; V.x = M.pos.x; V.z0 = M.pos.z; V.face = face; V.north = -north; V.t = ctx.time;
        // (nothing moved, nothing blinks, nothing new: the last picture stands)
        if (news || M.more || M.drawnMove !== M.ms.moves || M.drawnFace !== face || seen.goal || seen.cops.length || seen.friends.length) { M.drawnMove = M.ms.moves; M.drawnFace = face; M.more = !draw(V); M.ms.draws++; part("draw", t1); }
    }
    const ms = performance.now() - t0; M.ms.tick = Math.max(M.ms.tick, ms); M.ms.sum += ms; M.ms.frames++;
}
/** At the wheel of her ship: the next pair of buoys, else home. */
const _g = { kind: "at", hex: "#FF9A2E", d: 0 };
function gate(K) { const g = GATES[K.gate] || null; if (!g) return null; const w = fromConey(g.x, g.z); _g.x = w.x; _g.z = w.z; return _g; }
/** The folded button says its key to whoever plays with keys: not to a controller, never to fingers (a phone counts as "keyboard" for a moment when she
 *  types a name on the glass). */
let fingers = null;
function keyName() {
    if (fingers == null) { try { fingers = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches; } catch (e) { fingers = false; } }
    const k = M.fold && M.fold.lastChild, key = input.device === "keyboard" && !fingers ? "L" : ""; if (k && k.textContent !== key) { k.textContent = key; k.style.display = key ? "" : "none"; }
}
/** Put it where it goes (the spot's own size). */
function layout(at) {
    const e = M.el, D = at.fold ? M.D || 100 : Math.round(at.d), U = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
    if (!at.fold && (D !== M.D || U !== M.U)) { M.D = D; M.U = U; e.style.setProperty("--mm", D + "px"); M.dots.width = M.dots.height = Math.round(D * U); M.dotT = 9; M.last.x = 1e9; M.job = null; if (M.front) M.front.ok = false; M.fy = null; M.H = null; }
    const x = Math.round(at.x), y = Math.round(at.y);
    if (x !== M.x || y !== M.y) { e.classList.toggle("glide", M.shown && M.x >= 0); M.x = x; M.y = y; e.style.transform = `translate(${x}px,${y}px)`; M.moved++; }
    if (at.fold !== M.folded) { M.folded = at.fold; e.classList.toggle("fold", at.fold); if (at.fold) M.job = null; else M.dotT = 9; }
    e.classList.toggle("right", at.side === "r"); e.style.setProperty("--ox", at.side === "r" ? "100%" : "0%"); e.style.setProperty("--oy", at.side === "r" || document.body.classList.contains("touch") ? "0%" : "100%");
    keyName();
}
hook("tick", dt => { try { tick(dt); } catch (e) { if (!M.err) { M.err = e; console.error("[minimap]", e); } } });
on("boot", build);
H.onFit(() => { if (!M.el || !M.liveT || ctx.paused || M.spotT < (M.shown ? 0.38 : 0.15)) return; place(); });
const anew = () => { forget(); forgetPlaces(); M.job = null; M.spotT = 9; M.H = null; if (M.front) M.front.town = ""; };
for (const e of ["run:start", "town:enter", "town:leave"]) on(e, anew);
on("pins:found", forgetPlaces); on("party:status", () => { if (!(ctx.party && ctx.party.active)) seen.friends = []; }); on("device", () => { keyName(); again(); M.spotT = 9; });
addEventListener("resize", () => { again(); M.spotT = 9; });
on("settings", () => { again(); M.spotT = 9; });

// ── ⚙️ ────────────────────────────────────────────────────────────────────
// (one row; what can be set about it stands on its own small card, so the settings stay one page)
addMenuItem("settings", { id: "minimap", order: 55, label: () => `🗺️ Mini-map <b>${isOn() ? "ON" : "OFF"} ›</b> <small style="opacity:.75">On or off, its size, and which way is up</small>`, action: (b, back) => { card(back); return "card"; } });
function card(back, focus = "mmOn") {
    const row = (id, label, value, off = false) => `<button class="btn alt setting nav" id="${id}"${off ? " disabled" : ""}><span>${label}</span><b${/^(ON|OFF)$/.test(value) ? ` class="set-sw${value === "ON" ? " on" : ""}"` : ""}>${value}</b></button>`, v = isOn();
    const c = H.showScreen(`<h2>🗺️ Mini-map</h2><div class="settings">${row("mmOn", "A map in the corner", v ? "ON" : "OFF")}${row("mmBig", "Size", S.big ? "BIG" : "SMALL", !v)}${row("mmNorth", "At the top", S.north ? "NORTH" : "WHERE YOU'RE GOING", !v)}</div>`,
        [{ label: `Done ${glyph("back")}`, action: back }], { onBack: back, cls: "settings-card", focus });
    const on = (id, fn) => { const e = c.querySelector("#" + id); if (e) e.addEventListener("click", () => { ui("pick"); fn(); card(back, id); }); };
    on("mmOn", () => toggle()); on("mmBig", () => { ctx.minimap.big = !S.big; }); on("mmNorth", () => { ctx.minimap.north = !S.north; });
}

ctx.minimap = {
    get on() { return isOn(); }, set on(v) { toggle(!!v); }, toggle,
    get big() { return S.big; }, set big(v) { S.big = !!v; again(); M.spotT = 9; saveSoon(); }, get north() { return S.north; }, set north(v) { S.north = !!v; M.H = null; saveSoon(); },
    get shown() { return M.shown && !M.folded; },
    /** (tests) where a world point is on it (CSS px from its corner), the ground's own colour there, what's drawn, the route, the spot, the work. */
    debug: { M, S, RT, seen, spot: spotInfo, moment, shape: () => shapeInfo(ctx.town && ctx.town.built), cells: cellCount,
        pixel(x, z) { const t = M.front; if (!t || !t.ok) return null; const k = t.c.width / t.S * t.k, q = t.c.width / 2, px = Math.round(q - (x - t.cx) * k), py = Math.round(q - (z - t.cz) * k); if (px < 0 || py < 0 || px >= t.c.width || py >= t.c.width) return null; const d = t.g.getImageData(px, py, 1, 1).data; return "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase(); },
        view: () => ({ x: M.pos.x, z: M.pos.z, H: M.H, z0: M.z, D: M.D, at: M.at && { ...M.at }, folded: M.folded, shown: M.shown, night: M.night, ground: !!(M.front && M.front.ok), ms: M.ms, route: RT.n, routeMs: RT.ms }) },
};
