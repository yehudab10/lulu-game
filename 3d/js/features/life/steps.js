// features/life — 👣 FOOTSTEPS that change with the ground under her: a crisp tap on the sidewalk, a duller one on
// the asphalt, a swish through grass, crunchy gravel on the verge, splashy steps once it's rained (and a real
// splash in a puddle), a crunch in the snow, a metal clonk up on a car's hood / roof, a hollow knock on a bench.
// 👣 THE ANIMATION SAYS WHEN (ci/soundsync, core/bodysound.js): the sound is made in the frame the foot comes down — hers, a friend's, and
// (softly) whoever walks close by; out on the street and inside, on that room's floor (floorSound). Only a Lulu nobody draws (behind the lens,
// a hidden model) still steps by the old clock.
import { ctx } from "../../core/ctx.js";
import { L, stats, soundsOn } from "./common.js";
import { play } from "./sounds.js";
import { spatial } from "../../spatial.js";
import { BODY } from "../../core/bodysound.js";
import { floorSound } from "../../score.js";
import { current as roomNow } from "../interiors/engine.js";
import { puddleAt, footSplash } from "./puddles.js";

const S = { phase: 0, surf: "concrete", surfT: 0, last: "", wasAir: false, planted: 9, room: 0, near: 0, budget: 0, budgetAt: 0 };
const PTS = Array.from({ length: 12 }, () => ({ x: 0, y: 0, z: 0 }));
let pi = 0;
/** A pooled point (a one-shot's target is read every frame: each sound gets its own). */
export function point(x, y, z) { const p = PTS[pi++ % PTS.length]; p.x = x; p.y = y; p.z = z; return p; }

export const KIND = { concrete: "lifeStep", asphalt: "lifeStep", grass: "lifeStepGrass", gravel: "lifeStepGravel", mud: "lifeStepGrass",
    wet: "lifeStepWet", puddle: "lifeSplash", snow: "lifeStepSnow", metal: "lifeStepMetal", wood: "lifeStepWood", sand: "lifeStepSand", tile: "lifeStepTile", carpet: "lifeStepCarpet", salt: "lifeStepGravel" };
export const RATE = { concrete: 1.08, asphalt: 0.9, grass: 1, gravel: 1, mud: 0.7, wet: 1, puddle: 1.15, snow: 1, metal: 1, wood: 1, sand: 1, tile: 1, carpet: 1, salt: 1.2 };

/** What a town's ground is made of where its street plan can't say (local metres): the boardwalk, the beaches. null = ask the plan. */
function special(x, z) {
    const id = L.townId;
    if (id === "coney" && ctx.coney) { const p = ctx.coney.toLocal(x, z); return p.z < 78 ? null : p.z < 96 || (p.x > -66 && p.x < -54) ? "wood" : "sand"; }      // (coney/layout.js: WALK, PIER, SAND)
    if (id === "telaviv" || id === "deadsea") { const p = ctx.town.plan.local(x, z, _p); return id === "telaviv" ? (p.z > 67.3 ? "sand" : null) : p.z < -42 ? "salt" : p.z < -8 ? "gravel" : null; }
    return null;
}
const _p = { x: 0, z: 0 };
/** Off the sidewalk in these towns it's a lawn; anywhere else more paving. */
const LAWNS = /^(lakewood|midwood)$/;
/** What's under (x, z), `h` m up on something (soft: a step or a floor of the place itself, not a thing she climbed). */
export function surfaceAt(x, z, h = 0, soft = false) {
    if (h > 0.3 && !soft) return h > 0.85 ? "metal" : "wood";          // a parked car's hood / roof · a bench, a lawn chair
    if (h <= 0.3 && puddleAt(x, z) > 0.25) return "puddle";
    let s = "asphalt";
    if (L.town && ctx.town.hideSpot) {
        s = soft && h > 0.3 ? "concrete" : special(x, z);
        if (!s) {
            const r = ctx.town.hideSpot(x, z), k = r && r.spot;
            s = k === "walk" ? "concrete" : k === "yard" || k === "mall" ? (k === "mall" || LAWNS.test(L.townId) ? "grass" : "concrete") : "asphalt";
        }
    } else s = "";
    return s;
}
function weathered(s) {
    if (L.snow && s !== "metal") return "snow";
    return (s === "concrete" || s === "asphalt") && L.wet > 0.35 ? "wet" : s;
}
/** What's under her right now (cached a few times a second: a town's street lookup isn't free). */
function ground() {
    const F = ctx.foot;
    let s = surfaceAt(L.x, L.z, F.ground || 0, !!F.softFloor);
    if (!s) {
        const z = F.bounds && F.bounds.zone;
        s = z === "grass" ? "grass" : z === "mud" ? "mud" : z === "verge" ? "gravel" : z === "grounds" ? "concrete" : "asphalt";
        if (/desert/.test(L.biome) && (s === "grass" || s === "mud")) s = "gravel";
    }
    return s === "puddle" ? s : weathered(s);
}
/** …and under a friend out there. */
export function groundOf(x, z, y) { const s = surfaceAt(x, z, y) || "gravel"; return s === "puddle" ? s : weathered(s); }      // (the highway on foot: the verge, mostly)

