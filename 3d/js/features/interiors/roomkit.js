// features/interiors/roomkit.js — 💡 THE SHADERS EVERY ROOM NEEDS, MADE BEFORE SHE IS AT A DOOR (ci/polish-home, 2026-12-23).
//
// A first visit held the street's picture at the door for as long as the graphics card took over the room's ~15 shaders: 1.4–4.4 s here
// (scripts/perfdoor.js), and a room's shaders were hers alone. Two reasons, two cures:
//   • a shader is written for a NUMBER of lamps, and rooms have 0–8: the same wall paint was made again for each number. Now every room
//     has at least LAMPS of them; the ones made up are black, and no pixel is asked about them (below). Same picture.
//   • so what one room needs, the next one has. The ones many rooms share (kitlist.js: found by walking through all of them,
//     scripts/roomkit.js) are asked for while she is out and about, one every few frames; the browser links them beside the game, and each is drawn once, unseen, in a quiet moment.
// Nothing here is ever drawn. ?roomkit=0 = off (both). Test: scripts/tests3d/roomkit.js.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { TC } from "../../core/testclock.js";
import { makeSet } from "../../core/sets.js";
import { keep } from "../../core/kept.js";
import { shade } from "./ground.js";
import { npcPatch } from "../lulu/npc.js";
import { crowdMaterial } from "../homes/rig.js";
import { readBoth } from "../../core/twoway.js";
import { KITLIST } from "./kitlist.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("roomkit");
export const KIT = { on: Q !== "0", lamps: 8, after: 4, every: 5, at: 0, made: 0, linked: 0, ms: 0, done: false, now: false };      // (now: scripts/perfdoor.js doesn't wait for a quiet moment)

// (three.js writes the lamp's sums out once for every lamp there is, black or not: 8 black ones cost 20 % of a room's picture here. Without
//  lamp shadows — the game has none — they are written out one inside the other, so that the first made-up one ends it: those come last, and
//  their reach is −1. A real loop was as good for the black ones and 40 % slower for the bar's eight real ones.)
// And no pixel works out a lamp that gives it nothing: one it lies out of reach of, or behind whose back it lies (three.js did the whole sum, highlight and all, and then × 0;
//  for a spotlight and the sun, too, and looked up their shadow). Exactly the same picture, and a fifth to a quarter off a frame with many lamps (6.9 and 5.2 of Story Mode).
//  Where a lamp throws a shadow three.js's own loop stays, and the same is asked there, before nine spots of the shadow are looked up.
//  (Not for lacquer and cartoon shading: those are lit from behind as well.) Test: scripts/tests3d/lampreach.js.
const DEEP = 16, RE = "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
/** The same for the lights three.js goes through in a loop of its own: `info` says what the light is, and then comes the sum. */
const faced = (s, block, info) => { const i = s.indexOf(block), a = i < 0 ? -1 : s.indexOf(info, i), j = a < 0 ? -1 : s.indexOf(RE, a); return j < 0 ? s : s.slice(0, a + info.length) + " directLight.visible = directLight.visible && FACED( directLight.direction );" + s.slice(a + info.length, j) + "if ( directLight.visible ) " + s.slice(j); };
/** …and the loop over the lamps where one of them casts: `lampTo` is made before it. */
const cast = s => { const HEAD = "pointLight = pointLights[ i ];", i = s.indexOf(HEAD), j = i < 0 ? -1 : s.indexOf(RE, i), d = s.indexOf("PointLight pointLight;"); return j < 0 || d < 0 || d > i ? s : s.slice(0, d) + "vec3 lampTo;\n\t" + s.slice(d, i) + HEAD + " lampTo = pointLight.position - geometryPosition; if ( ( pointLight.distance == 0.0 || dot( lampTo, lampTo ) < pointLight.distance * pointLight.distance ) && FACED( lampTo ) ) {" + s.slice(i + HEAD.length, j) + RE + " }" + s.slice(j + RE.length); };
if (KIT.on) {
    const C = THREE.ShaderChunk, a = C.lights_fragment_begin, IF = "#if ( NUM_POINT_LIGHTS > 0 )", i = a.indexOf(IF);
    let open = "", shut = "";
    for (let k = 0; k < DEEP; k++) {
        open += `#if NUM_POINT_LIGHTS > ${k}\n if ( pointLights[ ${k} ].distance >= 0.0 ) { lampTo = pointLights[ ${k} ].position - geometryPosition; if ( ( pointLights[ ${k} ].distance == 0.0 || dot( lampTo, lampTo ) < pointLights[ ${k} ].distance * pointLights[ ${k} ].distance ) && FACED( lampTo ) ) { getPointLightInfo( pointLights[ ${k} ], geometryPosition, directLight ); ${RE} }\n#endif\n`;
        shut += `#if NUM_POINT_LIGHTS > ${DEEP - 1 - k}\n }\n#endif\n`;
    }
    if (i > 0) C.lights_fragment_begin = "#if defined( USE_CLEARCOAT ) || defined( TOON )\n#define FACED( l ) true\n#else\n#define FACED( l ) ( dot( geometryNormal, l ) > 0.0 )\n#endif\n" + a.slice(0, i) + `#if ( NUM_POINT_LIGHTS > 0 ) && ( NUM_POINT_LIGHTS <= ${DEEP} ) && defined( RE_Direct ) && !( NUM_POINT_LIGHT_SHADOWS > 0 )\nvec3 lampTo;\n${open}${shut}#elif ( NUM_POINT_LIGHTS > 0 )` + faced(faced(cast(a.slice(i + IF.length)), "#if ( NUM_SPOT_LIGHTS > 0 )", "getSpotLightInfo( spotLight, geometryPosition, directLight );"), "#if ( NUM_DIR_LIGHTS > 0 )", "getDirectionalLightInfo( directionalLight, directLight );");
}
const black = () => { const l = new THREE.PointLight("#000000", 0, -1, 2); l.name = "LampPad"; l.position.set(0, -50, 0); return l; };
function pad(scene) {
    let n = 0; scene.traverseVisible(o => { if (o.isPointLight) n++; });
    const P = []; for (; n < KIT.lamps; n++) { const l = black(); P.push(l); scene.add(l); }
    return P;
}
/** The room is built: up to LAMPS lamps. */
export function evenLamps(rt) { if (KIT.on && rt.set && !rt.def.outdoor) rt.lampPads = pad(rt.set.scene); }
/** One more came while she's inside: a made-up one makes room for it, the others go behind it. */
export function lampCame(rt) { const P = rt.lampPads, l = P && P.pop(); if (!l) return; l.removeFromParent(); for (const q of P) rt.set.scene.add(q); }

