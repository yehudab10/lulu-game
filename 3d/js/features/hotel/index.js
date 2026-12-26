// ─────────────────────────────────────────────────────────────────────────
//  features/hotel — 🛎️ THE TKA HOTEL BY JFK (roadmap 48 b; the owner, 2026-12-04: "the perfect idea for a hotel… Parody
//  somewhat. But try to mimic it as close as possible… a real actual place and look similar").
//
//  A parody of the 1962 jet-age flight-centre hotel at JFK, mimicked as closely as low-poly allows, under its own parody
//  name + airline (Trans Kugel Airlines — the jet-age parent of the airport's Kugel Air; no real names or marks):
//    • OUTSIDE (shell.js, code-built, 4 draw calls): the white winged shell over a tilted glass front, a red carpet to the
//      kerb, the TKA sign, two white tubes over the runway fence to the curved guest wing + its rooftop pool, and the old
//      propeller plane on the plaza. It stands INSIDE the airport's fenced landside, west of Terminal 4½, facing the kerb
//      road — she drives up the departures kerb and it's there; she walks in from the carpet.
//    • THE LOBBY (lounge.js, the interiors engine): the sunken lounge, the split-flap board, the front desk, the bar, the
//      tubes to the rooms; shidduch dates at the tulip tables; on the shared clock online (one lobby for everyone).
//
//  BUILT BESIDE THE AIRPORT (features/airport is the owner's other account's): nothing there is edited. It reads the
//  airport's public bits only — `ctx.airport.planned` (its exit metre), `ready` / `inside`, `debug.frame(E)` (the airport's
//  rigid frame: a pure function of the exit metre) — and puts its own colliders in the highway's chunks the way the
//  airport does (chunk key = ⌊s / 200⌋ of the nearest highway point).
//
//  ctx.hotel = { open, ready, enter(), comp({ nights, suite, from }), comps(), stay(), guest(), desk(rt), at(x, z), debug }
//  Events: hotel:checkin {kind, until…} · hotel:checkout · hotel:tube · hotel:watch · hotel:spot {livery} · hotel:enter · hotel:board {rows} · hotel:sit {id} · hotel:order {what, cost} · hotel:comp {nights, suite, from}
//  Stats: hotelVisits. Save: "hotel" (visits, comps).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { AT, HEAD, NAME, LINES, PLANE_LINES, GATES } from "./data.js";
import { buildShell, glassZ, roofAt, LEAN, PLANE_DIM } from "./shell.js";
import { LOBBY_DEF } from "./lounge.js";
import { PLANE_DEF } from "./plane.js";
import { makeStays, deskTalk } from "./stay.js";
import { installWake, WAKE } from "./wake.js";
import { buildValet, makeValet } from "./valet.js";
import { makeConcierge } from "./concierge.js";
import * as VIEWJS from "./view.js";
import { louStairs, louLabel, louSneak, sneakable, GATES_DEBUG } from "./gates.js";

const Q = new URLSearchParams(location.search);
/** On everywhere (no betting: web + the iPhone app); `?hotel=0` switches it off for a page. Never in Dina's mode. */
export const OPEN = { on: Q.get("hotel") !== "0" };
const SAVE = store("hotel", { visits: 0, comps: [], seen: 0, stay: null, stays: 0 });
const stays = makeStays(SAVE);
const conc = makeConcierge(SAVE, stays);
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The near build within `near` m of the camera, the far one beyond (tests: `force` "near" | "far"). */
// near / far by the camera's distance to the head house's FOOTPRINT (m, not its centre): from JFK's kerb road the near
// build was over the airport's MEDIUM triangle budget (the airport test's busiest view stands ~23 m off its glass)
export const LOD = { near: 16, force: null };
const H_ = { AT, E: null, F: null, group: null, far: null, valetG: null, farMats: null, mats: null, info: null, cols: [], door: null, outAt: null, outT: 0, built: 0, ms: 0, inside: false };

