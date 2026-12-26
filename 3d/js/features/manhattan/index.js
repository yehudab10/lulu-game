// ─────────────────────────────────────────────────────────────────────────
//  features/manhattan — 🌆 MANHATTAN: the way there, the ground, the way back (ci/tunnel, roadmap 74 A; the plan:
//  3d/docs/next/ci-manhattan.md). The owner, 2026-12-21: "a parody of Wall Street somewhere off the highway where u can put
//  a parody of the battery tunnel to get there with a toll fee … have manhattan have another road into the highway closer
//  to Lakewood — almost like not a shortcut — same idea as irl."
//
//  Mouth A (the Dead Battery Tunnel, lap metre 4,850) and mouth B (the Hollandaise Tunnel, 11,050) on the lap; Manhattan
//  itself is a stand-alone town on the town engine at its own far origin (towns/manhattan.js), swapped in INSIDE the tubes.
//  ctx.manhattan = { on, addr, name, mouths, toll, origin, in(), at(), inside(x, z), plots(), kerbs(), lot(id), root(),
//                    toWorld(x, z), toLocal(x, z), debug }
//  Events: manhattan:built { root, origin } (she's in: build on your lot) · manhattan:gone (dispose yours) ·
//          manhattan:claim { id, owner }.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { LAP } from "../../world.js";
import { holyNow } from "../storefronts/hours.js";
import { L as COACH_LINES } from "../coach/data.js";
import { SWITCH, NAME, TOWN, ADDR, ORIGIN, MOUTHS, MOUTH, TOLL, GRID, LOTS, KERBS, L } from "./data.js";
import { tickMouths, reserveMouths, mouthAt, MOUTH_STATE, copyNear, slipD, slipHalf, roadEdges } from "./mouth.js";
import { tickToll, TOLLS } from "./toll.js";
import { tickCrooked, CROOK, CR, passApi } from "./crooked.js";
import { tickSwap, SWAP, lensInTube } from "./swap.js";
import * as TL from "../town/towns/manhattan-lines.js";
import "./models.js";
import { buildInside } from "./inside.js";
import { SWITCH as TSQ } from "../timessq/data.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const inApp = () => !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export const manhattanSwitch = () => SWITCH.on && (SWITCH.app || !inApp());
export const manhattanOn = () => manhattanSwitch() && !dina();

const toWorld = (x, z) => ({ x: ORIGIN.x + x, z: ORIGIN.z + z });
const toLocal = (x, z) => ({ x: x - ORIGIN.x, z: z - ORIGIN.z });
const here = () => !!(ctx.town && ctx.town.active && ctx.town.def && (ctx.town.def.id === TOWN || (ctx.town.def.base && ctx.town.def.base.id === TOWN)));

const shut = () => (TOLLS.force.shut != null ? !!TOLLS.force.shut : holyNow());