/** A room without shadows (a hall of boxes: they'd double its draws). Its sun still counts as one that throws them, only it never does: with
 *  `castShadow = false` not one of the shared shaders fitted, the shul's first visit made all thirteen of its own (ci/polish-home). */
export function flatSun(set) {
    const L = set.sun, S = L.shadow; if (!KIT.on) { L.castShadow = false; return; }
    L.castShadow = true; S.intensity = 0; S.autoUpdate = S.needsUpdate = false; S.mapSize.set(1, 1);      // (never drawn: no picture of its own)
}

// ── the kit ──
// one entry = what a shader is made from: the kind of material, which pictures it has, how the shape is drawn
const MAPS = ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "alphaMap", "lightMap", "bumpMap"];
/** What a drawn mesh's shader is made from (scripts/roomkit.js asks this of every mesh of every room). → null: one with a patch of its own */
export function specOf(o, m, world = false) {
    if (world && o.geometry && (m.isMeshLambertMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return worldSpec(o, m);
    const own = k => Object.prototype.hasOwnProperty.call(m, k), g = o.geometry, a = g && g.attributes;
    if (!a || !a.position || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial) || m.isMeshPhysicalMaterial || o.isBatchedMesh || o.morphTargetInfluences) return null;
    const npc = own("customProgramCacheKey") && /^npcSkin\d/.test(m.customProgramCacheKey());
    if (!npc && (own("onBeforeCompile") || own("customProgramCacheKey")) && !m.userData.ground) return null;
    const s = { t: m.isMeshStandardMaterial ? "s" : "b", side: m.side };
    const maps = MAPS.filter(k => m[k]); if (maps.length) s.maps = maps;
    if (m.userData.ground) s.ground = 1;
    if (m.vertexColors) s.vc = 1;
    if (a.color) s.color = a.color.itemSize;
    if (a.uv1) s.uv1 = 1;
    if (a.tangent) s.tan = 1;
    if (npc) s.npc = 1;
    if (m.flatShading) s.flat = 1;
    if (m.transparent) s.tr = 1;
    if (m.blending !== THREE.NormalBlending) s.bl = m.blending;
    if (m.alphaTest > 0) s.at = 1;
    if (!m.toneMapped) s.tm = 0;
    if (!m.fog) s.fog = 0;
    if (o.isSkinnedMesh) s.skin = 1;
    if (o.isInstancedMesh) s.inst = o.instanceColor ? 2 : 1;
    return s;
}
/** …and of what stands out in the world (worldkit.js): more kinds of material, and the patches many things share by their name. */
const PATCHES = { readBoth: 1, homesCrowd5: 1 };
function worldSpec(o, m) {
    const own = k => Object.prototype.hasOwnProperty.call(m, k), key = own("customProgramCacheKey") ? m.customProgramCacheKey() : "", ck = key.replace(/\|$/, "");
    if ((own("onBeforeCompile") || key) && !PATCHES[ck]) return null;
    if (m.isMeshPhysicalMaterial || m.envMap || o.isBatchedMesh || o.morphTargetInfluences || !o.geometry.attributes.position) return null;
    const a = o.geometry.attributes, s = { t: m.isMeshStandardMaterial ? "s" : m.isMeshLambertMaterial ? "l" : m.isPointsMaterial ? "p" : m.isLineBasicMaterial ? "n" : "b", side: m.side }, maps = MAPS.filter(k => m[k]);
    if (ck) s.patch = ck; if (maps.length) s.maps = maps; if (m.vertexColors) s.vc = 1; if (a.color) s.color = a.color.itemSize; if (a.uv1) s.uv1 = 1; if (a.tangent) s.tan = 1;
    if (m.flatShading) s.flat = 1; if (m.transparent) s.tr = 1; if (m.blending !== THREE.NormalBlending) s.bl = m.blending; if (m.alphaTest > 0) s.at = 1; if (!m.toneMapped) s.tm = 0; if (!m.fog) s.fog = 0;
    if (s.t === "p" && !m.sizeAttenuation) s.sa = 0; if (o.isSkinnedMesh) s.skin = 1; if (o.isInstancedMesh) s.inst = o.instanceColor ? 2 : 1;
    return s;
}
/** Is this shader made for a mesh drawn like that one? (scripts/worldkit.js: a material shared by single and instanced things has one for each) */
export function fits(key, o) { const k = key.split(","), i = k.indexOf("highp"), a = +k[i + 48], b = +k[i + 49]; return i < 0 || (!!(a & 2) === !!o.isInstancedMesh && !!(a & 4) === !!(o.isInstancedMesh && o.instanceColor) && !!(b & 32) === !!o.isSkinnedMesh); }
let dot = null;
/** A mesh nobody sees that asks for that shader. */
export function twin(s) {
    if (!dot) { dot = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); dot.needsUpdate = true; keep(dot, "roomkit"); }
    const K = { s: THREE.MeshStandardMaterial, l: THREE.MeshLambertMaterial, p: THREE.PointsMaterial, n: THREE.LineBasicMaterial }[s.t] || THREE.MeshBasicMaterial, m = s.patch === "homesCrowd5" ? crowdMaterial().clone() : new K();
    if (s.patch === "homesCrowd5") { m.onBeforeCompile = crowdMaterial().onBeforeCompile; m.customProgramCacheKey = crowdMaterial().customProgramCacheKey; }      // (clone() leaves the patch behind)
    if (s.sa === 0) m.sizeAttenuation = false;
    m.side = s.side; m.vertexColors = !!s.vc; m.transparent = !!s.tr; if (s.bl != null) m.blending = s.bl; if (s.at) m.alphaTest = 0.5;
    if (s.tm === 0) m.toneMapped = false; if (s.fog === 0) m.fog = false; if (s.flat) m.flatShading = true;
    for (const k of s.maps || []) m[k] = dot;
    if (s.ground) shade(m); if (s.npc) npcPatch(m); if (s.patch === "readBoth") readBoth(m);
    const g = new THREE.BufferGeometry(), at = (n, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(3 * k), k));
    at("position", 3); at("normal", 3); at("uv", 2); if (s.uv1) at("uv1", 2); if (s.color) at("color", s.color); if (s.tan) at("tangent", 4);
    let o;
    if (s.skin) {
        g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint16Array(12), 4)); at("skinWeight", 4);
        o = new THREE.SkinnedMesh(g, m); const b = new THREE.Bone(); o.add(b); o.bind(new THREE.Skeleton([b]));
    } else if (s.inst) { o = new THREE.InstancedMesh(g, m, 1); if (s.inst === 2) o.setColorAt(0, m.color); }
    else if (s.t === "p") o = new THREE.Points(g, m); else if (s.t === "n") o = new THREE.Line(g, m);
    else o = new THREE.Mesh(g, m);
    o.receiveShadow = true; o.frustumCulled = false;
    return o;
}
let set = null, t0 = null, LIST = KITLIST, spots = 0, day = null;
const list = [], MORE = [], ASKED = new Set();
export function kitSet() {
    if (!set && day) { set = makeSet({ light: "day", sky: day.sky, fog: day.fog, room: false }); set.scene.userData.warm = false; }
    if (!set) { set = makeSet({ light: "indoor", room: true }); set.scene.userData.warm = false; pad(set.scene); for (let k = 0; k < spots; k++) set.scene.add(new THREE.SpotLight("#000000", 0, 1)); }
    return set;
}
const NONE = [];
/** A room with lights of its own (Schmaltz: two spots; the beach: `day` { sky, fog }, out in the open) has shaders of its own: asked for on the way there, when its `warm` is called. */
export function kitMore(name, { spots: n = 0, day: open = null, specs }) { if (!KIT.on || ASKED.has(name)) return; ASKED.add(name); MORE.push({ spots: n, day: open, specs }); KIT.done = false; }
/** Ask for one. → its mesh */
export function ask(s) {
    const S = kitSet(), r = ctx.renderer, o = typeof s === "function" ? s() : twin(s), was = r.getRenderTarget(), root = { traverse(cb) { cb(o); }, traverseVisible() { } };
    r.setRenderTarget(ctx.drawTarget ? ctx.drawTarget() : null);
    try { r.compile(root, S.camera, S.scene); } finally { r.setRenderTarget(was); }
    list.push(o); KIT.made++;
    return o;
}
/** …and drawn once, where nobody sees it (one pixel of a picture that is about to be drawn over): a graphics driver finishes a shader at its
 *  first draw, and behind the door that was what the street's picture stood still for, 1–2 s here. */
