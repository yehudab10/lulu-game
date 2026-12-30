// features/fivemin/humpset.js — THE HUMP (chapter 6; ropeset.js puts it in the sea): the dry bit of road where the way to the tower begins, and the way itself on its bank of stones, as long as it's still to be seen.
//   const H = hump(set, { low }); scene.add(H.obj); H.obj.position.y: how high the road is over the water · H.way.visible: the two hundred metres to the tower, dry (6.2)
import * as THREE from "three";
const PI = Math.PI;
/** x from, to · z from (behind her), to (where it goes down into the water) · how long it goes down · the way: half as wide, how far its stones reach down and out */
export const HUMP = { x: [-7.3, 2.45], z: [30, -10.5], down: 5.5, way: 2.7, end: -203, drop: 1.7, out: 2.3 };
const rnd = i => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
function asphalt() {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 118 + rnd(i) * 62 + 26 * Math.sin((i % 256) / 256 * PI * 4) * Math.sin(Math.floor(i / 256) / 256 * PI * 2); d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0);
    g.strokeStyle = "rgba(20,20,22,.6)"; g.lineWidth = 1.3; for (let k = 0; k < 4; k++) { g.beginPath(); let x = rnd(k) * 256, y = rnd(k + 9) * 256; g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (rnd(k * 9 + j) - 0.5) * 40; y += 18; g.lineTo(x, y); } g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
/** A strip of road: P = [[x0, x1, y, z], …] from near to far, and what falls away on both sides. */
function strip(P, out, drop) {
    const pos = [], uv = [], ix = []; P.forEach(([a, b, y, z], i) => { const n = Math.sin(z * 1.7) * 0.10; for (const [x, h] of [[a - out, y - drop], [a + n * 0.4, y], [b + n * 0.4, y], [b + out, y - drop]]) { pos.push(x, h, z); uv.push(x / 3.1, z / 3.1); } if (i) for (let k = 0; k < 3; k++) { const o = (i - 1) * 4 + k; ix.push(o, o + 1, o + 4, o + 1, o + 5, o + 4); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function hump(set, { low = false } = {}) {
    const obj = new THREE.Group(), way = new THREE.Group(), map = set.own(asphalt()), road = new THREE.MeshStandardMaterial({ color: "#7d828a", map, roughness: 0.52, side: THREE.DoubleSide }), rock = new THREE.MeshStandardMaterial({ color: "#6d7075", roughness: 0.62, flatShading: true }), paint = new THREE.MeshStandardMaterial({ color: "#d8a530", roughness: 0.6 }), H = HUMP, [x0, x1] = H.x; obj.name = "Hump"; obj.add(way);
    const add = (g, m, p = obj) => { const o = new THREE.Mesh(g, m); o.receiveShadow = true; set.own(g, m); p.add(o); return o; };
    const near = []; for (let z = H.z[0]; z >= H.z[1] - H.down; z -= 1.5) { const k = Math.max(0, (H.z[1] - z) / H.down); near.push([x0 + k * 3.4, x1, -0.62 * k * k * (3 - 2 * k) - 0.0065 * Math.max(0, 4 - z), z]); } add(strip(near, 1.5, 0.95), road);
    // her headlights on it
    const pool = add(new THREE.PlaneGeometry(9, 17).rotateX(-PI / 2).translate(0, 0, -8.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uK: { value: 1 }, map: { value: map } }, vertexShader: "varying vec2 v,w;void main(){v=vec2(position.x,-position.z);vec4 q=modelMatrix*vec4(position,1.);w=q.xz/3.1;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "varying vec2 v,w;uniform float uK;uniform sampler2D map;void main(){float a=0.;for(int i=0;i<2;i++){float x=v.x-(i==0?-.62:.62),h=.45+v.y*.26;a+=exp(-pow(x/h,2.)*1.2);}a*=smoothstep(0.,1.6,v.y)*exp(-v.y*.16)*(1.-smoothstep(10.,16.,v.y));float t=texture2D(map,w).r;gl_FragColor=vec4(vec3(1.,.86,.62)*a*t*t*.62*uK,1.);\n#include <colorspace_fragment>\n}" })); pool.position.y = 0.022;
    const far = []; for (let z = 4; z > H.end; z -= 6) far.push([-H.way, H.way, 0.004, z]); far.push([-H.way, H.way, 0.004, H.end]);      // (it begins on the hump, so that nothing shines through between them) add(strip(far, H.out, H.drop), road, way);
    // the middle line: dashes, as under the water
    const dash = (z, y, p) => { const o = add(new THREE.PlaneGeometry(0.17, 3.3).rotateX(-PI / 2), paint, p); o.position.set(0, y, z); return o; }; for (let z = 25.6; z > H.z[1] + 1; z -= 9) dash(z, 0.012, obj);
    { const n = Math.floor((H.z[1] - H.end) / 9), g = new THREE.PlaneGeometry(0.17, 3.3).rotateX(-PI / 2), m = new THREE.InstancedMesh(g, paint, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeTranslation(0, 0.014, H.z[1] - 1.4 - i * 9)); m.frustumCulled = false; way.add(m); set.own(g, paint, m); }
    // stones, on both sides, big ones and small ones; one always lies a little differently
    const g0 = set.own(new THREE.IcosahedronGeometry(1, low ? 0 : 1)); { const p = g0.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.80 + 0.32 * rnd(Math.round(v.x * 40) * 3.1 + Math.round(v.y * 40) * 7.7 + Math.round(v.z * 40) * 1.3); p.setXYZ(i, v.x * k, v.y * k * 0.74, v.z * k); } g0.computeVertexNormals(); }
    const stones = (n, at, p) => { const m = new THREE.InstancedMesh(g0, rock, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const [x, y, z, s] = at(i); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rnd(i) * 6, rnd(i + 50) * 6, rnd(i + 99) * 6)), S.set(s, s * (0.75 + 0.4 * rnd(i + 7)), s * (0.8 + 0.5 * rnd(i + 21))))); m.setColorAt(i, c.setScalar(0.55 + 0.5 * rnd(i + 33))); } m.frustumCulled = false; p.add(m); set.own(m); return m; };
    stones(low ? 60 : 96, i => { const s = 0.16 + 0.26 * rnd(i + 3), z = H.z[0] - (H.z[0] - H.z[1] - 1) * rnd(i * 3 + 1), right = i % 2; return [right ? x1 + 0.30 + 0.9 * rnd(i + 11) : x0 - 0.30 - 0.9 * rnd(i + 11), -0.10 - 0.3 * rnd(i + 5), z, s]; }, obj);
    const n = low ? 260 : 520; stones(n, i => { const q = rnd(i * 5 + 2), z = H.z[1] - 1 - (H.z[1] - H.end - 1) * Math.pow((i + rnd(i)) / n, 1.5), e = i % 2 ? 1 : -1; return [e * (H.way + 0.22 + q * H.out * 0.85), -0.05 - q * H.drop * 0.85, z, 0.24 + 0.36 * rnd(i + 3)]; }, way);
    way.visible = false; return { obj, way, pool };
}
