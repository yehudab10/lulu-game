// features/artblock — the trial's life: it comes with the block (Midwood, within sight of Avenue J), goes with it, and
// TODAY | NEW flips on the spot. Loaded only with the switch (index.js).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { GLTFLoader } from "../../../vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "../../../vendor/three/examples/jsm/utils/BufferGeometryUtils.js";
import { freeTree } from "../../core/kept.js";
import { TIERS, forceTier } from "../../core/quality.js";
import { BLOCK } from "./data.js";
import { blockMaterial, U } from "./material.js";
import { cutSteps, applyCut } from "./cut.js";
import { buildSteps, insideFronts, followDoors, rollShutters } from "./block.js";
import { cardsFrame, cardsOff, closedNow } from "./cards.js";
import { makePanel } from "./panel.js";
import { parseMoves } from "./moves.js";
import { Folk } from "./people.js";
import { takeCrowd, takeFolk } from "./crowd.js";
import { C as HC } from "../homes/crowd.js";

const Q = new URLSearchParams(location.search);
export const AB = { on: true, ready: false, T: null, group: null, job: null, cuts: [], built: null, ms: 0, load: null, err: null, get now() { return AB.on && AB.ready; } };
ctx.artblock = AB;
const base = new URL("../../../assets/", import.meta.url).href;

/** The atlas + the kit, fetched with the block (never before she's in Midwood). */
function load() {
    if (AB.load) return AB.load;
    const small = ctx.gfx && ctx.gfx.tier === "low", t0 = performance.now();
    const tex = new THREE.TextureLoader().loadAsync(base + (small ? "artblock_atlas_lo.webp" : "artblock_atlas.webp")).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = small ? 1 : 2; if (small) t.minFilter = THREE.LinearMipmapNearestFilter; return t; });
    const kit = new GLTFLoader().loadAsync(base + "artblock_kit.glb").then(g => { const o = {}; g.scene.traverse(n => { if (n.isMesh) o[n.name] = n; }); return o; });
    const ptex = new THREE.TextureLoader().loadAsync(base + "artblock_people.webp").then(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 1; if (small) t.minFilter = THREE.LinearMipmapNearestFilter; return t; });
    const body = new GLTFLoader().loadAsync(base + "artblock_people.glb").then(g => { const o = {}; g.scene.traverse(n => { if (n.isMesh) o[n.name] = n; }); return o; });
    const moves = fetch(base + "artblock_moves.bin").then(r => r.arrayBuffer()).then(parseMoves);
    return (AB.load = Promise.all([tex, kit, ptex, body, moves]).then(([map, k, pmap, b, mv]) => { AB.loadMs = performance.now() - t0; return { map, kit: k, small, pmap, body: b, moves: mv }; }).catch(e => { AB.load = null; AB.err = e; throw e; }));
}
function near() { const T = ctx.town && ctx.town.built; if (!T || !ctx.town.def || ctx.town.def.id !== BLOCK.town) return null; return T; }

