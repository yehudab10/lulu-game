// 🛣️ THE HIGHWAY LOOKS LIKE A DESIGNED WORLD (ci/highwaylook, 2026-12-05 — the coordinator: "the highway is now the
// plainest place in the game: a flat green plane, a grey strip, a few lonely trees"). Cheap by construction:
//   • GROUND (ground.js): a mown verge + a patchwork of fields + shade under the tree lines, in the ground's shader from
//     one 512 px mask redrawn round the camera — 0 triangles, 0 draws.
//   • ROAD (road.js): asphalt wear, tyre tracks, patches, tar snakes, tired paint; a lighter shoulder with a rumble strip —
//     in the shaders, 0 draws.
//   • ROADSIDE (props.js): tree clumps, hedgerows, farm fences, far tree lines (the middle distance), now and then a barn +
//     silo / water tower, a billboard with a drawn parody ad, reflector posts, mile markers, a guardrail on a bend's outside —
//     ALL merged into ONE mesh per highway chunk (+1 draw a chunk on MEDIUM / HIGH; LOW gets none).
//   • SEEDED BY THE LAP METRE with its OWN stream (never the chunk's `rnd`: every other seeded thing stays where it was) —
//     the same roadside for every player, friend and lap. Nothing on a lane (`paved` ≥ 1), on a reserved place (exits, rest
//     areas, JFK, the dealers, the towns' interchanges, her house — `world.isReserved`), near a chunk's houses / signs / poles,
//     nor (far out on the right) where a town stands by its exit (`ctx.town.exits`).
//   • Only on the one world's lap (Cruise / Free Roam) — the Story Trip's road has its own biomes. `?highwaylook=0` = off.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";
import { seeThrough } from "../../core/seethrough.js";
import { lapS, LAP, CHUNK, SHOULDER, mulberry32, pavedAt, facingRoad } from "../../world.js";
import { DENSITY, PLACE, BEND, MARKER_EVERY, ADS } from "./data.js";
import { Builder, clump, hedge, woods, fence, guardrail, post, marker, farm, billboard, atlas } from "./props.js";
import { GU, MASK, patchGround, drawMask } from "./ground.js";
import { capPatch, capChunk, syncSnow } from "./caps.js";
import { lookHooks } from "../../merge.js";
import { RU, patchRoad, dressShoulder, syncShoulder } from "./road.js";
import { env as JENV } from "../journey/env.js";

/** The lap's green regions (the journey's palette keys): farms + fields there; the coast / dusk / desert / strip keep their own look. */
const FARMY = new Set(["fall", "pool", "suburbs"]);

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("highwaylook") === "0";
const HW = { on: !OFF, ver: 0, maskVer: -1, maskT: 0, mat: null, onLane: 0 };

/** The one world's highway (not the Story Trip's own road, not Dina's world). */
const onLap = () => { const G = ctx.G; return !G || !(G.mode === "story" || G.mode === "dina"); };
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
const SEED = 0x48574c;   // "HWL": our own stream

function material() {
    if (HW.mat) return HW.mat;
    HW.mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas(), roughness: 0.92, flatShading: true });
    packSheet(HW.mat, ctx.renderer);      // (the ads: a quarter of the memory — core/packtex.js)
    HW.mat.name = "hwRoadside";
    seeThrough(HW.mat);     // (a clump's / hedge's leaves + trunks between the lens and her thin out, like the world's own trees)
    capPatch(HW.mat);       // (snow on the tops while it's snowing)
    if (lookHooks.leaf) lookHooks.leaf(HW.mat);     // (core/gfx.js' wind sway: our crowns carry a `sway` weight = height)
    return HW.mat;
}

