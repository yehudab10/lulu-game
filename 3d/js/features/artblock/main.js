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
import { takeSolid } from "./solid.js";
import { PROPS, buildSteps, planOf, insideFronts, follow, unfollow, rollShutters } from "./block.js";
import { cardsFrame, cardsOff, closedNow } from "./cards.js";
import { squeeze, SQ } from "./squeeze.js";
import { takeLulu } from "./lulu.js";
import { cloudsFrame, cloudsOff } from "./clouds.js";
import { hideTagged } from "../town/kit.js";
import { makePanel } from "./panel.js";
import { parseMoves } from "./moves.js";
import { Folk } from "./people.js";
import { takeCrowd, takeFolk } from "./crowd.js";
import { C as HC } from "../homes/crowd.js";
import { LOOK } from "./check.js";
import { player, checkFrame, wanted, onShow, dropped } from "./device.js";

const Q = new URLSearchParams(location.search);
export const AB = { on: !player, ready: false, T: null, group: null, job: null, cuts: [], built: null, ms: 0, load: null, err: null, get now() { return AB.on && AB.ready; } };
ctx.artblock = AB;
const base = new URL("../../../assets/artblock/", import.meta.url).href;

/** The atlas + the kit, fetched with the block (never before she's in Midwood). */
function load() {
    if (AB.load) return AB.load;
    const small = ctx.gfx && ctx.gfx.tier === "low", t0 = performance.now();
    const tex = squeeze(base + (small ? "atlas_lo.webp" : "atlas.webp"), ctx.renderer, { aniso: small ? 1 : 2, nearMip: small });
    const kit = new GLTFLoader().loadAsync(base + "kit.glb").then(g => { const o = {}; g.scene.traverse(n => { if (n.isMesh) o[n.name] = n; }); return o; });
    const ptex = squeeze(base + "people.webp", ctx.renderer, { nearMip: small, half: small });
    const body = new GLTFLoader().loadAsync(base + "people.glb").then(g => { const o = {}; g.scene.traverse(n => { if (n.isMesh) o[n.name] = n; }); return o; });
    const moves = fetch(base + "moves.bin?v=" + LOOK).then(r => r.arrayBuffer()).then(parseMoves);
    return (AB.load = Promise.all([tex, kit, ptex, body, moves]).then(([map, k, pmap, b, mv]) => { AB.loadMs = performance.now() - t0; return { map, kit: k, small, pmap, body: b, moves: mv }; }).catch(e => { AB.load = null; AB.err = e; AB.again = performance.now() + 30000; throw e; }));          // (no connection: today's street, another try in half a minute)
}
function near() { const T = ctx.town && ctx.town.built; if (!T || !wanted(AB) || !ctx.town.def || ctx.town.def.id !== BLOCK.town) return null; return T; }