function draw(o) {
    const S = kitSet(), r = ctx.renderer, tg = ctx.drawTarget ? ctx.drawTarget() : null, was = r.getRenderTarget(), sm = r.shadowMap, a = sm.autoUpdate, u = sm.needsUpdate, st = r.getScissorTest();
    S.scene.add(o);
    if (tg) { tg.scissorTest = true; tg.scissor.set(0, 0, 1, 1); } else { r.getScissor(SC); r.setScissorTest(true); r.setScissor(0, 0, 1, 1); }
    try { sm.autoUpdate = sm.needsUpdate = false; r.setRenderTarget(tg); r.render(S.scene, S.camera); }
    finally {
        sm.autoUpdate = a; sm.needsUpdate = u; if (tg) { tg.scissorTest = false; tg.scissor.set(0, 0, tg.width, tg.height); }
        r.setRenderTarget(was); if (!tg) { r.setScissor(SC); r.setScissorTest(st); } o.removeFromParent();
    }
}
const SC = new THREE.Vector4();
/** Nobody would see a frame that takes longer: the title's menu, ❚❚ or a conversation, or she has stood still for a while. */
const _c = new THREE.Vector3(1e9, 0, 0); let still = 0;
function calm() {
    const c = (ctx.view && ctx.view.camera) || ctx.camera; still = c.position.distanceToSquared(_c) < 1e-4 ? still + 1 : 0; _c.copy(c.position);
    return ctx.state === "title" || ctx.paused || ctx.dialogOpen || still > 45;
}
/** Every frame: one step every few frames, a few seconds after the start; the drawing only when nobody would see a long frame. (The compiled ones stay: core/kept.js.) */
function kitTick() {
    if (KIT.done || !KIT.on || !ctx.renderer || ctx.skipping || ctx.state === "interior" || (TC.on && Q !== "1")) return;
    const quiet = calm();
    if (t0 == null) t0 = ctx.frames;
    if (ctx.frames - t0 < KIT.after * 60 || ctx.frames % KIT.every) return;
    if (KIT.at < LIST.length) { try { ask(LIST[KIT.at]); } catch (e) { console.warn("[roomkit]", e); } KIT.at++; return; }
    if (KIT.linked < list.length) {
        if (!quiet && !KIT.now) return;
        const o = list[KIT.linked], q = ctx.renderer.properties.get(o.material).programs, p = q && [...q.values()][0];
        if (p) { if (!p.isReady()) return; const t = performance.now(); p.getUniforms(); p.getAttributes(); try { draw(o); } catch (e) { console.warn("[roomkit]", e); } KIT.ms = Math.max(KIT.ms, performance.now() - t); }
        KIT.linked++; return;
    }
    for (const o of list) { o.geometry.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); }      // (a skeleton has a small texture of its own)
    list.length = 0; if (set) set.dispose(); set = null;
    const M = MORE.shift(); if (M) { LIST = M.specs; spots = M.spots; day = M.day; KIT.at = KIT.linked = 0; } else { LIST = NONE; KIT.done = true; }
}
hook("prerender", kitTick);
hook("prerenderView", kitTick);