/** The seeded candidates for the chunk holding lap metre m (pure: the lap metre alone decides them). */
function plan(kl, D) {
    const r = mulberry32((kl * 2654435761 >>> 0) ^ SEED), s0 = kl * CHUNK, out = [];
    const sd = () => (r() < 0.5 ? -1 : 1);
    const range = ([a, b], p = 1) => a + Math.pow(r(), p) * (b - a);
    for (let i = 0; i < 9; i++) {      // (always 9 draws of the stream, whatever the tier: the plan doesn't depend on it)
        const c = { k: "clump", s: s0 + r() * CHUNK, d: sd() * range(PLACE.clump, 1.3), n: 0, seed: r() };
        c.n = D ? Math.round(D.trees[0] + c.seed * (D.trees[1] - D.trees[0])) : 0;
        if (D && i < D.clumps) out.push(c);
    }
    for (let i = 0; i < 3; i++) { const c = { k: "hedge", s: s0 + r() * CHUNK, len: 30 + r() * 60, d: sd() * range(PLACE.hedge), seed: r() }; if (D && i < D.hedges) out.push(c); }
    { const c = { k: "fence", s: s0 + r() * 60, len: 50 + r() * 100, d: sd() * PLACE.fence, white: r() < 0.35, seed: r() }; if (D && c.seed < D.fence) out.push(c); }
    for (let i = 0; i < 3; i++) { const c = { k: "woods", s: s0 + r() * CHUNK, len: 90 + r() * 140, d: sd() * range(PLACE.woods), seed: r() }; if (D && i < D.woods) out.push(c); }
    { const c = { k: "farm", s: s0 + 40 + r() * 120, d: sd() * range(PLACE.farm), kind: r() < 0.45 ? "silo" : r() < 0.6 ? "tower" : "barn", seed: r() }; if (D && c.seed < D.farm) out.push(c); }
    { const c = { k: "board", s: s0 + 30 + r() * 140, d: sd() * range(PLACE.board), ad: Math.floor(r() * ADS.length), seed: r() }; if (D && c.seed < D.board) out.push(c); }
    return out;
}

/** Is a footprint (radius rad) at highway (s, d) free for scenery? */
function freeAt(w, chunk, s, d, rad, far = false) {
    if (Math.abs(d) - rad < SHOULDER + 0.4) return false;
    if (w.isReserved(s, d, rad)) return false;
    if (pavedAt(s, d) >= 1 || pavedAt(s, d - Math.sign(d) * rad) >= 1 || pavedAt(s - rad, d) >= 1 || pavedAt(s + rad, d) >= 1) return false;
    const R = w.highway, p = R.point(s, d, {});
    // (a bend can bring the road back near something far out: keep clear of the centre line everywhere near)
    const span = Math.min(420, Math.abs(d) * 1.6 + 60), need = Math.max(SHOULDER + 1 + rad, Math.abs(d) * 0.8 - rad), q = {};
    for (let x = s - span; x <= s + span; x += 8) { R.at(x, q); if ((q.x - p.x) ** 2 + (q.z - p.z) ** 2 < need * need) return false; }
    for (const c of chunk.colliders) { if (c.kind === "tree") continue; const dx = c.x - p.x, dz = c.z - p.z, m = (c.r || 1) + rad + 2.5; if (dx * dx + dz * dz < m * m) return false; }
    for (const h of chunk.houses || []) if (Math.hypot(h.x - p.x, h.z - p.z) < 15 + rad) return false;
    // a town stands out on the right of its exit: nothing far out there
    if (far || d > 30) {
        const ex = ctx.town && ctx.town.exits || [], ls = lapS(s);
        for (const e of ex) { let dl = ls - lapS(e.s); if (dl > LAP / 2) dl -= LAP; if (dl < -LAP / 2) dl += LAP; if (d > 0 && dl > PLACE.townWin[0] && dl < PLACE.townWin[1]) return false; }
    }
    return true;
}

/** Points along the highway from s for len metres at side offset d, every `step` m, stopping at the first blocked one. */
function run(w, chunk, s, len, d, step, rad, far) {
    const pts = [], p = {};
    for (let x = s; x <= s + len; x += step) {
        if (!freeAt(w, chunk, x, d, rad, far)) { if (pts.length > 2) break; pts.length = 0; continue; }
        w.highway.point(x, d, p);
        const h = p.h, side = Math.sign(d);
        pts.push([p.x, p.z, -Math.cos(h) * side, Math.sin(h) * side]);
    }
    return pts;
}

