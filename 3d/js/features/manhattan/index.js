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
import { ctx, on, emit } from "../../core/ctx.js";
import { SWITCH, NAME, TOWN, ADDR, ORIGIN, MOUTHS, TOLL, GRID, LOTS, KERBS } from "./data.js";
import "./models.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const inApp = () => !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export const manhattanSwitch = () => SWITCH.on && (SWITCH.app || !inApp());
export const manhattanOn = () => manhattanSwitch() && !dina();

const toWorld = (x, z) => ({ x: ORIGIN.x + x, z: ORIGIN.z + z });
const toLocal = (x, z) => ({ x: x - ORIGIN.x, z: z - ORIGIN.z });
const here = () => !!(ctx.town && ctx.town.active && ctx.town.def && (ctx.town.def.id === TOWN || (ctx.town.def.base && ctx.town.def.base.id === TOWN)));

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
on("town:enter", e => {
    if (!e || e.town !== TOWN || !ctx.scene) return;
    if (!R.root) { R.root = new THREE.Group(); R.root.name = "ManhattanLots"; R.root.position.set(ORIGIN.x, 0, ORIGIN.z); }
    ctx.scene.add(R.root);
    emit("manhattan:built", { root: R.root, origin: Object.assign({}, ORIGIN) });
});
on("town:leave", e => {
    if (!e || e.town !== TOWN || !R.root) return;
    emit("manhattan:gone", {});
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
    /** Is this world point inside Manhattan's footprint (the streets, the lots, the tunnels)? */
    inside(x, z) { const p = toLocal(x, z), F = GRID.footprint; return here() && p.x > F.x0 && p.x < F.x1 && p.z > F.z0 && p.z < F.z1; },
    plots,
    lot: id => { const P = LOTS.find(l => l.id === id); return P ? pad(P) : null; },
    kerbs,
    /** The group at Manhattan's origin while she's there (null when she isn't): add your meshes in town-local metres. */
    root: () => (here() ? R.root : null),
    toWorld, toLocal,
    debug: { SWITCH, CLAIMS, R, LOTS,
        /** Tests / QA: put her in Manhattan now — `where`: "a" (deep in the Dead Battery Tunnel, heading north) | "gelt" |
         *  { x, z, h } local. Builds it ahead in slices first (as the tunnel will). → true once she's there. */
        async go(where = "a", speed = 0) {
            const T = ctx.town;
            if (!T || !T.prebuildFar) return false;
            await T.load(TOWN);
            for (let n = 0; n < 2000 && !T.prebuildFar(TOWN, 8); n++) await new Promise(r => requestAnimationFrame(r));
            const A = GRID.tunnels.a, at = where === "a" ? { x: A.c + 1.75, z: A.swap, h: 0 } : where === "gelt" ? { x: -150, z: GRID.ew["Gelt St"] - 1.75, h: Math.PI / 2 } : where;
            if (T.active) T.leave("warp");
            const w = toWorld(at.x, at.z);
            return T.enter({ town: TOWN, at: { x: w.x, z: w.z, h: at.h || 0 }, speed });
        },
    },
};