// ── the frame: hotel-local (x across the front, z back from the road) → the airport's (f, r) → world ──
const fr = (x, z) => ({ f: AT.f + x, r: AT.r + z });
function world(x, z, out = {}) { const q = fr(x, z); return H_.F.world(q.f, q.r, out); }
/** Hotel-local of a world point (tests, unstuck). */
function local(wx, wz) { if (!H_.F) return null; const q = H_.F.local(wx, wz, {}); return { x: q.f - AT.f, z: q.r - AT.r }; }

function dinaMode() { return !!(ctx.G && (ctx.G.mode === "dina" || ctx.G.dina)) || ctx.state === "dina"; }
function wanted() { const A = ctx.airport; return OPEN.on && !!(A && A.on && A.ready && A.planned && ctx.scene && ctx.world && ctx.world.highway) && !dinaMode(); }

// ── the colliders (the head house's walls + piers, the plane's gear + fuselage), in the highway's chunks ──
function colliderSpecs() {
    const out = [], add = (x, z, r, kind) => out.push({ x, z, r, kind });
    // the glass front (its foot), with no gap: the ✋ at the carpet walks her in
    for (let x = -18; x <= 18.01; x += 2.0) add(x, glassZ(x) + 0.9, 1.2, "wall");
    for (let z = glassZ(18) + 1; z <= 8.6; z += 2.0) { add(-18.2, z, 1.2, "wall"); add(18.2, z, 1.2, "wall"); }
    for (let x = -17; x <= 17.01; x += 2.0) add(x, 8.6, 1.2, "wall");
    for (const [x, z] of [[-14.5, -8.5], [14.5, -8.5]]) add(x, z, 1.0, "pole");
    // (inside the shell: solid all through, so nothing — 🆘 I'm stuck, a pushed car — ever counts a spot in there as open ground)
    for (let x = -15; x <= 15.01; x += 3) for (let z = -7; z <= 6.01; z += 3) add(x, z, 1.9, "wall");
    // (…and right behind the glass: between those and the front a few hand-widths were open, and 🆘 set her down in there now and then)
    for (let x = -16; x <= 16.01; x += 2) add(x, glassZ(x) + 2.6, 1.4, "wall");
    // the plane (on the plaza): its gear, its stairs, along the fuselage (she can't walk through it; under the wings is fine)
    const px = AT.plane.f - AT.f, pz = AT.plane.r - AT.r, L = PLANE_DIM.len;
    for (let z = pz - L / 2 + 1.5; z <= pz + L / 2 - 1; z += 2.2) add(px, z, 1.25, "wall");
    for (const ex of [-7.2, -3.6, 3.6, 7.2]) add(px + ex, pz - L * 0.06 - 1.0, 0.7, "pole");
    if (H_.info && H_.info.stairs) add(H_.info.stairs.x - 0.9, H_.info.stairs.z, 0.8, "prop");
    // the sign's posts + the valet stand, the self-park machine, the road signs (valet.js)
    add(-7.3, -22.6, 0.3, "sign"); add(-0.9, -22.6, 0.3, "sign");
    for (const [x, z, r] of (H_.valetCols || [])) add(x, z, r, "sign");
    return out;
}
// (the lens stops at the glass itself: between two of the circles above it slipped a hand behind it, and whoever checked out saw one flat grey wall)
// (it leans out over the carpet, 0.7 m by the height of the lens + its white posts: so does the box)
const LEAN_AT = 1.0;
const CAM_WALLS = [[-18.4, -14], [-14, -9], [-9, 9], [9, 14], [14, 18.4]].map(([a, b]) => ({ f0: AT.f + a, f1: AT.f + b, r0: AT.r + Math.min(glassZ(a), glassZ(b), a < 0 && b > 0 ? glassZ(0) : 0) - LEAN_AT, r1: AT.r + 8.6, y1: 8 }));
// (and the plane's hull: down its stairs again, the lens stood inside it)
CAM_WALLS.push({ f0: AT.plane.f - PLANE_DIM.R - 0.1, f1: AT.plane.f + PLANE_DIM.R + 0.1, r0: AT.plane.r - PLANE_DIM.len / 2, r1: AT.plane.r + PLANE_DIM.len / 2, y1: PLANE_DIM.y + PLANE_DIM.R });
function camWalls(on) {
    const L = ctx.airport && ctx.airport.camBoxes; if (!L) return;
    for (const b of CAM_WALLS) { const i = L.indexOf(b); if (on && i < 0) L.push(b); else if (!on && i >= 0) L.splice(i, 1); }
}
function placeColliders() {
    dropColliders();
    camWalls(true);
    const road = ctx.world.highway, hint = H_.E + 330 + AT.f, q = {};
    for (const c of colliderSpecs()) {
        const p = world(c.x, c.z);
        const s = road.nearest(p.x, p.z, hint, q).s;
        H_.cols.push({ x: p.x, z: p.z, r: c.r, kind: c.kind, s, hotel: true });
    }
    // (the chunks already standing take theirs now; the rest on chunk:build)
    for (const ch of ctx.world.chunks.values()) addTo(ch);
}
function addTo(chunk) {
    for (const c of H_.cols) if (Math.floor(c.s / 200) === chunk.k && !chunk.colliders.includes(c)) chunk.colliders.push(c);
}
function dropColliders() {
    camWalls(false);
    for (const c of H_.cols) c.off = true;
    if (ctx.world) for (const ch of ctx.world.chunks.values()) ch.colliders = ch.colliders.filter(c => !c.hotel);
    H_.cols = [];
}
on("chunk:build", ({ chunk, world: w }) => { if (H_.cols.length && !(w && w.district && !w.district.keepHighway)) addTo(chunk); });