// ── a foot came down (core/bodysound.js) ──
const FRIENDS = new WeakSet();
export const friendly = p => { if (p && !FRIENDS.has(p)) FRIENDS.add(p); };
/** How loud a step is: a creep, a walk, a run. */
const force = v => (v > 5.5 ? 1.15 : v < 1.8 ? 0.55 : 0.85);
const runs = v => v > 5.5, vary = () => 0.85 + Math.random() * 0.3, pitch = () => 0.92 + Math.random() * 0.16;
/** People close by: at most this many of their steps a second, all of them together (a crowd is a murmur, not a drum roll). */
export const NEARBY = { far: 7, gain: 0.34, perS: 7, room: 6 };
function spare() {
    const t = ctx.time; S.budget = Math.min(2, S.budget + Math.max(0, t - S.budgetAt) * NEARBY.perS); S.budgetAt = t;
    if (S.budget < 1) return false; S.budget--; return true;
}
function footDown(p, v, how) {
    if (ctx.paused || ctx.skipping || !p.obj) return;
    if (ctx.view) { roomStep(p, v, how); return; }
    if (!L.on || L.quiet) return;
    const F = ctx.foot;
    if (F && F.obj === p.obj) {
        if (how < 1) { if (soundsOn()) play(KIND[S.surf] || "lifeStep", point(L.x, 0.05, L.z), { gain: how * vary(), rate: 0.94 * pitch() }); return; }
        S.planted = 0; step(v); return;
    }
    if (how < 1 || !soundsOn()) return;
    const w = p.worldXZ(), dx = w.x - L.x, dz = w.z - L.z, d2 = dx * dx + dz * dz, friend = FRIENDS.has(p);
    if (d2 > (friend ? 26 * 26 : NEARBY.far * NEARBY.far) || !p.obj.visible || (!friend && !spare())) return;
    S.near++;
    const s = groundOf(w.x, w.z, Math.max(0, w.y - 0.06));
    if (friend) stats.friendSteps = (stats.friendSteps || 0) + 1;
    play(KIND[s] || "lifeStep", point(w.x, 0.05 + w.y, w.z), { gain: (friend ? (runs(v) ? 0.95 : 0.7) : NEARBY.gain) * vary(), rate: RATE[s] * pitch(), prio: friend ? 1 : 0.4 });
}
/** Inside: the positional voices are the street's (closed behind a door), a room's own go straight out, left or right as she sees them. */
function panOf(a, cam) {
    if (!cam) return 0; const e = cam.matrixWorldInverse.elements, x = e[0] * a.x + e[4] * a.y + e[8] * a.z + e[12], z = -(e[2] * a.x + e[6] * a.y + e[10] * a.z + e[14]);
    return Math.max(-0.7, Math.min(0.7, x / Math.max(3, Math.abs(z))));
}
/** The room she's in, if what happens in it can be heard now. */
function room() { const R = roomNow(); return R && R.lulu && R.lulu.obj && R.ready && ctx.view && ctx.view.scene === R.set.scene && soundsOn() ? R : null; }
function roomStep(p, v, how) {
    const R = room(); if (!R) return;
    const mine = p === R.lulu, a = p.obj.position, b = R.lulu.obj.position, d = mine ? 0 : Math.hypot(a.x - b.x, a.z - b.z);
    if (!mine && (ctx.dialogOpen || d > NEARBY.room || how < 1 || !p.obj.parent || !p.obj.visible || !spare())) return;
    const s = floorSound(R.def, R, a.x, a.z); if (!s) return;
    if (mine) { S.room++; S.last = s; }
    spatial.flat(KIND[s] || "lifeStep", { gain: (mine ? force(v) * 0.84 * how : 0.34 * (1 - d / (NEARBY.room * 1.3))) * vary(), rate: RATE[s] * pitch(), pan: panOf(a, ctx.view.camera) });
}

