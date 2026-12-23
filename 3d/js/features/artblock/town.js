// features/artblock — THE PEOPLE, IN EVERY TOWN: the crowd (features/homes) + the townsfolk spawned one by one, near her, in the new bodies: one Folk per
// town, hung in the town's own frame. The block's people are these too. Who's out, where they walk, what they do and say stays with the features that
// own them; only the drawing changes. Rooms, trains and Israel's towns keep today's figures.
//   PF.on = the new bodies all over town (each somebody changes over only while nobody can see it: `may`) · on the block they stand with the block (main.js › AB)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { GLTFLoader } from "../../../vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { C as HC } from "../homes/crowd.js";
import { squeeze } from "./squeeze.js";
import { parseMoves } from "./moves.js";
import { Folk } from "./people.js";
import { takeCrowd, takeFolk } from "./crowd.js";
import { takeLulu } from "./lulu.js";
import { makeShade } from "./shade.js";
import { U } from "./material.js";
import { LOOK } from "./check.js";

export const TOWNS = new Set(["midwood", "lakewood", "coney", "manhattan"]);
/** near: how far from the lens somebody gets a new body (m; the crowd's own full figures end at 30) · quiet: past this a change on the screen is a few pixels */
export const REACH = { near: 34, off: 40, quiet: 26, max: { low: 18, medium: 38, high: 38 } };
export const PF = { on: false, force: 0, T: null, folk: null, load: null, group: null, crowd: null, locals: null, lulu: null, block: null, get ready() { return !!this.folk; } };
const base = new URL("../../../assets/artblock/", import.meta.url).href;

/** Bodies, their picture, their moves (0.5 MB, once a visit; they stay for the next town). */
function load() {
    if (PF.load) return PF.load; const small = ctx.gfx && ctx.gfx.tier === "low";
    const pmap = squeeze(base + "people.webp", ctx.renderer, { nearMip: small, half: small }), body = new GLTFLoader().loadAsync(base + "people.glb").then(g => { const o = {}; g.scene.traverse(n => { if (n.isMesh) o[n.name] = n; }); return o; }), moves = fetch(base + "moves.bin?v=" + LOOK).then(r => { if (!r.ok) throw new Error("moves.bin " + r.status); return r.arrayBuffer(); }).then(parseMoves);
    return (PF.load = Promise.all([pmap, body, moves]).then(([map, b, mv]) => ({ map, near: b.near, far: b.far, moves: mv })).catch(e => { PF.load = null; PF.err = e; PF.again = performance.now() + 30000; throw e; }));
}
const F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), V = new THREE.Vector3();
/** Can this place be seen right now? (a person's height; behind a wall counts as seen) */
export function onScreen(x, z, y = 1) { S.center.set(x, y, z); S.radius = 1.3; return F.intersectsSphere(S); }
/** May somebody standing there change bodies this frame? */
const may = (x, z) => PF.force > 0 || !onScreen(x, z) || Math.hypot(x - ctx.camera.position.x, z - ctx.camera.position.z) > REACH.quiet;
const onBlock = (x, z) => !!(PF.block && PF.block(x, z));
/** Is a new body wanted at this place (world x, z)? had: they have one now (a little slack at the edge, so nobody goes to and fro) */
const inside = (x, z, had = false) => onBlock(x, z) || (PF.on && Math.hypot(x - ctx.camera.position.x, z - ctx.camera.position.z) < (had ? REACH.off : REACH.near));
/** (the block's paving is painted 5.5 cm above y 0) */
const lift = (x, z) => (onBlock(x, z) ? 0.055 : 0);

function build(T, L) {
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", folk = PF.folk = new Folk({ near: L.near, far: L.far, moves: L.moves, map: L.map }, REACH.max[tier] || 38, U); folk.mesh.renderOrder = -3; folk.casts(tier !== "low");
    const g = PF.group = new THREE.Group(); g.name = "artblock:people"; g.matrixAutoUpdate = false; g.add(folk.mesh); g.add(PF.shade = makeShade(60, 0.04)); T.root.add(g); g.updateMatrixWorld(true);
    const f = PF.frame = g.matrixWorld.clone().invert(); f.userYaw = -Math.atan2(g.matrixWorld.elements[8], g.matrixWorld.elements[10]);
    PF.T = T; PF.how = { inside, may, lift }; PF.locals = takeFolk(folk, PF.how, f); PF.lulu = takeLulu(folk, (x, z) => onBlock(x, z), f);
}
/** want: should there be new bodies in this town at all? Once a frame, before the draw. */
export function townFrame(T, want, dt) {
    if (PF.folk && (PF.T !== T || (!want && !PF.crowd?.count && !PF.locals.count))) townStop();
    if (!T || !ctx.town.def || !TOWNS.has(ctx.town.def.id)) return; if (!PF.folk) { if (!want || PF.wait || PF.again > performance.now()) return; PF.wait = true; load().then(L => { PF.wait = false; if (ctx.town && ctx.town.built === T && !PF.folk) build(T, L); }, () => { PF.wait = false; }); return; }
    M.multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse); F.setFromProjectionMatrix(M);
    if (HC.on && PF.rigs !== HC.rigs) { if (PF.crowd) PF.crowd.undo(); PF.rigs = HC.rigs; PF.crowd = takeCrowd(PF.folk, PF.how, PF.frame); }
    PF.locals.frame(dt); PF.lulu.frame(dt); if (PF.crowd) PF.crowd.frame(dt); PF.folk.end(); if (PF.force > 0) PF.force--;
    U.night.value = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    const im = PF.shade; let n = 0; for (const p of PF.folk.people) { if (!p.visible || n >= 60 || p.root) continue; const b = PF.block && onBlockLocal(p); if (p.crowd && !b) continue; im.put(n++, p.pos.x, b ? 0.066 : p.pos.y + 0.03, p.pos.z, p.h, 0.42, 0.42); }          // (the crowd has its own soft spots on the ground)
    im.count = n; im.instanceMatrix.needsUpdate = true;
}
const onBlockLocal = p => { V.copy(p.pos).applyMatrix4(PF.group.matrixWorld); return onBlock(V.x, V.z); };
/** Everybody changes at once (the owner's TODAY | NEW button, tests). */
export function townFlip(v) { PF.on = v; PF.force = 3; }
export function townStop() {
    if (!PF.folk) return; if (PF.crowd) PF.crowd.undo(); PF.locals.undo(); PF.lulu.drop(); PF.folk.dispose(); PF.shade.geometry.dispose(); PF.shade.material.dispose(); PF.shade.dispose(); PF.group.removeFromParent();
    if (PF.load) PF.load.then(L => { L.map.dispose(); });          // (off the card; it goes back up with the next town)
    PF.folk = PF.T = PF.group = PF.crowd = PF.locals = PF.lulu = PF.rigs = PF.shade = null;
}