/** The glass front leans OUT over her, and the circles she walks into stand behind its foot: at the door, looking away from the hotel, the
 *  lens stopped at those, inside the glass: one flat wall, no Lulu. → how far along the line the lens may go (null: nothing in the way). */
const _c0 = {}, _c1 = {};
function camClip(tgt, dx, dy, dz, D) {
    if (!H_.F || !H_.cols.length) return null;
    const a = H_.F.local(tgt.x, tgt.z, _c0), x0 = a.f - AT.f, z0 = a.r - AT.r;
    if (Math.abs(x0) > 32 || z0 < -34 || z0 > 24) return null;
    const b = H_.F.local(tgt.x + dx, tgt.z + dz, _c1), ux = b.f - AT.f - x0, uz = b.r - AT.r - z0;
    const inside = t => { const x = x0 + ux * t, z = z0 + uz * t, y = tgt.y + dy * t; if (Math.abs(x) > 18.6 || z > 9.6) return false;
        const gz = glassZ(Math.max(-18, Math.min(18, x))), top = Math.max(4, roofAt(x, gz - LEAN)); return y < top + 0.6 && z > gz - LEAN * Math.max(0, y) / top - 0.45; };
    if (inside(0)) return null;
    for (let t = 0.2; t < D; t += 0.2) if (inside(t)) return Math.max(0.3, t - 0.2);
    return null;
}

