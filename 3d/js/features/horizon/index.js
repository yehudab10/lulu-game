// 🌄 THE HORIZON (ci/worldlook, 2026-12-05 — the harsh reviewer: "the first view of every run is a green field meeting a
// pale sky in a hard, empty line"). Two bands of far hills all round the camera — a far, hazy one and a nearer, greener
// one — so the edge of the world reads as distance, not as the end of the floor.
//   • ONE mesh, one draw call, ~380 triangles, every graphics level; no texture, no light: unlit vertex colours.
//   • It follows the camera like the sky (no parallax), sits inside the sky shell (radius 950) and beyond the ground.
//   • Its colour is worked out from the scene's OWN fog colour + the hemisphere's ground colour, so the time of day,
//     the weather and a journey leg's palette all carry over (a hazy blue at noon, a dark ridge at night, gone in fog).
//   • Only in the open world's scene; a room / a set has its own scene and never shows it. `?horizon=0` turns it off.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("horizon") === "0";
export const HZ = { on: !OFF, mesh: null, sig: -1,
    // [radius m, the band's base below the camera's ground, peak heights (min, max) m, how far toward the hill tint (0 = fog)]
    BANDS: [[660, -30, 20, 62, 0.38], [560, -30, 8, 30, 0.6]], SEG: 96 };

const _fog = new THREE.Color(), _hill = new THREE.Color(), _c = new THREE.Color();
const noise = (a, seed) => {               // smooth, periodic in the angle a (0..2π): a few sines, fixed (the same hills for everyone)
    return 0.5 + 0.28 * Math.sin(a * 3 + seed) + 0.14 * Math.sin(a * 7 + seed * 2.3) + 0.08 * Math.sin(a * 13 + seed * 0.7) + 0.05 * Math.sin(a * 29 + seed * 5.1);
};
function build() {
    const n = HZ.SEG, pos = [], idx = [], w = [];
    HZ.BANDS.forEach(([r, y0, h0, h1, k], b) => {
        const base = pos.length / 3;
        for (let i = 0; i <= n; i++) {
            const a = (i / n) * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r;
            const h = h0 + (h1 - h0) * Math.max(0, Math.min(1, noise(a, b * 4.1 + 1.3)));
            pos.push(x, y0, z, x, h, z);
            w.push(0, k);                  // (the foot of the band is pure fog: it melts into the ground's far haze)
        }
        for (let i = 0; i < n; i++) { const p = base + i * 2; idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
    g.setIndex(idx);
    g.userData.w = w;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
    m.name = "horizon";
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.renderOrder = -0.5;                  // (after the sky shell, before everything else)
    return m;
}
function recolor(fog, hill) {
    const g = HZ.mesh.geometry, C = g.attributes.color.array, W = g.userData.w;
    for (let i = 0; i < W.length; i++) { _c.copy(fog).lerp(hill, W[i]); C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b; }
    g.attributes.color.needsUpdate = true;
}
hook("prerender", (dt, cam) => {
    if (!HZ.on) return;
    const scene = ctx.scene, fog = scene && scene.fog, L = ctx.lights;
    if (!scene || !fog || !L || !L.hemi || !cam) { if (HZ.mesh) HZ.mesh.visible = false; return; }
    if (!HZ.mesh) { HZ.mesh = build(); scene.add(HZ.mesh); }
    if (HZ.mesh.parent !== scene) scene.add(HZ.mesh);
    // (a thick fog bank — rain, the weather's fog, a fogged-in leg — swallows the hills: they'd stand in front of it)
    HZ.mesh.visible = fog.far > HZ.BANDS[1][0] * 0.62;
    if (!HZ.mesh.visible) return;
    HZ.mesh.position.set(cam.position.x, cam.position.y - 2.5, cam.position.z);
    HZ.mesh.updateMatrix();
    // the hills' own colour: the ground's hemisphere colour, lifted and pushed toward the haze (atmospheric perspective)
    _fog.copy(fog.color);
    // (ci/worldlook2: the ground colour alone read as a flat beige wall at a town street's far end — far hills take the
    //  sky's blue: half toward the hemisphere's sky, a touch darker than the haze so the ridge line reads)
    _hill.copy(L.hemi.groundColor).lerp(L.hemi.color, 0.42).lerp(_fog, 0.12).multiplyScalar(0.8);
    const sig = _fog.r * 7 + _fog.g * 131 + _fog.b * 1031 + _hill.r * 3 + _hill.g * 17 + _hill.b * 59;
    if (Math.abs(sig - HZ.sig) > 1e-4) { HZ.sig = sig; recolor(_fog, _hill); }
});
ctx.horizon = HZ;
