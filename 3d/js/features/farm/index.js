// ─────────────────────────────────────────────────────────────────────────
//  features/farm — 🐐 KUGEL ACRES: a farm off the highway (ci/farm; the owner, 2026-12-11: "a pet store and system…
//  Maybe even combine the farmer system").
//
//  A pull-off on the right at lap metre LAP_M (data.js: 4.65 km, a kilometre past Midwood's on-ramp), once a
//  lap, address "hw:farm" — the places/roadside.js pattern: ONE code-built model (build.js), built with its road chunk,
//  the same place on every lap and every player's screen. A gravel lot, the red barn she walks into (stalls with name
//  plates, a hayloft, light through the windows), Yankel's stand, a pond, fenced yards, a silo + a windmill for the
//  skyline, 12 EMPTY tilled plots (the farmer CAREER is ci/careers §6.10: it plugs in through ctx.farm.plots() /
//  .stand / .sold()), and a pen that can be hers.
//
//  Files: data.js (THE SWITCH + every number) · build.js + geo.js (the place) · herd-data.js + herd.js (who lives
//  here, on the world clock) · animals.js (the kit's adapter) · live.js (the herd, Yankel, her pen, the ✋) · rules.js
//  (her pen: pure) · lines.js · fx.js
//  ctx.farm = { on, at(), inside(x, z), plots(), stand, sold(), sell(), pen(), canAddChick(), addChick(), drawn, debug }
//  Events: farm:live · farm:pet {id, species, brush, feed} · farm:feed · farm:brush · farm:eggs {n, basket} ·
//          farm:sold {eggs, coins, today} · farm:animal {kind, name, from} · farm:cat · farm:nibble · farm:scatter ·
//          farm:herded · farm:goose.  Stats: farmVisits, farmPets, farmFeeds.  3D save: "farm" (rules.js).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { bigThing } from "../../core/bigthings.js";
import { ctx, on, hook } from "../../core/ctx.js";
import { LAP, lapS, paved } from "../../world.js";
import { models } from "../../models.js";
import { addPlace, local, sayAt } from "../world/places.js";
import { SWITCH, LAP_M, ADDR, NAME, PLACE_D, FOOT, LOT, STAND, PLOTS, YARDS, MILL, BARN } from "./data.js";
import { buildFarm } from "./build.js";
import { farmSwitch } from "./switch.js";
import { tick as liveTick, liveDebug, S as PENSAVE, sellEggs, buyAnimal, isRest } from "./live.js";
import * as RULES from "./rules.js";
import { hasKit, useKit } from "./animals.js";
import * as RIG from "../pets/rig.js";
import { defineFarmSpecies } from "./species.js";
import { L as COACH_LINES } from "../coach/data.js";
import { HELLO, COACH } from "./lines.js";
import { PEN } from "./data.js";

const MODEL = "farm_kugel";
const FARM_AT = [];
for (let n = -25; n * LAP < 400000; n++) FARM_AT.push(n * LAP + LAP_M);
const F = { spots: [], built: null, t: 0 };
const dead = new WeakSet();
on("chunk:dispose", ({ chunk }) => { dead.add(chunk); F.spots = F.spots.filter(s => s.chunk !== chunk); });
const live = sp => sp && sp.obj && sp.chunk && !dead.has(sp.chunk);
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const farmOn = () => farmSwitch() && !dina();

