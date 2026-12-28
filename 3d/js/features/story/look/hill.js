// THE SKY OVER THE HILL, seen from the baker's roof (and once from the steps in the lane): dawn, night, dust, fire, with their glow and their smoke. The House itself stands before it as a real shape (look/farhouse.js).
//   const hill = await makeHill("sunrise" | "night" | "siege" | "burning" | "steps", { base }); scene.add(hill.obj); hill.light(0…1) = how far the light has come (sunrise, night, burning) · hill.draw() before each picture · hill.dispose()
// One draw: the painting lies in its sky, and glow, smoke and the thread of smoke are light over it. Behind it is a sheet as large as the whole sky on that side, always behind everything else, however far that is; it fades into the stage's own sky at its rim.
import * as THREE from "three";
import { U } from "./light.js";
import { picture, prepare } from "./pack.js";
/** where the card stands on the stage (outline.json › card) */
const PLACE = { roof: { at: [72.89, -89.32], bottom: 4, turn: -39.5 }, steps: { at: [75.779, -68.502], bottom: 4, turn: -36 } }, CARD = [26, 19.5], KINDS = ["sunrise", "night", "siege", "burning", "steps"], X = [-1400, 1400], Y = [-400, 1200];
const FRAG = `precision highp float; varying vec2 q; uniform sampler2D uVeil; uniform float uTime, uK, uGrain; uniform vec2 uWall;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 c(float r, float g, float b) { return pow(vec3(r, g, b) / 255., vec3(2.2)); }
void main() {
    vec2 p = vec2(q.x - 12.7, q.y + 1.3); float wall = uWall.x + q.x * uWall.y, h = p.y - 3., T = uTime; vec3 col;
#if KIND == 0          /* the sun comes up far to the right: first everything is blue, then the light runs along it */
    float g = clamp(h / 34., 0., 1.), s = exp(-pow((p.x - 62.) / 52., 2.)), k = smoothstep(0., .35, uK); col = mix(c(242., 195., 156.), c(195., 180., 196.), smoothstep(0., .38, g)); col = mix(col, c(127., 149., 189.), smoothstep(.25, 1.1, g)) + c(255., 176., 102.) * s * exp(-max(h, 0.) / 10.) * .9;
    float cl = texture2D(uVeil, vec2(p.x * .0062 + T * .0006, p.y * .026)).b * .65 + texture2D(uVeil, vec2(p.x * .016 + T * .0011, p.y * .07 + .3)).r * .35; cl = smoothstep(.46, .74, cl) * exp(-pow((h - 17.) / 11., 2.)); col = mix(col, c(255., 201., 160.) * 1.05, .55 * cl * (.65 + .55 * s)); col *= mix(vec3(.50, .56, .74), vec3(1.), k);
    RIDGE(c(165., 143., 168.) * .9 * mix(.62, 1., k) + c(255., 185., 138.) * .18 * s)
    col = mix(col, c(232., 194., 166.) * mix(.6, 1., k), .42 * exp(-abs(p.y - wall) / 2.2));
    float n = texture2D(uVeil, vec2(p.x * .06, p.y * .035 - T * .012)).b - .5, cx = 7.10 + .16 * n * clamp((p.y - 15.) / 9., 0., 1.6), wd = .24 + .011 * max(p.y - 13., 0.), th = exp(-pow((p.x - cx) / wd, 2.)) * smoothstep(11., 14.2, p.y) * exp(-max(p.y - 24., 0.) / 17.) * (.78 + .5 * n); col = mix(col, mix(c(143., 135., 144.), c(255., 220., 180.), smoothstep(-.22, .22, p.x - cx) * k), .64 * th);          /* the thread of smoke: straight up, and no wind moves it */
    float late = smoothstep(.55, 1., uK), e = p.x - 9.0; col += c(255., 240., 204.) * late * (1.6 * exp(-pow(e / .09, 2.)) * smoothstep(5., 8., p.y) * smoothstep(14.1, 13.7, p.y) + (.34 + .03 * sin(T * .7)) * exp(-pow(e / 1.2, 2.)) * exp(-pow((p.y - 11.5) / 3.6, 2.))); col = mix(col, c(226., 189., 166.) * mix(.6, 1., k), .26 * exp(-max(p.y - wall, 0.) / 2.4));
#elif KIND == 1        /* a clear night, and in one place it's like day: the lamps stand behind the hall */
    float g = clamp(h / 44., 0., 1.), b = uK * (1. + .035 * sin(T * .9) + .025 * sin(T * 2.3 + 1.)); vec2 o = vec2(p.x - 15.4, p.y - 4.5); float n = texture2D(uVeil, p * vec2(.012, .017) + vec2(T * .002, -T * .003)).b - .5; o *= 1. + .16 * n; float g1 = exp(-length(o / vec2(8.5, 6.5))), g2 = exp(-length(o / vec2(24., 15.)));
    col = mix(c(30., 38., 78.), c(8., 12., 30.), g); vec2 sp = q * 1.15, i = floor(sp); float r = hash(i); col += vec3(.8, .85, 1.) * step(.90, r) * (.25 + .75 * hash(i + 3.)) * smoothstep(.13, .0, length(fract(sp) - .5 - .35 * (vec2(hash(i + 7.), hash(i + 13.)) - .5))) * smoothstep(6., 16., p.y) * (1. - min(g2 * b * 2.2, 1.)); col += c(255., 196., 116.) * 2.1 * g1 * b + c(214., 112., 48.) * .30 * g2 * b;
    RIDGE(c(17., 20., 42.) + c(201., 112., 46.) * .30 * g2 * b)
#elif KIND == 3        /* the light is its own. No flames: glow, and the smoke that carries it. Slow, all of it */
    float g = clamp(h / 40., 0., 1.), b = uK * (1. + .05 * sin(T * .55) + .04 * sin(T * 1.27 + 2.)), rise = T * .012; col = mix(c(40., 23., 16.), c(12., 11., 13.), g); float lean = max(p.y - 10., 0.) * .20; vec2 o = vec2(p.x - 1. - lean * .6, p.y - 11.5); RIDGE(c(25., 17., 14.))
    col += c(255., 106., 38.) * .62 * exp(-pow(o.x / 15., 2.) - pow(o.y / 8., 2.)) * b + c(150., 68., 30.) * .24 * exp(-pow((p.x - 1. - lean) / 25., 2.) - pow((p.y - 20.) / 21., 2.)) * b;
    vec2 sv = vec2((p.x - lean * 1.1) * .034, p.y * .027 - rise); vec4 v1 = texture2D(uVeil, sv), v2 = texture2D(uVeil, sv * 2.3 + vec2(.37 + T * .002, -rise * .8)); float f = v1.r * .68 + v2.r * .32, rim = v1.g * .7 + v2.g * .3, co = exp(-pow((p.x - 1. - lean) / (9. + max(p.y - 10., 0.) * .55), 2.)) * smoothstep(3., 12., p.y), den = clamp(co * (2.5 * f - .16), 0., 1.) * smoothstep(0., .5, uK);
    float br = exp(-max(p.y - 11.5, 0.) / 10.) * clamp(.24 + .85 * rim * f, 0., .8) * b; vec3 sm = c(22., 17., 15.) + c(235., 118., 56.) * .52 * br * (1. - .35 * den) + c(255., 170., 96.) * .08 * br * br; col = mix(col, sm, .90 * den);
    col = mix(col, c(112., 50., 26.) * b, .22 * exp(-pow((p.y - wall) / 1.8, 2.)) * exp(-pow((p.x + 1.) / 16., 2.)));
#else                  /* by day, through the dust. The thread of smoke isn't there any more */
    float g = clamp(h / 40., 0., 1.), n = texture2D(uVeil, vec2(p.x * .0095 + T * .0016, p.y * .02)).b - .5; col = mix(c(211., 197., 164.), c(169., 176., 176.), g) * (1. + .12 * n);
    RIDGE(c(191., 178., 148.))
    col = mix(col, c(207., 192., 160.), clamp((.30 + .5 * n) * exp(-abs(p.y - wall) / 3.4), 0., 1.));
#endif
    vec2 e2 = smoothstep(vec2(${X[0]}., ${Y[0]}.), vec2(${X[0] + 300}., ${Y[0] + 100}.), q) * smoothstep(vec2(${X[1]}., ${Y[1]}.), vec2(${X[1] - 300}., ${Y[1] - 300}.), q); col = max(col, 0.); col = pow(col / (1. + .30 * col), vec3(1. / 2.2)) + (hash(gl_FragCoord.xy + fract(T) * 61.) - .5) * uGrain; gl_FragColor = vec4(col, e2.x * e2.y);
}`;
/** Call it one scene earlier: the files are fetched, so that the sky and the House are there when the scene opens. */
export const prepareHill = ({ base = "assets/story/" } = {}) => prepare([base + "jerusalem/hill/veil"], { size: 1 }).then(() => Promise.all(["jerusalem/hill/veil.webp", "jerusalem/hill/veila.webp", "mountwalk/mount_far.bin"].map(f => fetch(base + f).then(r => r.blob())))).catch(() => 0);
/** ridge: the line of the hills behind it, 16 heights from the left rim of the sheet to the right (null = none is seen) */
export async function makeHill(kind, { base = "assets/story/", ridge = null, at = null } = {}) {
    const n = KINDS.indexOf(kind); if (n < 0) throw new Error(`hill: no picture "${kind}"`); const steps = kind === "steps", S = PLACE[steps ? "steps" : "roof"], veil = await picture(base + "jerusalem/hill/veil", { size: 1, repeat: true });
    const u = { uVeil: { value: veil }, uTime: U.uTime, uGrain: U.uGrain, uK: { value: 1 }, uWall: { value: new THREE.Vector2(...(steps ? [6.47, 0.1141] : [4.25, 0.0491])) }, uRidge: { value: ridge || new Array(16).fill(-9) } };
    const line = ridge ? `{ float rx = clamp((q.x - (${X[0]}.)) / ${X[1] - X[0]}. * 15., 0., 14.999); int ri = int(rx); float ry = 0., ra = 0., rb = 0.; for (int i = 0; i < 15; i++) if (i == ri) { ra = uRidge[i]; rb = uRidge[i + 1]; } ry = mix(ra, rb, smoothstep(0., 1., fract(rx))) + .16 * (texture2D(uVeil, vec2(q.x * .03, .2)).b - .5); col = mix(col, C, smoothstep(-.06, .06, ry - q.y)); }` : "";
    const g = new THREE.PlaneGeometry(X[1] - X[0], Y[1] - Y[0]).translate((X[0] + X[1]) / 2 - CARD[0] / 2, (Y[0] + Y[1]) / 2, 0), m = new THREE.ShaderMaterial({ defines: { KIND: n === 4 ? 2 : n }, uniforms: u, transparent: true, depthWrite: false, vertexShader: `varying vec2 q; void main() { q = position.xy + vec2(${CARD[0] / 2}., 0.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99998; /* (no far plane cuts it, no wall lies behind it) */ }`, fragmentShader: (ridge ? "uniform float uRidge[16];\n" : "") + `#define RIDGE(C) ${line}\n` + FRAG }), obj = new THREE.Mesh(g, m);
    m.fragmentShader = m.fragmentShader.replace(/^([\s\S]*?)(precision highp float; varying vec2 q; uniform sampler2D uVeil; [^\n]*)/, (_, a, b) => `${b}\n${a}`);          // (the precision has to come first)
    obj.name = "hill"; obj.frustumCulled = false; obj.userData.noShadow = true; obj.renderOrder = 11; const P = at || S; obj.position.set(P.at[0], P.bottom, P.at[1]); obj.rotation.y = P.turn * Math.PI / 180; let gone = false;
    const better = (t, k, set) => t && t.userData.better && t.userData.better.then(b => { if (!b) return; if (gone) return b.dispose(); u[k].value = b; t.dispose(); }); better(veil, "uVeil");
    return { obj, kind, u, /** 0 = before the light, 1 = all of it. Sunrise: 0 → 1 in about half a minute; night and burning: with the light on the courtyard's wall */ light(k) { u.uK.value = Math.max(0, Math.min(1, k)); return this; }, get bytes() { return u.uVeil.value ? u.uVeil.value.userData.bytes || 0 : 0; }, dispose() { gone = true; obj.removeFromParent(); g.dispose(); m.dispose(); u.uVeil.value.dispose(); } };
}