function* start(T, L) {
    const t0 = performance.now(), b = yield* buildSteps(T, L.kit, { small: L.small });
    const group = new THREE.Group(); group.name = "Artblock"; group.visible = false;
    const mat = AB.mat || (AB.mat = blockMaterial(L.map)); U.signs.value = b.sheet;
    b.group = group; b.objs = b.meshes.map(m => { const o = new THREE.Mesh(m.geometry, mat); o.name = "artblock:" + (m.south ? "south" : "north"); o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = -2; group.add(o);      // (drawn first: it stands in front of most of the street, so what it hides is never shaded)
        return o; });
    const cg = mergeGeometries(b.casters.map(g => { g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g; }), false); for (const g of b.casters) g.dispose(); b.casters = null;
    const caster = b.caster = new THREE.Mesh(cg, new THREE.MeshBasicMaterial()); caster.name = "artblock:shadow"; caster.castShadow = true; caster.visible = false; caster.matrixAutoUpdate = false; group.add(caster);
    const box = new THREE.Box3(new THREE.Vector3(BLOCK.x0 - 8, 0, BLOCK.south - 8), new THREE.Vector3(BLOCK.x1 + 8, 20, BLOCK.north + 8));
    const inF = insideFronts(b.fronts), sign = T.ground[3];
    AB.cuts = yield* cutSteps([...T.clusters, sign], box, (x, y, z) => inF(x, y, z));
    T.root.add(group); group.updateMatrixWorld(true); yield;
    const folk = b.folk = new Folk({ near: L.body.near, far: L.body.far, moves: L.moves, map: L.pmap }, L.small ? 18 : 26, U); folk.mesh.renderOrder = -3; group.add(folk.mesh); b.frame = group.matrixWorld.clone().invert(); b.frame.userYaw = -Math.atan2(group.matrixWorld.elements[8], group.matrixWorld.elements[10]);
    const v = new THREE.Vector3(); b.inside = (x, z) => { v.set(x, 0, z).applyMatrix4(b.frame); return v.x > BLOCK.x0 - 5 && v.x < BLOCK.x1 + 5 && Math.abs(v.z - BLOCK.z) < 13; };
    AB.group = group; AB.built = b; AB.T = T; AB.ready = true; AB.ms = performance.now() - t0; show();
}
function show() { if (!AB.group) return; const v = AB.on; AB.group.visible = v; applyCut(AB.cuts, v); if (AB.built.crowd) AB.built.crowd.set(v); if (AB.built.locals) AB.built.locals.set(v); }
export function flip(v = !AB.on) { AB.on = v; show(); return v; }
function stop() {
    AB.job = null; AB.ready = false; AB.T = null; cardsOff();
    if (AB.group) { applyCut(AB.cuts, false); if (AB.mat) { AB.group.traverse(o => { if (o.material === AB.mat) o.material = null; }); } AB.group.removeFromParent(); freeTree(AB.group); }
    if (AB.built) { if (AB.built.crowd) AB.built.crowd.undo(); if (AB.built.locals) AB.built.locals.undo(); AB.built.folk.dispose(); AB.built.sheet.dispose(); } U.signs.value = null; AB.group = AB.built = null; AB.cuts = [];
    if (AB.load) { AB.load.then(L => { L.map.dispose(); L.pmap.dispose(); for (const n of [...Object.values(L.kit), ...Object.values(L.body)]) n.geometry.dispose(); }); AB.load = null; }
    if (AB.mat) { AB.mat.dispose(); AB.mat = null; }
}
let casting = false;
function installCaster() {
    if (casting) return; casting = true; const sm = ctx.renderer.shadowMap, was = sm.render;
    sm.render = function () { const c = AB.now && AB.built && AB.built.caster; if (c) c.visible = true; try { return was.apply(this, arguments); } finally { if (c) c.visible = false; } };
}
hook("prerender", dt => {
    const T = near();
    if (AB.T && AB.T !== T) stop();
    if (!T) return;
    if (!AB.T && !AB.job && !AB.wait) { AB.wait = true; installCaster(); load().then(L => { AB.wait = false; if (near() === T) AB.job = start(T, L); }, () => { AB.wait = false; }); }
    if (AB.job) { const t0 = performance.now(); try { while (performance.now() - t0 < 3) if (AB.job.next().done) { AB.job = null; break; } } catch (e) { console.error("[artblock] build", e); AB.job = null; AB.T = T; } }
    if (AB.ready && HC.on && !(AB.built.crowd && AB.built.rigs === HC.rigs)) { AB.built.rigs = HC.rigs; AB.built.crowd = takeCrowd(AB.built.folk, AB.built.inside, AB.built.frame); AB.built.crowd.set(AB.on); }
    if (AB.ready) { const b = AB.built; if (!b.locals) { b.locals = takeFolk(b.folk, b.inside, b.frame); b.locals.set(AB.on); } b.locals.frame(dt || 0); if (b.crowd) b.crowd.frame(dt); b.folk.end(); }
    if (AB.ready) cardsFrame(AB.on, AB.built.inside);
    if (!AB.now) return;
    U.time.value += dt || 0; U.night.value = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0; U.wet.value = (ctx.atmos && ctx.atmos.wet) || 0;
    const u = ctx.world && ctx.world.sky && ctx.world.sky.material.uniforms; if (u && u.mid) U.sky.value.copy(u.mid.value);
    followDoors(AB.built.doors); if ((AB.hourT = (AB.hourT || 0) - (dt || 0)) <= 0) { AB.hourT = 2; for (const r of AB.built.rollers) r.shut = closedNow(r.F); } rollShutters(AB.built.rollers, AB.built.roller, F => AB.built.rollers.find(r => r.F === F).shut, dt || 0.016);
});
on("town:leave", () => { if (AB.T) stop(); });
const tier = Q.get("tier"); if (TIERS[tier]) forceTier(tier);
if (Q.get("artblockview") !== "0") makePanel({ AB, flip });
AB.flip = flip; AB.stop = stop;