// ── the ground: gravel she can drive on (the lot), grounds she can walk (the whole farm), nothing else grows there ──
const D_NEAR = 8.8, D_LOT = PLACE_D - LOT.z0, D_FAR = PLACE_D - FOOT.z0;
paved.push((s, d) => {
    if (!farmSwitch() || d < D_NEAR || d > D_FAR + 2) return 0;
    const u = Math.abs(lapS(s) - LAP_M);
    if (u > FOOT.x1 + 2) return 0;
    return u < LOT.x1 && d < D_LOT ? 2 : 1;
});
// (Yankel's stand is a wall with an awning on it: behind it the lens stood out in front, and she was gone)
bigThing(() => {
    const sp = F.spots.length ? nearSpot(60) : null; if (!sp) return null;
    if (sp !== _stand.sp) { const a = local(sp, STAND.x0, STAND.z0 + 0.2, {}), b = local(sp, STAND.x1, STAND.z1 + 0.5, {}), c = local(sp, STAND.x1, STAND.z0 + 0.2, {}); _stand.sp = sp; _stand.box = [{ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, h: Math.atan2(c.x - a.x, c.z - a.z), len: STAND.x1 - STAND.x0, half: (STAND.z1 - STAND.z0 + 0.3) / 2, top: 4.3 }]; }
    return _stand.box;
});
const _stand = { sp: null, box: null };
// (under the hayloft the lens stays under it too: upright, the whole picture was the loft's planks)
// (no rain under the barn's roof)
on("boot", () => { if (ctx.atmos && ctx.atmos.shelter) ctx.atmos.shelter(c => { if (!F.spots.length || c.y > 9) return false; const sp = nearSpot(90); if (!sp) return false; const p = toLocal(sp, c.x, c.z, _lid); return p.x > BARN.x0 && p.x < BARN.x1 && p.z > BARN.z0 && p.z < BARN.z1; }); });
on("boot", () => { if (ctx.foot && ctx.foot.addLid) ctx.foot.addLid((x, z) => { if (!F.spots.length) return 0; const sp = nearSpot(60); if (!sp) return 0; const p = toLocal(sp, x, z, _lid); return p.x > BARN.x0 && p.x < BARN.x1 && p.z > BARN.z0 && p.z < BARN.loftZ + 0.5 ? BARN.loft - 0.2 : 0; }); });
on("boot", () => {
    if (!farmSwitch()) return;
    // (🚌 the Mazel Trails driver passes it on every run: one more thing for Shimon to say — data only, only while the farm is there)
    if (COACH_LINES && Array.isArray(COACH_LINES.ride) && !COACH_LINES.ride.includes(COACH)) COACH_LINES.ride.push(COACH);
    useKit(RIG, defineFarmSpecies);       // (the farm's species join the one animal kit — features/pets/rig.js)
    F.built = buildFarm();
    if (!models[MODEL]) models[MODEL] = F.built.group;
    const w = ctx.world;
    if (w && w.reserve) for (const s of FARM_AT) w.reserve(s - FOOT.x1 - 6, s + FOOT.x1 + 6, 1, 7.5, D_FAR + 8);
    // (the highway's fence line stands 52 m out: the farm goes on past it, behind fences of its own)
    if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => !!inFarm(x, z, 1.5));
});

/** World → the farm's own metres, for a live copy. */
const _lid = {};
function toLocal(sp, x, z, out = {}) {
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = x - sp.x, dz = z - sp.z;
    out.x = dx * c - dz * s; out.z = dx * s + dz * c;
    return out;
}
const _l = {};
/** The live copy whose grounds hold (x, z) (± pad), or null. */
function inFarm(x, z, pad = 0) {
    for (const sp of F.spots) {
        if (!live(sp)) continue;
        const p = toLocal(sp, x, z, _l);
        if (p.x > FOOT.x0 - pad && p.x < FOOT.x1 + pad && p.z > FOOT.z0 - pad && p.z < FOOT.z1 + pad) return sp;
    }
    return null;
}
/** Her nearest live copy (its chunk still standing), within `max` m of its middle. */
function nearSpot(max = 170) {
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!me) return null;
    let best = null, bd = max;
    for (const sp of F.spots) {
        if (!live(sp)) continue;
        const d = Math.hypot(sp.x - me.x, sp.z - me.z);
        if (d < bd) { bd = d; best = sp; }
    }
    return best;
}

