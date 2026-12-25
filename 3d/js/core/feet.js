// core/feet.js — 🌑 PEOPLE STAND ON THE GROUND (ci/glowup6). Without real shadows (LOW) nobody had anything under their feet: in a
// street and in a room everyone hung a hand above the floor. One soft round shade a person, all of them ONE draw of two triangles each,
// in whatever scene is drawn. MEDIUM / HIGH have real shadows: nothing here. ?feet=0 = off.
//   feetFrame(people)   right before a frame is drawn (features/lulu › handOffAll), people = sets of live Persons
// (The street's instanced crowd has its own: homes/crowd.js › C.blobs.)
import * as THREE from "three";
import { ctx } from "./ctx.js";
import { keep } from "./kept.js";

const MAX = 72, FAR2 = 34 * 34;
export const FEET = { on: !(typeof location !== "undefined" && /[?&]feet=0\b/.test(location.search)), count: 0, dark: 0.55, size: 1.05 };
// (a mesh a scene: a room that closes frees all that stands in it, and an instanced mesh carried on to the next room kept drawing the freed list)
let mesh = null, geo = null, mat = null; const OF = new WeakMap();
const _p = new THREE.Vector3(), _s = new THREE.Vector3();
function make(scene) {
    if ((mesh = OF.get(scene)) && mesh.parent === scene) return; if (!mat) paint();
    mesh = new THREE.InstancedMesh(geo, mat, MAX); OF.set(scene, mesh);
    mesh.name = "feetShades"; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; mesh.renderOrder = 1; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.raycast = () => { }; scene.add(mesh);
}
function paint() {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(0.35, "rgba(0,0,0,0.72)"); r.addColorStop(0.7, "rgba(0,0,0,0.2)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    mat = new THREE.MeshBasicMaterial({ color: 0x000000, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: FEET.dark, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40, toneMapped: false, fog: false }); mat.name = "FeetShade";
    geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); for (const x of [geo, mat, mat.map]) keep(x, "feet");
}
const wanted = () => FEET.on && ctx.gfx && ctx.gfx.T && !ctx.gfx.T.shadows;
let n = 0;
function put(x, y, z, k) { const a = mesh.instanceMatrix.array, i = n++ * 16; a.fill(0, i, i + 16); a[i] = a[i + 10] = FEET.size * k; a[i + 5] = a[i + 15] = 1; a[i + 12] = x; a[i + 13] = y + 0.05; a[i + 14] = z; }
export function feetFrame(...sets) {
    if (!wanted()) { if (mesh) mesh.visible = false; FEET.count = 0; return; }
    const v = ctx.view, scene = v && v.scene ? v.scene : ctx.scene, cam = v && v.scene ? v.camera : ctx.camera; if (!scene || !cam) return;
    make(scene);
    const world = scene === ctx.scene; n = 0; const c = cam.position;
    for (const set of sets) for (const p of set) {
        if (n >= MAX) break; const o = p.obj; let q = o, ok = true; while (q.parent) { if (!q.visible) { ok = false; break; } q = q.parent; } if (!ok || q !== scene) continue;
        const e = o.matrixWorld.elements; if (e[5] < 0.6 * Math.hypot(e[4], e[5], e[6])) continue;          // (lying, tumbling: no feet on the ground)
        o.getWorldPosition(_p); if ((_p.x - c.x) ** 2 + (_p.z - c.z) ** 2 > FAR2) continue;
        const sit = p.low > 0.05; if (sit && world) continue;          // (on a bench, behind a wheel)
        const k = o.getWorldScale(_s).x * (o.userData.kid ? 0.8 : 1); if (sit) { const h = Math.hypot(e[8], e[10]) || 1; _p.x += e[8] / h * 0.3; _p.z += e[10] / h * 0.3; }
        put(_p.x, _p.y, _p.z, k);
    }
    mesh.count = FEET.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true;
}