// ── her hands did something (core/bodysound.js › HANDS) ──
const HAND = { clap: "lifeClap", swish: "lifeSwish", tap: "lifeTap", pat: "lifePat", rustle: "lifeRustle", scratch: "lifeScratch", bite: "lifeBite", gulp: "lifeGulp", whoof: "lifeWhoof", sit: "lifeSit" };
function handDid(p, what) {
    if (ctx.paused || ctx.skipping || ctx.dialogOpen || !p.obj || !p.obj.visible || performance.now() - BODY.saidAt < 350 || !soundsOn()) return;
    const kind = HAND[what]; if (!kind) return;
    const R = ctx.view ? room() : null, F = ctx.foot; if (ctx.view ? !R : !L.on || L.quiet) return;
    const mine = R ? p === R.lulu : !!F && F.obj === p.obj, w = R ? p.obj.position : p.worldXZ(), b = R ? R.lulu.obj.position : L, d = mine ? 0 : Math.hypot(w.x - b.x, w.z - b.z);
    if (d > NEARBY.room + 2 || !mine && !spare()) return;
    S.hands = (S.hands || 0) + 1; S.hand = what;
    const g = (mine ? 1 : 0.55) * vary(), rate = 0.92 + Math.random() * 0.16;
    if (R) spatial.flat(kind, { gain: g * (1 - d / 11), rate, pan: panOf(w, ctx.view.camera) }); else play(kind, point(w.x, w.y + 1.1, w.z), { gain: g, rate, prio: mine ? 1 : 0.4 });
}
BODY.sit = p => BODY.hand(p, "sit");
BODY.hand = (p, what) => { try { if (ctx.enabled("life")) handDid(p, what); } catch (e) { if (!S.err) { S.err = 1; console.error("[life] hands", e); } } };
BODY.foot = (p, v, how) => { try { if (ctx.enabled("life")) footDown(p, v, how); } catch (e) { if (!S.err) { S.err = 1; console.error("[life] step", e); } } };

export function tickSteps(dt) {
    const F = ctx.foot;
    if (!L.foot || !F || !F.pos) { S.phase = 0; return; }
    S.surfT -= dt; S.planted += dt;
    if (S.surfT <= 0) { S.surfT = 0.22; try { S.surf = ground(); } catch (e) { S.surf = "asphalt"; } }
    if (F.airborne) { S.wasAir = true; S.phase = 0; return; }
    if (S.wasAir) { S.wasAir = false; S.phase = 0; landing(F); return; }      // (foot's thud + what she came down on)
    // (nobody draws her: her legs stand still, so nothing tells — the old clock)
    const v = L.speed;
    if (S.planted < 1.3 || v < 0.8) { S.phase = 0; return; }
    const before = S.phase;
    S.phase += dt * (2.2 + v * 2.4);
    if (Math.floor(before / Math.PI) !== Math.floor(S.phase / Math.PI)) step(v);
}
function step(v) {
    stats.steps++;
    stats.stepKinds[S.surf] = (stats.stepKinds[S.surf] || 0) + 1;
    S.last = S.surf;
    if (S.surf === "puddle") footSplash(v);
    if (!soundsOn() || L.quiet) return;
    play(KIND[S.surf] || "lifeStep", point(L.x, 0.05, L.z), { gain: force(v) * vary(), rate: RATE[S.surf] * pitch() });
}
function landing(F) {
    if (!soundsOn() || L.quiet || S.surf === "puddle") return;          // (a puddle has its own splash: puddles.js › landed)
    const p = Math.min(1, Math.max(0.3, F.landP || 0.4));
    play(KIND[S.surf] || "lifeStep", point(L.x, 0.05, L.z), { gain: 0.9 + p * 0.5, rate: RATE[S.surf] * (0.86 - p * 0.1) });
}
export function stepInfo() { return { surf: S.surf, last: S.last, room: S.room, near: S.near, hands: S.hands || 0, hand: S.hand || "" }; }
