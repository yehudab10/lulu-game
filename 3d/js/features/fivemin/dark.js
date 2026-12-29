// features/fivemin/dark.js — THE TOWN'S LIGHTS IN HER HANDS (chapter 2.1): every window, sign and street lamp of a town that stands in the regular world, each place with a power of its own.
// Nothing in features/town knows about it: its materials get one more line in their shaders, which looks up how much power there is where they stand (a little picture over the whole town,
// CELL metres to a point), and end() takes the line out again. R = the windows of the houses, G = shops (glass and signs), B = street lamps and what they throw on the ground.
// Windows have a number each: while the power of a place sinks they go one after another, in no order anybody could read, and come back the same way.
import * as THREE from "three";
const CELL = 7, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const U = { uPow: { value: null }, uPowAt: { value: new THREE.Vector4() }, uPowBox: { value: new THREE.Vector4() }, uPowT: { value: 0 }, uNight: { value: 0.5 } };
let F = null;
const hash = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
const VERT = "varying vec2 vPow;uniform vec4 uPowAt,uPowBox;\n", VERT2 = `
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q;vec2 d=q.xz-uPowAt.xy;vec2 l=vec2(d.x*uPowAt.z-d.y*uPowAt.w,d.x*uPowAt.w+d.y*uPowAt.z);vPow=(l-uPowBox.xy)/uPowBox.zw;}`;
const FRAG = "varying vec2 vPow;uniform sampler2D uPow;uniform float uPowT;\n";
/** kind: "glow" (glass: each window its own moment) · "sign" · "lamp" (whole, with a flicker as it goes) · "house" (what falls out of a house's windows) */
function patch(m, kind) {
    if (m.userData.powOff) return; const prev = m.onBeforeCompile, key = m.customProgramCacheKey, own = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey");
    const lamp = kind === "lamp", house = kind === "house", at = `texture2D(uPow,vPow)`, on = house ? `float pw=smoothstep(.1,.8,${at}.r);` : lamp ? `float pw=${at}.b;pw*=step(.5,pw)>0.?1.:step(.45,fract(sin(floor(uPowT*22.)+floor(vPow.x*400.))*43.7));` : kind === "sign" ? `float pw=smoothstep(.35,.6,${at}.g);` : `vec4 pq=${at};float ph=.12+.76*fract(floor(vWin.x)*.6180);float pw=smoothstep(ph-.02,ph+.02,vWin.w<0.?pq.g:pq.r);`;
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r); Object.assign(sh.uniforms, U); const pts = /#include <project_vertex>/.test(sh.vertexShader); if (!pts) return;
        sh.vertexShader = VERT + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n" + VERT2); let f = FRAG + sh.fragmentShader;
        if (m.emissive) f = f.replace("#include <opaque_fragment>", "").includes("totalEmissiveRadiance") ? f.replace("#include <lights_physical_fragment>", `{${on}totalEmissiveRadiance*=pw;${kind === "glow" ? "diffuseColor.rgb*=mix(.3,1.,pw);" : ""}}\n#include <lights_physical_fragment>`) : f; else f = f.replace("#include <opaque_fragment>", `{${on}outgoingLight*=pw;diffuseColor.a*=pw;}\n#include <opaque_fragment>`);
        sh.fragmentShader = f;
    };
    m.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|pow-" + kind; }; m.needsUpdate = true;
    m.userData.powOff = () => { m.onBeforeCompile = prev; if (own) m.customProgramCacheKey = key; else delete m.customProgramCacheKey; delete m.userData.powOff; m.needsUpdate = true; }; F.mats.push(m);
}
/** T: the town's build (its materials), at: { x, z, rot } where it stands, box: its local metres. */
export function begin(T, at, box = [-345, -365, 250, 352]) {
    end(); const w = Math.ceil((box[2] - box[0]) / CELL), h = Math.ceil((box[3] - box[1]) / CELL), a = new Uint8Array(w * h * 4).fill(255), tex = new THREE.DataTexture(a, w, h); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    F = { T, at, box, w, h, a, tex, mats: [], pow: new Float32Array(w * h * 3).fill(1), wait: new Float32Array(w * h), rnd: Float32Array.from({ length: w * h }, (_, i) => hash(i % w, Math.floor(i / w))) };
    U.uPow.value = tex; U.uPowAt.value.set(at.x, at.z, Math.cos(at.rot), Math.sin(at.rot)); U.uPowBox.value.set(box[0], box[1], w * CELL, h * CELL);
    patch(T.mats.glow, "glow"); patch(T.mats.lit, "lamp"); for (const o of [T.halos, T.pools]) if (o) patch(o.material, "lamp"); if (T.spill) patch(T.spill.material, "sign");
    T.root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && m.emissiveMap && m.map === m.emissiveMap && !m.userData.powOff) patch(m, "sign"); });
    return F;
}
/** Something of the story's own hangs on the same switches. */
export const wire = (m, kind) => patch(m, kind);
/** How little is left of the green in lawns and trees when nothing shines on them (0…1): a dark day is green, a night isn't. */
export const night = k => { U.uNight.value = k; };
function dull(m) {
    if (m.userData.powOff || !m.isMeshStandardMaterial && !m.isMeshLambertMaterial) return; const prev = m.onBeforeCompile, key = m.customProgramCacheKey, own = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey");
    m.onBeforeCompile = function (sh, r) { if (prev) prev.call(this, sh, r); sh.uniforms.uNight = U.uNight; const at = /#include <lights_(physical|lambert)_fragment>/; if (at.test(sh.fragmentShader)) sh.fragmentShader = "uniform float uNight;\n" + sh.fragmentShader.replace(at, q => `{float gq=max(0.,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));diffuseColor.g-=gq*.92*uNight;diffuseColor.rgb*=1.-.72*uNight*smoothstep(.01,.10,gq);}\n` + q); };
    m.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|night"; }; m.needsUpdate = true;
    m.userData.powOff = () => { m.onBeforeCompile = prev; if (own) m.customProgramCacheKey = key; else delete m.customProgramCacheKey; delete m.userData.powOff; m.needsUpdate = true; }; F.mats.push(m);
}
export function dullGreens(...roots) { for (const o of roots) o.traverse(q => { if (q.isMesh) for (const m of [].concat(q.material)) if (m) dull(m); }); }
export function end() { if (!F) return; const f = F; F = null; for (const m of f.mats) if (m.userData.powOff) m.userData.powOff(); U.uPow.value = null; f.tex.dispose(); }
export const local = (x, z) => { const { at } = F, c = Math.cos(at.rot), s = Math.sin(at.rot), dx = x - at.x, dz = z - at.z; return { x: dx * c - dz * s, z: dx * s + dz * c }; };
/** want(x, z, i: which one) → [windows, shops, lamps], each 0…1: what should be on at this place (its own metres). Off goes fast, on comes slowly, one window at a time. */
export function tick(dt, want, off = 1.7, on = 0.16) {
    if (!F) return; const { w, h, a, pow, box } = F; U.uPowT.value += dt;
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const W = want(box[0] + (k + 0.5) * CELL, box[1] + (j + 0.5) * CELL, i); for (let c = 0; c < 3; c++) { const n = i * 3 + c, p = pow[n], t = W[c]; pow[n] = t < p ? Math.max(t, p - dt * off * (c === 2 ? 1.6 : 1)) : Math.min(t, p + dt * on * (0.6 + F.rnd[i]) * (c === 2 ? 4 : 1)); a[i * 4 + c] = Math.round(cl(pow[n]) * 255); } }
    F.tex.needsUpdate = true;
}
/** How much is on at a world place: ch 0 windows, 1 shops, 2 street lamps. */
export function power(x, z, ch = 0) { if (!F) return 1; const l = local(x, z), i = Math.floor((l.x - F.box[0]) / CELL), j = Math.floor((l.z - F.box[1]) / CELL); return i < 0 || j < 0 || i >= F.w || j >= F.h ? 1 : F.pow[(j * F.w + i) * 3 + ch]; }
export const field = () => F;