// ── build / drop with the airport ──
function build() {
    const A = ctx.airport, E = A.planned.s;
    const t0 = performance.now();
    unbuild();
    H_.E = E;
    H_.F = A.debug.frame(E);
    const low = !!(ctx.gfx && ctx.gfx.tier === "low");
    const px = AT.plane.f - AT.f, pz = AT.plane.r - AT.r;
    const r = buildShell({ planeAt: { x: px, z: pz }, low });
    H_.group = r.group; H_.mats = r.mats; H_.info = r.info;
    // the FAR build (a fraction of the triangles): what the camera sees from the kerb's busy middle — the near one only up close
    const f = buildShell({ planeAt: { x: px, z: pz }, low: true, far: true });
    H_.far = f.group; H_.farMats = f.mats; H_.farTris = f.info.tris;
    const o = H_.F.world(AT.f, AT.r, {});
    for (const g of [H_.group, H_.far]) {
        g.position.set(o.x, 0, o.z);
        g.rotation.y = H_.F.h - Math.PI / 2;               // (local x → the frame's f, local z → its r)
        ctx.scene.add(g);
    }
    H_.far.visible = false;
    // the valet stand, the self-park lot and the road signs (always drawn: 2 draw calls)
    const v = buildValet();
    H_.valetG = v.group; H_.valetCols = v.cols;
    H_.valetG.position.set(o.x, 0, o.z); H_.valetG.rotation.y = H_.F.h - Math.PI / 2;
    ctx.scene.add(H_.valetG);
    placeColliders();
    H_.built++;
    H_.ms = performance.now() - t0;
    emit("hotel:built", { ms: H_.ms, tris: H_.info.tris });
}
function unbuild() {
    dropColliders();
    valet.dropPerson();
    for (const g of [H_.group, H_.far, H_.valetG]) {
        if (!g) continue;
        g.removeFromParent();
        g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); const m = o.material; if (m.map) m.map.dispose(); m.dispose(); } });
    }
    H_.group = null; H_.far = null; H_.valetG = null; H_.valeted = false; H_.mats = null; H_.E = null; H_.F = null; H_.door = null;
}
function tick() {
    const ok = wanted();
    if (!ok) { if (H_.group) unbuild(); return; }
    if (!H_.group || H_.E !== ctx.airport.planned.s) build();
    const town = ctx.town && ctx.town.active;
    // near or far build by the camera's distance to the head house
    const cam = ctx.camera;
    let near0 = false;
    if (cam) {
        const q = local(cam.position.x, cam.position.z);
        const dx = Math.max(0, Math.abs(q.x) - HEAD.w / 2), dz = Math.max(0, Math.abs(q.z) - HEAD.d / 2);
        near0 = Math.hypot(dx, dz) < LOD.near;
    }
    H_.group.visible = !town && (near0 || LOD.force === "near") && LOD.force !== "far";
    H_.far.visible = !town && !H_.group.visible;
    H_.valetG.visible = !town;
    const night = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    H_.mats.glass.emissiveIntensity = H_.farMats.glass.emissiveIntensity = Math.min(1, night * 1.6) * 0.85;
    H_.door = world(HEAD.door.x, HEAD.door.z);
    if (H_.info && H_.info.stairs) H_.stairs = world(H_.info.stairs.x + 0.5, H_.info.stairs.z);
    // she's out front (first time: a quiet arrival line, never a pop-up)
    const p = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    const near = !!p && Math.hypot(p.x - H_.door.x, p.z - H_.door.z) < 34;
    if (near && !H_.near && ctx.foot && ctx.foot.active && ctx.foot.say && !SAVE.seen) { SAVE.seen = 1; saveSoon(); try { ctx.foot.say(ctx.foot.obj, pick(LINES.arrive), 3); } catch (e) { /* */ } }
    H_.near = near;
    if (near && ctx.interiors.hotelLobby && ctx.interiors.hotelLobby.warm) ctx.interiors.hotelLobby.warm();
}
const valet = makeValet(H_, (x, z) => world(x, z), () => wanted());
hook("hud", dt => { try { tick(); valet.tick(dt || 0.016); } catch (e) { console.error("[hotel]", e); } });
on("foot:end", () => { H_.valeted = false; valet.V.paidSelf = false; });
on("title", () => unbuild());
on("run:start", () => unbuild());

// ── the door: ✋ on the red carpet → the lobby (walking straight in works too) ──
function doorPos() {
    if (!H_.door || ctx.state !== "footRun" || !ctx.interiors.hotelLobby || dinaMode()) return null;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return null;
    const p = ctx.foot && ctx.foot.pos;
    if (!p) return null;
    if (H_.outAt && ctx.time < H_.outT && Math.hypot(p.x - H_.outAt.x, p.z - H_.outAt.z) < 4) return null;
    if (Math.hypot(H_.door.x - p.x, H_.door.z - p.z) >= 30) return null;
    // (out of the door = toward the road: the frame's −r)
    const d = H_.F.dir(0, -1, {}), nx = d.x, nz = d.z;
    return { x: H_.door.x, z: H_.door.z, nx, nz, ux: nz, uz: -nx };
}
export function enter({ wake = false, via = null } = {}) {
    if (!H_.door || !ctx.interiors.hotelLobby) return false;
    const at = { x: H_.door.x, z: H_.door.z };
    SAVE.visits++; saveSoon();
    emit("hotel:enter", { wake });
    emit("stat", { id: "hotelVisits", n: 1 });
    emit("stat", { id: "footInteriors", n: 1 });
    // out again: back on foot on the carpet (a wake-up morning has no walk to resume — she starts one, her car at the kerb)
    const exit = wake
        ? () => {
            const d = H_.F.dir(0, -1, {}), face = Math.atan2(d.x, d.z);
            ctx.foot.start("droveOff", { at, noIntro: true, line: pick(LINES.checkout), face });
            if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = face;
            H_.outAt = at; H_.outT = ctx.time + 8;
        }
        : () => { setState("footRun", { resume: "interior" }); H_.outAt = at; H_.outT = ctx.time + 8; afterLobby(); };
    return ctx.interiors.hotelLobby.enter({ from: wake ? "hotel" : "foot", wake, via, exit });
}