function build(ev) {
    const { chunk, world } = ev;
    if (!HW.on || !onLap() || !world.highway) return;
    if (world.district && !world.district.keepHighway) return;
    // the asphalt's shoulder: its own look (every tier — a shader only)
    dressShoulder(chunk);
    capChunk(chunk);
    const D0 = DENSITY[tier()];
    if (!D0) return;
    const bn = (ev.biome && ev.biome.name) || "suburbs", farmy = FARMY.has(bn);
    // (away from the green regions: only the road's own furniture + a billboard)
    const D = farmy ? D0 : Object.assign({}, D0, { clumps: 0, hedges: 0, fence: 0, woods: 0, farm: 0 });
    const R = world.highway, kl = (((chunk.k % (LAP / CHUNK)) + LAP / CHUNK) % (LAP / CHUNK));
    const B = new Builder(), shade = { lines: [], discs: [] }, solid = [], items = [];
    const r = mulberry32((kl * 40503 + 7) ^ SEED);
    const autumn = bn === "fall";      // (the fall region: half the clumps turn, like its own trees)
    const p = {};
    for (const c of plan(kl, D)) {
        const cr = mulberry32(Math.floor(c.seed * 1e9) ^ SEED);
        const off = chunk.s0 - kl * CHUNK, s = c.s + off;   // (the plan is in lap metres; this lap's s)
        if (c.k === "clump") {
            if (!freeAt(world, chunk, s, c.d, 8)) continue;
            R.point(s, c.d, p);
            const trees = clump(B, p.x, p.z, c.n, cr, autumn, Math.abs(c.d) < 60);
            for (const [x, z] of trees) solid.push([x, z, 0.45]);
            shade.discs.push([p.x, p.z, 11]);
            items.push([s, c.d]);
        } else if (c.k === "hedge") {
            const pts = run(world, chunk, s, c.len, c.d, 2.6, 2.2);
            if (pts.length < 6) continue;
            hedge(B, pts, cr);
            shade.lines.push({ w: 7, pts });
            items.push([s, c.d]);
        } else if (c.k === "fence") {
            const pts = run(world, chunk, s, c.len, c.d, 3, 0.6);
            if (pts.length < 6) continue;
            fence(B, pts, c.white);
            items.push([s, c.d]);
        } else if (c.k === "woods") {
            const pts = run(world, chunk, s, c.len, c.d, 7, 9, true);
            if (pts.length < 5) continue;
            woods(B, pts, cr);
            shade.lines.push({ w: 34, pts });
            items.push([s, c.d]);
        } else if (c.k === "farm") {
            if (!freeAt(world, chunk, s, c.d, 16, true)) continue;
            R.point(s, c.d, p);
            for (const o of farm(B, p.x, p.z, facingRoad(p.h, Math.sign(c.d)), c.kind, cr)) solid.push(o);
            shade.discs.push([p.x, p.z, 16]);
            items.push([s, c.d]);
        } else if (c.k === "board") {
            if (!freeAt(world, chunk, s, c.d, 6)) continue;
            R.point(s, c.d, p);
            // the face toward the drivers coming up the road on that side (ours on the right, the far ones on the left)
            const rot = Math.sign(c.d) > 0 ? p.h + Math.PI : p.h;
            billboard(B, p.x, p.z, rot + Math.sign(c.d) * 0.35, c.ad);
            const rx = Math.cos(rot), rz = -Math.sin(rot);
            solid.push([p.x + rx * 2.7, p.z + rz * 2.7, 0.3], [p.x - rx * 2.7, p.z - rz * 2.7, 0.3]);
            items.push([s, c.d, "board"]);
        }
    }
    // reflector posts every 50 m (fixed lap metres), mile markers every quarter mile on the right
    for (let ls = Math.ceil((kl * CHUNK) / D.posts) * D.posts; ls < (kl + 1) * CHUNK; ls += D.posts) {
        const s = ls + chunk.s0 - kl * CHUNK;
        for (const side of [1, -1]) {
            const d = side * PLACE.post;
            if (!postFree(world, chunk, s, d)) continue;
            R.point(s, d, p);
            post(B, p.x, p.z, p.h, side < 0);
            items.push([s, d]);
        }
    }
    for (let m = Math.ceil((kl * CHUNK) / MARKER_EVERY) * MARKER_EVERY; m < (kl + 1) * CHUNK; m += MARKER_EVERY) {
        const s = m + chunk.s0 - kl * CHUNK;
        if (!postFree(world, chunk, s, PLACE.marker)) continue;
        R.point(s, PLACE.marker, p);
        marker(B, p.x, p.z, p.h + Math.PI);
        items.push([s, PLACE.marker]);
    }
    // a guardrail on the outside of a tight bend
    if (D.rails) {
        let cur = null;
        const flush = () => { if (cur && cur.length >= 6) guardrail(B, cur); cur = null; };
        for (let s = chunk.s0; s <= chunk.s1; s += 2) {
            const k = R.headingFn(s + 1) - R.headingFn(s - 1);
            const bend = k / 2, side = bend > 0 ? 1 : -1;      // (h growing = turning left: the outside is on the right)
            if (Math.abs(bend) < BEND || !postFree(world, chunk, s, side * PLACE.rail)) { flush(); continue; }
            if (cur && cur.side !== side) flush();
            R.point(s, side * PLACE.rail, p);
            (cur = cur || Object.assign([], { side })).push([p.x, p.z]);
            items.push([s, side * PLACE.rail]);
        }
        flush();
    }
    if (B.empty) return;
    const mesh = new THREE.Mesh(B.geometry(), material());
    mesh.name = "hwRoadside";
    mesh.castShadow = !!D.cast;
    mesh.receiveShadow = true;
    chunk.add(mesh);
    chunk.own(mesh.geometry);
    mesh.geometry.computeBoundingSphere();
    chunk.hwMesh = mesh;
    for (const [x, z, rad] of solid) chunk.addCollider({ x, z, r: rad, kind: "tree" });
    chunk.hwl = { shade, items };
    HW.ver++;
}
/** ci/worldlook3 (the JFK kerb's budget): while she's in the airport's landside, the highway's roadside meshes are drawn
 *  only within CUT_D of the camera — from the kerb a dozen chunks' clumps / hedges / farms stood in view (+24.8k tris
 *  on MEDIUM, over the airport's 137.5k). Read-only on the airport (`ctx.airport.inside`); back to all on leaving. */
