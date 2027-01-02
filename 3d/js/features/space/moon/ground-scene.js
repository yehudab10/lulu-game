// features/space/moon/ground-scene.js: 🌕 the ground in one piece: its shape, its light, the boulders, the prints, the dust, the shadows of whoever stands on it, and the black over it with Earth in it. No game in here (scripts/space/moon-ground.js shows it on a bare page).
//  Everything is in the ground's own metres (`obj`): 0,0,0 = where the ship stands, y up. Move or turn `obj` and all of it goes along: the way down shows this same ground from above. Up to about 200 m over it the end of it lies behind the horizon.
import * as THREE from "three";
import { newLight } from "../orbit/room.js";
import { point } from "../orbit/orbit.js";
import { GLOW, SKY } from "./ground-data.js";
import { formSteps } from "./ground-form.js";
import { TONE, boulders, dustSteps, hills, lightKit, mapsOn } from "./ground-look.js";
import { makePrints } from "./ground-prints.js";
import { makeDust } from "./ground-dust.js";

const LAYER = 9, SLOT = { her: 0, ship: 1, still: 2, live: 3 }, V3 = THREE.Vector3, M4 = THREE.Matrix4;
const _m = new M4(), _v = new V3(), _w = new V3(), _q = new THREE.Quaternion(), _x = new V3(), _y = new V3(), _z = new V3(), _b = new M4(), _box = new THREE.Box3(), _s = new THREE.Sphere(), _u2 = new THREE.Vector2(), _c = new V3(), _x2 = new V3(), _y2 = new V3(), _f = new THREE.Frustum();
/** Which side of Earth looks at her: lat, lon in the middle of it → the turn scene → Earth. `from` = the way from Earth to her, `up` = which way its north leans, both in scene axes */
function face(lat, lon, from, up, out) { _y.copy(from).normalize(); _x.copy(up).cross(_y).normalize(); _z.copy(_x).cross(_y); _m.makeBasis(_x, _y, _z).transpose(); point(lat, lon, _y); _x.set(0, 1, 0).cross(_y).normalize(); _z.copy(_x).cross(_y); _b.makeBasis(_x, _y, _z).multiply(_m); return out.setFromRotationMatrix(_b); }

