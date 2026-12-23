// interiors/beach-sea.js — 🌊 THE SEA AT SHTRAND-BY-THE-SEA (ci/polish-home, 2026-12-23). It was one flat blue sheet with a white strip on it.
//   the water   waves that roll in and break, turquoise over the sand and blue further out, foam on the crests and a lace edge that runs up
//               the beach and back; all of it worked out by the graphics card from the time (no corner is moved by the game's thread)
//   the shore   the sand goes on down under the water, dark and shiny where the last wave was
//   the far off the horizon, a sailboat, the sand on both sides as far as anybody looks
// Room coordinates: the beach is z > −6, the sea z < −7. seaLevel(x, z, t) = the same sum here, for whoever floats or wades.
import * as THREE from "three";

export const SEA = { level: -0.1, slope: 0.1, from: -6, wade: -7.7 };      // (the bottom goes down `slope` a metre from z = `from`)
export const sandAt = z => (z > SEA.from ? 0 : (z - SEA.from) * SEA.slope);
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The water's height at (x, z): the shader's own sum. surge: the big wave, 0…1. */
export function seaLevel(x, z, t, surge = 0) {
    const out = step(-8, -17, z), near = 1 - step(-7, -11, z);
    const r = 0.5 + 0.5 * Math.sin(z * 0.85 - t * 1.15 + Math.sin(x * 0.11) * 1.3 + Math.sin(x * 0.047 + 2) * 1.7);
    return SEA.level + (0.05 + 0.2 * out) * (r * r - 0.35) + Math.sin(x * 0.42 + t * 1.3) * 0.02 * out + near * (Math.sin(t * 0.85 + Math.sin(x * 0.16) * 0.9) * 0.055 + surge * 0.13) - Math.max(0, z + 6.4) * 0.07;      // (…and a wave runs out of breath up the beach)
}
const COMMON = `
uniform float uT; uniform float uSurge;
float seaR(vec2 p) { float r = 0.5 + 0.5 * sin(p.y * 0.85 - uT * 1.15 + sin(p.x * 0.11) * 1.3 + sin(p.x * 0.047 + 2.0) * 1.7); return r * r; }
float seaH(vec2 p) {
    float o = smoothstep(8.0, 17.0, -p.y), n = 1.0 - smoothstep(7.0, 11.0, -p.y);
    return ${SEA.level.toFixed(3)} + (0.05 + 0.2 * o) * (seaR(p) - 0.35) + sin(p.x * 0.42 + uT * 1.3) * 0.02 * o + n * (sin(uT * 0.85 + sin(p.x * 0.16) * 0.9) * 0.055 + uSurge * 0.13) - max(0.0, p.y + 6.4) * 0.07;
}
float sandH(float z) { return z > ${SEA.from.toFixed(1)} ? 0.0 : (z - ${SEA.from.toFixed(1)}) * ${SEA.slope.toFixed(3)}; }
float hs2(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i), hs2(i + vec2(1.0, 0.0)), f.x), mix(hs2(i + vec2(0.0, 1.0)), hs2(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
/** Rows closer together where she looks at them: near z1, long ones out at z0. */
function sheet(x, z0, z1, nx, nz, pow) {
    const g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2; p.setXYZ(i, Math.sign(u) * Math.pow(Math.abs(u), 1.5) * x, 0, z1 + (z0 - z1) * Math.pow(0.5 + p.getY(i), pow)); }
    g.attributes.normal.array.fill(0); for (let i = 0; i < p.count; i++) g.attributes.normal.setY(i, 1);
    g.computeBoundingSphere(); g.boundingSphere.radius += 1; return g;
}

function waterMaterial(U) {
    const wm = new THREE.MeshStandardMaterial({ color: "#1b9bd8", roughness: 0.16, metalness: 0.05, transparent: true });
    wm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea; varying float vDep;" + COMMON)
            .replace("#include <begin_vertex>", "vec3 transformed = position; vSea = position.xz; transformed.y = seaH(vSea); vDep = transformed.y - sandH(vSea.y);");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea; varying float vDep;" + COMMON)
            .replace("#include <color_fragment>", `#include <color_fragment>
