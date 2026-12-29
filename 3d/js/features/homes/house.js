// features/homes — 🏠 A HOUSE, from the inside: a procedural dollhouse on the interiors engine (Room).
//
// Rooms in a row (living room with the front door, a kitchen with THE cholent, a dining room with the
// Shabbos table, the kids' room) from the kit (homes_kit.glb); walls + floors are boxes sized here. The
// residents are interiors people with an AI on top: a routine, a view cone on the floor (sneak mode) and a
// "?"→"!" meter over their heads; once they SEE her, each kind reacts its own way (Bubbe's rolling pin, the
// kid's foam blaster, Dad clutching his bathrobe, the girl screaming the house awake, the dog barking it awake…)
// and an adult heads for the wall phone to call it in. Lulu grabs household items off the furniture (or uses
// her own: pepper spray, the horn, a disguise) and uses them on people — every item × resident has its own
// cartoon reaction (data.js REACT). Crouch (D-pad ↓ / G / 🤫) to sneak: smaller cones, slower, and the couch
// hides her. Loot is capped (couch coins once per house per run). Out the door, or out a window.
// 🤸 The roll button (□ / X · C · 🤸 ROLL) is a QUIET ROLL in sneak mode (ci/roll): HOUSE_ROLL.dur s low and fast,
// view cones don't catch her (only someone right next to her — HOUSE_ROLL.near — or the dog's nose), then a short
// cooldown. A skill for slipping past a doorway while someone's looking. Her pose is posed here (luluPost), not people.js.
import * as THREE from "three";
import { ctx, emit, on, runHooks } from "../../core/ctx.js";
import { shared, store, saveSoon } from "../../core/save.js";
import { models, findNodes } from "../../models.js";
import { input, glyph, addTouchButton, rumble } from "../../input.js";
import * as H from "../../hud.js";
import { heal } from "../../core/driving.js";
import { defineInterior, fadeObj } from "../interiors/engine.js";
import { tone, sfx } from "../interiors/fx.js";
import { KINDS, ITEMS, EXTRA, PICKUP_ORDER, REACT, SPOTTED, SPOTTED_AGAIN, SUSPICIOUS, FIGHT, LULU_HIT, TALK, COUCH, COUCH_LINES, COUCH_EMPTY, COUCH_CAPPED,
    SOUVENIRS, CHOLENT, CHOLENT_SEEN, CHOLENT_FULL, CHOLENT_NOT_YET, CHOLENT_CAP, CALL_LINES, WINDOW_IN, WINDOW_OUT, DOOR_OUT, WET_FLOOR, dressLine } from "./data.js";
import { anchors, stageScene, buildProps, heldProp, catchFor, CATCH, ANIMALS, clearSpot } from "./stage.js";
import { linesFor } from "./scenes.js";
import { hash, rngOf } from "./life.js";
import { setupJob, jobHud } from "./jobs.js";
import { payJob } from "./visits.js";
import { doorZones } from "../interiors/clear.js";
import { Layout, FURNISH, frameOf, rectOf, spread, LANE } from "./layout.js";
import { whoOf, TRADES, TRADE_BUSY, TEEN_LINES } from "./who.js";
import { dressWho } from "./dress.js";
import { windowView } from "../interiors/dress.js";
import { houseFront } from "../interiors/frontwall.js";
import { build as safesBuild, leave as safesLeave } from "./safes.js";
import { houseUsables } from "./usables-house.js";
import { planOf, windowsOf, floorMat, tinter, swapPiece, dress as dressHouse, soundOf, SWAP_SIZE } from "./types.js";

/** "Goldberg" → "Goldbergs", "Schwartz" → "Schwartzes". */
export const plural = n => /(s|z|x|sh|ch)$/i.test(n) ? n + "es" : n + "s";
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

/** Per-run loot memory (couch coins / souvenir / cholent: once per house per run) — index.js resets it at run:start. */
export const RUN = { couch: new Set(), souvenir: new Set(), cholent: new Set(), coins: 0, hearts: 0 };
/** Couch coins found today (device-local date), saved — COUCH.dayCap across every house and every run. */
const HS = store("homes", {});
export function couchDay() {
    const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (!HS.couchDay || HS.couchDay.d !== k || !(HS.couchDay.coins >= 0)) HS.couchDay = { d: k, coins: 0 };
    return HS.couchDay;
}
/** What happened on this visit (index.js reads it when she's back outside). */
export const VISIT = { cur: null };
let HM = null;            // the house being entered (index.js sets it: { home, fam, mode, via, recognized })
export function prepare(h) { HM = h; }

// ── the interior def ─────────────────────────────────────────────────────
const DEF = defineInterior({
    id: "home", name: "a house", short: "the house", emoji: "🏠", title: "🏠 A HOUSE", model: "homesKit",
    models: ["homesItems", "homesBubbe", "homesDad", "homesMom", "homesBoy", "homesGirl", "homesBaby", "homesCat", "homesDog"],
    // (open: the lens may stand back past the front wall, a dollhouse cut-away, as at Ima's — without it the front wall pinned
    //  it 0.9 m behind her at the door and the first frame looked straight down on her head; ci/lookpass3)
    light: "indoor", cam: { dist: 7.6, height: 6.2, lookY: 0.8, clampX: 2.4, open: { z1: 1.0 } }, walkSpeed: 3.4,
    build, tick, beforeLeave, dispose,
    luluPost(rt) {
        const V = rt.data.V;
        if (!V) return;
        const o = rt.lulu.obj;
        o.scale.y += ((V.crouch ? 0.74 : 1) - o.scale.y) * 0.3;
        o.rotation.x = V.crouch ? 0.12 : 0;
        if (V.dizzyT > 0) o.rotation.z = Math.sin(rt.t * 9) * 0.12; else o.rotation.z = 0;
        if (V.roll) rollPose(rt, V.roll);
    },
});
// ── 🤸 the quiet roll (sneak mode) ──
/** dur: the roll (s) · v: its speed (m/s, before the engine's easing) · cool: before the next one (s) · near: a resident
 *  this close still notices her mid-roll (m) · c: the roll's radius (her middle, m). */
export const HOUSE_ROLL = { dur: 0.45, v: 6.6, cool: 1.1, near: 1.25, c: 0.42 };
export const ROLLS = { n: 0, unseen: 0 };
function canRoll(rt, V) {
    return V.mode !== "guest" && !V.roll && !(V.rollCool > 0) && !(V.dizzyT > 0) && !V.catching && !ctx.dialogOpen
        && rt.ready && !rt.busy && !rt.mode && !rt.lock && !rt.leaving && !rt.auto;
}
function startRoll(rt) {
    const V = rt.data.V, o = rt.lulu.obj;
    // the stick's direction (as the room's walking reads it), else the way she faces
    const ix = input.moveX, iy = input.moveY;
    let mx = 0, mz = 0;
    if (Math.hypot(ix, iy) > 0.3) {
        if (rt.orbiting && ctx.cam && ctx.cam.free) { const h = ctx.cam.free.yaw, fx = Math.sin(h), fz = Math.cos(h); mx = fx * -iy - fz * ix; mz = fz * -iy + fx * ix; }
        else { const c = Math.cos(rt.yaw), sn = Math.sin(rt.yaw); mx = c * ix + sn * iy; mz = -sn * ix + c * iy; }
    }
    let l = Math.hypot(mx, mz);
    if (l < 0.2) { mx = Math.sin(o.rotation.y); mz = Math.cos(o.rotation.y); l = 1; }
    const R = V.roll = { t: 0, dx: mx / l, dz: mz / l, ox: 0, oy: 0, oz: 0, pose: { walk: 0 }, seen: false };
    o.rotation.y = Math.atan2(R.dx, R.dz);
    rt.luluPose = R.pose;
    ROLLS.n++;
    tone(200, 0.12, "triangle", 0.05, 110);         // a soft thump on the rug
    rumble(0.1, 0.25, 80);
    const end = r2 => {
        if (V.roll !== R) return;
        unpose(r2, R);
        V.roll = null; V.rollCool = HOUSE_ROLL.cool;
        if (r2.luluPose === R.pose) r2.luluPose = null;
        if (!R.seen) ROLLS.unseen++;
        emit("homes:roll", { seen: R.seen });
    };
    rt.runMode({
        update(r2, dt) {
            if (V.roll !== R) return true;
            unpose(r2, R);
            R.t += dt;
            const k = Math.min(1, R.t / HOUSE_ROLL.dur), v = HOUSE_ROLL.v * (1 - 0.35 * k);
            r2.vel.x = R.dx * v; r2.vel.z = R.dz * v;       // (the engine moves her + keeps her out of the furniture)
            if (k >= 1) { end(r2); return true; }
            return false;
        },
        stop(r2) { end(r2); },
    });
}
/** Lift last frame's roll offset off her (before the engine moves her again). */
function unpose(rt, R) {
    const o = rt.lulu.obj;
    o.position.x -= R.ox; o.position.y -= R.oy; o.position.z -= R.oz;
    R.ox = R.oy = R.oz = 0;
    o.rotation.x = 0; o.rotation.order = "XYZ";
}
/** A forward roll about her middle (after the engine's walk + luluPost's crouch). */
function rollPose(rt, R) {
    const o = rt.lulu.obj, k = Math.min(1, R.t / HOUSE_ROLL.dur), a = k * Math.PI * 2, c = HOUSE_ROLL.c;
    o.rotation.order = "YXZ";
    o.rotation.x = a;
    o.scale.y = Math.min(o.scale.y, 0.8);
    R.ox = -R.dx * c * Math.sin(a); R.oz = -R.dz * c * Math.sin(a); R.oy = c * (1 - Math.cos(a));
    o.position.x += R.ox; o.position.y += R.oy; o.position.z += R.oz;
}
addTouchButton({ id: "homesSneak", emoji: "🤫", label: "SNEAK", action: "item", visible: () => !!(VISIT.cur && VISIT.cur.rt && VISIT.cur.rt.ready && ctx.state === "interior" && VISIT.cur.mode !== "guest") });
addTouchButton({ id: "homesRoll", emoji: "🤸", label: "ROLL", action: "roll", visible: () => !!(VISIT.cur && VISIT.cur.rt && VISIT.cur.rt.ready && ctx.state === "interior" && VISIT.cur.V && VISIT.cur.V.mode !== "guest") });

function kit(name) {
    const src = findNodes(models.homesKit, "Kit_" + name)[0];
    if (!src) return new THREE.Group();
    const c = src.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
    return c;
}
export function itemProp(name) {
    const ex = EXTRA.find(e => e.prop === name);
    if (ex && ex.make) { const m = ex.make(); if (m) return m; }       // (another feature's code-built prop: features/houseitems)
    const src = models.homesItems && findNodes(models.homesItems, "Prop_" + name)[0];
    if (!src) return new THREE.Group();
    const c = src.clone(true); c.position.set(0, 0, 0);
    return c;
}

// ── build ────────────────────────────────────────────────────────────────
// A clear square behind a sofa can still be sealed off. Search FROM the
// exit and choose the reachable point nearest the selected window.
export function windowLanding(rt, w) {
    const B = rt.bounds, door = rt.spots.door, step = 0.20;
    const seen = new Set(), queue = [[0, 0]];
    let best = door, distance = Infinity;
    for (let i = 0; i < queue.length; i++) {
        const [a, b] = queue[i], key = a + "," + b;
        if (seen.has(key)) continue;
        seen.add(key);
        const x = door.x + a * step, z = door.z + b * step;
        if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue;
        if (rt.cols.some(c => c.on && x > c.x0 - .36 && x < c.x1 + .36 && z > c.z0 - .36 && z < c.z1 + .36)) continue;
        const occupied = rt.people.some(q => q.collide && Math.hypot(x - q.p.obj.position.x, z - q.p.obj.position.z) < q.r + .38);
        if (occupied && i) continue;
        queue.push([a+1,b], [a-1,b], [a,b+1], [a,b-1]);
        const d = (x-w.x)**2 + (z-w.z)**2;
        if (!occupied && d < distance) { best = { x, z, ry: 0 }; distance = d; }
    }
    return best;
}