// ── 🚇 THE TUBE TO TERMINAL 4½ (the real hotel's tubes run into the terminal): the lobby's left tube → a soft cut into the
//    terminal hall (its public `ctx.airport.terminal.enter`); in the hall a ✋ added through its public `addBuilder` walks her
//    back through the tube into the lobby. Nothing in features/airport is edited. (The interiors engine has no room-to-room
//    door: she steps out onto her spot outside for one frame, then the next room is entered — a soft cut.) ──
const TERM_DOOR = { f: -75, r: 199.2 };          // (the terminal's west-most door, on the kerb sidewalk)
function toTerminal(rt) {
    const T = ctx.airport && ctx.airport.terminal;
    if (!T || !T.canEnter || !ctx.airport.at(TERM_DOOR.f, TERM_DOOR.r)) { rt.bubble(pick(LINES.tube), rt.lulu.obj, 2.6); return false; }
    try { T.warm(); } catch (e) { /* the loading path */ }
    H_.next = "terminal";
    emit("hotel:tube", { to: "terminal" });
    rt.leave();
    return true;
}
function afterLobby() {
    if (H_.next !== "terminal") return;
    H_.next = null;
    setTimeout(() => {
        try {
            const p = ctx.airport.at(TERM_DOOR.f, TERM_DOOR.r), F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
            if (!p || !F || ctx.state !== "footRun") return;
            F.pos.set(p.x, 0.05, p.z); F.vel && F.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F.pos);
            ctx.airport.terminal.enter({});
        } catch (e) { console.error("[hotel] tube → terminal", e); }
    }, 0);
}
function fromTerminal(rt) {
    H_.toHotel = true;
    emit("hotel:tube", { to: "hotel" });
    rt.leave();
}
// back in the street from the terminal with the tube asked for: straight into the lobby, out of the tube's mouth
hook("hud", () => {
    if (!H_.toHotel || ctx.state !== "footRun" || !ctx.foot || ctx.foot.phase !== "walk" || !H_.door) return;
    H_.toHotel = false;
    const F = ctx.foot.debug && ctx.foot.debug.F;
    if (F) { F.pos.set(H_.door.x, 0.05, H_.door.z); ctx.foot.obj.position.copy(F.pos); }
    enter({ via: "tube" });
});
// ── the plane's air stairs: ✋ → the Kugelstellation lounge ──
function stairsPos() {
    if (!H_.stairs || ctx.state !== "footRun" || !ctx.interiors.hotelPlane || dinaMode()) return null;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return null;
    const p = ctx.foot && ctx.foot.pos;
    if (!p || Math.hypot(H_.stairs.x - p.x, H_.stairs.z - p.z) >= 20) return null;
    if (H_.outAt && ctx.time < H_.outT && Math.hypot(p.x - H_.outAt.x, p.z - H_.outAt.z) < 3) return null;
    const d = H_.F.dir(1, 0, {});
    return { x: H_.stairs.x, z: H_.stairs.z, nx: d.x, nz: d.z, ux: d.z, uz: -d.x };
}
function sneakPos() {
    const s = stairsPos();
    if (!s || !(ctx.atmos && typeof ctx.atmos.night === "number" && ctx.atmos.night > 0.5) || stays.current() || !sneakable()) return null;
    return { x: s.x + s.nx * 1.4 - s.ux * 2.0, z: s.z + s.nz * 1.4 - s.uz * 2.0, nx: s.nx, nz: s.nz };
}
/** 🤫 the sneak ✋ (gates.js decides; walked down = a few steps back from the stairs). */
export function sneak() { const p = sneakPos(); if (louSneak(H_.stairs)) return board({ snuck: true }); const F = ctx.foot.debug && ctx.foot.debug.F; if (F && p) { F.pos.set(p.x + p.nx * 3, 0.05, p.z + p.nz * 3); ctx.foot.obj.position.copy(F.pos); } H_.outAt = { x: H_.stairs.x, z: H_.stairs.z }; H_.outT = ctx.time + 4; return false; }
export function board(opts = {}) {
    if (!H_.stairs || !ctx.interiors.hotelPlane) return false;
    // (after dark the lounge is for hotel guests — ci/hotel2)
    const night = !!(ctx.atmos && typeof ctx.atmos.night === "number" && ctx.atmos.night > 0.5);
    // (ci/freedom, golden rule 14: the sign is Lou now — his question first, then a tip; the sneak is its own ✋ — gates.js)
    if (night && !stays.current() && !opts.snuck && !louStairs(H_.stairs)) { emit("hotel:planeNo", {}); return false; }
    const at = { x: H_.stairs.x, z: H_.stairs.z };
    emit("hotel:plane", {});
    emit("stat", { id: "footInteriors", n: 1 });
    return ctx.interiors.hotelPlane.enter({ from: "foot", exit: () => { setState("footRun", { resume: "interior" }); H_.outAt = at; H_.outT = ctx.time + 8; } });
}
on("boot", () => {
    // in the terminal hall, by its landside doors: the tube back to the hotel (the terminal's public builder hook)
    const T = ctx.airport && ctx.airport.terminal;
    if (T && T.addBuilder) T.addBuilder(rt => {
        if (!OPEN.on || dinaMode()) return;
        const d = rt.spot("door") || { x: -26, z: 0 }, x = Math.min(rt.bounds.x1 - 1, d.x + 2.2), z = Math.max(rt.bounds.z0 + 1, Math.min(rt.bounds.z1 - 1, d.z + 3.2));
        rt.hot({ id: "tkaTube", x, z, r: 1.4, label: "Walk to the TKA Hotel", action: r => fromTerminal(r) });
        H_.termHot = { x, z };
    });
    if (ctx.foot && ctx.foot.addSpot) for (const sp of valet.spots()) ctx.foot.addSpot(sp);
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: () => stairsPos(), r: 2.4, door: true, short: "PLANE", label: () => louLabel() || PLANE_LINES.stairs, act: () => board() });
    // 🤫 after dark, no room: round the back of the stairs while Lou's mixing (gates.js)
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: () => sneakPos(), r: 1.6, short: "SNEAK", label: () => GATES.lou.label.sneak, act: () => sneak() });
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: () => doorPos(), r: 3.0, door: true, walkIn: { id: "hotelLobby", n: 0.4 }, short: "HOTEL", label: () => "GO INTO THE TKA HOTEL", act: () => enter() });
    // (a car the valet brought round — valet.js › bring — is never towed from the hotel's kerb)
    if (ctx.cars && ctx.cars.safeSpot) ctx.cars.safeSpot(r => !!(r && r.valet === "tka"));
    // 📒 the spotter's card's badge (a full card: every parody tail seen from a hotel window)
    if (ctx.meta && ctx.meta.addBadge) ctx.meta.addBadge({ id: "hotelSpotter", icon: "✈️", name: "Plane Spotter", desc: "Spot every tail from the TKA Hotel's windows", prog: s => [Math.min(8, (s.stats && s.stats.hotelTails) || 0), 8] });
    // 📍 on the 📱 Map with JFK's places
    if (ctx.pins && ctx.pins.add) try { ctx.pins.add({ id: "jfk:hotel", lap: "jfk", cat: "town", icon: "🛎️", name: NAME, sub: "rooms · day rooms · the tubes · plane-spotting", group: "jfk", arrive: "jfk", at: () => doorPos() });
    if (ctx.pins && ctx.pins.add) ctx.pins.add({ id: "jfk:kugelstellation", lap: "jfk", cat: "town", icon: "✈️", name: "The Kugelstellation", sub: "a plane that stays put · Lou's bar", group: "jfk", arrive: "jfk", at: () => H_.stairs || null }); } catch (e) { console.warn("[hotel] pin", e); }
});

