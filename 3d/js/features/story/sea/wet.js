// features/story/sea/wet.js — THE GROUND BETWEEN THE WALLS: wet sand and small stones, the bottom of the sea an hour ago. Water stands in its hollows and mirrors walls and sky; the light that has come through the walls runs over it in nets; along both edges the foam laps at it.
// Sand and stones: "Coast Sand 04", Poly Haven, CC0 (NOTICES.md): color, slope and height; the water lies where the height is low.
import * as THREE from "three";
import { U } from "../look/light.js";
import { COMMON } from "../look/glsl.js";
import { W, sheet } from "./glass.js";
import { F, FLOW } from "./flow.js";
import { SHAPE, GLOW, G_ } from "./swell.js";
import { at, heading, HALF } from "./way.js";
import { need } from "../net.js";
const BASE = new URL("../../../../assets/story/sea/", import.meta.url).href;
/** the light on whatever stands or lies between the walls: nets that wander, 0 … about 3 */
export const NETS = `float nets(vec3 w) { vec2 p = w.xz + w.y * vec2(.35, .5); float a = texture2D(uNet, p / 4.7 + vec2(uTime * .013, uTime * .021)).r, b = texture2D(uNet, vec2(p.y, -p.x) / 7.9 + vec2(-uTime * .015, uTime * .011)).g; return min(a, b * 1.35) * 9.; }`;
const VERT = `attribute vec3 way, nrmW, alongW; varying vec3 vW, vS; varying vec2 vQ; varying float vD; void main() { vW = position; vS = alongW; vQ = vec2(way.x, way.z); vec4 mv = viewMatrix * vec4(vW, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FRAG = `precision highp float; ${COMMON} ${FLOW} ${SHAPE} ${GLOW} ${NETS} uniform sampler2D uSandC, uSandN, uTwin; uniform mat4 uTwinM; uniform float uTwinOn; varying vec3 vW, vS; varying vec2 vQ; varying float vD;
void main() {
    vec3 V = normalize(vW - cameraPosition), S = normalize(vS), O = outward(vQ.x); vec2 q = vQ; float s = q.x, u = q.y, near_ = 1. / (1. + vD * .10);
    vec2 p1 = q / 3.4, p2 = mat2(.80, .60, -.60, .80) * q / 7.7 + .31; vec4 h1 = texture2D(uSandN, p1), h2 = h1; if (uPlain < 1.) h2 = mix(texture2D(uSandN, p2), h1, uPlain); float big = wvL(q / 23. + .2, 2.).b, high = h1.b * .55 + h2.b * .45 + big * .10; vec3 sand = texture2D(uSandC, p1).rgb; if (uPlain < 1.) sand = mix(sand, texture2D(uSandC, p2).rgb, .45 * (1. - uPlain)); sand *= sand;
    vec2 bump = (h1.xy - .5) * 1.5 + mat2(.80, -.60, .60, .80) * (h2.xy - .5) * 1.1;
    /* water in the hollows; toward the walls there's more of it, and it comes and goes */ float edge = HALF - abs(u); 
#ifdef RISE
    edge = mix(edge, 6., smoothstep(-2., -8., s)); /* (the beach) */
#endif
    float lap = wvL(vec2(s / 9. + sign(u) * .3, uTime * .030), 2.).b, film = smoothstep(1.9 + 1.2 * lap, .2, edge), level = .475 + .09 * lap * exp(-edge * .5) + .22 * film + .05 * big, blur_ = .030 + .16 * smoothstep(.01, .25, fwidth(s) + fwidth(u)), pud = smoothstep(-blur_, blur_, level - high);
    vec4 rip = wv(q / 2.6 + vec2(uTime * .03, 0.)); vec2 slope = mix(bump * .55, rip.xy * .0085 * (1. + 5. * film), pud) * mix(.35, 1., near_); vec3 n = normalize(vec3(0., 1., 0.) + S * slope.x + O * slope.y);
    /* dark because it's wet; under the water a little darker still */ vec3 alb = sand * vec3(1.05, .93, .76) * mix(.95, .42, pud) * (.85 + .3 * big);
    float net_ = nets(vW), sideA = exp(-max(HALF - u, 0.) / 4.), sideB = exp(-max(HALF + u, 0.) / 4.); vec3 through = glow(2.6 + .5 * edge) * (.35 + .75 * net_) * (.35 + .9 * (sideA + sideB)) * .75 * grownAt(s); through = warmed(through, clamp(sideA * 1.3, 0., 1.) * fireAt(s, 8., 1.));
    float sh = keyShade(vW, vec3(0., 1., 0.)), key = max(dot(n, uKeyDir), 0.) * sh; vec3 E = uKey * key * (.18 + 1.15 * net_) + around(n) * .55 + through; vec3 col = alb * E * (.45 + .55 * sh);
    /* mirrored: the walls as high as the ray goes, then the sky */ vec3 M = reflect(V, n); M.y = max(abs(M.y), .02); vec2 P = vW.xz + vec2(RW, 0.), D = M.xz; float dd = max(dot(D, D), 1e-4), pd = dot(P, D), pp = dot(P, P), t = (-pd + sqrt(max(pd * pd - dd * (pp - (RW + HALF + .5) * (RW + HALF + .5) /* (the foot of the wall) */), 0.))) / dd, g = 1.; { float i_ = pd * pd - dd * (pp - (RW - HALF - .5) * (RW - HALF - .5)); if (i_ > 0.) { float t2 = (-pd - sqrt(i_)) / dd; if (t2 > 0. && t2 < t) { t = t2; g = -1.; } } }
    vec2 hit = P + D * t; float hs = atan(hit.y, hit.x) * RW, hy = M.y * t; vec3 mir = mix(wallAt(hs, hy, g, 1.), mix(mix(uSkyLow, uSkyUp, smoothstep(.0, .8, M.y)), shutAt(s) > .01 ? wallAt(s, 8., 1., 1.) : vec3(0.), shutAt(s)), smoothstep(topAt(hs, g) - 1., topAt(hs, g) + 1.5, hy)); if (uTwinOn > .5) { /* whoever stands there stands in the puddle too, head down (makeTwin) */ vec4 c = uTwinM * vec4(vW, 1.); vec2 tv = c.xy / c.w * .5 + .5 + slope * vec2(.10, .30); vec4 t = textureLod(uTwin, tv, 1. + 1.5 * (1. - pud)); mir = mix(mir, pow(max(t.rgb / max(t.a, .01), 0.), vec3(1.9)) * .75, t.a); }
    float Fr = .02 + .98 * pow(1. - clamp(-dot(n, V), 0., 1.), 5.), gloss = mix(.32, 1., pud); col = mix(col, mir * 1.15, clamp(Fr * gloss * 1.25 + .045 * pud, 0., 1.)); { vec3 H = normalize(uKeyDir - V); col += uKey * pow(max(dot(n, H), 0.), mix(70., 500., pud)) * mix(.10, 1.2, pud) * .5; }
#ifdef RISE
    /* before the light comes: the stars lie in what is left standing there */ col += vec3(.34, .44, .54) * smoothstep(.66, .78, texture2D(uN, q * .42 + slope * 2. + vec2(0., uTime * .012)).b) * pud * (1. - uDim) * .40;
#endif
    /* the lace that the walls leave on it */ float fo = clamp(1.02 * exp(-max(edge + .42 + .25 * lap, 0.) / (.62 + .42 * lap)), 0., .92); if (fo > .02) { vec4 t0 = texture2D(uFoam, (q + vec2(uTime * .05, sign(u) * uTime * .10)) * .26), t1 = t0; if (uPlain < 1.) t1 = mix(texture2D(uFoam, q * .061 + .4), t0, uPlain); float pat = t0.r * .6 + t1.r * .4, cover = smoothstep(1.02 - fo, 1.30 - fo, pat) * sqrt(fo); vec3 lit = uKey * .30 * (.5 + .5 * t0.g) + around(vec3(0., 1., 0.)) * 1.3 + glow(2.) * .7 ; col = mix(col, vec3(.80, .88, .86) * lit * .62, cover * .9); }
    col *= mix(.80, 1., smoothstep(-.5, 1., edge)); gl_FragColor = vec4(develop(haze(max(col, 0.), vW, vD)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
async function picture(name) { const b = await (await need(BASE + name)).blob(), i = await createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }), t = new THREE.Texture(i); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }
const TWIN = { uTwin: { value: null }, uTwinM: { value: new THREE.Matrix4() }, uTwinOn: { value: 0 } };
/** the people once more, seen from under the ground (medium and high): only for what the puddles mirror. keep(o) = does this child of the scene belong in it? */
export function makeTwin(part = .5) {
    const cam = new THREE.PerspectiveCamera(), size = new THREE.Vector2(), old = new THREE.Color(), X = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(); let rt = null;
    return { draw(r, scene, eye, hide) {
        r.getDrawingBufferSize(size); const w = Math.max(2, size.x * part | 0), h = Math.max(2, size.y * part | 0); if (!rt || rt.width !== w || rt.height !== h) { if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); }
        X.setFromMatrixPosition(eye.matrixWorld); eye.getWorldDirection(D); Y.set(0, 1, 0).applyQuaternion(eye.quaternion); cam.position.set(X.x, -X.y, X.z); cam.up.set(Y.x, -Y.y, Y.z); cam.lookAt(X.x + D.x, -X.y - D.y, X.z + D.z); cam.projectionMatrix.copy(eye.projectionMatrix); cam.projectionMatrixInverse.copy(eye.projectionMatrixInverse); cam.updateMatrixWorld(); TWIN.uTwinM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        const off = hide.filter(o => o.visible), a = r.getClearAlpha(), au = r.autoClear, bg = scene.background; off.forEach(o => { o.visible = false; }); r.getClearColor(old); scene.background = null; r.setRenderTarget(rt); r.setClearColor(0, 0); r.autoClear = true; TWIN.uTwinOn.value = 0; r.render(scene, cam); r.setRenderTarget(null); r.setClearColor(old, a); r.autoClear = au; scene.background = bg; off.forEach(o => { o.visible = true; }); TWIN.uTwin.value = rt.texture; TWIN.uTwinOn.value = 1;
    }, dispose() { if (rt) rt.dispose(); TWIN.uTwin.value = null; TWIN.uTwinOn.value = 0; } };
}
/** across, high(s): for the beach of the opening */
export async function makeWet({ from, to, defines = {}, across = [-HALF - 3, 0, HALF + 3], step = 3, high = () => 0 }) {
    const [c, n] = await Promise.all([picture("sand_c.webp"), picture("sand_n.webp")]), L = []; for (let s = from; s < to + .1; s += step) { const a = heading(s), t = [Math.sin(a), 0, Math.cos(a)]; L.push(across.map(u => { const [x, z] = at(s, u); return { p: [x, high(s), z], n: [0, 1, 0], t, way: [s, 0, u] }; })); }
    const geo = sheet(L), mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines, side: THREE.DoubleSide, uniforms: { ...U, ...W, ...F, ...G_, uSandC: { value: c }, uSandN: { value: n }, ...TWIN } }), mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.noShadow = true; mesh.name = "wet";
    return { mesh, dispose() { geo.dispose(); mat.dispose(); for (const t of [c, n]) { t.dispose(); t.image.close && t.image.close(); } mesh.removeFromParent(); } };
}