function build(rt) {
    const hm = HM || { home: { name: "Goldberg", key: "test:0", cast: ["bubbe", "dad", "boy"], seed: 1 }, fam: null, mode: "sneak", via: "door" };
    HM = null;
    const home = hm.home, seed = home.seed || 1;
    let s = seed >>> 0;
    const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    rt.root.visible = false;          // (the kit: we clone pieces out of it)
    const scene = hm.scene || null, sd = scene && scene.def || {};
    const V = rt.data.V = { hm, home, mode: hm.mode, crouch: hm.via === "window", res: [], items: {}, held: null, heldUses: 0, dizzyT: 0, darts: [], fx: [], spotted: false,
        alarm: false, reported: false, callT: 0, caller: null, used: [], looted: [], charges: [], exit: "door", t: 0, recognized: !!hm.recognized, ate: false, hudKey: "",
        scene, noCatch: !!hm.noCatch, noPhone: !!sd.noPhone, hush: sd.hush || 1, zones: [], catchRoll: R(), treated: false };
    VISIT.cur = { rt, mode: hm.mode, home, V };
    runHooks("homesVisit", V);         // (another feature adjusts this visit: features/tamper's dark block — V.hush, V.noPhone)
    // the rooms (who's home: the scene's — work, school, shul, the mountains)
    const cast = hm.cast || home.cast;
    const allCast = home.cast;
    // ── the floor plan: this door's house TYPE (types.js — seeded from the door's stable id, the family, the building) ──
    const plan = planOf(home, cast, sd, R), T = plan.T, D = plan.D, WALL = plan.wall;
    V.htype = plan.id; V.floors = T.floors || null; V.D = D; V.wall = WALL;
    // (the camera's ceiling follows the type's: under a starter's 2.6 m or a basement's 2.25 m walls the default 3 m let
    //  the lens rise over the back wall's top and look at it from behind; the family home keeps the engine's default)
    DEF.ceil = WALL >= 2.7 ? undefined : WALL + 0.05;
    const total = plan.rooms.reduce((a, r) => a + r.w, 0), x0 = -total / 2;
    let acc = x0;
    const rooms = plan.rooms.map(r => { const o = { type: r.type, w: r.w, open: r.open, x0: acc, x1: acc + r.w, cx: acc + r.w / 2 }; acc += r.w; return o; });
    const n = rooms.length;
    V.rooms = rooms;
    const room = t => rooms.find(r => r.type === t);
    const roomAt = x => rooms.find(r => x >= r.x0 && x < r.x1) || (x < x0 ? rooms[0] : rooms[n - 1]);
    rt.bounds = { x0: x0 + 0.3, x1: -x0 - 0.3, z0: -D / 2 + 0.3, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    V.walls = [];
    // materials (owned by the set)
    const pal = home.palette || (T.palette ? T.palette[seed % T.palette.length] : [["#F3E5D0", "#E3D5F0"], ["#E8F1E4", "#FFF1D6"], ["#FCE4EC", "#E0F2F1"], ["#EDE7F6", "#FFF8E1"]][seed % 4]);
    const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o)); rt.own(m); return m; };
    const box = (w, h, d, mat, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); rt.own(g); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = h > 1; rt.add(m); return m; };
    const wallM = [M(pal[0]), M(pal[1])], trim = M("#FFFFFF");
    const floors = new Map();
    const floorOf = t => { if (!floors.has(t)) floors.set(t, floorMat(T, t, M, (a, b) => { const tx = checker(a, b); rt.own(tx); return tx; })); return floors.get(t); };
    rooms.forEach((r, i) => {
        box(r.w, 0.06, D, floorOf(r.type), r.cx, -0.03, 0);
        box(r.w, WALL, 0.14, wallM[i % 2], r.cx, WALL / 2, -D / 2 - 0.07);
        box(r.w, 0.12, 0.05, trim, r.cx, 0.06, -D / 2 + 0.03);
    });
    rt.cols.push({ id: "back", x0: x0 - 1, x1: -x0 + 1, z0: -D / 2 - 0.4, z1: -D / 2 + 0.12, on: true });
    for (const ex of [x0, -x0]) { box(0.14, WALL, D, wallM[0], ex, WALL / 2, 0); V.walls.push([ex, -D / 2, ex, D / 2]); }
    // partitions with a doorway (gap at z ∈ [0, 1.4]) — none between rooms the type opens up (open plan)
    for (let i = 1; i < n; i++) {
        const x = rooms[i].x0, g0 = -0.1, g1 = 1.3;
        if (rooms[i].open) { box(0.16, 0.16, D, trim, x, WALL - 0.08, 0); continue; }      // (just a beam where the wall was)
        box(0.12, WALL, g0 + D / 2, wallM[i % 2], x, WALL / 2, (-D / 2 + g0) / 2);
        box(0.12, WALL, D / 2 - g1, wallM[i % 2], x, WALL / 2, (g1 + D / 2) / 2);
        box(0.14, 0.3, g1 - g0, wallM[i % 2], x, WALL - 0.15, (g0 + g1) / 2);
        rt.cols.push({ id: "p" + i, x0: x - 0.1, x1: x + 0.1, z0: -D / 2, z1: g0, on: true }, { id: "q" + i, x0: x - 0.1, x1: x + 0.1, z0: g1, z1: D / 2, on: true });
        V.walls.push([x, -D / 2, x, g0], [x, g1, x, D / 2]);
    }
    // the front: a low cut-away wall (dollhouse) with the front door (the living room's — the two-family's porch)
    const L = room("living"), doorX = room(plan.door).cx + plan.doorDx;
    box(doorX - 0.62 - x0, 0.5, 0.12, trim, (x0 + doorX - 0.62) / 2, 0.25, D / 2);
    box(-x0 - doorX - 0.62, 0.5, 0.12, trim, (doorX + 0.62 - x0) / 2, 0.25, D / 2);
    rt.cols.push({ id: "f1", x0: x0 - 1, x1: doorX - 0.62, z0: D / 2 - 0.12, z1: D / 2 + 1, on: true }, { id: "f2", x0: doorX + 0.62, x1: -x0 + 1, z0: D / 2 - 0.12, z1: D / 2 + 1, on: true });
    const door = kit("Door"); door.position.set(doorX, 0, D / 2); rt.add(door);
    rt.spots.door = { x: doorX, z: D / 2 - 0.8, ry: Math.PI };
    const tint = tinter(rt, T);         // (the type's recolours: the couch, the rug, the wood, the curtains)
    // windows: on the back wall, as many as the type gives the room (night outside → dark glass)
    V.windows = [];
    // (ci/lookpass3: the street outside by the hour — the same painted view as Ima's windows (interiors/dress.js
    //  windowView): a plane just inside the glass, behind the bars, one texture for the house. The kit's glass alone read
    //  as a blank white pane by day and a black one at dusk.)
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    if (hour == null && ctx.atmos && typeof ctx.atmos.night === "number") hour = ctx.atmos.night > 0.5 ? 22 : 12;
    let viewMat = null;
    const view = () => {
        if (viewMat) return viewMat;
        const c = document.createElement("canvas"); c.width = 256; c.height = 266;
        windowView(c.getContext("2d"), c.width, c.height, hour, { blinds: false, frame: "rgba(0,0,0,0)", suburb: home.town === "lakewood" });      // (the kit window has its own frame + bars)
        const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        return (viewMat = rt.own(new THREE.MeshBasicMaterial({ map: tex, color: "#EDEDED", toneMapped: false })));
    };
    const viewGeo = rt.own(new THREE.PlaneGeometry(1.2, 1.25)), panes = [];
    for (const r of rooms) {
        windowsOf(T, r, WALL).forEach((wd, j) => {
            const low = home.basement && plan.id !== "basement";
            const wx = r.cx + wd.dx, wy = low ? 2.15 : wd.y, sy = low ? 0.55 : wd.sy;
            const w = kit("Window"); if (tint) tint(w); w.position.set(wx, wy, -D / 2); if (sy !== 1 || wd.sx !== 1) w.scale.set(wd.sx, sy, 1); rt.add(w);
            panes.push(new THREE.Matrix4().compose(new THREE.Vector3(wx, wy, -D / 2 + 0.012), new THREE.Quaternion(), new THREE.Vector3(wd.sx || 1, sy, 1)));
            V.windows.push({ x: wx, z: -D / 2 + 0.75, room: r.type, j, high: wy - sy * 0.6 > 1.4 });
        });
    }
    // the wall she came in through: seen from inside only (it was the bare backdrop: a beige sheet as soon as she turned round)
    houseFront(rt, { rooms: rooms.map((r, i) => Object.assign({ color: wallM[i % 2].color }, r)), doorX, z: D / 2 - 0.07, h: WALL, seed, low: !!home.basement, pane: (x, y, sx, sy) => {
        const m = new THREE.Matrix4().makeRotationY(Math.PI); m.scale(new THREE.Vector3(sx, sy, 1)); m.setPosition(x, y, D / 2 - 0.105); panes.push(m); } });
    { const m = new THREE.Matrix4().makeRotationY(Math.PI); m.scale(new THREE.Vector3(2.4, 2.3, 1)); m.setPosition(doorX, 1.38, D / 2 + 0.75); panes.push(m); }      // (the street through the front door, when it stands open)
    if (panes.length) { const im = new THREE.InstancedMesh(viewGeo, view(), panes.length); im.name = "WindowView"; panes.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); rt.add(im); }
    // ── furniture (+ colliders: tall pieces block a resident's view; low ones only hide her while she crouches) ──
    // (nothing solid in a doorway / the strip inside the front door — interiors/clear.js; the owner: "a tv blocks some
    //  of the entrances")
    const zones = doorZones({ xs: rooms.slice(1).map(r => r.x0), doorX, D });
    V.clearZones = zones;
    // 🧭 ROOM TO WALK (layout.js): one placement pass for every piece on the floor — the lane door → every room stays clear,
    //    big pieces keep a gap she can walk through (or sit together as one group), nothing tall in front of a window
    const LY = V.layout = new Layout({ rooms, D, doorX, windows: V.windows, zones });
    V.at = {};
    let curRoom = null;
    /** Build kit piece `name` where the layout put it (p: { x, z, ry, rect, solid, view }). */
    const build1 = (name, p, opts = {}) => {
        // (a household may say its things stand somewhere else by now: features/oneinch, an inch a night)
        if (home.nudge && curRoom && p.rect) { try { p = home.nudge(curRoom.type, name, p) || p; } catch (e) { console.error("[homes] nudge", e); } }
        // (a type can swap a kit piece for its own, same footprint: Bubbe's china cabinet)
        const sw2 = T.swap && curRoom && T.swap[curRoom.type + ":" + name];
        const o = (sw2 && swapPiece(sw2)) || kit(name);
        if (sw2) o.traverse(m => { if (m.isMesh && m.geometry) rt.own(m.geometry); });
        else if (tint) tint(o);
        o.position.set(p.x, 0, p.z); o.rotation.y = p.ry || 0; if (opts.s) o.scale.setScalar(opts.s); rt.add(o);
        o.traverse(m => { if (m.isMesh) { m.castShadow = false; } });
        if (p.solid !== false && p.rect) rt.cols.push({ id: name, x0: p.rect.x0, x1: p.rect.x1, z0: p.rect.z0, z1: p.rect.z1, on: true, view: p.view || "" });
        const rec = { name: sw2 ? "Swap_" + sw2 : name, o, x: p.x, z: p.z, ry: p.ry || 0, room: curRoom ? curRoom.type : null, s: opts.s || 1 };
        (V.pieces || (V.pieces = [])).push(rec);       // (✋ usables: features/usables via usables-house.js)
        const key = opts.id || name;
        if (!V.at[key]) V.at[key] = rec;
        if (curRoom && !V.at[curRoom.type + ":" + key]) V.at[curRoom.type + ":" + key] = rec;
        return o;
    };
    /** Place + build a piece: spec { name, w, d, ry, view, group, small, at: [spots] } (in curRoom) → its object | null. */
    const putSpec = (spec) => {
        const p = LY.place(Object.assign({ room: curRoom || LY.roomOf(spec.at && spec.at[0] ? spec.at[0].x : 0) }, spec));
        if (!p) { (V.moved = V.moved || []).push("-" + (spec.id || spec.name)); return null; }
        return build1(spec.name, p, spec);
    };
    // (the type's dressing + other features still say put(name, x, z, ry, w, d, view): the same pass)
    const put = (name, x, z, ry = 0, colW = 0, colD = 0, view = "") => colW
        ? putSpec({ name, w: colW, d: colD, ry, view, at: [{ x, z, ry }], slide: 1.6 })
        : build1(name, { x, z, ry, solid: false });
    /** A chair: decoration she walks through — only where it doesn't stand in the lane, a doorway or a piece. */
    V.chairs = [];
    // (a chair is part of its table's group — it stands right at it — but keeps out of the lane, a doorway and everything else)
    const chair = (x, z, ry, group) => { const rc = rectOf(x, z, 0.44, 0.44, 0); if (LY.why(rc, { small: true, room: curRoom, group })) return null; LY.take({ name: "Chair", small: true, solid: false, room: curRoom, group }, x, z, ry, rc); V.chairs.push({ x, z }); return build1("Chair", { x, z, ry, solid: false }); };
    const onWall = (name, x, y) => { if (T.bare && name === "Picture") return null; const o = kit(name); o.position.set(x, y, -D / 2); rt.add(o); return o; };
    const fr = (p, d, side = 0) => ({ x: p.x + Math.sin(p.ry || 0) * d + Math.cos(p.ry || 0) * side, z: p.z + Math.cos(p.ry || 0) * d - Math.sin(p.ry || 0) * side });
    const surf = {};
    const hasBaby = cast.includes("baby");
    for (const r of rooms) {
        const cx = r.cx, bz = -D / 2;
        curRoom = r;
        const list = FURNISH[r.type];
        if (list) {
            // (the living room + the kids' room, mirrored in about half the houses — seeded: every house its own arrangement)
            const flip = (r.type === "living" || r.type === "kids") && !home.inside && (hash(home.key + ":flip:" + r.type) & 1) === 1;
            r.flip = flip;
            const F = frameOf(LY, r, doorX, flip);
            for (const sp of list.filter(q => q.need).concat(list.filter(q => !q.need))) {
                if (sp.baby && !hasBaby) continue;
                if (sp.types && !sp.types.includes(plan.id)) continue;
                if (sp.name === "Crib" && room("kitchen")) continue;                  // (with a kitchen the baby has the high chair)
                if (sp.alt && F.at(sp.alt)) continue;                                  // (the little table: only when the big one didn't fit)
                if (sp.door && !(doorX >= r.x0 && doorX < r.x1)) continue;           // (the coat rack: by the front door)
                const sw = T.swap && T.swap[r.type + ":" + sp.name], sz = sw && SWAP_SIZE[sw];
                // (a type can ask for its own spots for a piece — the starter's TV on the back wall: types.js `at`)
                const own = T.at && T.at[r.type + ":" + (sp.id || sp.name)];
                putSpec(Object.assign({}, sp, { id: sp.id || sp.name, at: (own ? own(r, F) : []).concat(own && own.only ? [] : sp.at(r, F)) }, sz ? { w: sz[0], d: sz[1] } : {}));
            }
        }
        const A = n => V.at[r.type + ":" + n];
        if (r.type === "living") {
            const C = A("Couch"), CT = A("CoffeeTable"), B = A("Bookcase"), CR = A("CoatRack");
            if (C) { const rg = kit("Rug"); rg.position.set(C.x, 0, CT ? CT.z - 0.1 : C.z + 1.2); if (tint) tint(rg); rt.add(rg); }
            onWall("Picture", C ? C.x : cx - 0.8, 1.75);
            if (C) surf.couch = { x: C.x, z: C.z + 0.7, y: 0.62 };
            if (CR) surf.coat = { x: CR.x, z: CR.z - 0.5, y: 0.05 };
            if (B) { const f = fr(B, 0.65); surf.souvenir = { x: f.x, z: f.z, kind: "shelf", ry: B.ry, at: { x: B.x, z: B.z } }; }
        } else if (r.type === "kitchen") {
            const Ct = A("Counter"), S = A("Stove"), Fr = A("Fridge"), KT = A("KitchenTable") || A("SmallTable");
            if (KT) {
                const k = KT.s || 1, off = 0.85 * k + 0.05;
                chair(KT.x - off, KT.z, Math.PI / 2, "ktable");
                if (!A("HighChair")) chair(KT.x + off, KT.z, -Math.PI / 2, "ktable");
                chair(KT.x, KT.z - off, 0, "ktable");
            }
            onWall("WallPhone", cx - 2.55, 1.45);
            V.phone = { x: cx - 2.55, z: bz + 0.65 };
            if (S) surf.stove = { x: S.x, z: S.z + 0.02, y: 0.95 };
            if (Ct) { surf.counter = { x: Ct.x - 0.75, z: Ct.z, y: 0.92 }; surf.sink = { x: Ct.x + 0.8, z: Ct.z, y: 0.92 }; }
            if (KT) surf.ktable = { x: KT.x, z: KT.z, y: 0.78 * (KT.s || 1) };
            if (Fr) surf.fridge = { x: Fr.x, z: Fr.z + 0.6, kind: "fridge" };
        } else if (r.type === "dining") {
            const Tb = A("ShabbosTable"), B = A("Bookcase");
            if (Tb) {
                for (const sx of [-0.65, 0.05, 0.75]) { chair(Tb.x + sx, Tb.z - 0.82, 0, "dtable"); chair(Tb.x + sx, Tb.z + 0.82, Math.PI, "dtable"); }
                chair(Tb.x - 1.55, Tb.z, -Math.PI / 2, "dtable");
                surf.table = { x: Tb.x + 0.6, z: Tb.z, y: 0.8 };
            }
            onWall("Picture", cx - 1.2, 1.8);
            if (B) { const f = fr(B, 0.65); surf.dsouvenir = { x: f.x, z: f.z, kind: "shelf", ry: B.ry, at: { x: B.x, z: B.z } }; }
        } else if (r.type === "kids") {
            const Bk = A("BunkBed"), TB = A("ToyBox"), Dk = A("Desk");
            onWall("Poster", cx + (r.flip ? -1.9 : 1.9), 1.6);
            if (TB) surf.toybox = { x: TB.x, z: TB.z, y: 0.55, ry: TB.ry };
            if (Bk) surf.bunk = { x: Bk.x, z: Bk.z, y: 0.62 };
            if (Dk) surf.desk = { x: Dk.x, z: Dk.z, y: 0.72, ry: Dk.ry };      // (where the desk really went)
        }
    }
    curRoom = null;
    // ── the type's own look: its clutter (ONE merged Kit) + a few solid pieces, through the same placement pass (types.js) ──
    {
        const fitAt = (x, z, hw, hd) => { const p = LY.place({ id: "probe", w: hw * 2, d: hd * 2, at: [{ x, z }], slide: 2.0, solid: false }); if (!p) return null; LY.placed.pop(); return { x: p.x, z: p.z }; };
        // (the back wall's taken spans — windows, pictures, posters — for the things who-lives-here hangs up)
        const wallUsed = V.windows.map(w => ({ room: w.room, x0: w.x - 1.1, x1: w.x + 1.1, y0: 0, y1: 9 }));
        for (const [nm, rm, dy0, dy1, half] of [["Couch", "living", 1.4, 2.1, 0.55], ["ShabbosTable", "dining", 1.45, 2.15, 0.55]]) { const p0 = V.at[rm + ":" + nm]; if (p0) wallUsed.push({ room: rm, x0: (rm === "dining" ? room("dining").cx - 1.2 : p0.x) - half, x1: (rm === "dining" ? room("dining").cx - 1.2 : p0.x) + half, y0: dy0, y1: dy1 }); }
        if (room("kitchen")) wallUsed.push({ room: "kitchen", x0: room("kitchen").cx - 2.8, x1: room("kitchen").cx - 2.3, y0: 0.8, y1: 2.0 });
        if (room("kids")) { const kx = room("kids").cx + (room("kids").flip ? -1.9 : 1.9); wallUsed.push({ room: "kids", x0: kx - 0.4, x1: kx + 0.4, y0: 1.1, y1: 2.1 }); }
        for (const pc of V.pieces || []) if (/Bookcase|Fridge|BunkBed|Swap_/.test(pc.name) && Math.abs(pc.ry || 0) < 0.1 && pc.room) wallUsed.push({ room: pc.room, x0: pc.x - 0.85, x1: pc.x + 0.85, y0: 0, y1: 2.2 });
        V.whoPieces = [];
        V.who = whoOf(home, plan.id);
        const extra = ctx.enabled("homes") ? (api => { V.dressed = dressWho(Object.assign(api, { wallUsed, whoPieces: V.whoPieces }), V.who); }) : null;
        const kk = dressHouse(T, { rooms, room, roomAt, D, wall: WALL, doorX, R, fitAt, put, layout: LY, at: (n, rm) => V.at[(rm ? rm + ":" : "") + n] || null,
            addCol: (id, a, b, c, d2, view, reserved) => { rt.cols.push({ id: /^who_/.test(id) ? id : "t_" + id, x0: a, x1: b, z0: c, z1: d2, on: true, view }); if (!reserved) LY.take({ id: "t_" + id, name: id, room: roomAt((a + b) / 2) }, (a + b) / 2, (c + d2) / 2, 0, { x0: a, x1: b, z0: c, z1: d2 }); } }, extra);
        // (the type's clutter is ONE merged mesh that spans the house — pipes along the ceiling, moulding wall to wall — so the
        //  engine would size it as the room's shell and clip the lens to it; it's furniture: fade it, never stop at it)
        if (kk) { const g = kk.build("HouseType"); g.traverse(o => { if (o.isMesh && o.geometry) { rt.own(o.geometry); o.userData.fadeOk = true; o.userData.wallLike = false; } }); rt.add(g); }
        const snd = soundOf(T);
        if (snd) rt.every(9, 17, () => { if (!rt.disposed) snd(); }, { gate: false, first: 4 });
    }
    // ── 🧩 other features' things in this house (ctx.homes.addInside — features/secrets): the same placement pass ──
    if (INSIDE.length && !home.family && !home.special && !home.menu) for (const [id, fn] of INSIDE) {
        try { fn(insideApi(rt, V, id, plan)); } catch (e) { console.error("[homes] inside", id, e); }
    }
    V.surf = surf;
    // ── the items to grab ──
    const where = { pan: surf.stove, seltzer: surf.counter || surf.table, chicken: surf.toybox || surf.couch, pillow: surf.couch || surf.bunk,
        kugel: surf.table || surf.ktable, blower: surf.coat, balloon: surf.desk || surf.sink };
    for (const id of PICKUP_ORDER) {
        const at = where[id];
        if (!at) continue;
        const it = ITEMS[id], obj = itemProp(it.prop);
        obj.position.set(at.x + (id === "blower" ? (at.x < doorX ? -0.55 : 0.55) : id === "seltzer" ? 0.4 : id === "chicken" && !surf.toybox ? 0.5 : 0), (at.y || 0) + 0.04, at.z + 0.05);
        obj.rotation.x = id === "blower" ? 0 : -Math.PI / 2;
        if (id === "kugel" || id === "blower") obj.rotation.x = 0;
        if (id === "kugel") obj.position.y += 0.02;
        rt.add(obj);
        V.items[id] = { id, obj, home: obj.position.clone(), rot: obj.rotation.clone(), taken: false, used: false };
        rt.hot({ id: "grab_" + id, x: obj.position.x, z: at.z + 0.5, r: id === "blower" ? 0.75 : 1.35, label: `${it.emoji} Grab the ${it.name}`, enabled: () => !V.items[id].taken, action: r2 => grab(r2, id) });      // (the blower hangs by the door: "Grab the leaf blower" was the first thing every house said)
    }
    // ── other features' pickups (features/houseitems): two a house, picked by the house's seed, on a free surface ──
    const SURF = { counter: surf.counter || surf.table, table: surf.table || surf.ktable, couch: surf.couch || surf.bunk, shelf: surf.souvenir || surf.dsouvenir || surf.coat,
        coat: surf.coat, sink: surf.sink || surf.counter };
    const extra = EXTRA.filter(e => SURF[e.surface]);
    // (ROOM TO WALK: the two land on two DIFFERENT surfaces, and not one the house's own pickups already crowd — the coat
    //  rack by the door held the leaf blower, a broom AND a hat, three ✋ in a step)
    const busy = new Set(Object.values(V.items).map(it => `${Math.round(it.home.x * 2)}:${Math.round(it.home.z * 2)}`)), usedS = new Set();
    for (let k = 0, tries = 0; k < Math.min(2, extra.length) && tries < extra.length * 2; tries++) {
        const e = extra[(seed + k * 7 + tries * 3) % extra.length];
        if (V.items[e.id] || usedS.has(SURF[e.surface])) continue;
        const at = SURF[e.surface];
        if (busy.has(`${Math.round(at.x * 2)}:${Math.round(at.z * 2)}`) && tries < extra.length) continue;
        usedS.add(at);
        const obj = itemProp(e.prop);
        obj.position.set(at.x - 0.4 + k * 0.3, (at.y || 0) + 0.04, at.z + 0.1);
        k++;
        rt.add(obj);
        V.items[e.id] = { id: e.id, obj, home: obj.position.clone(), rot: obj.rotation.clone(), taken: false, used: false };
        const it = ITEMS[e.id];
        rt.hot({ id: "grab_" + e.id, x: obj.position.x, z: at.z + 0.5, r: 1.35, label: `${it.emoji} Grab the ${it.name}`, enabled: () => !V.items[e.id].taken, action: r2 => grab(r2, e.id) });
    }
    // ── loot ──
    if (surf.couch) rt.hot({ id: "couch", x: surf.couch.x - 0.6, z: surf.couch.z, r: 1.2, label: "🛋️ Dig in the couch cushions", action: r2 => couch(r2) });
    const cho = sd.cholent || "ready";
    if (surf.stove && cho !== "none") rt.hot({ id: "cholent", x: surf.stove.x + 0.2, z: surf.stove.z + 0.75, r: 1.0, pull: 0.6,          // (the tap and the oven, a step off, won everywhere she could stand)
        label: () => cho === "notYet" ? "🍲 Peek at the cholent (it's not ready…)" : V.mode === "guest" ? "🍲 Have some cholent" : "🍲 Eat the cholent", enabled: () => !RUN.cholent.has(home.key), action: r2 => cholent(r2) });
    const sv = surf.fridge || surf.souvenir || surf.dsouvenir;
    if (sv) rt.hot({ id: "souvenir", x: sv.x, z: sv.z, r: 1.1, label: "🎁 Pocket a souvenir", enabled: () => !RUN.souvenir.has(home.key), action: r2 => souvenir(r2) });
    for (const w of V.windows) rt.hot({ id: "win_" + w.room + (w.j ? w.j : ""), x: w.x, z: w.z, r: 1.15, label: "🪟 Jump out the window", action: r2 => jumpOut(r2, w) });
    rt.hot({ id: "door", x: doorX, z: D / 2 - 0.6, r: 1.3, label: "🚪 Walk out the front door", action: r2 => { V.exit = "door"; r2.leave(); } });
    // ── 🔐 the peek + the looks + (in about one house in five) the safe (safes.js) ──
    if (ctx.enabled("safes")) try { safesBuild(rt, V, { surf, rooms, D, W: 6.2, noise: r => makeNoise(rt, r), bang: at => bang(rt, at) }); } catch (e) { console.error("[homes] safes", e); }
    // ── ✋ everything that looks usable is usable (usables-house.js: sit, open, switch, the TV…) ──
    if (ctx.enabled("usables")) try { houseUsables(rt, V, { D, doorX, noise: r => makeNoise(rt, r), distract: (sec, line) => distract(rt, sec, line), bang: () => bang(rt) }); } catch (e) { console.error("[homes] usables", e); }
    // ── the residents ──
    const spotsFor = {
        bubbe: [room("kitchen") && { x: room("kitchen").cx + 1.4, z: -D / 2 + 1.15, ry: Math.PI, path: [[room("kitchen").cx + 1.4, -D / 2 + 1.15], [room("kitchen").cx - 1.0, -D / 2 + 1.05]] }],
        dad: [{ x: (room("kids") || L).cx, z: 1.6, ry: 0, path: [[(room("kids") || L).cx, 1.6], [L.cx - 0.5, 1.7], [(room("dining") || L).cx, 1.7]] }],
        mom: [room("dining") ? { x: room("dining").cx - 0.6, z: 0.95, ry: Math.PI, path: [[room("dining").cx - 0.8, 0.95], [room("dining").cx + 1.0, 0.95], [room("dining").cx + 1.4, -1.4]] }
            : { x: room("kitchen").cx - 0.6, z: 0, ry: Math.PI, path: [[room("kitchen").cx - 0.6, 0], [room("kitchen").cx + 1.0, -1.2]] }],
        boy: [room("kids") ? { x: room("kids").cx + 0.9, z: 0.4, ry: Math.PI, path: [[room("kids").cx + 0.9, 0.3], [room("kids").cx - 0.6, 0.9]] } : { x: L.cx - 0.8, z: 1.3, ry: Math.PI }],
        girl: [room("kids") ? { x: room("kids").cx + 0.3, z: 1.25, ry: Math.PI, sit: true } : { x: L.cx - 1.6, z: 1.5, ry: Math.PI }],
        // (in the high chair / the crib where the placement pass put them — layout.js)
        baby: [V.at["kitchen:HighChair"] ? { x: V.at["kitchen:HighChair"].x, z: V.at["kitchen:HighChair"].z, ry: V.at["kitchen:HighChair"].ry, y: 0.5, sit: true }
            : V.at["kids:Crib"] ? { x: V.at["kids:Crib"].x, z: V.at["kids:Crib"].z, ry: V.at["kids:Crib"].ry, y: 0.42, sit: true }
            : { x: (room("kids") || L).cx - 1.0, z: 1.6, ry: Math.PI / 2, y: 0.42, sit: true }],
        cat: [{ x: L.cx + 0.6, z: 0.9, ry: 0, roam: true }],
        dog: [{ x: L.cx - 0.2, z: 1.2, ry: 2.2, sleep: true }],
    };
    // the zeidy (a household extra, life.js) stands where a dad would when the scene doesn't say
    spotsFor.zeidy = [{ x: L.cx + 1.0, z: -D / 2 + 0.85, ry: -0.5, sit: true }];
    // ── the scene: who's where, the props, the zones (stage.js) ──
    const A = V.A = anchors(V, rt, cast);
    const ST = stageScene(sd, cast, A, rt, (scene && scene.w) || {});
    const dadLook = sd.dad || "dressed";
    const addRes = (id, kind, sp, opts = {}) => {
        const K = KINDS[kind];
        if (!K || !sp || !models[K.key]) return null;
        const colors = opts.colors || (kind === "dad" ? (DAD_LOOK[dadLook] || DAD_LOOK.dressed) : K.colors || null);
        const rec = rt.person(id, K.key, sp, { faceLulu: false, collide: !K.animal, r: K.animal ? 0.25 : 0.33, pose: sp.sit || sp.sleep ? { sit: true } : {}, name: opts.name || kind, colors });
        const res = { id, kind, K, rec, p: rec.p, name: opts.name || kind, meter: 0, state: "routine", t: 0, path: sp.path || null, pi: 0, wait: 1 + R() * 2,
            stun: 0, fx: null, friendly: hm.mode === "guest" || (hm.mode === "kid" && (kind === "boy" || kind === "girl")) || !!K.crowd || !!(sd.crowd && opts.extra),
            sit: !!sp.sit, sleep: !!sp.sleep && !sp.awake, roam: !!sp.roam, lie: !!sp.lie, pose0: sp.pose || null, fast: !!sp.fast, dressed: kind === "dad" ? dadLook !== "towel" : true,
            fooled: 0, y0: sp.y || 0, seen: null, said: {}, fight: null, cool: 0, home0: { x: sp.x, z: sp.z }, ind: null, cone: null, eat: 0, prop: null };
        if (res.sleep || res.sit) rec.pose = { sit: true };
        if (res.pose0) rec.pose = Object.assign({ sit: res.sit }, res.pose0);
        if (sp.prop) { const hp = heldProp(rt, sp.prop); if (hp) { res.held = hp; rt.hold(rec.p, hp, { y: -0.42, z: 0.02 }); } }
        res.cone = makeCone(rt, K);
        res.ind = makeIndicator(rt);
        V.res.push(res);
        rt.hot({ id: "res_" + id, who: id, track: true, r: K.animal ? 1.3 : 1.55, label: () => resLabel(V, res), action: r2 => useOn(r2, res) });
        return res;
    };
    // 👪 who lives here (who.js): the grown-up with the trade dresses for it, and on an ordinary weekday is busy with it —
    //    their own thing in hand (never on Shabbos / Yom Tov: nothing of work is in a hand then)
    const W = V.who, wk = W && sd && !(scene && scene.w && (scene.w.shabbos || scene.w.yomtov));
    const tradeKind = W ? ["dad", "mom", "bubbe", "zeidy"].find(k => cast.includes(k)) : null;
    const busyT = W && TRADE_BUSY[W.trade];
    for (const kind of cast) {
        const P0 = ST.place[kind];
        const sp = P0 ? { x: P0.x, z: P0.z, ry: P0.ry, y: P0.y, path: P0.path, sit: P0.sit, sleep: P0.sleep, lie: P0.lie, prop: P0.prop, pose: P0.pose, awake: P0.awake, fast: P0.fast }
            : (spotsFor[kind] || [])[0];
        // Purim: everyone's in costume (the same costumes on every screen — the house's seed)
        const costume = sd.costumes && !KINDS[kind].animal && kind !== "baby" ? COSTUMES[(seed + kind.length * 7 + kind.charCodeAt(0)) % COSTUMES.length] : null;
        const tradeLook = kind === tradeKind && W && TRADES[W.trade].look && (kind !== "dad" || dadLook === "dressed") ? Object.assign({}, kind === "dad" ? DAD_LOOK.dressed : {}, TRADES[W.trade].look) : null;
        if (sp && kind === tradeKind && busyT && wk && /^(ordinary|quiet)$/.test(sd.id || "") && !sp.prop && !sp.sit && !sp.sleep && !sp.lie && R() < 0.75) sp.prop = busyT.held;
        const res = addRes(kind, kind, sp, { name: home.names && home.names[kind] || kind, colors: (P0 && P0.colors) || costume || (home.colors && home.colors[kind]) || tradeLook || looksOf(home.key, kind, dadLook) || null });
        if (res && kind === tradeKind && W) res.trade = W.trade;
        if (res && W && W.teen === kind) res.teen = true;
    }
    ST.extras.forEach((e, i) => addRes(`x${i}_${e.kind}`, e.kind, e, { name: e.name || e.kind, colors: e.colors || null, extra: true }));
    // (a last word for everyone on their feet: never inside a piece — another feature's things included (addInside), which
    //  can stand where a scene's spot was written)
    for (const q of V.res) {
        if (q.sit || q.sleep || q.lie || q.y0 > 0.05) continue;
        const o = q.p.obj.position, c = clearSpot(rt, { x: o.x, z: o.z });
        if (Math.hypot(c.x - o.x, c.z - o.z) > 0.01) { o.x = c.x; o.z = c.z; q.home0 = { x: c.x, z: c.z }; }
    }
    V.props = buildProps(rt, ST.props);
    if (hm.job) { try { setupJob(rt, V, hm.job, {}); } catch (e) { console.error("[homes] job", e); } }
    V.zones = ST.zones;
    // the scene's chatter (bubbles, not toasts), and the violin
    if (sd.ambient) rt.every(3.8, 6.5, r2 => ambient(r2), { gate: false, first: 1.6 });
    if (sd.ambient && sd.ambient.yard) { V.yard = new THREE.Object3D(); V.yard.position.set(L.cx + 0.9, 1.2, -D / 2 - 0.4); rt.add(V.yard); }
    if (sd.task) setupTask(rt, V, sd.task);
    // where she comes in
    let start = rt.spots.door;
    if (hm.via === "window") { const w = pick(V.windows.filter(x => x.room !== "kids")) || V.windows[0]; start = windowLanding(rt, w); }
    rt.lulu.obj.position.set(start.x, 0, start.z);
    rt.lulu.obj.rotation.y = start.ry;
    // the title + presence (friends in a 🎉 party see "🏠 in the Goldbergs' house")
    const pl = plural(home.name), label = home.inside ? home.inside.label : `the ${pl}' house`;
    DEF.name = home.inside ? home.inside.name : `The ${pl}' house`; DEF.title = home.inside ? home.inside.title : `🏠 THE ${pl.toUpperCase()}`;
    if (ctx.interiors.home) ctx.interiors.home.name = DEF.name;
    rt.chip.querySelector(".int-title").textContent = DEF.title;
    try { if (ctx.party && ctx.party.active && ctx.party.presence) ctx.party.presence({ mode: "in", icon: "🏠", label: `in ${label}` }); } catch (e) { /* no party */ }
    // a warm lamp (the 3 a.m. kitchen: just the fridge light)
    const dim = sd.lights === "dim";
    const lamp = new THREE.PointLight(dim ? "#9FB4FF" : T.lamp.c, dim ? 1.6 : T.lamp.i, dim ? 9 : Math.max(14, total * 0.62), 1.6); lamp.position.set(dim ? (room("kitchen").cx + 1.5) : 0, 2.4, 0.5); rt.add(lamp);
    V.lamp = lamp;
    // the opening beat
    rt.timers.push({ once: true, t: 0.35, gate: false, fn: () => {
        if (hm.via === "window") rt.bubble(pick(WINDOW_IN), rt.lulu.obj, 2.6);
        else if (hm.mode === "sneak") rt.bubble("*tiptoes in* ...hello? 🤫", rt.lulu.obj, 2.2);
        else if (hm.mode === "kid") rt.bubble("*whispers* Thanks, kiddo. 🤫", rt.lulu.obj, 2.2);
        // (+ the quiet roll, the first few sneaks: one line, the same toast — ci/roll)
        const rollTip = (HS.rollTips || 0) < 3 ? ` · ${input.device === "touch" ? "🤸" : glyph("footMove").replace(/<[^>]+>/g, "")} roll past a look` : "";
        if (rollTip && hm.mode !== "guest") { HS.rollTips = (HS.rollTips || 0) + 1; saveSoon(); }
        if (hm.mode !== "guest") H.toast(`🤫 ${input.device === "touch" ? "tap SNEAK" : glyph("item").replace(/<[^>]+>/g, "") + " crouch to sneak"} · grab things · use them on people${rollTip}`, "pink", { key: "homes:hint" });
        else treat(rt);
    } });
    // 🧭 ✋ spots never stacked, never in a piece (layout.js spread): the grabs give way first, the door + windows last
    try {
        const prio = h => h.id === "door" ? 9 : /^win_/.test(h.id) ? 8 : /^safe_/.test(h.id) ? 7 : /^(couch|cholent|souvenir)$/.test(h.id) ? 6 : /^(look_|task_)/.test(h.id) ? 5 : /^use_/.test(h.id) ? 3 : 2;
        const B = rt.bounds, free = (x, z) => { if (x < B.x0 + 0.05 || x > B.x1 - 0.05 || z < B.z0 + 0.05 || z > B.z1 - 0.05) return false; return !rt.cols.some(c => c.on && Math.hypot(x - clamp(x, c.x0, c.x1), z - clamp(z, c.z0, c.z1)) < 0.32); };
        V.hotStuck = spread(rt.hots.filter(h => !h.track && h.x != null).sort((a, b) => prio(a) - prio(b)), free, { reach: 2.6 });
        // (a ✋ with nowhere of its own left — a crowded kitchen: a second window, an extra thing to grab — is left out rather
        //  than stacked on another; she always keeps the door and at least one window)
        const wins = () => rt.hots.filter(h => /^win_/.test(h.id)).length;
        for (const id of V.hotStuck.slice()) {
            const k = rt.hots.findIndex(h => h.id === id);
            if (k < 0 || id === "door" || /^(safe_|look_|task_|sx_)/.test(id) || (/^win_/.test(id) && wins() <= 1)) continue;
            rt.hots.splice(k, 1);
            const it = /^grab_/.test(id) && V.items[id.slice(5)];
            if (it) { it.obj.visible = false; it.left = true; }
            (V.hotLeft = V.hotLeft || []).push(id);
            V.hotStuck.splice(V.hotStuck.indexOf(id), 1);
        }
    } catch (e) { V.spreadErr = String(e && e.stack || e); console.error("[homes] spread", e); }
    rt.extraEl.innerHTML = "";
    if (ctx.G) { V.hint = ctx.G.hint; ctx.G.hint = ""; }        // (foot's "find a car" hint doesn't belong in a living room)
    emit("homes:enter", { key: home.key, name: home.name, mode: hm.mode, via: hm.via, scene: sd.id || null });
}
// ── 🧩 THE PLACEMENT SERVICE (ci/insides → ci/secrets, roadmap 71): another feature puts its things in houses only through
//    this — ctx.homes.addInside(id, fn); fn(H) runs in every house build after the furniture + the type's dressing, before
//    the residents (so they stand clear of it). Everything it asks for is seeded by the door + its own tag. ──
export const INSIDE = [];
/** ctx.homes.addInside(id, fn) → unregister. */
export function addInside(id, fn) {
    if (!id || typeof fn !== "function") return () => { };
    const k = INSIDE.findIndex(q => q[0] === id); if (k >= 0) INSIDE.splice(k, 1);
    INSIDE.push([id, fn]);
    return () => { const i = INSIDE.findIndex(q => q[0] === id && q[1] === fn); if (i >= 0) INSIDE.splice(i, 1); };
}
function insideApi(rt, V, id, plan) {
    const LY = V.layout, home = V.home, D = V.D;
    const rooms = V.rooms.map(r => ({ type: r.type, x0: r.x0, x1: r.x1, cx: r.cx, w: r.w }));
    const H = {
        key: home.key, type: plan.id, mode: V.mode, rooms, D, wall: V.wall,
        home: { name: home.name, cast: (home.cast || []).slice(), names: Object.assign({}, home.names || {}), traits: (home.traits || []).slice(), who: whoOf(home, plan.id) },
        /** A seeded random stream: the same door + tag → the same numbers on every visit and every screen. */
        rng: tag => rngOf(hash(home.key + ":" + id + ":" + (tag || ""))),
        /** A free footprint w × d with `clear` m of walkable floor in front of it, RESERVED → { x, z, ry, room } | null. */
        spot({ w = 0.5, d = 0.5, room = "any", against = "wall", clear = 0.45, tag = "", view = "" } = {}) {
            const want = room === "any" ? null : [].concat(room);
            const R = H.rng("spot:" + tag + ":" + w + "x" + d);
            const rs = V.rooms.filter(r => !want || want.includes(r.type)).sort((a, b) => hash(home.key + tag + a.type) - hash(home.key + tag + b.type));
            for (const r of rs) {
                const F = frameOf(LY, r, null), at = [];
                for (let i = 0; i < 5; i++) {
                    const u = R();
                    if (against !== "floor") at.push({ x: r.x0 + 0.4 + u * (r.w - 0.8), z: F.wz(d + clear) , ry: 0 });
                    if (against !== "wall") at.push({ x: r.x0 + 0.4 + u * (r.w - 0.8), z: LANE.z1 + 0.1 + (d + clear) / 2 + R() * Math.max(0, F.fz - LANE.z1 - d - clear - 0.1), ry: 0 });
                }
                // (reserve the piece AND the floor in front of it — `clear` m — so she can stand there; only the piece is solid)
                const p = LY.place({ id: "sx_" + id + ":" + tag, name: id, room: r, w, d: d + clear, view, at, slide: 0.6, solid: false });
                if (!p) continue;
                LY.placed.pop();
                const z = p.z - clear / 2, grp = "sx_" + id + ":" + tag, q = LY.take({ id: grp, name: id, room: r, view, group: grp }, p.x, z, 0, rectOf(p.x, z, w, d, 0));
                LY.take({ id: grp + ":front", name: id, room: r, small: true, group: grp }, p.x, z + d / 2 + clear / 2, 0, rectOf(p.x, z + d / 2 + clear / 2, w, clear, 0));
                return { x: q.x, z: q.z, ry: 0, room: r.type, w, d };
            }
            return null;
        },
        /** Put an Object3D at a spot (owned + disposed with the room); solid → a collider (view: "" | "low" | "tall"). */
        add(obj, at, { solid = true, view = "" } = {}) {
            if (!obj || !at) return null;
            obj.position.set(at.x, obj.position.y || 0, at.z); obj.rotation.y = at.ry || 0;
            obj.traverse(m => { if (m.isMesh) { if (m.geometry) rt.own(m.geometry); m.castShadow = false; } });
            rt.add(obj);
            if (solid && at.w) rt.cols.push({ id: "sx_" + id, x0: at.x - at.w / 2, x1: at.x + at.w / 2, z0: at.z - at.d / 2, z1: at.z + at.d / 2, on: true, view });
            return obj;
        },
        /** A ✋ / look spot in front of `at` (nudged off every other ✋ at the end of the build) → the hot. */
        look({ id: hid, at, label, r = 1.0, action, enabled, side = 0 } = {}) {
            if (!at || !hid || typeof action !== "function") return null;
            // (side: she stands that far to one side of the thing — the camera sees it past her; label may be a function)
            return rt.hot({ id: "sx_" + hid, x: at.x + side, z: at.z + (at.d || 0.4) / 2 + 0.45, r, label, enabled: enabled ? () => { try { return !!enabled(H); } catch (e) { return false; } } : undefined,
                action: () => { try { return action(H); } catch (e) { console.error("[homes] inside look", hid, e); } } });
        },
        bubble(text, who = "lulu") { const q = who === "lulu" ? null : V.res.find(x => x.kind === who); rt.bubble(text, q ? q.p.obj : rt.lulu.obj, 2.8); },
        noise(r = 1.5) { makeNoise(rt, r); },
        seen: () => !!V.spotted,
        get rt() { return rt; },
    };
    return H;
}
/** 👪 Every family its own looks (roadmap 71 a): seeded by the door + who — the same people on every visit and screen. */
const LOOKS = {
    mom: { Top: ["#7E57C2", "#26A69A", "#5C6BC0", "#8D6E63", "#EC407A", "#455A64", "#AD1457", "#00897B"], Bottom: ["#263238", "#37474F", "#4E342E", "#1A237E", "#3E2723"], Hair: ["#4E342E", "#3E2723", "#6D4C41", "#212121", "#8D6E63"] },
    bubbe: { Top: ["#B39DDB", "#F8BBD0", "#5E8C7A", "#90A4AE", "#CE93D8", "#B0BEC5"], Bottom: ["#37474F", "#4E342E", "#5D4037"], Hair: ["#E0E0E0", "#BDBDBD", "#D7CCC8", "#9E9E9E"] },
    boy: { Top: ["#81C784", "#4FC3F7", "#FFB74D", "#E57373", "#FFFFFF", "#9575CD", "#4DB6AC"], Bottom: ["#37474F", "#283593", "#212121", "#455A64"] },
    girl: { Top: ["#F06292", "#BA68C8", "#4FC3F7", "#FFD54F", "#81C784", "#FF8A65"], Bottom: ["#283593", "#4A148C", "#37474F", "#880E4F"] },
    dad: { Top: ["#FFFFFF", "#E3F2FD", "#F5F5F5", "#E8EAF6"] },
};
function looksOf(key, kind, dadLook) {
    const L = LOOKS[kind];
    if (!L || (kind === "dad" && dadLook !== "dressed")) return null;
    const R = rngOf(hash(key + ":look:" + kind)), out = kind === "dad" ? Object.assign({}, DAD_LOOK.dressed) : {};
    for (const k of Object.keys(L)) out[k] = L[k][Math.floor(R() * L[k].length)];
    return out;
}
/** What a dad wears in a scene (homes_dad is modelled in a towel — the break-in classic). */
// (ci/polish3: the "towel" look — bath time — is a long BATHROBE over pyjamas now, the same blue flip-flops: the model alone
//  is a bare chest + a towel, wrong for this game; never left uncoloured)
export const DAD_LOOK = { dressed: { Top: "#FFFFFF", Bottom: "#212121", Shoes: "#212121" }, pyjamas: { Top: "#90CAF9", Bottom: "#5C6BC0", Shoes: "#5C6BC0" },
    towel: { Top: "#7B2D3A", Bottom: "#7B2D3A", Tights: "#5C6BC0", Shoes: "#4FC3F7" } };