const CUT_D = 160;
function cutRoadside(cam) {
    const off = !!(ctx.airport && ctx.airport.inside), w = ctx.world;
    if (!off && !HW.cut) return;
    HW.cut = off;
    if (!w || !w.chunks) return;
    const cx = cam.position.x, cz = cam.position.z;
    for (const c of w.chunks.values()) {
        const m = c.hwMesh;
        if (!m) continue;
        if (!off) { m.visible = true; continue; }
        const b = m.geometry.boundingSphere, dx = b.center.x - cx, dz = b.center.z - cz, r = CUT_D + b.radius;
        m.visible = dx * dx + dz * dz < r * r;
    }
}
/** A post / rail spot: on the grass just past the shoulder, off every lane + paved apron, off reserved places + signs. */
function postFree(w, chunk, s, d) {
    if (w.isReserved(s, d, 1)) return false;
    for (const x of [-3, 0, 3]) if (pavedAt(s + x, d) >= 1 || pavedAt(s + x, d + Math.sign(d) * 1.2) >= 1) return false;
    const p = w.highway.point(s, d, {});
    for (const c of chunk.colliders) { if (c.kind === "tree") continue; const dx = c.x - p.x, dz = c.z - p.z, m = (c.r || 1) + 1.5; if (dx * dx + dz * dz < m * m) return false; }
    return true;
}