// ── boot: the trees kept off both mouths, the highway's boards, the coach driver's line ──
on("boot", () => {
    if (!manhattanSwitch()) return;
    const w = ctx.world;
    if (w && w.reserve) reserveMouths(w);
    if (COACH_LINES && Array.isArray(COACH_LINES.ride) && !COACH_LINES.ride.includes(L.coachLine)) COACH_LINES.ride.push(L.coachLine);
});
const BOARDS = new Set();     // (the lap metres of the boards put up so far: tests)
// ── the highway's boards: put up with their chunk (never in Dina's mode — a pure function of the lap metre) ──
on("chunk:build", ({ chunk, world, s0, s1 }) => {
    if (!manhattanOn() || s0 == null || !chunk.sign || (ctx.town && ctx.town.active && !ctx.town.attached)) return;
    for (const id of ["a", "b"]) for (const [b, d, kind] of MOUTH.boards[id]) {
        const n0 = Math.floor((s0 - b) / LAP), n1 = Math.ceil((s1 - b) / LAP);
        for (let n = n0; n <= n1; n++) {
            const s = n * LAP + b;
            if (s < s0 || s >= s1) continue;
            const lines = kind === "half" ? ["DEAD BATTERY TUNNEL", "MANHATTAN · TOLL " + TOLL.price, "½ MI"] : kind === "next" ? ["DEAD BATTERY TUNNEL ↗", "MANHATTAN", "NEXT RIGHT · TOLL " + TOLL.price]
                : id === "a" ? ["↖ DEAD BATTERY TUNNEL", "MANHATTAN · NEXT LEFT"] : ["↖ HOLLANDAISE TUNNEL", "MANHATTAN · TOLL " + TOLL.price];
            chunk.sign(world, { s, d, lines, bg: "#1B5E20", fg: "#FFFFFF", w: 5.6, h: 2.6 });
            BOARDS.add(s);
        }
    }
});
// ── 📍 the Map ──
let pinned = false;
hook("hud", () => {
    if (pinned || !manhattanSwitch() || !ctx.pins || !ctx.pins.add) return;
    pinned = true;
    try {
        ctx.pins.add({ id: ADDR, name: "Dead Battery Tunnel", icon: "🌆", cat: "shops", lap: MOUTHS.a.lap, d: MOUTH.road.d, group: "highway", sub: `to Manhattan · toll ${TOLL.price} 💰 in, free out` });
        ctx.pins.add({ id: MOUTHS.b.addr, name: "Hollandaise Tunnel", icon: "🌆", cat: "shops", lap: MOUTHS.b.lap, d: MOUTH.road.d, group: "highway", sub: `to Manhattan · toll ${TOLL.price} 💰 in, free out` });
    } catch (e) { /* the registry's own rules */ }
});
// ── every frame: the mouths near her, the toll, Manhattan built ahead while she comes up to a tube, the swap ──
const RUN = { err: null, ahead: false };
on("boot", () => { if (ctx.atmos && ctx.atmos.shelter) ctx.atmos.shelter(lensInTube); });
hook("hud", dt => {
    if (!manhattanSwitch()) return;
    try {
        const copies = tickMouths(manhattanOn);
        tickToll(dt || 1 / 60, copies, shut);
        tickCrooked(dt || 1 / 60, copies, shut);
        // (from the plaza on, the far side builds a few ms a frame — done long before the swap point)
        const car = ctx.car, at = car && !(ctx.town && ctx.town.active) ? mouthAt(car.s) : null;
        RUN.ahead = !!(at && at.u > MOUTH.plaza.u0 - 30 && manhattanOn());
        if (RUN.ahead && ctx.town && ctx.town.prebuildFar && ctx.town.prebuildFar(TOWN, 4) && !R.inside) prepInside();
        tickSwap(manhattanOn, () => !!(ctx.town && ctx.town.far && ctx.town.far() && ctx.town.far().ready));
    } catch (e) { if (!RUN.err) { RUN.err = String((e && e.stack) || e).slice(0, 400); console.error("[manhattan]", e); } }
});