/** A line of the scene's chatter from someone who's home and calm. */
const COSTUMES = [{ Top: "#E53935", Bottom: "#212121" }, { Top: "#FDD835", Bottom: "#1E88E5" }, { Top: "#8E24AA", Bottom: "#FFD54F" }, { Top: "#43A047", Bottom: "#43A047" },
    { Top: "#FB8C00", Bottom: "#5D4037" }, { Top: "#FFFFFF", Bottom: "#E91E63" }, { Top: "#00ACC1", Bottom: "#FFFFFF" }];
/** A scene's own little task: 🪥 scrub the chametz (Pesach cleaning) · 🍪 find the afikoman (the seder — no money on Yom Tov). */
function setupTask(rt, V, task) {
    const T = V.task = { type: task, done: false, n: 0 };
    const S = V.surf;
    if (task === "scrub") {
        const at = [S.fridge, S.couch, S.coat, S.ktable || S.table].filter(Boolean).slice(0, 3);
        T.need = at.length;
        at.forEach((p, i) => rt.hot({ id: "task_scrub" + i, x: p.x + (i === 2 ? -0.4 : 0.3), z: p.z + 0.5, r: 1.2, label: "🪥 Scrub out the chametz", enabled: () => !T.done && !(T.got && T.got[i]) && V.mode === "guest",
            action: r2 => {
                (T.got = T.got || {})[i] = 1; T.n++;
                tone(1600, 0.05, "sawtooth", 0.02, 2200); tone(1500, 0.05, "sawtooth", 0.02, 2100, 0.1);
                r2.bubble(pick(["*scrub scrub* ...a Cheerio. From 2023.", "*scrub* A PRETZEL. In the grout. How?!", "*scrub scrub scrub* ...that was a crumb. Probably. It's gone now."]), r2.lulu.obj, 2.2);
                if (T.n >= T.need) {
                    T.done = true; V.favour = true;
                    const paid = payJob("chametz");
                    const hr = V.res.find(q => q.K.adult);
                    if (hr) rt.bubble("Chametz-FREE! You can come back for Pesach. As a GUEST. No toothbrush.", hr.p.obj, 3);
                    if (paid) H.toast(`🪥 +${paid} 💰 — a Pesach-clean corner`, "gold", { key: "homes:job" });
                    emit("homes:task", { type: task, paid });
                }
            } }));
    } else if (task === "afikoman") {
        const spots = [S.couch, S.coat, S.bunk || S.toybox, S.desk || S.counter].filter(Boolean);
        const right = (V.home.seed >>> 3) % spots.length;
        T.need = 1;
        spots.forEach((p, i) => rt.hot({ id: "task_afi" + i, x: p.x, z: p.z + 0.5, r: 1.2, label: "🔍 Look for the afikoman", enabled: () => !T.done && !(T.got && T.got[i]) && V.mode === "guest",
            action: r2 => {
                (T.got = T.got || {})[i] = 1;
                if (i !== right) { r2.bubble(pick(["Not here. ...a kid giggles somewhere. You're COLD.", "Nope. Just a hat. Somebody's Shabbos hat.", "Not here. \"WARMER!\" a kid yells. \"No, COLDER!\""]), r2.lulu.obj, 2.2); return; }
                T.done = true; V.favour = true;
                r2.bubble("THE AFIKOMAN! ...the kids want it back. They have DEMANDS.", r2.lulu.obj, 2.6);
                const hr = V.res.find(q => q.K.adult);
                if (hr) rt.timers.push({ once: true, t: 2.4, gate: false, fn: () => { if (!rt.disposed) rt.bubble("You found it! A present — AFTER Yom Tov. That's the deal.", hr.p.obj, 3); } });
                emit("homes:task", { type: task, paid: 0 });
                emit("stat", { id: "homesAfikoman", n: 1 });
            } }));
    }
}
// 🌍 THE SAME HOUSE FOR EVERYONE IN IT (ci/sharedhomes, golden rule 11): online or with friends, the house's chatter is
// on the shared clock — every AMB.every s (ctx.mp.beat on the house's key) the slot's seeded dice pick the speaker and the
// line, so every player in the house hears the same person say the same thing at the same moment (nothing sent). Offline:
// the old random timer below.
export const AMB = { every: 5.2 };
function ambientBeat(rt, V, dt) {
    const sd = V.scene && V.scene.def;
    if (!sd || !sd.ambient || !ctx.mp || !ctx.mp.beat) return;
    const n = ctx.mp.beat("hs:" + V.home.key, AMB.every);
    V.ambShared = n != null;
    if (n == null || n === V.ambN) return;
    const first = V.ambN == null;
    V.ambN = n;
    if (first || ctx.dialogOpen || rt.leaving) { V.ambWhy = first ? "first" : "dialog"; return; }          // (walking in mid-slot: wait for the next one, like everyone)
    const R = rngOf(hash(V.home.key + ":amb:" + n));
    if (V.yard && (R() < 0.5 || !V.res.length)) { const L = sd.ambient.yard; if (L && L.length) rt.bubble(L[Math.floor(R() * L.length)], V.yard, 2.6); return; }
    // (who CAN talk in this scene — the same list on every screen: the cast + the scene's lines; then the slot's pick —
    //  if that one is busy on this screen, nobody: never a different person)
    const able = V.res.filter(q => { const L = linesFor(sd.ambient, q.kind); return L && L.length; });
    if (!able.length) { V.ambWhy = "no lines"; return; }
    const r = able[Math.floor(R() * able.length)], lines = linesFor(sd.ambient, r.kind);
    if (r.state !== "routine" || r.stun > 0 || (r.sleep && r.kind !== "zeidy") || r.mischief) { V.ambWhy = `busy ${r.kind} ${r.state}`; return; }
    const line = dressLine(r, lines[Math.floor(R() * lines.length)]);
    rt.bubble(line, r.p.obj, 2.6);
    V.ambSaid = { n, who: r.id, line };          // (tests: what this screen's slot said)
    if (sd.squeak && (r.kind === "boy" || r.kind === "girl")) { tone(1480, 0.35, "sawtooth", 0.035, 1700); tone(1210, 0.3, "sawtooth", 0.03, 980, 0.3); }
}
function ambient(rt) {
    const V = rt.data.V, sd = V.scene && V.scene.def;
    if (!sd || !sd.ambient || ctx.dialogOpen || V.ambShared) return;
    if (V.yard && (Math.random() < 0.5 || !V.res.length)) { rt.bubble(pick(sd.ambient.yard), V.yard, 2.6); return; }
    const who = V.res.filter(r => r.state === "routine" && !(r.stun > 0) && !(r.sleep && r.kind !== "zeidy") && !r.mischief && linesFor(sd.ambient, r.kind));
    if (!who.length) return;
    const r = who[Math.floor(Math.random() * who.length)];
    rt.bubble(dressLine(r, pick(linesFor(sd.ambient, r.kind))), r.p.obj, 2.6);
    if (sd.squeak && (r.kind === "boy" || r.kind === "girl")) { tone(1480, 0.35, "sawtooth", 0.035, 1700); tone(1210, 0.3, "sawtooth", 0.03, 980, 0.3); }
}
/** A guest is served something (once a visit): a host says so — warmth, not coins. */
function treat(rt) {
    const V = rt.data.V, sd = V.scene && V.scene.def;
    if (V.treated) return;
    V.treated = true;
    const host = V.res.find(r => r.K.adult && !r.K.crowd) || V.res.find(r => !r.K.animal && r.kind !== "baby");
    if (!host) return;
    const what = sd && sd.treat ? `Here — ${sd.treat}. Eat!` : pick(["Sit! You'll have something. Coffee? Cake? BOTH.", "You'll eat something. You're too THIN."]);
    rt.bubble(what, host.p.obj, 3);
    const g = sd && sd.guest;
    if (g && g.length) rt.timers.push({ once: true, t: 3.4, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(g), host.p.obj, 3); } });
    emit("homes:treat", { key: V.home.key, scene: sd && sd.id });
}