if (HW.on) {
    on("chunk:build", ev => { try { build(ev); } catch (e) { console.error("[highwaylook]", e); } });
    on("chunk:dispose", ({ chunk }) => { if (chunk.hwl) HW.ver++; });
    on("boot", () => {
        try { patchRoad(); } catch (e) { console.error("[highwaylook] road", e); }
        try { if (ctx.world && ctx.world.ground) patchGround(ctx.world.ground.material); } catch (e) { console.error("[highwaylook] ground", e); }
    });
    hook("prerender", (dt, cam) => {
        const w = ctx.world;
        if (!w || !w.ground || !cam) return;
        if (!w.ground.material.userData.highwaylook) patchGround(w.ground.material);
        syncShoulder();
        syncSnow();
        const D = w.district, lap = onLap(), townIn = !!(ctx.town && ctx.town.active);
        const want = lap && (!D || D.keepHighway) ? 1 : 0;
        const ease = Math.min(1, dt * 1.5);
        GU.uHwOn.value += (want - GU.uHwOn.value) * (want ? 1 : ease);
        const fk = want && !townIn && FARMY.has(JENV.key || "fall") ? 1 - Math.max(JENV.sand || 0, JENV.desert || 0) : 0;
        GU.uHwFields.value += (fk - GU.uHwFields.value) * ease;
        GU.uHwDetail.value = tier() === "low" ? 0 : 1;
        if (HW.force != null) GU.uHwOn.value = GU.uHwFields.value = HW.force;
        RU.uHwRoad.value = lap ? 1 : 0;
        cutRoadside(cam);
        if (!want) return;
        // the mask: redrawn when the camera has moved ~150 m from its centre, or the roadside changed (≤ 2 a second)
        HW.maskT -= dt;
        const far = Math.hypot(cam.position.x - MASK.cx, cam.position.z - MASK.cz) > 150;
        if (far || (HW.maskVer !== HW.ver && HW.maskT <= 0)) {
            const hint = D && D.highwayS != null ? D.highwayS : (MASK.sC || (ctx.car ? ctx.car.s : 0));
            const n = w.highway.nearest(cam.position.x, cam.position.z, far && !D && ctx.car ? ctx.car.s : hint, {});
            const shade = { lines: [], discs: [] };
            for (const c of w.chunks.values()) if (c.hwl) { shade.lines.push(...c.hwl.shade.lines); shade.discs.push(...c.hwl.shade.discs); }
            drawMask(w, cam.position.x, cam.position.z, n.s, shade);
            HW.maskVer = HW.ver; HW.maskT = 0.5;
        }
    });
}

ctx.highwaylook = {
    get on() { return HW.on; },
    debug: {
        HW, GU, RU,
        /** The seeded plan of the chunk holding s, in lap metres (MEDIUM's density): the same on every lap. */
        plan(s) { const kl = Math.floor(lapS(s) / CHUNK); return plan(kl, DENSITY.medium).map(c => [c.k, +c.s.toFixed(2), +c.d.toFixed(2)]); },
        /** How many built roadside things stand on a lane / paved apron right now (must be 0). */
        onLane() { let n = 0; const w = ctx.world; for (const c of w.chunks.values()) for (const [s, d] of (c.hwl ? c.hwl.items : [])) if (pavedAt(s, d) >= 1) n++; return n; },
        why(s, d) { const w = ctx.world, out = { res: w.isReserved(s, d, 1), paved: [pavedAt(s, d), pavedAt(s, d + Math.sign(d) * 1.2)] }; return out; },
        count() { let n = 0, tris = 0; for (const c of ctx.world.chunks.values()) if (c.hwl) { n++; c.group.traverse(o => { if (o.name === "hwRoadside") tris += o.geometry.attributes.position.count / 3; }); } return { chunks: n, tris }; },
    },
};
