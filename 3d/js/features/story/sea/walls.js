// features/story/sea/walls.js — BETWEEN THE WALLS, and on under the water: the place of the scenes `walls` and `vault`. The measures: way.js; the water: swell.js, flow.js, mist.js; the ground: wet.js; the people: folk.js.
import * as THREE from "three";
import { loadCrowd } from "../look/crowd.js";
import { U } from "../look/light.js";
import { noiseTile, sheet, W } from "./glass.js";
import { at, back, heading, solids, spot, toFire, HALF, HIGH, FROM, UNDER, TO, NEXT } from "./way.js";
import { rows, walkers, beside, longShadows, makeThru } from "./folk.js";
import { makeFlow, F } from "./flow.js";
import { makeWalls } from "./swell.js";
import { makeBehind } from "./behind.js";
import { makeWet, makeTwin, NETS } from "./wet.js";
import { makeMist } from "./mist.js";
export const AT = new URL("../../../../assets/story/people/", import.meta.url).href, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** what each level pays for */
export const LEVEL = { low: { steps: 2, ahead: 40, over: 42, thru: .6 }, medium: { steps: 3, ahead: 64, over: 56, thru: .6 }, high: { steps: 4, ahead: 80, over: 64, thru: .6 } };
export const HEIGHTS = [0, .6, 2, 4, 7, 12, 20, 34, 60, 110, 180, HIGH];
/** the open part of the way (swell.js, wet.js, mist.js) */
const SEA = { low: { step: .66, rows: 42, cells: 32, mist: { drops: 420, veils: 60, splash: 80 } }, medium: { step: .40, rows: 72, cells: 64, mist: { drops: 1500, veils: 130, splash: 260 } }, high: { step: .30, rows: 96, cells: 64, mist: { drops: 2400, veils: 170, splash: 360 } } };
/** the light that runs over the sand runs over the people too: their far light is broken by the same nets */
const netted = m => { if (!m || m.userData.netted || !m.fragmentShader || m.uniforms.uFoam || !/keyShade\(vW/.test(m.fragmentShader)) return; m.userData.netted = true; m.uniforms.uNet = F.uNet; m.uniforms.uNetOn = F.uNetOn; m.fragmentShader = m.fragmentShader.replace(/keyShade\(vW/g, "keyNet(vW").replace(/void main\(\)/, `uniform sampler2D uNet; uniform float uNetOn; ${NETS} float keyNet(vec3 w, vec3 n) { float k = keyShade(w, n); return uNetOn > .5 ? k * (.40 + 1.05 * nets(w)) : k; }\nvoid main()`); m.needsUpdate = true; };
/** one wall: g = 1 the outer one, -1 the inner one */
export const wall = (g, s0, s1, hs = HEIGHTS) => { const L = []; for (let s = s0; s < s1 + .01; s += 3) { const a = heading(s), n = [-g * Math.cos(a), 0, g * Math.sin(a)], t = [Math.sin(a), 0, Math.cos(a)], [x, z] = at(s, g * HALF); L.push(hs.map(h => ({ p: [x, h, z], n, t, way: [s, h, 1] }))); } return sheet(L); };
export function* walls({ piece }, tier) { const low = tier === "low";
    const T = LEVEL[tier], root = piece.root, tile = noiseTile(); W.uN.value = tile; yield; const defines = low ? {} : { SHADOWED: 1 };
    const Q = SEA[tier], sea = makeWalls({ step: Q.step, rows: Q.rows, defines }), mist = makeMist(Q.mist), behind = makeBehind(low ? { cols: 30, rows: 12 } : { cols: 64, rows: 22 }); const twin = makeTwin(low ? .4 : tier === "high" ? .75 : .5); let flow = null, wet = null, bad = null; root.add(sea.group, behind.group, mist.mesh); makeWet({ from: FROM, to: TO + 60, defines }).then(w => { wet = w; }, e => { bad = e; }); while (!wet && !bad) yield; if (bad) throw bad; root.add(wet.mesh); yield;
    // the people: two crowds of the same file
    let ours = null, theirs = null, err = null; Promise.all([loadCrowd(AT + "crowd_egypt.crowd", { max: T.ahead, defines: { ...defines, FOLDS: 1 }, shadow: false }), loadCrowd(AT + "crowd_egypt.crowd", { max: T.over, defines: { FOLDS: 1 }, shadow: false })]).then(r => { [ours, theirs] = r; }, e => { err = e; }); while (!theirs && !err) yield; if (err) throw err;
    const A = walkers(ours, [...rows(Math.round(T.ahead * .86), { s0: 9, s1: 75, u0: -4.4, u1: .6, seed: 3 }), ...rows(Math.round(T.ahead * .14), { s0: -30, s1: -8, u0: -4, u1: 4, seed: 8 })]), B = walkers(theirs, [...rows(Math.round(T.over * .56), { s0: 8, s1: 56, u0: .8, u1: 4.2, seed: 5 }).map(p => ({ ...p, u: p.u - HALF })), ...rows(Math.round(T.over * .16), { s0: -10, s1: 60, u0: 1, u1: 4, seed: 6 }).map(p => ({ ...p, u: -2 * NEXT + HALF - p.u }))], { base: NEXT, close: 1, spanBack: 14, spanAhead: 46 }), along = beside(theirs, { base: NEXT, beasts: 3 });
    /* (light from behind makes a coarse face glow like a coal) */ for (const c of [ours, theirs]) c.mesh.material.uniforms.uSkinRim.value = .06, c.mesh.material.uniforms.uFaces.value = c === theirs ? 1.9 : 1.35; const thru = makeThru(T.thru), shade = longShadows(T.ahead + 8); thru.scene.add(theirs.obj, along.herd.obj); root.add(ours.obj, shade.obj); let t = 0, pace = 0;
    const spots = { start: spot(0, .6), under: spot(UNDER - 6, 0), mouth: spot(UNDER - 14, 1), in: spot(UNDER + 16, 0), end: spot(TO - 60, 0), noa: spot(-.2, 1.7), grandpa: spot(2.2, -1.6), uri: spot(7.5, 3.6, 60), hand: spot(38, 5.6, 90) };
    const here = { at: (w, to) => { const [s, u] = back(w.x, w.z), [q, k] = [.55, .35]; for (let i = 0; i < 6; i++) to[i].set(q, k, 0, 0); return to; } }, OUT = Array.from({ length: 6 }, () => new THREE.Vector4()), P = { at: w => here.at(w, OUT) };
    const own = { place: P, thru, A, B, along, /** before each picture */ sync(r, cam, G, dt) {
        if (!flow) flow = makeFlow(r, { cells: Q.cells, net: low ? 256 : 384 }); F.uNetOn.value = 1; flow.draw(U.uTime.value + dt); root.parent.traverse(o => { if (o.isMesh) netted(o.material); }); { const e = cam.matrixWorld.elements, [cs] = back(cam.position.x, cam.position.z), a = heading(cs), fore = -(e[8] * Math.sin(a) + e[10] * Math.cos(a)) > -.15; sea.sync(cs, fore); behind.sync(cs); behind.group.visible = cs < UNDER + 4; mist.sync(fore); mist.mesh.visible = cs < UNDER + 4; }
        const h = G.her, [s] = back(h.x, h.z), in_ = Math.max(0, Math.min(1, (s - UNDER + 2) / 8)); toFire(s, U.uKeyDir.value, .4 + 1.5 * in_, .7 - .5 * in_); U.uGlowDir.value.copy(U.uKeyDir.value); W.uCamS.value = back(cam.position.x, cam.position.z)[0];
        ours.update(dt, P); theirs.update(dt, P); shade.begin(); for (const p of A.list) shade.put(p.F.x, 0, p.F.z, ours.about(p.kind).hip * .0188 * p.F.size, p.s, .8, Math.sin(p.F.ph * 6.283)); if (low) for (const f of [G.her, ...G.folk.values()]) if (f.p.obj.visible) shade.put(f.x, f.y, f.z, f.p.actor ? f.p.actor.k * 1.66 : 1.6, back(f.x, f.z)[0], .85); shade.end();
        thru.scene.updateMatrixWorld(); cam.updateMatrixWorld(); thru.draw(r, cam); W.uThru.value = thru.texture; W.uThruOn.value = 1; if (twin) { const scene = root.parent; scene.updateMatrixWorld(); twin.draw(r, scene, cam, [sea.group, behind.group, mist.mesh, wet.mesh, shade.obj, ...scene.children.filter(o => o.isMesh || o.isPoints), ours.obj.children[1], ...(low ? scene.children.filter(o => o.isGroup && o !== root) : [])]); }
    }, dispose() { F.uNetOn.value = 0; if (flow) flow.dispose(); sea.dispose(); behind.dispose(); mist.dispose(); wet.dispose(); if (twin) twin.dispose(); W.uThruOn.value = 0; W.uThru.value = null; ours.dispose(); theirs.dispose(); along.herd.dispose(); shade.dispose(); thru.dispose(); tile.dispose(); } }; root.userData.sea = own;
    return { spots, solids: solids(-34, TO - 20), sight: [.12, 700], skyward: [{ in: [-400, -200, 200, 400], up: 1.25, draw: .36 }], update(dt, G) { own.G = G; t += dt; const [s, u] = back(G.her.x, G.her.z); A.step(dt, s, t, u); B.step(dt, s, t); pace += ((s - (own.s0 ?? s)) / Math.max(dt, .001) - pace) * Math.min(1, dt * 6); own.s0 = s; along.step(dt, t, s, u, pace); /* (for sound, like rise.js) */ const in_ = Math.max(0, Math.min(1, (s - UNDER + 2) / 8)); G.sea = { phase: in_ > .5 ? "vault" : "walls", how: in_, along: s, across: u, pace, came: along.came }; }, dispose: own.dispose };
}