// ── the lots: first come, first served; the reserved block (Times Square, later) refuses everyone ──
const CLAIMS = {};
function pad(P) {
    return {
        id: P.id, kind: P.kind, name: P.name, street: P.street, facing: P.facing, reserved: !!P.reserved,
        x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, x: (P.x0 + P.x1) / 2, z: (P.z0 + P.z1) / 2, w: P.x1 - P.x0, d: P.z1 - P.z0,
        door: P.door ? Object.assign({}, P.door) : null,
        get owner() { return CLAIMS[P.id] || null; },
        /** Put an owner (a feature id / a company) on this lot → true, or false (taken by someone else / reserved). */
        claim(owner) { if (P.reserved || !owner) return false; if (CLAIMS[P.id] && CLAIMS[P.id] !== owner) return false; CLAIMS[P.id] = owner; emit("manhattan:claim", { id: P.id, owner }); return true; },
        release(owner) { if (CLAIMS[P.id] === owner) delete CLAIMS[P.id]; },
        /** The pad's middle in world coords (fixed: Manhattan stands at its own origin, no rotation). */
        world() { return toWorld((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2); },
    };
}
const plots = () => LOTS.map(pad);
const kerbs = () => KERBS.map(k => Object.assign({}, k, { world: () => toWorld(k.x, k.z) }));

// ── root(): a group at Manhattan's origin while she's there (town-local metres); B's buildings go in it ──
const R = { root: null };
/** Our own pieces in Manhattan (the tubes, the hoardings…), built OFF the scene ahead of her (with the town, compiled
 *  against the game scene by core/warm.js) — put up the moment she's in. */
function prepInside() {
    if (!R.root) { R.root = new THREE.Group(); R.root.name = "ManhattanLots"; R.root.position.set(ORIGIN.x, 0, ORIGIN.z); }
    if (!R.inside) { try { R.inside = buildInside(R.root, id => !!CLAIMS[id] || (id === "timessq" && TSQ.on)); } catch (err) { console.error("[manhattan] inside", err); } }
    if (ctx.scene && !R.root.parent) R.root.userData.warmIn = ctx.scene;
}
on("town:enter", e => {
    if (!e || e.town !== TOWN || !ctx.scene) return;
    prepInside();
    ctx.scene.add(R.root);
    // (built first: ci/wallst claims its lots on it — then our walls go in, none round a claimed lot)
    emit("manhattan:built", { root: R.root, origin: Object.assign({}, ORIGIN) });
    if (R.inside) R.inside.collide();
});
on("manhattan:claim", () => { if (R.inside) R.inside.sync(); });
on("town:leave", e => {
    if (!e || e.town !== TOWN || !R.root) return;
    emit("manhattan:gone", {});
    if (R.inside) { R.inside.dispose(); R.inside = null; }
    if (R.root.parent) R.root.parent.remove(R.root);
    R.root.clear();
});

ctx.manhattan = {
    get on() { return manhattanOn(); },
    addr: ADDR, name: NAME, town: TOWN, mouths: MOUTHS, toll: TOLL, origin: ORIGIN, grid: GRID,
    /** Is she in Manhattan now (the town engine has it up)? */
    in: () => here(),
    /** Manhattan's frame while she's there: { origin, toWorld(x, z), toLocal(x, z) } or null. */
    at: () => (here() ? { origin: Object.assign({}, ORIGIN), toWorld, toLocal } : null),
    /** The highway metre Manhattan meets the lap at — the tunnel mouth she came in by (this lap's copy), else mouth A — or
     *  null when she isn't here. ci/doors: places takes an arrest here to the nearest precinct ALONG THE LAP from it (an
     *  arrest in Manhattan used to fall back to the old highway flow and let her out on the road somewhere). */
    lapS: () => (here() ? (SWAP.last && Number.isFinite(SWAP.last.S) ? SWAP.last.S : SWAP.lapN * LAP + MOUTHS.a.lap) : null),
    /** Is this world point inside Manhattan's footprint (the streets, the lots, the tunnels)? */
    inside(x, z) { const p = toLocal(x, z), F = GRID.footprint; return here() && p.x > F.x0 && p.x < F.x1 && p.z > F.z0 && p.z < F.z1; },
    plots,
    lot: id => { const P = LOTS.find(l => l.id === id); return P ? pad(P) : null; },
    kerbs,
    /** The group at Manhattan's origin while she's there (null when she isn't): add your meshes in town-local metres. */
    root: () => (here() ? R.root : null),
    /** 🛣️ the Easy-Peasy pass: give("own" | "borrowed") · take() · has · marks (how well the booths know her car) */
    pass: passApi,
    toWorld, toLocal,
    debug: { SWITCH, CLAIMS, R, LOTS, RUN, BOARDS, TOLLS, CROOK, CR, SWAP, MOUTH_STATE, copyNear, mouthAt, slipD, slipHalf, roadEdges,
        /** Tests / QA: put her in Manhattan now — `where`: "a" (deep in the Dead Battery Tunnel, heading north) | "gelt" |
         *  { x, z, h } local. Builds it ahead in slices first (as the tunnel will). → true once she's there. */
        async go(where = "a", speed = 0) {
            const T = ctx.town;
            if (!T || !T.prebuildFar) return false;
            await T.load(TOWN);
            for (let n = 0; n < 2000 && !T.prebuildFar(TOWN, 8); n++) await new Promise(r => requestAnimationFrame(r));
            const A = GRID.tunnels.a, at = where === "a" ? { x: A.c - 1.75, z: A.swap, h: 0 } : where === "gelt" ? { x: -150, z: GRID.ew["Gelt St"] - 1.75, h: Math.PI / 2 } : where;
            if (T.active) T.leave("warp");
            const w = toWorld(at.x, at.z);
            return T.enter({ town: TOWN, at: { x: w.x, z: w.z, h: at.h || 0 }, speed });
        },
    },
};