addPlace({
    id: "farm", kind: "farm", name: NAME, icon: "🐐", verb: "stop at Kugel Acres",
    where: mode => (farmOn() && (mode === "cruise" || mode === "party") ? FARM_AT : []),
    model: MODEL, d: PLACE_D, side: 1, bay: { half: LOT.x1 - 3, d0: 10.5, d1: D_LOT - 1 }, dur: 2.2,
    sign: { d: 10.4, bg: "#7a2a1c", w: 5.0, h: 2.8, tw: 512, th: 300, lines: ["KUGEL ACRES", "PETTING ZOO · FRESH EGGS", "NEXT RIGHT"] },
    colliders: spot => (F.built || buildFarm()).solid.map(([x, z, r, kind]) => { const p = local(spot, x, z, {}); return { x: p.x, z: p.z, r, kind }; }),
    built: (spot, chunk) => {
        F.spots = F.spots.filter(s => live(s) && s.key !== spot.key);
        F.spots.push(spot);
        const part = n => spot.obj.getObjectByName(n);
        spot.inside = part("FarmInside");
        spot.fan = part("FarmFan"); spot.roof = part("FarmRoof"); spot.glow = part("FarmGlow"); spot.shafts = part("FarmShafts"); spot.water = part("FarmWater"); spot.spill = part("FarmSpill");
        if (chunk && chunk.onAnimate) chunk.onAnimate((t, dt) => animate(spot, t, dt || 1 / 60));
    },
    host: spot => { const p = local(spot, STAND.yankel.x, STAND.yankel.z, {}); return { x: p.x, y: 1.8, z: p.z }; },
    // (stopping in the lot: Yankel says hello from the stand — a bubble over him, never a pop-up)
    beats: [{ t: 0.3, run: () => { const y = liveDebug.L.yankel; if (y) sayAt(HELLO[Math.floor(Math.random() * HELLO.length)], y.obj, { who: "Farmer Yankel", y: 2.25 }); } }],
});

// ── the lantern light in the barn: ONE point light, in the scene for the whole session (so the number of lights never
//    changes mid-run: no shader rebuild when the farm comes into view), parked dark until she's near a copy at night ──
let barnLight = null;
on("lights", () => {
    if (!farmSwitch() || !ctx.scene) return;
    barnLight = new THREE.PointLight("#ffc87a", 0, 24, 1.5);
    barnLight.name = "FarmBarnLight"; barnLight.position.set(0, -50, 0);
    ctx.scene.add(barnLight);
});
// ── what moves on the place itself: the windmill, the lamps at night, the light in the barn by day ──
function animate(spot, t) {
    if (!live(spot)) return;
    const night = (ctx.atmos && ctx.atmos.night) || 0, wet = (ctx.atmos && ctx.atmos.wet) || 0;
    if (spot.fan) spot.fan.rotation.z = -t * (0.9 + wet * 1.6);
    if (spot.glow) spot.glow.material.emissiveIntensity = 0.12 + night * 2.2;
    if (spot.spill) { spot.spill.visible = night > 0.04; spot.spill.material.opacity = night * 0.6; }
    // (inside the barn: the roof's shade by day, lantern light at night — an unlit mesh, tinted)
    if (spot.inside) { const d = 1 - night; spot.inside.material.color.setRGB(0.3 + 0.38 * d, 0.24 + 0.42 * d, 0.14 + 0.5 * d); }
    if (barnLight && spot === liveDebug.L.spot) {
        const k = Math.max(night, wet * 0.35);
        barnLight.intensity = k > 0.05 ? k * 34 : 0;
        if (k > 0.05) { const p = local(spot, 0, -12.5, {}); barnLight.position.set(p.x, 3.4, p.z); }
    }
    if (spot.shafts) { const o = 0.13 * (1 - night) * (1 - wet * 0.7); spot.shafts.material.opacity = o; spot.shafts.visible = o > 0.01; }
}

// (its lamps light the ground under them: atmos draws them with its own)
let lampAt = null, lampList = null;
on("boot", () => { if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => {
    const sp = farmSwitch() ? nearSpot(200) : null;
    if (!sp || !(F.built || buildFarm()).lamps) { lampAt = lampList = null; return null; }
    const at = sp.key + "@" + sp.x.toFixed(1);          // (a name, never the copy itself: it may be long gone by the next night)
    if (lampAt !== at) { lampAt = at; lampList = (F.built || buildFarm()).lamps.map(([x, y, z]) => { const p = local(sp, x, z, {}); return { x: p.x, y, z: p.z, r: 7, k: 0.36 }; }); }
    return lampList;
}); });

