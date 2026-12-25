// features/interiors/onedraw.js — 📦 A ROOM'S SHELL IN ONE DRAW (ci/glowup).
// The first rooms' models come as one mesh per colour (the bank: ~30, each a draw and another in the sun's shadow). Everything
// of the room's own model that is opaque, plain-coloured, not lit from inside and too big for the room camera ever to fade
// (Room.fadeable) goes into ONE mesh: its colour, roughness and metalness ride on the vertices, so the picture is the same.
// The originals stay where they are, hidden — the camera's rays still read them, exactly as before. The merged geometry is kept
// with the model: the second visit costs nothing. (Only the rooms of frontwall.js › WALLS: nothing recolours those while she's in.)
import * as THREE from "three";
import { WALLS } from "./frontwall.js";

const ON = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("onedraw") !== "0";
const cache = new Map();      // room id → { sig, geo }
const V = new THREE.Vector3(), N = new THREE.Matrix3();

function candidate(rt, o) {
    const m = o.material;
    if (!o.isMesh || !o.visible || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(m) || !m || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) return false;
    if (m.transparent || m.alphaTest || m.side === THREE.BackSide || m.map || m.normalMap || m.roughnessMap || m.vertexColors) return false;
    if (/Neon|Light|Glass/i.test(m.name || "") || (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.001 && m.emissiveIntensity > 0)) return false;
    if (!(o.parent && /_static$/.test(o.parent.name || ""))) return false;
    return o.matrixWorld.determinant() > 0 && !rt.fadeable(o);
}
function merge(list) {
    let nv = 0, ni = 0;
    for (const o of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), rm = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, i = 0;
    for (const o of list) {
        const g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, m = o.material, c = m.color;
        N.getNormalMatrix(o.matrixWorld);
        for (let k = 0; k < P.count; k++) {
            V.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld).toArray(pos, (v + k) * 3);
            V.fromBufferAttribute(Q, k).applyMatrix3(N).normalize().toArray(nor, (v + k) * 3);
            const j = (v + k) * 3;
            col[j] = c.r; col[j + 1] = c.g; col[j + 2] = c.b;
            rm[(v + k) * 2] = m.roughness; rm[(v + k) * 2 + 1] = m.metalness;
        }
        const n = g.index ? g.index.count : P.count;
        for (let k = 0; k < n; k++) idx[i + k] = v + (g.index ? g.index.getX(k) : k);
        v += P.count; i += n;
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute("position", new THREE.BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    G.setAttribute("color", new THREE.BufferAttribute(col, 3)); G.setAttribute("aRM", new THREE.BufferAttribute(rm, 2)); G.setIndex(new THREE.BufferAttribute(idx, 1));
    G.computeBoundingSphere();
    return G;
}
/** One per room, never shared: a shell material carried over from the last room made every room after the first ~40 % slower to
 *  draw here (software GL, measured; same picture, same draws). Its program is still shared. */
function material() {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide });
    mat.name = "RoomShell";
    mat.onBeforeCompile = sh => {
        sh.vertexShader = "attribute vec2 aRM; varying vec2 vRM;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n    vRM = aRM;");
        sh.fragmentShader = "varying vec2 vRM;\n" + sh.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = vRM.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vRM.y;");
    };
    mat.customProgramCacheKey = () => "roomshell";
    return mat;
}
/** Put the room's shell in one mesh (after frontWall, before groundRoom). → { from, tris } or null */
export function oneDraw(rt) {
    if (!ON || !WALLS[rt.def.id] || !rt.root) return null;
    rt.set.scene.updateMatrixWorld();
    const list = [];
    rt.set.scene.traverse(o => { if (candidate(rt, o)) list.push(o); });
    if (list.length < 3) return null;
    // (the walls + the floor last: within one mesh the later triangles behind earlier ones aren't shaded)
    const back = o => /Floor|Tile|Seam|Cap$|Lip$/.test(o.material.name) ? 2 : /Wall$/.test(o.material.name) ? 1 : 0;
    list.sort((a, b) => back(a) - back(b));
    const sig = list.map(o => o.geometry.attributes.position.count + ":" + o.material.color.getHexString() + ":" + o.material.roughness).join("|");
    let c = cache.get(rt.def.id);
    if (!c || c.sig !== sig) { if (c) c.geo.dispose(); cache.set(rt.def.id, c = { sig, geo: merge(list) }); }
    for (const o of list) { o.visible = false; o.userData.inShell = true; }      // (inShell: hidden, but there. The camera's checks count it as solid)
    const mesh = new THREE.Mesh(c.geo, rt.own(material()));
    mesh.name = "RoomShell"; mesh.castShadow = list.some(o => o.castShadow); mesh.receiveShadow = true;
    mesh.raycast = () => {}; mesh.userData.fadeOk = false; mesh.userData.wallLike = true;
    mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    rt.set.add(mesh);
    return (rt.shellInfo = { from: list.length, tris: c.geo.index.count / 3 });
}
