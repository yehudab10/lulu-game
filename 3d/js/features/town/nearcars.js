// features/town — the PARKED CARS UP CLOSE (ci/worldlook, 2026-12-05). Every kerb car is baked into the merged clusters
// as its FAR build (lib_car.build_parked_far: ≈ 130–170 triangles, the improved fleet's shape coarsely); the ones near
// the camera get the NEAR build drawn over them (lib_car.build_parked: ≈ 740 triangles — a lofted body, cut arches, round
// tyres + hubs, glass, lights, bumpers). The far build stands inside the near one, so where both are drawn only the near
// one is seen — and nothing about the merge changes.
//   • ONE InstancedMesh per near model (2 draw calls in all), refilled from T.pcars a frame at a time: the cars within
//     NEAR_CAR.d metres of the camera and not behind it, none that's lifted out (parked.js: bumped / walked up to — a
//     real model then) or gone. Each instance's paint is its instance colour, applied to the Paint parts only.
//   • No extra build work and no extra memory per town: the near geometry is made once per model.
//   • LOW never draws it (the far build is LOW's look); `?parkednear=0` turns it off everywhere.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { partsOf } from "./kit.js";
import { NEAR_OF, NEAR_CAR } from "./build.js";
import { toLocal } from "./plan.js";

const CAP = 48;                       // (instances per model: the most near cars a view holds is ~25)
const GEO = new Map();                // near key → its one geometry (position, normal, color, paint)
let MAT = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();
const _l = {}, _f = {}, _fw = new THREE.Vector3();

/** The near model as one geometry: every part in the model's frame, its material colour in the vertex colours (the Paint
 *  parts white + paint = 1, so the instance colour tints only them). */
function geoOf(key) {
    if (GEO.has(key)) return GEO.get(key);
    const tpl = models[key];
    if (!tpl) return null;
    const list = [];
    for (const p of partsOf(tpl)) {
        const g = new THREE.BufferGeometry(), src = p.g.index ? p.g.toNonIndexed() : p.g, n = src.attributes.position.count;
        g.setAttribute("position", src.attributes.position.clone());
        g.setAttribute("normal", src.attributes.normal ? src.attributes.normal.clone() : new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        g.applyMatrix4(p.local);
        const paint = p.name === "Paint", C = new Float32Array(n * 3), K = new Float32Array(n);
        _c.copy(paint ? new THREE.Color(1, 1, 1) : p.mat.color);
        for (let i = 0; i < n; i++) { C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b; K[i] = paint ? 1 : 0; }
        g.setAttribute("color", new THREE.BufferAttribute(C, 3));
        g.setAttribute("paint", new THREE.BufferAttribute(K, 1));
        list.push(g);
    }
    const out = list.length ? mergeGeometries(list, false) : null;
    for (const g of list) g.dispose();
    GEO.set(key, out);
    return out;
}
function material() {
    if (MAT) return MAT;
    // (the merged clusters' own look: matte vertex colours — kit.js › lookMaterials().solid — plus the paint tint)
    MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
    MAT.onBeforeCompile = sh => {
        sh.vertexShader = "attribute float paint;\n" + sh.vertexShader.replace("vColor.xyz *= instanceColor.xyz;", "vColor.xyz = mix( vColor.xyz, vColor.xyz * instanceColor.xyz, paint );");
    };
    MAT.customProgramCacheKey = () => "town-nearcars";
    return MAT;
}

const frameNo = () => (ctx.renderer && ctx.renderer.info ? ctx.renderer.info.render.frame : 0);
const tierOk = () => NEAR_CAR.on && !(ctx.gfx && ctx.gfx.tier === "low");

/** Make the town's near-car meshes (once per town build; T.root holds them, so they go when the town goes). */
export function setupNearCars(T) {
    if (T.nearCars) return;                       // (a town standing by the road is entered again: its meshes are there)
    if (!tierOk() || !T.pcars || !T.pcars.length) return;
    const N = { by: {}, n: 0, f: 0 };
    const keys = new Set(T.pcars.map(pc => NEAR_OF[pc.key]).filter(Boolean));
    const by = N.by;
    for (const k of keys) {
        const g = geoOf(k);
        if (!g) continue;
        const mesh = new THREE.InstancedMesh(g, material(), CAP);
        mesh.count = 0;
        mesh.frustumCulled = false;            // (refilled every frame with only what's near and ahead)
        // (no shadow of its own — the soft patch under every parked car does that: a shadow pass of the near cars cost ~7k
        //  triangles a frame, over the town's budget at night — measured, nightlife.js)
        mesh.castShadow = false; mesh.receiveShadow = true;
        mesh.name = "town:nearcars:" + k;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.setColorAt(0, _c.set(1, 1, 1));
        mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
        // (not ticked lately — she left the town, it stands by the road behind her: nothing near to draw)
        // (counted in drawn frames, not wall time: a slow frame, or a picture drawn on demand, isn't "left the town")
        mesh.onBeforeRender = () => { if (frameNo() - N.f > 20) mesh.count = 0; };
        T.root.add(mesh);
        by[k] = mesh;
    }
    T.nearCars = N;
}

/** Each frame: the cars within NEAR_CAR.d of the camera, not behind it, into their model's instances. */
export function tickNearCars(T) {
    const N = T && T.nearCars;
    if (!N) return;
    const on = tierOk();
    for (const k in N.by) N.by[k].count = 0;
    if (!on) return;
    N.f = frameNo();
    const cam = ctx.camera;
    toLocal(cam.position.x, cam.position.z, _l);
    cam.getWorldDirection(_fw);
    toLocal(cam.position.x + _fw.x, cam.position.z + _fw.z, _f);
    const fx = _f.x - _l.x, fz = _f.z - _l.z, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl;
    const R = NEAR_CAR.d, R2 = R * R;
    let n = 0;
    for (const pc of T.pcars) {
        if (pc.gone || pc.live) continue;
        const dx = pc.x - _l.x, dz = pc.z - _l.z, d2 = dx * dx + dz * dz;
        if (d2 > R2) continue;
        if (d2 > 64 && dx * ux + dz * uz < -7) continue;     // (wholly behind the camera — a car alongside it still shows its front half)
        const mesh = N.by[NEAR_OF[pc.key]];
        if (!mesh || mesh.count >= CAP) continue;
        const i = mesh.count++;
        _q.setFromAxisAngle(_y, pc.rot);
        mesh.setMatrixAt(i, _m.compose(_p.set(pc.x, 0, pc.z), _q, _s));
        mesh.setColorAt(i, pc.paintC || (pc.paintC = new THREE.Color(pc.paint || "#C3C8CE")));
        n++;
    }
    for (const k in N.by) { const m = N.by[k]; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
    N.n = n;
}