// ── 📍 the Map ──
let pinned = false;
hook("hud", () => {
    if (pinned || !farmSwitch() || !ctx.pins || !ctx.pins.add) return;
    pinned = true;
    try { ctx.pins.add({ id: ADDR, name: NAME, icon: "🐐", cat: "town", lap: LAP_M, d: PLACE_D, group: "highway", sub: "petting zoo · fresh eggs · Farmer Yankel" }); } catch (e) { /* the registry's own rules */ }
});
on("run:start", () => { F.spots = []; });
// ── the living part (live.js): built when she's near a copy, dropped when she's far ──
hook("hud", dt => { try { liveTick(dt, nearSpot); } catch (e) { if (!F.err) { F.err = String((e && e.stack) || e).slice(0, 400); console.error("[farm] live", e); } } });
const today = () => liveDebug.today();

/** The 12 plots (ci/careers §6.10 — the farmer career plugs in here): model-local rectangles + a world-space getter. */
function plots() {
    const out = [], P = PLOTS;
    for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) {
        const x0 = P.x0 + c * (P.w + P.gapX), z0 = P.z0 + r * (P.d + P.gapZ);
        out.push({ i: r * P.cols + c, x0, x1: x0 + P.w, z0, z1: z0 + P.d, x: x0 + P.w / 2, z: z0 + P.d / 2,
            /** its middle in the world, for the copy she's at (null when no copy is built near her) */
            world() { const sp = nearSpot(400); return sp ? local(sp, this.x, this.z, {}) : null; } });
    }
    return out;
}

ctx.farm = {
    get on() { return farmOn(); },
    addr: ADDR, lap: LAP_M,
    /** The live copy she's at / near: { s, x, z, rot, toWorld(x, z), toLocal(x, z) } or null. */
    at(max = 170) { const sp = nearSpot(max); return sp ? { s: sp.s, x: sp.x, z: sp.z, rot: sp.rot, toWorld: (x, z) => local(sp, x, z, {}), toLocal: (x, z) => toLocal(sp, x, z, {}) } : null; },
    /** Is this world point on the farm's grounds? */
    inside: (x, z) => !!inFarm(x, z),
    inFarm: () => !!(ctx.foot && ctx.foot.pos && inFarm(ctx.foot.pos.x, ctx.foot.pos.z)),
    plots,
    /** Yankel's farm stand (model-local): where he stands, the counter. Selling goes through sold(). */
    stand: { x: STAND.yankel.x, z: STAND.yankel.z, counter: { x0: STAND.x0, x1: STAND.x1, z: STAND.z1 - 0.5 } },
    /** Coins the stand has paid her TODAY (her real day) — careers' daily cap counts it (the farm's own cap: PEN.dayCap). */
    sold: () => RULES.soldToday(PENSAVE, today()),
    /** Sell her basket at the stand → { eggs, coins, why } (the one way coins leave the farm: capped a real day). */
    sell: () => sellEggs(),
    /** Her pen: { max, left, basket, eggs (waiting in the nests), today (coins sold), cap, animals: [{ kind, name, grown, daysLeft, from }] } */
    pen() {
        const t = today();
        return { max: PEN.max, left: PEN.max - PENSAVE.list.length, basket: PENSAVE.basket, eggs: RULES.waiting(PENSAVE, t, isRest), today: RULES.soldToday(PENSAVE, t), cap: PEN.dayCap,
            animals: PENSAVE.list.map(a => { const st = RULES.stage(a, t); return { kind: st.kind, name: RULES.nameOf(a), grown: st.grown, daysLeft: st.left, from: a.from }; }) };
    },
    /** FOR THE PET STORE (ci/petstore): may a chick it sells go to her pen? → { ok } | { ok: false, why: "off" | "full" | "kind" } */
    canAddChick: () => (farmOn() ? RULES.canAdd(PENSAVE, "chick", Infinity, true) : { ok: false, why: "off", price: 0 }),
    /** …and put it there (the store has taken ITS price; the farm takes nothing) → { ok, name } | { ok: false, why } */
    addChick: (o = {}) => buyAnimal("chick", { free: true, from: o.from || "store" }),
    /** Is the animal kit there (features/pets/rig.js)? Without it the herd runs but isn't drawn. */
    get drawn() { return hasKit(); },
    debug: { F, FARM_AT, SWITCH, nearSpot, inFarm, toLocal, local, YARDS, MILL, built: () => F.built || buildFarm(), live: liveDebug, RULES },
};
export { F, nearSpot, inFarm, toLocal, live, sayAt };