// 🌅 her day can start here after a night in her room (wake.js)
installWake({ stays, build: () => { if (!wanted()) return false; build(); H_.door = world(HEAD.door.x, HEAD.door.z); return true; }, enter, dina: dinaMode });

// ── 🎁 comps (the casino's hand-off, ci/casino): a stay the casino gives away. Stored; landing 2 (rooms + stays) spends them. ──
function comp({ nights = 1, suite = false, from = "casino" } = {}) {
    nights = Math.max(1, Math.min(7, Math.round(+nights || 1)));
    const c = { nights, suite: !!suite, from: String(from).slice(0, 16), at: Date.now() };
    SAVE.comps.push(c);
    if (SAVE.comps.length > 5) SAVE.comps.shift();
    saveSoon();
    emit("hotel:comp", c);
    return c;
}

ctx.hotel = {
    get open() { return OPEN.on; },
    /** Its name (the casino's host says it when he invites her). */
    name: NAME,
    /** Standing in the world now (the airport is built and the hotel with it). */
    get ready() { return !!H_.group; },
    enter,
    camClip,
    /** Up the plane's air stairs into the Kugelstellation lounge. */
    board,
    /** 🚇 The lobby's tube to Terminal 4½ (from the lobby's room). */
    toTerminal,
    /** A COMPED stay (the casino's host): `{ nights (1–7), suite, from }` → the comp, kept until she checks in. */
    comp,
    /** (ci/highlife) take back the comps from `from` she hasn't used (a standing booking dropped) → how many */
    uncomp(from) { const n = SAVE.comps.length; SAVE.comps = SAVE.comps.filter(c => c.from !== String(from).slice(0, 16)); saveSoon(); return n - SAVE.comps.length; },
    /** The comps she hasn't used yet. */
    comps: () => SAVE.comps.slice(),
    /** Her stay right now ({ day, until, suite, from, room, robe, rs, slept }) or null — booked at the desk, until noon the next real day. */
    stay: () => stays.current(),
    /** (ci/connected) Is she a guest right now: { in, tier (0–3), kind ("room" | "suite" | "day"), until (ms), room, suite, from }. */
    guest: () => stays.guest(),
    /** The front desk's check-in (lounge.js asks after Doris's hello). */
    desk: rt => deskTalk(rt, stays, SAVE),
    saveSoon,
    /** World {x, z} of a hotel-local point (null until it stands). */
    at(x, z) { return H_.F ? world(x, z) : null; },
    debug: {
        H: H_, SAVE, OPEN, LOBBY_DEF, PLANE_DEF, stays, WAKE, stairsPos, sneakPos, sneak, gates: GATES_DEBUG, valet, view: VIEWJS, conc,
        /** Tests: the shared wallet's coins (set them with a number). */
        wallet(n) { if (n != null && n !== wallet.coins) wallet.add(n - wallet.coins); return wallet.coins; }, local, doorPos, colliders: () => H_.cols.slice(), build: () => { if (wanted()) build(); return !!H_.group; },
        LOD,
        /** Tests: the valet's height next to hers (m) → { hp, hl } | null. */
        valetH() { const p = valet.V.person, F = ctx.foot && ctx.foot.obj; if (!p || !F) return null; const b = new THREE.Box3(); const hp = b.setFromObject(p.obj).max.y - b.min.y, hl = b.setFromObject(F).max.y - b.min.y; return { hp: +hp.toFixed(2), hl: +hl.toFixed(2) }; },
        perf() {
            if (!H_.group) return null;
            const count = grp => { let calls = 0, tris = 0; grp.traverse(o => { if (o.isMesh) { calls++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return { calls, tris: Math.round(tris) }; };
            const n = count(H_.group), f = count(H_.far);
            return { calls: n.calls, tris: n.tris, farCalls: f.calls, farTris: f.tris, nearShown: H_.group.visible, ms: +H_.ms.toFixed(1) };
        },
    },
};