const MID = new THREE.Vector3();
function* start(T, L) {
    const t0 = performance.now(), plan = planOf(T), b = yield* buildSteps(T, plan, L.kit, { small: L.small });
    const group = new THREE.Group(); group.name = "Artblock"; group.visible = false;
    const mat = AB.mat || (AB.mat = blockMaterial(L.map)), leaf = AB.leaf || (AB.leaf = blockMaterial(L.map, true)); U.signs.value = b.sheet; squeeze(b.sheet.image, ctx.renderer, { aniso: L.small ? 1 : 2, nearMip: L.small }).then(t => { if (AB.built !== b && !b.waiting) { t.dispose(); return; } const old = b.sheet; b.sheet = U.signs.value = t; if (old !== t) old.dispose(); }); b.waiting = true;
    b.group = group; b.objs = b.piles.map((p, i) => { const o = new THREE.Mesh(p.g, i === 2 ? leaf : mat); o.name = "artblock:" + ["south", "north", "trees"][i]; o.receiveShadow = i < 2; o.matrixAutoUpdate = false; o.renderOrder = -2; group.add(o); return o; });      // (drawn first: it stands in front of most of the street, so what it hides is never shaded)
    const cg = mergeGeometries(b.casters.map(g => { g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g; }), false); for (const g of b.casters) g.dispose(); b.casters = null;
    const caster = b.caster = new THREE.Mesh(cg, new THREE.MeshBasicMaterial()); caster.name = "artblock:shadow"; caster.castShadow = true; caster.visible = false; caster.matrixAutoUpdate = false; group.add(caster);
    b.shadeMesh = makeShade(60); group.add(b.shadeMesh); yield;
    // the kerb cars of the block leave the town's own near / far swap while NEW is on (nearcars.js › list)
    b.town = T; for (const c of plan.cars) if (c.pc.tag && c.pc.tag.parts && c.pc.tag.parts.length && c.pc.tag.parts[0].saved) hideTagged(c.pc.tag, false);
    const box = new THREE.Box3(new THREE.Vector3(BLOCK.x0 - 8, 0, BLOCK.south - 8), new THREE.Vector3(BLOCK.x1 + 8, 20, BLOCK.north + 8));
    const inF = insideFronts(plan), sign = T.ground[3];
    AB.cuts = yield* cutSteps([...T.clusters, sign], box, inF);
    T.root.add(group); group.updateMatrixWorld(true); yield;
    const folk = b.folk = new Folk({ near: L.body.near, far: L.body.far, moves: L.moves, map: L.pmap }, L.small ? 18 : 26, U); folk.mesh.renderOrder = -3; group.add(folk.mesh); b.frame = group.matrixWorld.clone().invert(); b.frame.userYaw = -Math.atan2(group.matrixWorld.elements[8], group.matrixWorld.elements[10]);
    const v = new THREE.Vector3(); b.inside = (x, z) => { v.set(x, 0, z).applyMatrix4(b.frame); return v.x > BLOCK.x0 - 5 && v.x < BLOCK.x1 + 5 && Math.abs(v.z - BLOCK.z) < 13; };
    b.solid = takeSolid(T, PROPS, group.matrixWorld); b.waiting = false; AB.group = group; AB.built = b; AB.T = T; AB.ready = true; AB.ms = performance.now() - t0; show();
}
function show() { if (!AB.group) return; const v = AB.on; AB.group.visible = v; applyCut(AB.cuts, v); kerbCars(v); if (AB.built.crowd) AB.built.crowd.set(v); if (AB.built.locals) AB.built.locals.set(v); if (AB.built.lulu) AB.built.lulu.set(v && AB.newLulu); }
/** The block's kerb cars in (TODAY) or out of (NEW) the town's near-car list. */
function kerbCars(mine) {
    const N = AB.T && AB.T.nearCars, L = AB.built.plan.cars.map(c => c.pc); if (!N) return;
    if (mine) { N.list = N.list.filter(p => !L.includes(p)); for (const p of L) N.mine.delete(p); } else { for (const p of L) if (!N.list.includes(p)) N.list.push(p); unfollow(AB.built); }
}
/** Soft dark patches where things meet the ground (people, cars, things): one draw. */
function makeShade(max) {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = new THREE.MeshBasicMaterial({ color: "#1a1220", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); m.name = "ArtblockShade";
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvQ = position.xz;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;").replace("#include <color_fragment>", "vec2 q = max(abs(vQ) - 0.35, 0.0) / 0.65; float e = 1.0 - min(1.0, length(q)); diffuseColor.a = 0.50 * e * e;"); };
    const im = new THREE.InstancedMesh(g, m, max); im.name = "artblock:shade"; im.frustumCulled = false; im.count = 0; im.renderOrder = 1; return im;
}
const _sm = new THREE.Matrix4(), _se = new THREE.Euler();
function shade(b) {
    const im = b.shadeMesh; let n = 0; const put = (x, z, h, w, l) => { if (n < 60) im.setMatrixAt(n++, _sm.makeRotationFromEuler(_se.set(0, h, 0)).scale(_sv.set(w, 1, l)).setPosition(x, 0.066, z)); };
    for (const c of b.cars) if (!c.pc.gone) put(c.pc.x, c.pc.z, c.pc.rot, 1.35, 2.85); for (const [x, z, r] of b.shade) put(x, z, 0, r, r); for (const p of b.folk.people) if (p.visible) put(p.pos.x, p.pos.z, p.h, 0.42, 0.42);
    im.count = n; im.instanceMatrix.needsUpdate = true;
}
const _sv = new THREE.Vector3();
export function flip(v = !AB.on) { AB.on = v; show(); onShow(AB.now); return v; }
function stop() {
    AB.job = null; AB.ready = false; onShow(false); cardsOff(); cloudsOff();
    if (AB.group) { applyCut(AB.cuts, false); if (AB.T) kerbCars(false); AB.group.traverse(o => { if (o.material && (o.material === AB.mat || o.material === AB.leaf)) o.material = null; }); AB.group.removeFromParent(); freeTree(AB.group); } AB.T = null;
    if (AB.built) { AB.built.solid.drop(); if (AB.built.crowd) AB.built.crowd.undo(); if (AB.built.locals) AB.built.locals.undo(); if (AB.built.lulu) AB.built.lulu.drop(); AB.built.folk.dispose(); AB.built.sheet.dispose(); } U.signs.value = null; AB.group = AB.built = null; AB.cuts = [];
    if (AB.load) { AB.load.then(L => { L.map.dispose(); L.pmap.dispose(); for (const n of [...Object.values(L.kit), ...Object.values(L.body)]) n.geometry.dispose(); }); AB.load = null; }
    for (const k of ["mat", "leaf"]) if (AB[k]) { AB[k].dispose(); AB[k] = null; }
}
let casting = false;
function installCaster() {
    if (casting) return; casting = true; const sm = ctx.renderer.shadowMap, was = sm.render;
    sm.render = function () { const c = AB.now && AB.built && AB.built.caster, l = AB.now && AB.built && AB.built.lulu; if (c) c.visible = true; if (l) l.shadow(true); try { return was.apply(this, arguments); } finally { if (c) c.visible = false; if (l) l.shadow(false); } };
}
function frame(dt) {
    const T = near();
    if (AB.T && AB.T !== T) stop();
    if (!T) return;
    if (!AB.T && !AB.job && !AB.wait && !(AB.again > performance.now())) { AB.wait = true; installCaster(); load().then(L => { AB.wait = false; if (near() === T) { AB.job = start(T, L); AB.jobT = T; } }, () => { AB.wait = false; }); }
    if (AB.job && AB.jobT !== T) AB.job = null;          // (she left while it was being built, and this is another town)
    if (AB.job) { const t0 = performance.now(); try { while (performance.now() - t0 < 3) if (AB.job.next().done) { AB.job = null; break; } } catch (e) { console.error("[artblock] build", e); AB.job = null; AB.T = T; } }
    if (AB.ready && HC.on && !(AB.built.crowd && AB.built.rigs === HC.rigs)) { AB.built.rigs = HC.rigs; AB.built.crowd = takeCrowd(AB.built.folk, AB.built.inside, AB.built.frame); AB.built.crowd.set(AB.on); }
    if (AB.ready) { const b = AB.built; if (!b.locals) { b.locals = takeFolk(b.folk, b.inside, b.frame); b.locals.set(AB.on); } b.locals.frame(dt || 0); if (!b.lulu) { b.lulu = takeLulu(b.folk, b.inside, b.frame); b.lulu.set(AB.on && AB.newLulu); } b.lulu.frame(dt || 0); if (b.crowd) b.crowd.frame(dt); b.folk.end(); }
    if (AB.ready) { MID.copy(ctx.camera.position).applyMatrix4(AB.built.frame); cloudsFrame(AB.on && MID.x > BLOCK.x0 - 60 && MID.x < BLOCK.x1 + 60 && Math.abs(MID.z - BLOCK.z) < 60, dt || 0.016, !AB.on); }
    if (AB.ready) { cardsFrame(AB.on, AB.built.inside); AB.built.solid.frame(AB.on); }
    if (!AB.now) return;
    U.time.value += dt || 0; { const f = ctx.foot && ctx.foot.active && ctx.foot.pos; const c = f || (ctx.car && ctx.car.pos); if (c) U.her.value.set(c.x, 1.1, c.z); } U.night.value = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0; U.wet.value = (ctx.atmos && ctx.atmos.wet) || 0;
    const u = ctx.world && ctx.world.sky && ctx.world.sky.material.uniforms; if (u && u.mid) U.sky.value.copy(u.mid.value);
    follow(AB.built); shade(AB.built); if ((AB.lodT = (AB.lodT || 0) + 1) % 8 === 1) { MID.copy(ctx.camera.position).applyMatrix4(AB.built.frame); for (const p of AB.built.piles) p.lod(MID.x, MID.z); } if ((AB.hourT = (AB.hourT || 0) - (dt || 0)) <= 0) { AB.hourT = 2; for (const r of AB.built.rollers) r.shut = closedNow(r.F); } rollShutters(AB.built, F => AB.built.rollers.find(r => r.F === F).shut, dt || 0.016);
}
/** (whatever goes wrong here, she keeps her street: today's look, for the rest of this visit) */
hook("prerender", dt => { if (AB.fault) return; try { frame(dt); if (player) checkFrame(AB, flip, true); } catch (e) { console.error("[artblock]", e); if (player) { AB.fault = e; try { stop(); } catch (q) { console.error("[artblock] stop", q); } } } });
if (player) hook("prerenderView", () => { if (!AB.fault) checkFrame(AB, flip, false); });          // (a room has its own picture: the block isn't in it)
dropped(() => { if (AB.ready) { flip(false); stop(); } });
on("town:leave", () => { if (AB.T) stop(); AB.job = AB.jobT = null; });          // (…jobT too: it kept every Midwood she left, ~40 MB)
/** The owner's link: ▶ PLAY puts her on foot on the block (from her porch, two streets away, in the same town), her car at the empty north kerb. */
export function toBlock() {
    const F = ctx.foot, b = AB.built; if (!b || !F || !F.active || F.phase !== "walk" || !ctx.town || !ctx.town.active) return false; const w = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(b.group.matrixWorld), at = w(-50, 237.6), ahead = w(-40, 238.4), c = w(-34, 249.0), c2 = w(-24, 249.0);
    F.end("teleport"); ctx.car.place(c.x, c.z, Math.atan2(c2.x - c.x, c2.z - c.z)); ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; if (ctx.car.showDriver) ctx.car.showDriver(false);
    const ok = F.start("home", { at: { x: at.x, z: at.z }, face: Math.atan2(ahead.x - at.x, ahead.z - at.z), noIntro: true, drivable: true, line: "", camBlend: 0, home: { hazards: false, quiet: () => true, driveState: "playing" } }); if (ok && ctx.cam && ctx.cam.snap) ctx.cam.snap(); return !!ok;
}
AB.toBlock = toBlock;
if (Q.get("artblock") === "1" && Q.get("artblockstart") !== "0" && !ctx.TEST) hook("prerender", () => { if (AB.moved || !AB.ready || ctx.dialogOpen) return; AB.waitT = (AB.waitT || 0) + 1; if (AB.waitT > 20 && toBlock()) AB.moved = true; });
const tier = Q.get("tier"); if (TIERS[tier]) forceTier(tier);
if (!player && Q.get("artblockview") !== "0") makePanel({ AB, flip, lulu: v => AB.lulu(v) });
/** Which Lulu walks the block: hers (today's) or the new body moved by her own bones. */
export function lulu(v = !AB.newLulu) { AB.newLulu = v; if (AB.built && AB.built.lulu) AB.built.lulu.set(AB.on && v); return v; }
AB.lulu = lulu; AB.newLulu = Q.get("artlulu") === "new";
AB.flip = flip; AB.stop = stop; AB.SQ = SQ;