/** → generator (orbit/steps.js › slow makes it a piece a frame). scene: where it goes (none: one of its own); prints: S.moon.prints; small: the same place for a small picture, ≤ 12 draws and 8 k triangles */
export function* scenery({ tier = "medium", scene = null, prints = "", small = false } = {}) {
    const fine = small ? "small" : tier, F = yield* formSteps({ tier, small }), n = small ? 128 : tier === "low" ? 256 : 512, dustMap = yield* dustSteps(n); yield; const kit = lightKit(fine), maps = mapsOn(kit, F, dustMap, n); yield; const obj = new THREE.Group(); obj.name = "Moon"; const land = hills(kit, fine); obj.add(land); yield; const rocks = yield* boulders(kit, F, fine); obj.add(rocks); yield;
    const P = makePrints(kit, F, prints, fine), D = makeDust(kit, F, fine); obj.add(P.obj, D.obj); if (!scene) { scene = new THREE.Scene(); scene.background = new THREE.Color("#000"); scene.name = "Moon_scene"; } scene.add(obj);
    // the light for people and things that are painted with orbit/room.js (paint(G.L), the suit): the same sun, no lamp, the lit ground from below
    const L = newLight(); L.uROpen.value = 1; L.uRSun.value.copy(kit.S); L.uRSunC.value.set(...TONE.sun).multiplyScalar(1.45); L.uRAmb.value.set(0.075, 0.085, 0.115); L.uREarth.value.set(0.42, 0.405, 0.38); L.uRLamp.value.set(0, 0, 0);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 400), flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, name: "mooncast" }), casts = [[], [], [], []], dirty = [true, true, true, true], turn = { lon: -58, t: 0 }, rot = new THREE.Quaternion(), st = { sunK: 1, eye: new V3(), cast: { calls: 0, tris: 0 } }; cam.layers.set(LAYER); cam.matrixAutoUpdate = cam.matrixWorldAutoUpdate = false; kit.own.push(flat); let ship = null;
    /** The four squares of the shadow map: her and what moves every frame, the rest only when something has changed */
    function shadows(rd) {
        const T = kit.u.uTile.value, want = casts.map((l, i) => l.length > 0 && (dirty[i] || i === 0 || i === 3)); casts.forEach((l, i) => { if (!l.length) T[i].w = 0; }); if (!want.some(Boolean)) return;
        let root = obj; while (root.parent) root = root.parent; const rt = kit.rt, h = kit.px / 2, was = rd.getRenderTarget(), auto = rd.autoClear, bg = root.background, ov = root.overrideMaterial, sm = rd.shadowMap.autoUpdate, info = rd.info.autoReset, R0 = rd.info.render, n0 = R0.calls, t0 = R0.triangles; rd.autoClear = false; rd.shadowMap.autoUpdate = false; rd.info.autoReset = false; root.background = null; root.overrideMaterial = flat;
        try { for (let i = 0; i < 4; i++) {
            if (!want[i]) continue; dirty[i] = false; let r = 0; _box.makeEmpty();
            if (i === 0) { const c = casts[0][0]; c.o.updateWorldMatrix(true, false); _s.center.set(0, 0.92, 0).applyMatrix4(c.o.matrixWorld); r = c.r || 1.45; } else { for (const c of casts[i]) if (c.o.visible) { c.o.updateWorldMatrix(true, true); _box.expandByObject(c.o); } if (_box.isEmpty()) { T[i].w = 0; continue; } _box.getBoundingSphere(_s); r = _s.radius * 1.03; } obj.worldToLocal(_s.center);
            T[i].set(_s.center.dot(kit.R), _s.center.dot(kit.U), r, 1); cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.updateProjectionMatrix(); _v.copy(kit.R).multiplyScalar(T[i].x).addScaledVector(kit.U, T[i].y).addScaledVector(kit.S, 200); _q.setFromRotationMatrix(_b.makeBasis(kit.R, kit.U, kit.S)); cam.matrix.compose(_v, _q, _w.set(1, 1, 1)); cam.matrixWorld.multiplyMatrices(obj.matrixWorld, cam.matrix); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
            rt.viewport.set((i % 2) * h, (i >> 1) * h, h, h); rt.scissor.copy(rt.viewport); rt.scissorTest = true; rd.setRenderTarget(rt); rd.clear(true, true, false); const off = []; casts.forEach((l, k) => { if (k !== i) for (const c of l) if (c.o.visible && !(i === 0 && c.o.userData.nearHer)) { c.o.visible = false; off.push(c.o); } }); rd.render(root, cam); for (const o of off) o.visible = true; } }
        finally { st.cast.calls = R0.calls - n0; st.cast.tris = R0.triangles - t0; R0.calls = n0; R0.triangles = t0; rd.setRenderTarget(was); rd.autoClear = auto; rd.shadowMap.autoUpdate = sm; rd.info.autoReset = info; root.background = bg; root.overrideMaterial = ov; }
    }
    // (what doesn't show in a shadow isn't drawn into it: glass, her everyday clothes under the suit; on LOW the small pieces of her and the box on her back)
    const size = m => { const g = m.geometry; return g ? (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3 : 0; }, mark = (o, her = false) => { const few = her && tier === "low"; let bones = false; if (few) o.traverse(m => { bones = bones || !!m.isSkinnedMesh; }); o.traverse(m => { if (!m.isMesh) return; if (m.name === "LookShadow" || (m.material && m.material.transparent) || (few && (size(m) < 900 || (bones && !m.isSkinnedMesh)))) m.layers.disable(LAYER); else m.layers.enable(LAYER); }); };
    // on LOW the game puts a soft dark spot under everybody's feet (core/feet.js), in the air and on a slope too. Whoever has a real shadow doesn't need one
    const blob = on => { if (on === !st.noBlob) return; const f = scene.children.find(c => c.name === "feetShades"); if (!f) return; if (on) f.layers.enable(0); else f.layers.disable(0); st.noBlob = !on; };
    // the bubble round her head (orbit/suit.js): glass that can be seen, for as long as she is out here
    const glass = o => { if (!o) { if (st.bubble) st.bubble.value = 0; st.bubble = null; return; } o.traverse(m => { const u = m.isMesh && m.material.name === "bubble" && m.material.uniforms.uGlass; if (u) { u.value = 1; st.bubble = u; } }); };
    const G = {
        scene, obj, form: F, kit, L, maps, prints: P, grains: D, tier, st, sky: SKY, turn, h: F.h, n: F.slope, lit: F.lit, near: F.near, ship: null,
        /** Dust from under a boot (dir = { x, z }), or a ring of it (dir = null); k = how hard, 0.1 a step … 1 down from the top */
        dust: (x, z, k = 0.3, dir = null) => D.kick(x, z, k, dir),
        /** The Kneidel stands here now (its place and turn are its owner's, who puts it into `obj`): it throws its shadow, and nobody walks through it. null = it isn't there */
        pod(o) { if (ship) G.cast(ship, false); ship = G.ship = o || null; if (o) G.cast(o, "ship"); },
        /** Something throws a shadow: slot "still" (it lies there; say G.changed() when it doesn't any more) or "live" (it moves: other people, a chicken). false = no more */
        cast(o, slot = "still", r = 0) { if (!o) return; for (let i = 0; i < 4; i++) { const k = casts[i].findIndex(c => c.o === o); if (k >= 0) { casts[i].splice(k, 1); dirty[i] = true; } } if (slot === false) { if (!casts[0].length) { blob(true); glass(null); } return; } const i = SLOT[slot] ?? 2; mark(o, i === 0); if (i === 0) casts[0].length = 0; casts[i].push({ o, r }); dirty[i] = true; },
        /** What glows (HIGH; core/post.js reads it from the scene it draws). 0 = the ride's own soft glow … 1 = no air: only lamps, glints and the sun itself, every edge hard. begin() 1, end() 0; the flight blends it on the way down and up */
        glow(u) { const a = GLOW.ride, b = GLOW.moon, k = Math.max(0, Math.min(1, u)), D = scene.userData; st.glow = k; if (!k) { delete D.bloom; return; } const o = D.bloom || (D.bloom = {}); for (const q in a) o[q] = a[q] + (b[q] - a[q]) * k; },
        changed() { dirty.fill(true); casts.forEach((l, i) => { for (const c of l) mark(c.o, i === 0); }); },
        /** Every frame, when the camera stands where it will. earth = orbit/earth.js' (one draw), sky = orbit/sky.js'; either may be missing (then it isn't touched). dt also moves the dust */
        look({ camera, dt = 0, earth = null, sky = null, renderer = null }) {
            camera.updateMatrixWorld(); obj.updateWorldMatrix(true, false); _m.copy(obj.matrixWorld).invert(); st.eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(_m); const e = st.eye, u = kit.u; u.uEye.value.copy(e); u.uC.value.set(e.x, e.z); L.uVR.value.multiplyMatrices(_m, camera.matrixWorld); land.userData.see(camera, L.uVR.value, e, F); _f.setFromProjectionMatrix(_b.multiplyMatrices(camera.projectionMatrix, _b.copy(L.uVR.value).invert())); rocks.userData.see(_f, e); if (casts[0].length) { blob(false); if (st.bubble) st.bubble.value = 1; else glass(casts[0][0].o); }
            D.step(dt, renderer ? renderer.getDrawingBufferSize(_u2).y : 800); if (renderer) shadows(renderer); turn.t += dt; turn.lon -= dt * 0.30; obj.getWorldQuaternion(_q); const sun = _w.copy(kit.S).applyQuaternion(_q), seen = F.lit(e.x, Math.max(e.y, F.h(e.x, e.z) + 0.1), e.z); st.sunK += (seen - st.sunK) * (dt ? Math.min(1, dt * 14) : 1);
            if (sky) { sky.set({ camera, sun, day: 0.62, sunK: 0.72 * st.sunK, sunC: _c.set(1, 0.98, 0.95), disc: st.sunK, px: renderer ? renderer.getPixelRatio() : 1 }); sky.moon.visible = false; }
            if (earth) { G.earthSide(_q, turn.lon, rot); _v.copy(u.uEarthD.value).applyQuaternion(_q).multiplyScalar(-SKY.earth.dist); earth.obj.visible = true; earth.set(camera, { pos: _v, rot, sun, t: turn.t }); earth.U.uTurn.value = 3.84 + turn.t * 0.0006; }
        },
        /** The turn scene → Earth when so much of it (lon) looks at her. q = how `obj` is turned. (The way there ends with this very Earth: SKY.earth.) */
        earthSide(q, lon, out) { _x2.copy(kit.u.uEarthD.value).applyQuaternion(q).negate(); _y2.set(-0.36, 0.93, 0.05).applyQuaternion(q); return face(16, lon, _x2, _y2, out); },
        dispose() { obj.removeFromParent(); G.glow(0); blob(true); glass(null); kit.dispose(); for (const l of casts) l.length = 0; },
    }; return G;
}