float sd = seaH(vSea) - sandH(vSea.y), sn = vn2(vSea * vec2(1.6, 2.4) + vec2(uT * 0.12, uT * 0.5)), sf = vn2(vSea * vec2(5.0, 7.0) - vec2(uT * 0.2, uT * 0.35)), far = smoothstep(14.0, 60.0, -vSea.y);
vec3 sc = mix(vec3(0.24, 0.72, 0.68), vec3(0.03, 0.40, 0.66), smoothstep(0.1, 1.1, sd)); sc = mix(sc, vec3(0.012, 0.17, 0.42), far);
sc *= 0.86 + 0.3 * vn2(vSea * vec2(0.09, 0.22) + uT * 0.03);
float roll = seaR(vSea), up = smoothstep(0.5, 1.0, roll);
sc = mix(sc, vec3(0.2, 0.78, 0.74), up * 0.35 * (1.0 - far));                       // (light comes through a crest)
float brk = smoothstep(8.2, 10.5, -vSea.y) * (1.0 - smoothstep(15.0, 24.0, -vSea.y));
float foam = smoothstep(0.80, 0.97, roll + (sn - 0.5) * 0.35) * (0.25 + 0.75 * brk) * smoothstep(0.25, 0.6, sf + 0.25 * brk);
foam = max(foam, brk * 0.5 * smoothstep(0.62, 0.8, sf) * smoothstep(0.35, 0.7, sn));     // (what the last one left behind)
foam = max(foam, 1.0 - smoothstep(0.012, 0.055, sd + (sn - 0.5) * 0.05 + (sf - 0.5) * 0.03));      // the lace edge
foam = max(foam, 0.55 * smoothstep(0.55, 0.75, sf) * (1.0 - smoothstep(0.05, 0.16, sd)));
foam *= 1.0 - far;
diffuseColor.rgb = mix(sc, vec3(0.95, 0.98, 1.0), clamp(foam, 0.0, 1.0));
diffuseColor.a = smoothstep(-0.004, 0.012, sd) * mix(mix(0.42, 0.95, smoothstep(0.03, 0.55, sd)), 1.0, max(foam, far));`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.14, 0.9, clamp(foam, 0.0, 1.0)) + far * 0.12;")
            .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ float e = 0.12, k = mix(1.0, 0.35, far); vec2 q = vSea; float h0 = seaH(q);
  vec2 g = vec2(seaH(q + vec2(e, 0.0)) - h0, seaH(q + vec2(0.0, e)) - h0) / e;
  g += k * vec2(cos(q.x * 2.1 + q.y * 1.3 + uT * 1.9) * 0.07 + cos(q.x * 4.7 - q.y * 2.2 - uT * 2.6) * 0.05, cos(q.y * 2.9 - q.x * 0.8 - uT * 2.1) * 0.09 + cos(q.y * 6.1 + q.x * 3.3 + uT * 3.1) * 0.05);
  normal = normalize((viewMatrix * vec4(normalize(vec3(-g.x, 1.0, -g.y)), 0.0)).xyz); }`);
    };
    wm.customProgramCacheKey = () => "shtrandSea2";
    return wm;
}
function shoreMaterial(U) {
    const sm = new THREE.MeshStandardMaterial({ color: "#F7DFA6", roughness: 0.95, transparent: true });
    sm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea;").replace("#include <begin_vertex>", "vec3 transformed = position; vSea = position.xz;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSea;" + COMMON)
            .replace("#include <color_fragment>", `#include <color_fragment>
float wn = vn2(vSea * vec2(0.55, 1.0)) * 0.7 + vn2(vSea * vec2(2.6, 3.4)) * 0.3, damp = smoothstep(5.3, 6.2, -vSea.y + (wn - 0.5) * 0.9);
float tide = seaH(vSea) - sandH(vSea.y), wash = damp * smoothstep(-0.13, -0.02, tide);      // (just been under: it shines)
diffuseColor.rgb *= mix(1.0, 0.66, damp) * mix(1.0, 0.82, wash) * (0.95 + 0.1 * vn2(vSea * 9.0));
diffuseColor.a = smoothstep(4.5, 5.2, -vSea.y);`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.95, 0.6, damp), 0.12, wash);");
    };
    sm.customProgramCacheKey = () => "shtrandShore2";
    return sm;
}
/** Both, on nothing: asked for on her way to the door (interiors/roomkit.js › kitMore). */
export const seaSpecs = [waterMaterial, shoreMaterial].map(f => () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), f({ uT: { value: 0 }, uSurge: { value: 0 } })); m.receiveShadow = true; m.frustumCulled = false; return m; });