function checker(a = "#E8E2D6", b = "#FFFFFF") {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 32, j * 32, 32, 32); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 5); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
// a resident's view cone on the floor (a fan, forward = +Z)
function makeCone(rt, K) {
    if (K.cone >= 3) return null;
    const segs = 16, pos = [0, 0.03, 0];
    for (let i = 0; i <= segs; i++) { const a = -K.cone + (2 * K.cone) * i / segs; pos.push(Math.sin(a), 0.03, Math.cos(a)); }
    const idx = []; for (let i = 1; i <= segs; i++) idx.push(0, i, i + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.MeshBasicMaterial({ color: "#FFE082", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    rt.own(g, m);
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 3; mesh.scale.setScalar(K.see);
    rt.add(mesh);
    return mesh;
}
// (ci/lookpass3: while the lens stands out past the cut-away front — cam.open — the furniture along the front wall by her
//  (the coat rack by the door) is in the foreground of every picture: tall, dark, beside her head. It fades there, eased,
//  as the front wall itself does; solid again once the lens is back inside the room)
const FRONT = { band: 0.75, near: 2.6, to: 0.15, k: 6 };
function frontFade(rt, V, dt) {
    const cam = rt.set && rt.set.camera, B = rt.bounds, L = rt.lulu && rt.lulu.obj.position;
    if (!cam || !B || !L || !V.pieces) return;
    const out = cam.position.z > B.z1 + 0.3;
    for (const pc of V.pieces) {
        if (pc.z < B.z1 - FRONT.band && pc.fa == null) continue;
        const want = out && pc.z >= B.z1 - FRONT.band && Math.hypot(pc.o.position.x - L.x, pc.o.position.z - L.z) < FRONT.near ? FRONT.to : 1;
        pc.fa = pc.fa == null ? 1 : pc.fa + (want - pc.fa) * Math.min(1, dt * FRONT.k);
        fadeObj(pc.o, pc.fa);
    }
}
// "?" / "!" over a head + its meter ring (a canvas sprite, redrawn only when what it shows changes)
function makeIndicator(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
    const sp = new THREE.Sprite(mat); sp.scale.set(0.62, 0.62, 1); sp.renderOrder = 11; sp.visible = false;
    rt.add(sp); rt.own(tex, mat);
    return { sp, c, tex, key: "" };
}
function drawIndicator(ind, mode, v) {
    const key = mode + Math.round(v * 12);
    if (ind.key === key) return;
    ind.key = key;
    const g = ind.c.getContext("2d");
    g.clearRect(0, 0, 128, 128);
    if (!mode) { ind.sp.visible = false; return; }
    ind.sp.visible = true;
    const col = mode === "!" ? "#FF1744" : mode === "📞" ? "#FF6D00" : mode === "💤" || mode === "😋" || mode === "💫" ? "#7E57C2" : "#FFC400";
    g.fillStyle = "rgba(30,20,40,0.78)"; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.fill();
    g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = col; g.beginPath(); g.arc(64, 64, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(v, 0, 1)); g.stroke();
    g.fillStyle = col; g.font = `800 ${mode.length > 1 ? 54 : 74}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(mode, 64, 68);
    ind.tex.needsUpdate = true;
}

// ── the hotspots' actions ────────────────────────────────────────────────
function resLabel(V, r) {
    const nm = r.name;
    if (V.jobLabel) { const l = V.jobLabel(r); if (l) return l; }
    if (V.held) { const it = ITEMS[V.held]; return `${it.emoji} ${it.verb} ${nm}`; }
    if (r.friendly || V.mode === "guest") return `💬 Talk to ${nm} · 🎒 items`;
    if (r.kind === "baby" || r.K.animal) return `💬 ${nm} · 🎒 items`;
    return r.state === "routine" && r.meter < 0.3 ? `🤫 Shh, ${nm}! · 🎒 items` : `💬 ${nm} · 🎒 items`;
}
function grab(rt, id) {
    const V = rt.data.V, it = V.items[id];
    if (!it || it.taken) return;
    if (V.held && V.items[V.held]) putBack(rt, V.held);
    it.taken = true;
    it.obj.removeFromParent();
    it.obj.position.set(0, 0, 0); it.obj.rotation.set(0, 0, 0);
    rt.luluHold(it.obj, { y: -0.45, z: 0.05 });
    V.held = id; V.heldUses = ITEMS[id].uses || 0;
    sfx.hop();
    H.toast(`${ITEMS[id].emoji} Got the ${ITEMS[id].name}! Use it on someone (✋)`, "gold", { key: "homes:grab" });
    emit("homes:grab", { item: id });
    makeNoise(rt, 1.6);
}
function putBack(rt, id) {
    const V = rt.data.V, it = V.items[id];
    rt.luluHold(null);
    if (it) { it.taken = false; it.obj.position.copy(it.home); it.obj.rotation.copy(it.rot); rt.add(it.obj); }
    V.held = null;
}
function useOn(rt, r) {
    const V = rt.data.V;
    if (V.jobUse && V.jobUse(rt, r)) return;
    if (V.held) return applyItem(rt, r, V.held);
    return chat(rt, r);
}
async function chat(rt, r) {
    const V = rt.data.V;
    const sh = shared.get(), pepper = sh.pepperSpray | 0;
    const opts = [r.friendly || V.mode === "guest" ? "💬 Talk" : r.K.animal || r.kind === "baby" ? "💬 Say hi" : "🤫 \"Shhh!\"",
        `🌶️ Pepper spray (${pepper})`, "📯 Honk your horn", "🥸 Put on a disguise", "✖ Never mind"];
    const i = await rt.choose(`${r.K.emoji} ${r.name}`, r.state === "alarm" ? "They're staring at you." : "What now?", opts, { emoji: r.K.emoji, person: r.rec });
    if (rt.disposed) return;
    if (i === 0) {
        if (r.friendly || V.mode === "guest" || r.K.animal || r.kind === "baby") {
            const sd = V.scene && V.scene.def;
            const own = V.home.talk ? V.home.talk(r.kind, V) : null;
            const mine = r.trade && TRADE_BUSY[r.trade] ? TRADE_BUSY[r.trade].talk : r.teen ? TEEN_LINES.talk : null;
            const g = own ? [own] : V.mode === "guest" && sd && sd.guest && r.K.adult && Math.random() < 0.6 ? sd.guest : mine && Math.random() < 0.6 ? mine : (TALK[r.kind] || TALK[r.K.like] || ["..."]);
            rt.bubble(own || dressLine(r, pick(g)), r.p.obj, 3); emit("stat", { id: "homesTalks", n: 1 }); return;
        }
        // "Shhh!" — a kid makes a pact; an adult… sees her, obviously
        if (r.kind === "boy" || r.kind === "girl") { r.friendly = true; r.meter = 0; rt.bubble(r.kind === "boy" ? "...okay. But I want to SEE the car." : "I won't tell. ...for a BRACELET.", r.p.obj, 2.8); return; }
        r.meter = 1; spot(rt, r);
        return;
    }
    if (i === 1) {
        if (pepper <= 0) { H.toast("🌶️ No pepper spray! The makolet in town has it", "red"); return; }
        shared.update(s => { s.pepperSpray = Math.max(0, (s.pepperSpray | 0) - 1); });
        return applyItem(rt, r, "pepper");
    }
    if (i === 2) return applyItem(rt, r, "horn");
    if (i === 3) {
        if (V.disguised) { rt.bubble("I'm ALREADY in disguise. ...can't you tell? 🥸", rt.lulu.obj, 2); return; }
        V.disguised = true;
        const g = itemProp("Disguise"); const head = rt.lulu.limbs && rt.lulu.limbs.Body;
        if (head) { g.position.set(0, 1.47, 0.19); head.add(g); }
        return applyItem(rt, r, "disguise");
    }
}
/** Lulu uses `id` on resident r: the reaction from the table, the effect, the consequences. */
export function applyItem(rt, r, id) {
    const V = rt.data.V, it = ITEMS[id];
    const tab0 = (REACT[id] && (REACT[id][r.kind] || REACT[id][r.K.like] || REACT[id]["*"])) || { line: "...?!", lulu: "Oops." };
    const tab = Object.assign({}, tab0, { line: dressLine(r, tab0.line) });
    const fx = tab.fx || it.fx;
    // her gesture: a swing, a spray, a squeeze… (core/people.js › GESTURES) — pointing only for the things with none
    const gest = USE_GESTURE[it.sfx] || (fx === "eat" ? "give" : fx === "dizzy" ? "swing" : fx === "wet" ? "toss" : fx === "feathers" ? "swat" : fx === "sneeze" ? "spray" : "");
    if (gest && rt.lulu.act) rt.lulu.act(gest);
    else { rt.luluPose = { point: true }; rt.timers.push({ once: true, t: 0.45, gate: false, fn: () => { rt.luluPose = null; } }); }
    rt.faceTo = { x: r.p.obj.position.x, z: r.p.obj.position.z };
    playItem(it.sfx);
    rumble(0.3, 0.5, 120);
    // the effect
    r.fx = fx; r.stun = it.stun * (fx === "eat" ? 1 : fx === "fooled" ? 1 : 1); r.fxT = 0;
    if (r.state === "calling") { rt.bubble("*drops the phone*", r.p.obj, 1.6); r.state = "alarm"; V.callT = 0; V.caller = null; if (r.prop) { r.prop.removeFromParent(); r.prop = null; } }
    const pos = r.p.obj.position, head = new THREE.Vector3(pos.x, (r.K.h || 1.5) + 0.2, pos.z);
    if (fx === "dizzy") stars(rt, r);
    if (fx === "wet") rt.burst(head, ["#4FC3F7", "#B3E5FC", "#FFFFFF"], 22, 2.6, 0.05);
    if (fx === "feathers") rt.burst(head, ["#FFFFFF", "#F5F5F5", "#EDE7F6"], 30, 2.2, 0.07);
    if (fx === "sneeze") rt.burst(head, ["#9CCC65", "#C5E1A5", "#DCE775"], 26, 1.6, 0.09);
    if (fx === "laugh" || fx === "fooled") rt.burst(head, ["#FFD740", "#FF4081", "#40C4FF"], 14, 2, 0.05);
    if (fx === "blown") {
        const L = rt.lulu.obj.position, dx = pos.x - L.x, dz = pos.z - L.z, d = Math.hypot(dx, dz) || 1;
        r.push = { vx: dx / d * 3.2, vz: dz / d * 3.2, t: 0.7 };
        rt.burst(head, ["#E65100", "#F9A825", "#8D6E63"], 22, 3, 0.06);
    }
    if (fx === "startle") r.jump = 0.5;
    if (fx === "eat") { r.eat = it.stun; if (!r.K.animal) { r.prop = itemProp("Kugel"); rt.hold(r.p, r.prop, { y: -0.45, z: 0.05 }); } if (r.kind === "dog") r.friendly = true; }
    if (fx === "fooled") { r.fooled = it.stun; r.meter = 0; }
    rt.bubble(tab.line, r.p.obj, 3.2);
    if (tab.lulu) rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { if (!rt.disposed) rt.bubble(tab.lulu, rt.lulu.obj, 2.4); } });
    // fight back (the kid with a pillow, a water war)
    if (tab.fight) r.fight = { kind: id === "balloon" ? "nerf" : "pillow", t: 6 };
    // after it wears off they KNOW someone's here (except a kugel / a disguise / the friendly ones)
    if (V.mode !== "guest" && !r.friendly && fx !== "eat" && fx !== "fooled" && !r.K.animal && r.kind !== "baby") r.after = "alarm";
    if (V.mode === "guest" && !r.K.animal && r.kind !== "baby" && fx !== "eat" && fx !== "fooled" && fx !== "laugh") { V.mode = "sneak"; VISIT.cur.mode = "angry"; r.after = "alarm"; for (const o of V.res) o.friendly = false; }
    // uses
    if (!it.own) {
        V.heldUses = it.uses ? V.heldUses - 1 : 0;
        if (it.uses && V.heldUses <= 0) { const item = V.items[id]; rt.luluHold(null); V.held = null; if (item) item.used = true; if (id === "balloon") rt.burst(head, ["#29B6F6"], 12, 2, 0.06); }
    }
    if (!V.used.includes(id)) V.used.push(id);
    V.lastUse = { item: id, who: r.kind, fx };
    emit("homes:use", { item: id, who: r.kind, fx, line: tab.line });
    emit("stat", { id: "homesItemUses", n: 1 });
    return { item: id, who: r.kind, fx, line: tab.line };
}
function stars(rt, r) {
    const g = new THREE.Group(), geo = new THREE.OctahedronGeometry(0.07, 0), m = new THREE.MeshBasicMaterial({ color: "#FFD740" });
    rt.own(geo, m);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(geo, m); s.position.set(Math.cos(i / 5 * Math.PI * 2) * 0.28, 0, Math.sin(i / 5 * Math.PI * 2) * 0.28); g.add(s); }
    g.position.y = (r.K ? r.K.h : 1.62) + 0.12;
    r.p.obj.add(g);
    r.starsObj = g;
    return g;
}
const USE_GESTURE = { bonk: "swing", spray: "spray", squeak: "squeeze", nom: "give", blower: "blow", splash: "toss", poof: "swat" };
function playItem(kind) {
    if (kind === "bonk") { tone(180, 0.25, "triangle", 0.2, 90); tone(1200, 0.4, "sine", 0.06, 900, 0.02); }
    else if (kind === "spray") { tone(2200, 0.4, "sawtooth", 0.025, 1200); }
    else if (kind === "squeak") { tone(900, 0.18, "square", 0.08, 1600); tone(1500, 0.2, "square", 0.06, 700, 0.18); }
    else if (kind === "poof") { tone(140, 0.2, "sine", 0.14, 70); }
    else if (kind === "nom") { for (let i = 0; i < 3; i++) tone(240 + i * 30, 0.08, "triangle", 0.1, 0, i * 0.15); }
    else if (kind === "blower") { tone(110, 0.9, "sawtooth", 0.05, 160); tone(2400, 0.9, "sawtooth", 0.012, 2600); }
    else if (kind === "splash") sfx.splash();
    else if (kind === "horn") { tone(415, 0.6, "sawtooth", 0.1); tone(523, 0.6, "sawtooth", 0.08); }
}
function couch(rt) {
    const V = rt.data.V, key = V.home.key;
    rt.luluPose = { sit: false, cheer: false };
    if (RUN.couch.has(key)) { rt.bubble(pick(COUCH_EMPTY), rt.lulu.obj, 2.6); return; }
    RUN.couch.add(key);
    // (the run cap AND a real-day cap, saved: "…closed for today" — ↺ Restart / a reload used to refill all 30)
    const day = couchDay();
    const left = Math.min(COUCH.runCap - RUN.coins, COUCH.dayCap - day.coins);
    if (left <= 0) { rt.bubble(pick(COUCH_CAPPED), rt.lulu.obj, 2.8); emit("homes:couch", { coins: 0, capped: true }); return; }
    const n = Math.min(left, COUCH.min + Math.floor(Math.random() * (COUCH.max - COUCH.min + 1)));
    RUN.coins += n;
    day.coins += n; saveSoon();
    rt.coins(n, `🛋️ +${n} 💰 couch coins`, { x: V.surf.couch.x, y: 0.8, z: V.surf.couch.z });
    rt.bubble(pick(COUCH_LINES), rt.lulu.obj, 2.6);
    V.looted.push("coins");
    makeNoise(rt, 2.2);
    emit("homes:couch", { coins: n, capped: false });
    emit("stat", { id: "homesCouchCoins", n });
}
function cholent(rt) {
    const V = rt.data.V, sd = V.scene && V.scene.def;
    if (sd && sd.cholent === "notYet") {
        rt.bubble(pick(CHOLENT_NOT_YET), rt.lulu.obj, 2.8);
        for (const r of V.res) if ((r.kind === "bubbe" || r.kind === "mom") && sees(rt, r, 1.3)) { rt.bubble("NOT YET!! It has to go ALL NIGHT!", r.p.obj, 2.4); if (V.mode !== "guest") { r.meter = Math.max(r.meter, 0.8); } break; }
        return;
    }
    RUN.cholent.add(V.home.key);
    const full = RUN.hearts >= CHOLENT_CAP;
    rt.bubble(pick(full ? CHOLENT_FULL : CHOLENT), rt.lulu.obj, 2.6);
    const sp = itemProp("Spoon"); rt.luluHold(sp, { y: -0.45 });
    rt.timers.push({ once: true, t: 1.4, gate: false, fn: () => { if (!rt.disposed && !V.held) rt.luluHold(null); else if (!rt.disposed && V.held) rt.luluHold(V.items[V.held] && V.items[V.held].obj, { y: -0.45, z: 0.05 }); } });
    tone(240, 0.08, "triangle", 0.1); tone(300, 0.1, "triangle", 0.1, 0, 0.15);
    // (+1 heart — at most CHOLENT_CAP a run across every house in every town: ~200 doors aren't ~200 hearts)
    if (!full) try { if (ctx.G && ctx.G.hearts < ctx.G.maxHearts) { heal(1); RUN.hearts++; } } catch (e) { /* no run */ }
    V.ate = true; V.looted.push("cholent");
    // anyone watching takes it personally
    if (V.mode !== "guest") for (const r of V.res) if (r.kind === "bubbe" || r.kind === "mom") if (sees(rt, r, 1.2)) { rt.bubble(pick(CHOLENT_SEEN), r.p.obj, 2.4); r.meter = 1; spot(rt, r); if (V.mode !== "guest") V.charges.push("cholent"); break; }
    emit("homes:cholent", {});
    emit("stat", { id: "homesCholent", n: 1 });
}
function souvenir(rt) {
    const V = rt.data.V;
    RUN.souvenir.add(V.home.key);
    const sv = pick(SOUVENIRS);
    const S = store("homes", { fam: {}, souvenirs: [] });
    S.souvenirs = (S.souvenirs || []).concat([{ id: sv.id, from: V.home.name, at: Date.now() }]).slice(-20);
    saveSoon();
    V.looted.push("souvenir:" + sv.id);
    H.toast(`${sv.emoji} Pocketed ${sv.name}`, "gold");
    rt.bubble("*pockets it* ...for the scrapbook. 📒", rt.lulu.obj, 2.2);
    makeNoise(rt, 1.4);
    emit("homes:souvenir", { id: sv.id });
    emit("stat", { id: "homesSouvenirs", n: 1 });
}
function jumpOut(rt, w) {
    const V = rt.data.V;
    V.exit = "window";
    rt.busy = true;
    rt.walkTo(w.x, w.z - 0.2, 1.2).then(() => {
        if (rt.disposed) return;
        rt.bubble(pick(WINDOW_OUT), rt.lulu.obj, 1.6);
        tone(500, 0.3, "triangle", 0.1, 900);
        let t = 0;
        rt.runMode({ update(r2, dt) { t += dt; const o = r2.lulu.obj; o.position.y = Math.sin(Math.min(1, t / 0.6) * Math.PI) * 0.9; o.position.z -= dt * 1.4; o.rotation.x = -t * 2; return t > 0.6; } })
            .then(() => { rt.busy = false; rt.leave(); });
    });
}
/** 🔊 A bang the whole house hears (safes.js › bash, the pan on the safe): everyone awake who isn't on her side looks up
 *  ("?", facing the sound), sleepers wake, and the nearest grown-up comes to see what it was (r.check → routine walks
 *  them there; once she's in their sight it's the usual spotting). Not in a guest visit (safes.js handles that). */
function bang(rt, at = null) {
    const V = rt.data.V;
    if (V.mode === "guest") return null;
    const L = at || rt.lulu.obj.position;
    let near = null, nd = 1e9;
    const heard = [];
    for (const q of V.res) {
        if (q.friendly || q.stun > 0 || q.state === "alarm" || q.state === "calling") continue;
        heard.push(q.kind);
        if (q.sleep) { q.sleep = false; q.sit = false; }
        const d = Math.hypot(q.p.obj.position.x - L.x, q.p.obj.position.z - L.z);
        if (q.K && q.K.adult && d < nd) { nd = d; near = q; }
        q.meter = Math.max(q.meter, 0.45); q.seen = { x: L.x, z: L.z };
    }
    // (the one who comes stays "routine" — walking — under the suspicious line of 0.4 until they see her)
    if (near) { if (near.state === "suspicious") near.state = "routine"; near.meter = 0.3; near.check = { x: L.x, z: L.z, t: 9 }; }
    return { heard, came: near ? near.kind : null };
}
function makeNoise(rt, r = 2) {
    const V = rt.data.V;
    if (V.mode === "guest") return;
    const L = rt.lulu.obj.position;
    for (const q of V.res) if (!q.friendly && !q.stun && Math.hypot(q.p.obj.position.x - L.x, q.p.obj.position.z - L.z) < r * (V.crouch ? 0.7 : 1.3)) q.meter = Math.max(q.meter, 0.45);
}

// ── seeing ───────────────────────────────────────────────────────────────
function segHitsBox(ax, az, bx, bz, c, pad = 0) {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dz = bz - az;
    for (const [p, d, lo, hi] of [[ax, dx, c.x0 - pad, c.x1 + pad], [az, dz, c.z0 - pad, c.z1 + pad]]) {
        if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
        let u0 = (lo - p) / d, u1 = (hi - p) / d;
        if (u0 > u1) [u0, u1] = [u1, u0];
        t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
        if (t0 > t1) return false;
    }
    return t1 > 0.04 && t0 < 0.96;
}
function blocked(rt, ax, az, bx, bz) {
    const V = rt.data.V;
    for (const c of rt.cols) {
        if (!c.view && !/^[pq]\d/.test(c.id)) continue;
        if (c.view === "low" && !V.crouch) continue;
        if (segHitsBox(ax, az, bx, bz, c)) return true;
    }
    return false;
}
/** Can resident r see Lulu right now? (range × k) */
function sees(rt, r, k = 1) {
    const V = rt.data.V, L = rt.lulu.obj.position, o = r.p.obj;
    const dx = L.x - o.position.x, dz = L.z - o.position.z, d = Math.hypot(dx, dz);
    const range = r.K.see * k * (V.crouch ? 0.6 : 1);
    if (d > range) return false;
    if (r.K.cone < 3) { const a = Math.abs(wrap(Math.atan2(dx, dz) - o.rotation.y)); if (a > r.K.cone && d > 0.9) return false; }
    return !blocked(rt, o.position.x, o.position.z, L.x, L.z);
}

/** 🔔 Someone rang the doorbell (a friend covering for her — features/partners): everyone who can come to the door does,
 *  for `sec` seconds — the "fooled" pose, no view cones. → how many were distracted. */
export function distract(rt, sec = 12, line = "🔔 Who's at the DOOR?!") {
    const V = rt && rt.data && rt.data.V;
    if (!V) return 0;
    let n = 0;
    for (const r of V.res) {
        if (r.K.animal || r.kind === "baby") continue;
        r.fx = "fooled"; r.stun = Math.max(r.stun || 0, sec); r.fooled = sec; r.meter = 0;
        if (!n) rt.bubble(line, r.p.obj, 2.4);
        n++;
    }
    return n;
}

/** 🐈 (features/animals) the first resident about to spot her looks at `cat` instead for `sec` s: → { x, z, kind, obj } | null. Not twice the same one. */
export function charm(rt, sec, line) {
    const V = rt && rt.data && rt.data.V; if (!V || V.mode === "guest") return null;
    const r = V.res.find(r => !r.K.animal && r.kind !== "baby" && !r.sleep && !r.friendly && !r.charmed && !(r.stun > 0) && r.meter > 0.45 && r.meter < 0.98 && (r.state === "routine" || r.state === "suspicious"));
    if (!r) return null;
    r.charmed = true; r.fx = "fooled"; r.stun = sec; r.fooled = sec; r.meter = 0; rt.bubble(line, r.p.obj, 2.6);
    return { x: r.p.obj.position.x, z: r.p.obj.position.z, kind: r.kind, obj: r.p.obj };
}

// ── per frame ────────────────────────────────────────────────────────────
function tick(rt, dt) {
    const V = rt.data.V;
    if (!V) return;
    V.t += dt;
    frontFade(rt, V, dt);
    const P = input.pressed || {};
    if (P.item && !rt.mode && V.mode !== "guest" && !ctx.dialogOpen) { V.crouch = !V.crouch; tone(V.crouch ? 300 : 420, 0.06, "triangle", 0.05); }
    // 🤸 the quiet roll: □ / X · C (the keyboard's C is "camera" off foot) · 🤸 ROLL
    if (V.rollCool > 0) V.rollCool -= dt;
    if ((P.roll || (P.camera && input.device === "keyboard")) && canRoll(rt, V)) startRoll(rt);
    rt.def.walkSpeed = V.dizzyT > 0 ? 0 : V.crouch ? 1.7 : 3.4;
    try { ambientBeat(rt, V, dt); } catch (e) { console.error("[homes] ambient", e); }
    if (V.dizzyT > 0) { V.dizzyT -= dt; if (V.dizzyT <= 0) { rt.lock = false; if (V.luluStars) { V.luluStars.removeFromParent(); V.luluStars = null; } } }
    const frozen = ctx.dialogOpen || rt.leaving;
    const L = rt.lulu.obj.position;
    const moving = Math.hypot(rt.vel.x, rt.vel.z) > 0.6;
    let maxM = 0, anySpot = false;
    for (const r of V.res) {
        const o = r.p.obj, K = r.K;
        r.t += dt; r.cool -= dt;
        // stars spin, the effect wears off
        if (r.starsObj) r.starsObj.rotation.y += dt * 6;
        if (r.jump > 0) { r.jump -= dt; o.position.y = r.y0 + Math.sin(clamp(r.jump / 0.5, 0, 1) * Math.PI) * 0.45; } else o.position.y = r.y0;
        if (r.push && r.push.t > 0) { r.push.t -= dt; o.position.x += r.push.vx * dt; o.position.z += r.push.vz * dt; const B = rt.bounds; o.position.x = clamp(o.position.x, B.x0, B.x1); o.position.z = clamp(o.position.z, B.z0, B.z1); o.rotation.z = Math.sin(r.t * 30) * 0.15; } else o.rotation.z = 0;
        if (r.stun > 0) {
            r.stun -= dt;
            const pose = r.fx === "eat" ? { sit: !K.animal && r.kind !== "baby", talk: true } : r.fx === "laugh" || r.fx === "fooled" ? { cheer: r.fx === "laugh", talk: true }
                : r.fx === "dizzy" ? { talk: true } : r.fx === "sneeze" ? { talk: Math.sin(r.t * 5) > 0.3 } : { talk: true };
            r.rec.pose = Object.assign({ sit: r.sit }, pose);
            if (r.fx === "dizzy") o.rotation.y += dt * 2.2;
            if (r.fx === "wet" && Math.random() < dt * 8) rt.particles.emit(o.position.x + (Math.random() - 0.5) * 0.3, (K.h || 1.5) * 0.9, o.position.z + (Math.random() - 0.5) * 0.3, 0, -0.5, 0, 0.04, 0.5, [0.5, 0.8, 1]);
            if (r.fx === "sneeze" && Math.random() < dt * 1.2) rt.bubble("ACHOO!", o, 0.8);
            drawIndicator(r.ind, r.fx === "eat" ? "😋" : r.fx === "dizzy" ? "💫" : "", 1 - r.stun / 4);
            placeInd(r, rt);
            if (r.cone) r.cone.visible = false;
            if (r.stun <= 0) {
                r.rec.pose = r.sit ? { sit: true } : {};
                if (r.starsObj) { r.starsObj.removeFromParent(); r.starsObj = null; }
                if (r.prop && r.fx === "eat") { r.prop.removeFromParent(); r.prop = null; }
                if (r.fx === "fooled") r.meter = 0.5;
                if (r.after === "alarm") { r.after = null; r.meter = 1; if (r.state !== "alarm") spot(rt, r, true); }
                r.fx = null;
            }
            continue;
        }
        // see her? (sneak mode only; a friendly resident / a guest visit never "spots" her)
        let seeing = false;
        if (!frozen && !r.friendly && V.mode !== "guest" && !V.catching) {
            // (mid-roll: the cones don't catch her — only someone right beside her, awake)
            if (V.roll) { seeing = !r.sleep && Math.hypot(L.x - o.position.x, L.z - o.position.z) < HOUSE_ROLL.near; if (seeing) V.roll.seen = true; }
            else seeing = sees(rt, r) || (!V.crouch && moving && !K.animal && !r.sleep && Math.hypot(L.x - o.position.x, L.z - o.position.z) < 1.9);
            if (K.nose && Math.hypot(L.x - o.position.x, L.z - o.position.z) < K.see) seeing = true;
            if (seeing) {
                const d = Math.hypot(L.x - o.position.x, L.z - o.position.z);
                const rate = K.gain * (0.55 + 1.2 * (1 - d / K.see)) * (V.crouch ? 0.5 : 1) * (moving && !V.crouch ? 1.25 : 1) * (V.recognized ? 1.6 : 1) * (r.sleep ? 0.35 : 1) * V.hush;
                r.meter = Math.min(1, r.meter + rate * dt * 0.85);
                r.seen = { x: L.x, z: L.z };
            } else if (r.state !== "alarm") r.meter = Math.max(0, r.meter - dt * 0.28);
        }
        if (r.state === "routine" && r.meter >= 0.4) { r.state = "suspicious"; r.t = 0; if (!r.said.q) { r.said.q = 1; rt.bubble(dressLine(r, pick(SUSPICIOUS[r.kind] || SUSPICIOUS[r.K.like])), o, 2.2); } }
        if (r.state === "suspicious" && r.meter <= 0.05) { r.state = "routine"; r.said.q = 0; }
        if (r.state !== "alarm" && r.meter >= 1) spot(rt, r);
        // move / act
        if (r.state === "routine" && !r.following) routine(rt, r, dt);
        if (r.lie && r.state === "routine") { o.rotation.z = Math.PI / 2; r.rec.pose = {}; }
        else if (r.state === "suspicious") { faceTo(o, r.seen || L, dt, 4); r.rec.pose = r.sit ? { sit: true } : {}; if (r.sleep && r.meter > 0.6) { r.sleep = false; r.sit = false; } }
        else if (r.state === "alarm" || r.state === "calling") alarmAct(rt, r, dt);
        if (r.fight) fightAct(rt, r, dt);
        // the cone + the indicator
        if (r.cone) {
            const show = V.mode !== "guest" && !r.friendly && r.state !== "alarm" && r.state !== "calling";
            r.cone.visible = show;
            if (show) {
                r.cone.position.set(o.position.x, 0.02, o.position.z); r.cone.rotation.y = o.rotation.y;
                r.cone.scale.setScalar(K.see * (V.crouch ? 0.6 : 1) * (r.sleep ? 0.45 : 1));
                r.cone.material.color.set(r.meter > 0.66 ? "#FF5252" : r.meter > 0.3 ? "#FFAB40" : "#FFE082");
                r.cone.material.opacity = 0.16 + r.meter * 0.22;
            }
        }
        let mode = K.animal && rt.mode && rt.camFn && r.state !== "calling" ? "" : r.state === "calling" ? "📞" : r.state === "alarm" ? "!" : r.meter > 0.08 && !r.friendly ? "?" : r.sleep && !(rt.mode && rt.camFn) ? "💤" : "";      // (not in a close shot of what she's doing: it lay on her words)
        let lvl = r.state === "calling" ? V.callT / 5 : r.state === "alarm" ? 1 : r.meter;
        // (a friend's screen drives this resident — sharedVisit.js: its alert shows here too, whoever it's alert to)
        if (r.following && r.fRank >= 2 && mode !== "!" && mode !== "📞") { mode = "!"; lvl = 1; }
        else if (r.following && r.fRank === 1 && !mode) { mode = "?"; lvl = Math.max(lvl, r.fMeter || 0.5); }
        drawIndicator(r.ind, mode, lvl);
        placeInd(r, rt);
        if (!r.friendly && V.mode !== "guest") maxM = Math.max(maxM, r.meter);
        if (r.state === "alarm") anySpot = true;
    }
    tickDarts(rt, dt);
    tickZones(rt, dt, moving);
    if (V.job && V.job.tick) { try { V.job.tick(rt, dt); } catch (e) { console.error("[homes] job tick", e); V.job.tick = null; } }
    hud(rt, maxM, anySpot);
}
/** The scene's zones: erev Shabbos' just-washed kitchen floor (squeaky footprints; they hear it). */
function tickZones(rt, dt, moving) {
    const V = rt.data.V;
    if (!V.zones.length) return;
    const L = rt.lulu.obj.position;
    V.zoneT = Math.max(0, (V.zoneT || 0) - dt);
    for (const z of V.zones) {
        if (z.kind !== "wet" || !moving || L.x < z.x0 || L.x > z.x1 || L.z < z.z0 || L.z > z.z1) continue;
        if (V.zoneT > 0) continue;
        V.zoneT = 1.6;
        tone(1900, 0.06, "sine", 0.05, 2400); tone(2100, 0.06, "sine", 0.05, 2600, 0.12);
        V.wetSteps = (V.wetSteps || 0) + 1;
        const yeller = V.res.find(r => (r.kind === "mom" || r.kind === "bubbe") && r.state !== "alarm" && !(r.stun > 0));
        if (yeller) {
            rt.bubble(pick(WET_FLOOR), yeller.p.obj, 2.4);
            if (V.mode !== "guest" && !yeller.friendly) { yeller.meter = Math.max(yeller.meter, Math.min(0.95, yeller.meter + 0.4)); yeller.seen = { x: L.x, z: L.z }; }
        } else rt.bubble("*squeak* *squeak* ...footprints. On a WET floor. Oops.", rt.lulu.obj, 2);
        emit("homes:wet", { key: V.home.key, n: V.wetSteps });
    }
}
// (ci/polish3: while they're saying something, the "?" / "!" sits just ABOVE their speech bubble — it sat on the bubble's
//  words, both are camera-facing sprites over the same head; the bubble's place is last frame's, settled before drawing)
const _ip = new THREE.Vector3(), _ir = new THREE.Vector3();
/** Is the icon sprite S on screen and off every HUD chip (hud.js › hudRects, in view coordinates)? */
function indClear(S, cam) {
    _ip.copy(S.position).project(cam);
    if (_ip.z > 1) return false;
    const W = innerWidth || 1, Hh = innerHeight || 1;
    // (its half-size on screen: the sprite's world size at its depth)
    const d = cam.position.distanceTo(S.position), hh = Math.max(1e-3, d * Math.tan(cam.fov * Math.PI / 360)), ry = (S.scale.y / 2) / hh, rx = ry / (cam.aspect || 1);
    if (_ip.x - rx < -0.98 || _ip.x + rx > 0.98 || _ip.y + ry > 0.97 || _ip.y - ry < -0.97) return false;
    // (the HUD pieces bubbles keep off + this room's own meter chip, measured itself — its container can be zero-sized)
    const rects = H.hudRects().slice(); if (typeof document !== "undefined") for (const e of document.querySelectorAll(".int-meter")) { const q = e.getBoundingClientRect(); if (q.width && q.height) rects.push(q); }
    for (const q of rects) {
        const x0 = q.left / W * 2 - 1, x1 = q.right / W * 2 - 1, y0 = 1 - q.bottom / Hh * 2, y1 = 1 - q.top / Hh * 2;
        if (_ip.x + rx > x0 && _ip.x - rx < x1 && _ip.y + ry > y0 && _ip.y - ry < y1) return false;
    }
    return true;
}
// (ci/lookpass3: the alert's size on screen is capped — a resident near the lens drew a "!" ring a quarter of a small
//  sideways phone across, over the 📱 and the room's chip — and off a speech bubble it also keeps clear of the HUD: over the
//  head, else beside it, else not drawn that frame (the chip says SPOTTED! in words anyway))
const IND = { world: 0.62, view: 0.11 };
function sizeInd(S, cam) {
    if (!cam || !cam.isPerspectiveCamera) return;
    const d = Math.max(0.3, cam.position.distanceTo(S.position)), cap = 2 * d * Math.tan(cam.fov * Math.PI / 360) * IND.view;
    const s = Math.min(IND.world, cap); S.scale.set(s, s, 1);
}
function placeInd(r, rt) {
    const o = r.p.obj, B = rt && rt.bubbles && rt.bubbles.list, b = B && B.find(x => x.at === o && x.t > 0 && x.sp && x.sp.visible !== false);
    const cam0 = rt && rt.set && rt.set.camera;
    r.ind.sp.material.opacity = 1;
    if (!b && cam0) {
        const S = r.ind.sp, hy = (r.K.h || 1.5) + 0.55 + (r.sit ? -0.35 : 0) + o.position.y;
        S.position.set(o.position.x, hy, o.position.z); sizeInd(S, cam0);
        if (!S.visible || indClear(S, cam0)) return;
        _ir.setFromMatrixColumn(cam0.matrixWorld, 0);
        const k = S.scale.x * 0.9;
        for (const [dx, dy] of [[-k, -0.25], [k, -0.25], [0, -0.45]]) { S.position.set(o.position.x + _ir.x * dx, hy + dy, o.position.z + _ir.z * dx); if (indClear(S, cam0)) return; }
        S.position.set(o.position.x, hy, o.position.z); S.material.opacity = 0;
        return;
    }
    if (b) {
        const P = b.sp.position, S = r.ind.sp, cam = rt.set && rt.set.camera;
        // (above the bubble; no room there — a sideways phone puts the bubble near the top — or on a HUD chip: beside it,
        //  left then right; the first spot that's on screen and clear of the HUD wins)
        if (!cam) { S.position.set(P.x, P.y + b.sp.scale.y / 2 + S.scale.y / 2 + 0.04, P.z); return; }
        sizeInd(S, cam);
        _ir.setFromMatrixColumn(cam.matrixWorld, 0);
        const k = (b.sp.scale.x * (b.fill || 1)) / 2 + S.scale.x / 2 + 0.04, up = b.sp.scale.y / 2 + S.scale.y / 2 + 0.04;
        const spots = [[0, up], [-k, 0], [k, 0]];
        for (const [dx, dy] of spots) {
            S.position.set(P.x + _ir.x * dx, P.y + dy, P.z + _ir.z * dx);
            if (indClear(S, cam)) return;
        }
        S.position.set(P.x, P.y + up, P.z);
        return;
    }
    r.ind.sp.position.set(o.position.x, (r.K.h || 1.5) + 0.55 + (r.sit ? -0.35 : 0) + o.position.y, o.position.z);
}
function faceTo(o, at, dt, rate = 6) { const want = Math.atan2(at.x - o.position.x, at.z - o.position.z); o.rotation.y += wrap(want - o.rotation.y) * Math.min(1, dt * rate); }
function moveTo(rt, r, x, z, sp, dt) {
    const o = r.p.obj, dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz);
    if (d < 0.15 || sp <= 0) { r.rec.pose = r.sit ? { sit: true } : {}; return true; }
    o.position.x += dx / d * Math.min(d, sp * dt); o.position.z += dz / d * Math.min(d, sp * dt);
    // don't walk through walls: the same colliders she has
    const p = o.position, B = rt.bounds;
    for (const c of rt.cols) if (/^[pq]\d|back|f\d/.test(c.id)) {
        const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1), ex = p.x - cx, ez = p.z - cz, e = Math.hypot(ex, ez);
        if (e < 0.3 && e > 1e-4) { p.x = cx + ex / e * 0.3; p.z = cz + ez / e * 0.3; }
    }
    p.x = clamp(p.x, B.x0, B.x1); p.z = clamp(p.z, B.z0, B.z1);
    faceTo(o, { x, z }, dt, 7);
    r.rec.pose = { walk: sp };
    if (r.K.animal) animalLegs(r, sp);
    return false;
}
function animalLegs(r, sp) {
    const L = r.legs || (r.legs = ["Leg_FL", "Leg_FR", "Leg_BL", "Leg_BR", "Tail"].map(n => findNodes(r.p.obj, n)[0]));
    const s = Math.sin(r.t * 12) * Math.min(0.7, sp * 0.3);
    if (L[0]) L[0].rotation.x = s; if (L[3]) L[3].rotation.x = s; if (L[1]) L[1].rotation.x = -s; if (L[2]) L[2].rotation.x = -s;
    if (L[4]) L[4].rotation.y = Math.sin(r.t * (r.kind === "dog" ? 14 : 3)) * 0.5;
}
// doorway waypoints so a walk from one room to another goes through the gap, not the wall
function route(rt, r, x, z) {
    const V = rt.data.V, o = r.p.obj;
    const ri = V.rooms.findIndex(q => o.position.x >= q.x0 && o.position.x < q.x1), ti = V.rooms.findIndex(q => x >= q.x0 && x < q.x1);
    if (ri < 0 || ti < 0 || ri === ti) return { x, z };
    const dir = ti > ri ? 1 : -1, bx = dir > 0 ? V.rooms[ri].x1 : V.rooms[ri].x0;
    // first to the doorway (in this room), then straight through it
    if (Math.abs(o.position.z - 0.6) > 0.45 || Math.abs(o.position.x - bx) > 0.75) return { x: bx - dir * 0.55, z: 0.6 };
    return { x: bx + dir * 0.9, z: 0.6 };
}
/** Somewhere to wander to — never parked on a thing she can use (a roaming Zeidy stood on the bookcase's ✋ and,
 *  from every side, the prompt was him, not the book): a few tries for a point ≥ 0.9 m from every use_* spot. */
function roamPoint(rt) {
    const V = rt.data.V;
    let best = null, bd = -1;
    for (let k = 0; k < 6; k++) {
        const q = V.rooms[Math.floor(Math.random() * V.rooms.length)], x = q.cx + (Math.random() - 0.5) * 3, z = (Math.random() - 0.5) * 2.5;
        let d = 9;
        for (const h of rt.hots) if (!h.track && /^use_/.test(h.id)) d = Math.min(d, Math.hypot(h.x - x, h.z - z));
        if (d >= 0.9) return [x, z];
        if (d > bd) { bd = d; best = [x, z]; }
    }
    return best;
}
function routine(rt, r, dt) {
    const o = r.p.obj;
    if (r.check) {      // (🔊 coming to see what that bang was — house.js › bang)
        r.check.t -= dt; r.sit = false; r.sleep = false;
        const c = r.check, via = route(rt, r, c.x, c.z);
        if (c.t <= 0 || (moveTo(rt, r, via.x, via.z, (r.K.speed || 1.5) * 0.8, dt) && via.x === c.x && via.z === c.z)) { r.check = null; r.wait = 2; }
        return;
    }
    if (r.sleep || (r.sit && !r.path)) { r.rec.pose = r.pose0 && !r.sleep ? Object.assign({ sit: true }, r.pose0) : { sit: !r.lie }; if (r.K.animal) animalLegs(r, 0); return; }
    if (r.pose0 && !r.path) { r.rec.pose = Object.assign({}, r.pose0); return; }
    if (r.kind === "bubbe" && r.wait > 0) { r.rec.pose = { talk: true }; }       // stirring the pot
    if (r.roam && !r.path) r.path = [roamPoint(rt)], r.pi = 0;
    if (!r.path) { if (r.K.animal) animalLegs(r, 0); return; }
    if (r.wait > 0) { r.wait -= dt; if (r.K.animal) animalLegs(r, 0); return; }
    const [x, z] = r.path[r.pi], via = route(rt, r, x, z);
    if (moveTo(rt, r, via.x, via.z, (r.K.speed || 1.5) * (r.fast ? 1.0 : 0.55), dt) && via.x === x && via.z === z) {
        r.wait = 1.5 + Math.random() * 3;
        r.pi = (r.pi + 1) % r.path.length;
        if (r.roam && Math.random() < 0.5) r.path = null;
    }
}
/** First sight: the shocked line, and what this kind of person does about it. */
function spot(rt, r, quiet = false) {
    const V = rt.data.V;
    if (r.state === "alarm" || r.state === "calling") return;
    // who caught her decides what happens (stage.js CATCH): a kid wants to play, Zeidy wants the floor mopped…
    if (!quiet && !V.catching) {
        const c = catchFor(V, r);
        if (c) {
            V.catching = c; r.meter = 0.99; r.state = "suspicious";
            emit("homes:caught", { key: V.home.key, who: r.kind, how: c });
            CATCH[c](rt, r, V.scene && V.scene.def).then(ok => {
                V.catching = null;
                if (rt.disposed) return;
                if (ok) { V.caughtBy = V.caughtBy || []; V.caughtBy.push({ who: r.kind, how: c }); if (V.mode === "guest") treat(rt); if (r.meter > 0.5 && !r.friendly) r.meter = 0.2; if (r.state === "suspicious") r.state = "routine"; r.said.q = 0; }
                else { r.meter = 1; r.state = "routine"; spotNow(rt, r, quiet); }
            }).catch(e => { V.catching = null; console.error("[homes] catch", e); });
            return;
        }
    }
    spotNow(rt, r, quiet);
}
function spotNow(rt, r, quiet = false) {
    const V = rt.data.V;
    if (r.state === "alarm" || r.state === "calling") return;
    r.state = "alarm"; r.meter = 1; r.t = 0; r.sleep = false;
    if (r.lie) { r.lie = false; r.y0 = 0; r.p.obj.rotation.z = 0; }
    if (!(r.kind === "baby" || r.K.animal)) r.sit = false;
    V.spotted = true;
    let lines = (V.recognized ? SPOTTED_AGAIN : SPOTTED)[r.kind] || (V.recognized ? SPOTTED_AGAIN : SPOTTED)[r.K.like];
    // (who they are colours what they shout — their trade's lines, a teenager's; half the time)
    const own = r.trade && TRADE_BUSY[r.trade] ? TRADE_BUSY[r.trade].spotted : r.teen ? TEEN_LINES.spotted : null;
    if (own && !V.recognized && Math.random() < 0.55) lines = own;
    if (!quiet || !r.said.spot) rt.bubble(dressLine(r, pick(lines)), r.p.obj, 2.8);
    r.said.spot = 1;
    tone(r.K.adult ? 880 : 1200, 0.25, "square", 0.08, r.K.adult ? 1300 : 1700);
    rumble(0.25, 0.4, 120);
    if (r.K.fights === "pin") { r.fight = { kind: "pin", t: 9 }; r.prop = itemProp("RollingPin"); rt.hold(r.p, r.prop, { y: -0.45 }); }
    if (r.K.fights === "nerf") { r.fight = { kind: "nerf", t: 14 }; r.prop = itemProp("Nerf"); rt.hold(r.p, r.prop, { y: -0.45, z: 0.06 }); }
    // the alarm spreads: a scream / a bark wakes the house
    const loud = r.kind === "girl" || r.kind === "dog" || r.kind === "bubbe";
    for (const q of V.res) if (q !== r && !q.friendly && q.stun <= 0) {
        q.meter = Math.max(q.meter, loud ? 0.75 : 0.45);
        q.seen = { x: rt.lulu.obj.position.x, z: rt.lulu.obj.position.z };
        if (q.state === "routine") q.state = "suspicious";
    }
    if (!V.alarm) { V.alarm = true; emit("homes:spotted", { who: r.kind, key: V.home.key }); emit("stat", { id: "homesSpotted", n: 1 }); }
}
function alarmAct(rt, r, dt) {
    const V = rt.data.V, o = r.p.obj, L = rt.lulu.obj.position, K = r.K;
    // the caller: an adult heads for the wall phone (the first one who can)
    if (K.adult && !K.nocall && !V.noPhone && !V.reported && V.phone && (!V.caller || V.caller === r) && !r.fight) {
        const better = V.res.find(q => q !== r && q.K.adult && !q.K.nocall && q.state === "alarm" && q.stun <= 0 && !q.fight && q.K.caller < K.caller);
        if (!better) {
            V.caller = r;
            if (r.state !== "calling") {
                const via = route(rt, r, V.phone.x, V.phone.z);
                if (moveTo(rt, r, via.x, via.z, K.speed, dt) && via.x === V.phone.x) { r.state = "calling"; V.callT = 0; r.prop = itemProp("Phone"); rt.hold(r.p, r.prop, { y: -0.42 }); r.rec.pose = { talk: true }; rt.bubble(pick(CALL_LINES), o, 3); }
                return;
            }
            V.callT += dt;
            r.rec.pose = { talk: true, point: Math.sin(r.t * 2) > 0.5 };
            faceTo(o, L, dt, 3);
            if (V.callT >= 5) {
                V.reported = true; r.state = "alarm"; V.caller = null;
                if (r.prop) { r.prop.removeFromParent(); r.prop = null; }
                rt.bubble("They're ON THEIR WAY! You hear me?! ON THEIR WAY!", o, 2.8);
                H.toast(`📞 The ${plural(V.home.name)} called for help!`, "red", { key: "homes:call" });
                emit("homes:called", { key: V.home.key, name: V.home.name });
            }
            return;
        }
    }
    if (r.fight) return;
    // everyone else: kids point / hide, the baby giggles, the cat flees, the dog follows wagging, adults shoo
    if (r.kind === "baby") { r.rec.pose = { sit: true, cheer: Math.sin(r.t * 3) > 0.4 }; faceTo(o, L, dt, 3); return; }
    if (r.kind === "cat") { const far = { x: rt.bounds.x0 + 0.5, z: rt.bounds.z1 - 0.5 }; if (moveTo(rt, r, far.x, far.z, K.speed, dt)) { r.rec.pose = { sit: true }; animalLegs(r, 0); } return; }
    const d = Math.hypot(L.x - o.position.x, L.z - o.position.z);
    if (r.kind === "dog") { if (d > 1.4) moveTo(rt, r, L.x, L.z, K.speed, dt); else { faceTo(o, L, dt); animalLegs(r, 0); } if (r.cool <= 0 && !r.friendly) { r.cool = 2.5; rt.bubble("WOOF!", o, 0.9); tone(220, 0.12, "square", 0.08, 160); } return; }
    if (K.adult) { if (d > 2.2) moveTo(rt, r, L.x, L.z, K.speed * 0.8, dt); else { faceTo(o, L, dt); r.rec.pose = { point: true, talk: true }; } if (r.cool <= 0) { r.cool = 4; rt.bubble(pick(["OUT! OUT!", "Shoo! SHOO!", "I have a SHOFAR and I'll USE it!"]), o, 1.6); } return; }
    faceTo(o, L, dt); r.rec.pose = { point: true };
}
function fightAct(rt, r, dt) {
    const V = rt.data.V, o = r.p.obj, L = rt.lulu.obj.position, f = r.fight;
    f.t -= dt;
    if (f.t <= 0) { r.fight = null; if (r.prop && r.kind !== "boy") { r.prop.removeFromParent(); r.prop = null; } if (r.kind === "bubbe") { r.fx = "eat"; r.stun = 3; rt.bubble("Oy, my BACK. ...sit, I'm sitting.", o, 2.2); } return; }
    const d = Math.hypot(L.x - o.position.x, L.z - o.position.z);
    if (f.kind === "pin" || f.kind === "pillow") {
        if (d > 0.85) moveTo(rt, r, L.x, L.z, f.kind === "pin" ? 1.9 : 2.3, dt);
        else { faceTo(o, L, dt); r.rec.pose = { point: true }; }
        if (d < 0.95 && r.cool <= 0) {
            r.cool = 1.8;
            rt.bubble(pick(FIGHT[f.kind]), o, 1.6);
            luluHit(rt, f.kind, o);
        }
    } else if (f.kind === "nerf") {
        if (d < 2.6) moveTo(rt, r, o.position.x - (L.x - o.position.x) / (d || 1), o.position.z - (L.z - o.position.z) / (d || 1), 2, dt);
        else if (d > 4.5) moveTo(rt, r, L.x, L.z, 2.2, dt);
        else { faceTo(o, L, dt, 8); r.rec.pose = { point: true }; }
        if (r.cool <= 0 && d < 6) { r.cool = 1.1; shootDart(rt, o, L); if (Math.random() < 0.3) rt.bubble(pick(FIGHT.nerf), o, 1.2); }
    }
}
function luluHit(rt, kind, from) {
    const V = rt.data.V;
    tone(kind === "pin" ? 200 : 600, 0.2, "triangle", 0.14, kind === "pin" ? 100 : 300);
    rumble(0.5, 0.6, 160);
    rt.bubble(pick(LULU_HIT[kind] || LULU_HIT.pin), rt.lulu.obj, 1.6);
    if (kind === "pillow") rt.burst(new THREE.Vector3(rt.lulu.obj.position.x, 1.6, rt.lulu.obj.position.z), ["#FFFFFF", "#F5F5F5"], 20, 2, 0.06);
    if (kind === "pin") {
        V.dizzyT = 1.3; rt.lock = true;
        if (!V.luluStars) V.luluStars = stars(rt, { p: rt.lulu, K: { h: 1.62 } });
        // a shove toward the door
        const o = rt.lulu.obj.position, dx = o.x - from.position.x, dz = o.z - from.position.z, d = Math.hypot(dx, dz) || 1;
        o.x += dx / d * 0.6; o.z += dz / d * 0.6;
    }
    emit("homes:hit", { kind });
}
// stars() stores on r.starsObj; for Lulu we pass a fake r whose p is rt.lulu
function shootDart(rt, from, at) {
    const V = rt.data.V, d = itemProp("Dart");
    const p = from.position.clone(); p.y = 0.9;
    d.position.copy(p);
    const dx = at.x - p.x, dz = at.z - p.z, len = Math.hypot(dx, dz) || 1;
    d.rotation.y = Math.atan2(dx, dz) + Math.PI;
    rt.add(d);
    V.darts.push({ obj: d, vx: dx / len * 9, vz: dz / len * 9, t: 0.9 });
    tone(900, 0.06, "square", 0.05, 500);
}
function tickDarts(rt, dt) {
    const V = rt.data.V, L = rt.lulu.obj.position;
    for (let i = V.darts.length - 1; i >= 0; i--) {
        const d = V.darts[i];
        d.t -= dt; d.obj.position.x += d.vx * dt; d.obj.position.z += d.vz * dt;
        const hit = Math.hypot(d.obj.position.x - L.x, d.obj.position.z - L.z) < 0.4;
        if (hit) { if (Math.random() < 0.5) luluHit(rt, "nerf", d.obj); else tone(700, 0.05, "square", 0.05); }
        if (hit || d.t <= 0) { d.obj.removeFromParent(); V.darts.splice(i, 1); }
    }
}
function hud(rt, maxM, spotted) {
    const V = rt.data.V;
    let html;
    if (V.mode === "guest") html = `<div class="int-meter">${V.job ? "🤝 HELPING" : "🍽️ A GUEST of"} the ${plural(V.home.name)}${V.job ? jobHud(V) : `<small style="display:block;font-weight:600;opacity:.8">${V.scene && V.scene.def && V.scene.def.id !== "ordinary" ? `${V.scene.def.emoji} ${V.scene.def.name}` : "behave… or don't"}</small>`}</div>`;
    else if (V.caller && V.caller.state === "calling") html = `<div class="int-meter">📞 THE ${plural(V.home.name).toUpperCase()} ARE CALLING FOR HELP!<div class="bar"><i style="width:${Math.round(V.callT / 5 * 100)}%;background:#FF6D00"></i></div><small style="display:block;font-weight:600">stop the caller, or get OUT</small></div>`;
    else if (V.reported) html = `<div class="int-meter">🚨 REPORTED — get out!</div>`;
    else if (spotted) html = `<div class="int-meter">😱 SPOTTED!<small style="display:block;font-weight:600">${glyph("interact")} use something on them · or run</small></div>`;
    else html = `<div class="int-meter">${V.crouch ? "🤫 SNEAKING" : "🧍 STANDING"} <small style="font-weight:600;opacity:.85">${input.device === "touch" ? "" : `· ${glyph("item")} ${V.crouch ? "stand" : "crouch"}`}</small><div class="bar"><i style="width:${Math.round(maxM * 100)}%;background:${maxM > 0.66 ? "#FF5252" : maxM > 0.3 ? "#FFAB40" : "#FFE082"}"></i></div><small style="display:block;font-weight:600;opacity:.8">👁️ noticed</small></div>`;
    const key = html + ":" + Math.round(maxM * 20) + V.mode + spotted + V.reported + Math.round(V.callT * 4);
    if (key !== V.hudKey) { V.hudKey = key; rt.extraEl.innerHTML = html; }
}

function beforeLeave(rt) {
    const V = rt.data.V;
    if (V && V.exit === "door" && !rt.leavingQuip) { rt.leavingQuip = true; rt.bubble(pick(DOOR_OUT), rt.lulu.obj, 1.2); }
    return Promise.resolve();
}
function dispose(rt) {
    const V = rt.data.V;
    if (!V) return;
    VISIT.last = { key: V.home.key, name: V.home.name, home: V.home, mode: V.mode, startMode: V.hm.mode, via: V.hm.via, exit: V.exit, spotted: V.spotted, reported: V.reported,
        used: V.used.slice(), looted: V.looted.slice(), charges: V.charges.slice(), ate: V.ate, recognized: V.recognized, crouch: V.crouch,
        scene: V.scene && V.scene.def ? V.scene.def.id : null, converted: V.converted || null, caughtBy: (V.caughtBy || []).slice(), wet: V.wetSteps | 0,
        favour: !!V.favour, job: V.job ? { type: V.job.type, done: V.job.done, paid: V.job.paid } : null,
        held: V.held && ITEMS[V.held] && !ITEMS[V.held].own ? V.held : null };
    try { VISIT.last.safe = safesLeave(V); } catch (e) { console.error("[homes] safes leave", e); }
    try { if (ctx.usables && rt.data.sitting) ctx.usables.standUp(rt); if (ctx.mp && ctx.mp.sitSpot) ctx.mp.sitSpot = null; } catch (e) { /* */ }      // (features/houseitems: what she walked out holding comes with her)
    if (ctx.G && V.hint) ctx.G.hint = V.hint;
    VISIT.cur = null;
    DEF.name = "a house"; DEF.title = "🏠 A HOUSE";
    if (ctx.interiors.home) ctx.interiors.home.name = DEF.name;
    try { if (ctx.party && ctx.party.active && ctx.party.presence) ctx.party.presence(null); } catch (e) { /* no party */ }
}

/** Tests: resident `kind` notices her right now (the full "!" — or whatever that person does instead: stage.js CATCH). */
export function debugSpot(kind) { const c = VISIT.cur; const r = c && c.V.res.find(q => q.kind === kind); if (!r) return false; r.meter = 1; spot(c.rt, r); return true; }
/** Tests / debug: the live room's state. */
export function roomInfo() {
    const c = VISIT.cur;
    if (!c || !c.rt || !c.rt.ready) return null;
    const V = c.V;
    return { name: V.home.name, mode: V.mode, crouch: V.crouch, rooms: V.rooms.map(r => r.type), held: V.held, spotted: V.spotted, reported: V.reported, callT: V.callT,
        scene: V.scene && V.scene.def ? V.scene.def.id : null, converted: V.converted || null, noPhone: V.noPhone, catching: V.catching || null,
        roll: V.roll ? { t: +V.roll.t.toFixed(2), seen: V.roll.seen } : null, rollCool: +Math.max(0, V.rollCool || 0).toFixed(2),
        job: V.job ? { type: V.job.type, done: V.job.done, paid: V.job.paid, left: V.job.left, chaos: V.job.chaos } : null,
        cols: c.rt.cols.map(q => ({ id: q.id, x0: q.x0, x1: q.x1, z0: q.z0, z1: q.z1 })), bounds: Object.assign({}, c.rt.bounds),
        res: V.res.map(r => ({ id: r.id, kind: r.kind, state: r.state, sit: !!r.sit, sleep: !!r.sleep, lie: !!r.lie, y: +r.p.obj.position.y.toFixed(2), meter: +r.meter.toFixed(2), stun: +Math.max(0, r.stun).toFixed(2), fx: r.fx, friendly: r.friendly, x: +r.p.obj.position.x.toFixed(2), z: +r.p.obj.position.z.toFixed(2),
            cone: !!(r.cone && r.cone.visible), ind: r.ind.sp.visible ? r.ind.key.replace(/\d+$/, "") : "" })),
        items: Object.keys(V.items), lulu: { x: c.rt.lulu.obj.position.x, z: c.rt.lulu.obj.position.z }, windows: V.windows, phone: V.phone, used: V.used.slice(), looted: V.looted.slice() };
}
export { DEF };
