// features/fivemin/cord.js — THE STRING ALL OF CITY HALL HANGS ON (chapter 4): one length of cord along a few points, stiff or slack. It can hum, a ripple can run along it to whoever is holding it, and it can be pulled.
//   const c = cord([[x, y, z], …], { r, colour, seg, sag }); scene.add(c.m); each frame c.tick(dt)
//   c.set(points)      other points (the same number or not) · c.hum(k): 0 … 1, how much it trembles · c.wave(sec, k): a ripple from its far end to its first point, there after `sec` · c.at(u, out): a point on it, u = 0 … 1
import * as THREE from "three";
import * as P from "./props.js";
const N = 6, _d = new THREE.Vector3(), _s = new THREE.Vector3(), _u = new THREE.Vector3(), _p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** Dark with hands, 9 mm; thin ones 3 mm. */
export const CORD = { thick: { r: 0.0045 * 1.15, colour: "#4a3a2b" }, thin: { r: 0.0022 } };
export function cord(points, { r = CORD.thick.r, colour = CORD.thick.colour, seg = 48, sag = 0, rough = 0.95, glow = 0 } = {}) {
    const n = seg + 1, g = new THREE.BufferGeometry(), pos = new Float32Array(n * N * 3), nor = new Float32Array(n * N * 3), idx = [], mid = Array.from({ length: n }, () => new THREE.Vector3()), side = Array.from({ length: n }, () => [new THREE.Vector3(), new THREE.Vector3()]);
    for (let i = 0; i < seg; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); } g.setIndex(idx); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    const mat = P.M(colour, { roughness: rough, emissive: new THREE.Color(colour), emissiveIntensity: glow }), m = new THREE.Mesh(g, mat); m.name = "smCord"; m.frustumCulled = false; m.castShadow = false; let t = 0, hum = 0, humTo = 0, wave = null, len = 1, still = false;
    function set(pts) {
        const V = pts.map(q => q.isVector3 ? q : new THREE.Vector3(...q)), L = [0]; for (let i = 1; i < V.length; i++) L.push(L[i - 1] + V[i].distanceTo(V[i - 1])); len = L[L.length - 1] || 1e-3; let k = 0;
        for (let i = 0; i < n; i++) { const s = len * i / seg; while (k < V.length - 2 && s > L[k + 1]) k++; const u = (s - L[k]) / (L[k + 1] - L[k] || 1); mid[i].lerpVectors(V[k], V[k + 1], u); if (sag) mid[i].y -= sag * 4 * u * (1 - u) * Math.min(1, (L[k + 1] - L[k]) / 1.5); }
        for (let i = 0; i < n; i++) { _d.subVectors(mid[Math.min(seg, i + 1)], mid[Math.max(0, i - 1)]).normalize(); _s.crossVectors(_d, Math.abs(_d.y) > 0.9 ? _u.set(1, 0, 0) : UP).normalize(); side[i][0].copy(_s); side[i][1].crossVectors(_s, _d).normalize(); } still = false; draw();
    }
    const off = (i, out) => { const u = i / seg, end = Math.min(1, Math.min(u, 1 - u) * len / 0.12); let a = hum * 0.006 * Math.sin(t * 74 + u * len * 9) * end, b = hum * 0.004 * Math.sin(t * 91 + u * len * 6) * end; if (wave) { const c = 1 - wave.t / wave.sec, d = (u - c) * len / 0.14, e = Math.exp(-d * d) * wave.k * Math.min(1, u * len / 0.02 + 0.35); b += e * 0.035; a += e * 0.012 * Math.sin(t * 40); } return out.copy(mid[i]).addScaledVector(side[i][0], a).addScaledVector(side[i][1], b); };
    function draw() { let o = 0; for (let i = 0; i < n; i++) { off(i, _p); const [s, u] = side[i]; for (let j = 0; j < N; j++) { const c = Math.cos(j / N * Math.PI * 2), w = Math.sin(j / N * Math.PI * 2), x = s.x * c + u.x * w, y = s.y * c + u.y * w, z = s.z * c + u.z * w; pos[o] = _p.x + x * r; pos[o + 1] = _p.y + y * r; pos[o + 2] = _p.z + z * r; nor[o] = x; nor[o + 1] = y; nor[o + 2] = z; o += 3; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
    set(points);
    return { m, set, get len() { return len; }, hum(k) { humTo = k; }, wave(sec = 1.5, k = 1) { wave = { t: 0, sec, k }; }, get waving() { return wave ? wave.t / wave.sec : -1; }, at(u, out = new THREE.Vector3()) { const q = Math.max(0, Math.min(1, u)) * seg, i = Math.min(seg - 1, Math.floor(q)); return off(i, out).lerp(off(i + 1, _u), q - i); },
        tick(dt) { t += dt; hum += (humTo - hum) * (1 - Math.exp(-dt * 7)); if (wave && (wave.t += dt) > wave.sec + 0.12) wave = null; if (hum < 0.002 && !wave) { if (!still) { hum = 0; still = true; draw(); } return; } still = false; draw(); }, dispose() { m.removeFromParent(); g.dispose(); mat.dispose(); } };
}