export function buildSea(rt, low) {
    const U = { uT: { value: 0 }, uSurge: { value: 0 } }, wm = rt.own(waterMaterial(U)), sm = rt.own(shoreMaterial(U));
    const water = new THREE.Mesh(rt.own(sheet(170, -190, -4.4, low ? 30 : 56, low ? 34 : 60, 3.4)), wm);
    water.name = "ShtrandSea"; water.receiveShadow = true; water.renderOrder = 1; water.raycast = () => { }; rt.add(water);

    // ── the shore ──
    rt.root.traverse(o => { if (o.isMesh && o.material && /^BchWetSand/.test(o.material.name || "")) o.visible = false; });      // (the set's own wet strip: a hard edge down the whole beach)
    const sg = rt.own(new THREE.PlaneGeometry(260, 24, 1, 24)); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -16.5);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sandAt(p.getZ(i)) + 0.008); }
    const shore = new THREE.Mesh(sg, sm); shore.name = "ShtrandShore"; shore.receiveShadow = true; shore.raycast = () => { }; rt.add(shore);
    // the beach goes on both ways (the set's own sand stops 22 m out)
    const land = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(260, 60)), rt.own(new THREE.MeshStandardMaterial({ color: "#EBD29A", roughness: 0.95 })));
    land.rotation.x = -Math.PI / 2; land.position.set(0, -0.03, 24.2); land.name = "ShtrandLand"; land.receiveShadow = true; land.raycast = () => { }; rt.add(land);

    // ── a sailboat, going nowhere in particular ──
    const boat = new THREE.Group(), M = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide })), add = (g, c, x, y, z) => { const m = new THREE.Mesh(rt.own(g), M(c)); m.position.set(x, y, z); m.raycast = () => { }; boat.add(m); return m; };
    add(new THREE.CylinderGeometry(0.9, 0.45, 0.9, 10).scale(3.2, 1, 1), "#C62828", 0, 0.3, 0); add(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 10).scale(3.2, 1, 1), "#FFF8E1", 0, 0.78, 0);
    add(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 5), "#8D6E63", 0.2, 3.8, 0);
    const sail = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; };
    add(sail([0.35, 1.5, 0], [3.2, 1.5, 0.25], [0.35, 6.9, 0]), "#FFFFFF", 0, 0, 0); add(sail([0, 1.5, 0], [-2.6, 1.3, 0.2], [0, 6.3, 0]), "#FFB300", 0, 0, 0);
    boat.name = "ShtrandBoat"; rt.add(boat);

    return {
        U, water, shore, boat,
        /** t: the room's clock · surge 0…1 */
        tick(t, surge) {
            U.uT.value = t % 3600; U.uSurge.value = surge;
            const x = ((t * 0.55 + 95) % 150) - 75; boat.position.set(x, SEA.level + Math.sin(t * 0.9) * 0.12, -52); boat.rotation.set(Math.sin(t * 0.7) * 0.05, 0, Math.sin(t * 0.9 + 1) * 0.04);
        },
    };
}
