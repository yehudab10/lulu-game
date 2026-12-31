// features/athome/rustcar.js — THE RUSTY LITTLE CAR (season 2, 4.2: 6:40): the road's own sedan in its full build, short and faded, rust from the bottom up, one door from another car, and one can see who's in it.
//     await ready();  const R = rusty();  R.obj along +z, on the ground · R.roll += meters · R.steer · R.door 0 … 1 (the driver's) · R.tick() once a picture · R.dispose()
import * as THREE from "three";
import { models, ensureModels } from "../../models.js";
export const KEY = "sedan__full", SIZE = [0.82, 0.92, 0.74], SEAT = { x: 0.30, z: -0.20, y: 0.50 };
export const ready = () => ensureModels([KEY]);
/** faded paint, and rust where the water stands: low down, round the wheels, along the edges */
function worn(color) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRu = position;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRu;").replace("#include <color_fragment>", "#include <color_fragment>\n{ vec3 q = vRu * vec3(3.1, 4.3, 2.7); float n = sin(q.x * 2.3 + sin(q.z * 1.7) * 1.9) * sin(q.z * 2.9 + sin(q.y * 2.1) * 1.3) + 0.5 * sin(q.x * 7.1 + q.y * 5.3) * sin(q.z * 8.3 - q.y * 3.7); float f = sin(q.x * 13.0 + q.z * 9.0) * sin(q.z * 17.0 - q.y * 11.0) * 0.16; float k = smoothstep(0.02, 0.20, n * 0.20 + f + 0.20 - (vRu.y - 0.30) * 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.24, 0.115, 0.055), vec3(0.15, 0.065, 0.035), smoothstep(-0.2, 0.7, n)), k); }"); }; m.customProgramCacheKey = () => "rust"; return m;
}
export function rusty() {
    const obj = new THREE.Group(), g = models[KEY].clone(true), own = [], N = {}; obj.name = "RustyCar"; g.scale.set(...SIZE); obj.add(g); const body = worn("#a9c3cc"), other = worn("#e2d9bd"), glass = new THREE.MeshStandardMaterial({ color: "#20282c", transparent: true, opacity: 0.20, roughness: 0.1, depthWrite: false }); own.push(body, other, glass);
    g.traverse(o => { if (o.name) N[o.name.split(".")[0]] ||= o; if (!o.isMesh) return; const n = o.material.name; let up = o; while (up && !/^Door_|_body$/.test(up.name) && up !== g) up = up.parent; if (n === "Paint") o.material = up && up.name.startsWith("Door_FR") ? other : body; else if (n === "GlassTint") { o.material = glass; o.renderOrder = 4; } o.castShadow = n !== "GlassTint"; o.receiveShadow = true; });
    const R = { obj, N, roll: 0, steer: 0, door: 0, tick() { for (const [k, w] of Object.entries(N)) if (k.startsWith("Wheel_")) w.rotation.set(R.roll / 0.31, k[6] === "F" ? R.steer : 0, 0, "YXZ"); if (N.Door_FL) N.Door_FL.rotation.y = -1.15 * R.door; }, dispose() { obj.removeFromParent(); for (const m of own) m.dispose(); } }; return R;
}
