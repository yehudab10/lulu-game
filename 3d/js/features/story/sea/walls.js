// features/story/sea/walls.js — BETWEEN THE WALLS, and on under the water: the place of the scenes `walls` and `vault`. The measures: way.js; the water: glass.js; the people: folk.js.
import * as THREE from "three";
import { loadCrowd } from "../look/crowd.js";
import { U } from "../look/light.js";
import { glassMaterial, floorMaterial, noiseTile, sheet, W } from "./glass.js";
import { at, back, heading, solids, spot, toFire, HALF, HIGH, FROM, UNDER, TO, CROWN, SPRING, NEXT, WATER, thin } from "./way.js";
import { rows, walkers, longShadows, makeThru } from "./folk.js";
const AT = new URL("../../../../assets/story/people/", import.meta.url).href, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** what each level pays for */
export const LEVEL = { low: { steps: 2, ahead: 40, over: 42, thru: .6 }, medium: { steps: 4, ahead: 64, over: 56, thru: .6 }, high: { steps: 6, ahead: 80, over: 64, thru: .6 } };
const HEIGHTS = [0, .6, 2, 4, 7, 12, 20, 34, 60, 110, 180, HIGH];
/** one wall: g = 1 the outer one, -1 the inner one */
const wall = (g, s0, s1, hs = HEIGHTS) => { const L = []; for (let s = s0; s < s1 + .01; s += 3) { const a = heading(s), n = [-g * Math.cos(a), 0, g * Math.sin(a)], t = [Math.sin(a), 0, Math.cos(a)], [x, z] = at(s, g * HALF); L.push(hs.map(h => ({ p: [x, h, z], n, t, way: [s, h, g * HALF] }))); } return sheet(L); };
/** the section of the vault: up one side, over, down the other. → [u, h, arc length from the ground] */
const ARCH = (() => { const L = [], n = 22; let q = 0, last = null; const put = (u, h) => { if (last) q += Math.hypot(u - last[0], h - last[1]); L.push([u, h, q]); last = [u, h]; }; put(-HALF, 0); put(-HALF, 1); put(-HALF, SPRING * .7); for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); put(Math.cos(a) * HALF, SPRING + Math.sin(a) * (CROWN - SPRING)); } put(HALF, SPRING * .7); put(HALF, 1); put(HALF, 0); return L; })();
export function* walls({ piece, low }, tier) {
    const T = LEVEL[tier], root = piece.root, tile = noiseTile(); W.uN.value = tile; yield; const defines = low ? {} : { SHADOWED: 1 }, geos = [], mats = [];
    const water = glassMaterial({ steps: T.steps, defines }), ground = floorMaterial({ defines: { ...defines, VAULT: 1 } }); mats.push(water, ground); const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.userData.noShadow = true; geos.push(g); root.add(o); return o; };
    mesh(wall(1, FROM, UNDER), water, "outer"); mesh(wall(-1, FROM, UNDER), water, "inner"); yield;
    { const L = []; for (let s = FROM; s < TO; s += 4) { const a = heading(s), t = [Math.sin(a), 0, Math.cos(a)]; L.push([-HALF, -4, 0, 4, HALF].map(u => { const [x, z] = at(s, u); return { p: [x, 0, z], n: [0, 1, 0], t, way: [s, 0, u] }; })); } mesh(sheet(L), ground, "ground"); }
    // the people: two crowds of the same file
    let ours = null, theirs = null, err = null; Promise.all([loadCrowd(AT + "crowd_egypt.crowd", { max: T.ahead, defines: { ...defines, FOLDS: 1 }, shadow: false }), loadCrowd(AT + "crowd_egypt.crowd", { max: T.over, defines: { FOLDS: 1 }, shadow: false })]).then(r => { [ours, theirs] = r; }, e => { err = e; }); while (!theirs && !err) yield; if (err) throw err;
    /* those who have stopped, close to the glass, and look over */ const look = -Math.PI / 2, edge = s => -HALF - (WATER - thin(s)) + .42, STILL = [["girl", 14.6, .05, 1.42], ["woman", 15.5, .55], ["boy", 16.3, .1], ["oldman_cloth", 17.6, .7], ["youth_cloth", 12.9, .5], ["man_cloth", 19.2, .9], ["girl", 18.6, .35]].map(([kind, s, u, hands], i) => ({ kind, s, u: edge(s) + u, turn: look, hands, stays: true, v: 0, seed: 70 + i * 3.1 }));
    const A = walkers(ours, [...rows(Math.round(T.ahead * .86), { s0: 9, s1: 75, u0: -4.4, u1: .6, seed: 3 }), ...rows(Math.round(T.ahead * .14), { s0: -30, s1: -8, u0: -4, u1: 4, seed: 8 })]), B = walkers(theirs, [...STILL, ...rows(Math.round(T.over * .66 - 7), { s0: 4, s1: 56, u0: .5, u1: 3.4, seed: 5 }).map(p => ({ ...p, u: p.u - HALF })), ...rows(Math.round(T.over * .18), { s0: -10, s1: 60, u0: 1, u1: 4, seed: 6 }).map(p => ({ ...p, u: -2 * NEXT + HALF - p.u }))], { base: NEXT, close: 1, spanBack: 14, spanAhead: 46 });
    const thru = makeThru(T.thru), shade = longShadows(T.ahead + 8); thru.scene.add(theirs.obj); root.add(ours.obj, shade.obj); let t = 0;
    const spots = { start: spot(0, .6), under: spot(UNDER - 6, 0), mouth: spot(UNDER - 14, 1), in: spot(UNDER + 16, 0), end: spot(TO - 60, 0), noa: spot(-.2, 1.7), grandpa: spot(2.2, -1.6), uri: spot(7.5, 3.6, 60), hand: spot(38, 5.6, 90) };
    const here = { at: (w, to) => { const [s, u] = back(w.x, w.z), [q, k] = [.55, .35]; for (let i = 0; i < 6; i++) to[i].set(q, k, 0, 0); return to; } }, OUT = Array.from({ length: 6 }, () => new THREE.Vector4()), P = { at: w => here.at(w, OUT) };
    const own = { place: P, thru, A, B, water, ground, /** before each picture */ sync(r, cam, G, dt) {
        t += dt; const h = G.her, [s] = back(h.x, h.z); toFire(s, U.uKeyDir.value); U.uGlowDir.value.copy(U.uKeyDir.value); W.uCamS.value = back(cam.position.x, cam.position.z)[0]; A.step(dt, s, t); B.step(dt, s, t);
        ours.update(dt, P); theirs.update(dt, P); shade.begin(); for (const p of A.list) shade.put(p.F.x, 0, p.F.z, ours.about(p.kind).hip * .0188 * p.F.size, p.s, .8, Math.sin(p.F.ph * 6.283)); if (low) for (const f of [G.her, ...G.folk.values()]) if (f.p.obj.visible) shade.put(f.x, f.y, f.z, f.p.actor ? f.p.actor.k * 1.66 : 1.6, back(f.x, f.z)[0], .85); shade.end();
        thru.scene.updateMatrixWorld(); cam.updateMatrixWorld(); thru.draw(r, cam); W.uThru.value = thru.texture; W.uThruOn.value = 1;
    }, dispose() { W.uThruOn.value = 0; W.uThru.value = null; ours.dispose(); theirs.dispose(); shade.dispose(); thru.dispose(); geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); tile.dispose(); } }; root.userData.sea = own;
    return { spots, solids: solids(-34, TO - 20), sight: [.12, 700], skyward: [{ in: [-400, -200, 200, 400], up: 1.25, draw: .36 }], update(dt, G) { own.G = G; }, dispose: own.dispose };
}
