// features/space/moon/ground-prints.js: 👣 where she has been. Every boot leaves a sole in the dust: pressed in, with bars across it and a hem of dust pushed up round it that catches the light. No wind ever comes: they stay, and are the same ones
// on her next trip. One draw for all of them (hers and everybody else's), nothing downloaded; the relief is worked out in the shader and lit by the same sun as the ground.
//  Saved as a string of at most 1.6 KB: a letter for the version, then seven letters a print (where to 1.2 cm, which way to 1.4°, which boot, how deep). pack() and unpack() are pure; nothing that is read back is believed before it is looked at.
import * as THREE from "three";
import { GROUND, PRINTS } from "./moon-data.js";
import { CAST, MOON, PLACE } from "./ground-look.js";

const A64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", V = "a", SPAN = 192, TAU = Math.PI * 2, LIM = GROUND.edge + 1;
const IN64 = new Map([...A64].map((c, i) => [c, i])), wrap = a => ((a % TAU) + TAU) % TAU;
/** [{ x, z, yaw, left, deep 0..3 }] → the string */
export function pack(l) {
    let s = V; for (const p of l.slice(-PRINTS.max)) { const q = v => Math.max(0, Math.min(16383, Math.round((v / SPAN + 0.5) * 16383))), x = q(p.x), z = q(p.z), y = Math.round(wrap(p.yaw || 0) / TAU * 256) & 255, b = (p.left ? 1 : 0) | (Math.max(0, Math.min(3, p.deep | 0)) << 1);
        s += A64[x >> 8] + A64[(x >> 2) & 63] + A64[((x & 3) << 4) | (z >> 10)] + A64[(z >> 4) & 63] + A64[((z & 15) << 2) | (y >> 6)] + A64[y & 63] + A64[b]; } return s;
}
/** The string → prints. Nonsense → none of it, or all but the part that is nonsense */
export function unpack(s) {
    const l = []; if (typeof s !== "string" || s[0] !== V || s.length > 1 + 7 * PRINTS.max || (s.length - 1) % 7) return l;
    for (let i = 1; i < s.length; i += 7) { const c = [0, 1, 2, 3, 4, 5, 6].map(k => IN64.get(s[i + k])); if (c.some(q => q === undefined) || c[6] > 7) continue; const x = (c[0] << 8) | (c[1] << 2) | (c[2] >> 4), z = ((c[2] & 15) << 10) | (c[3] << 4) | (c[4] >> 2), p = { x: (x / 16383 - 0.5) * SPAN, z: (z / 16383 - 0.5) * SPAN, yaw: ((((c[4] & 3) << 6) | c[5]) / 256) * TAU, left: !!(c[6] & 1), deep: c[6] >> 1 }; if (Math.hypot(p.x, p.z) <= LIM) l.push(p); } return l;
}
/** What somebody else sends: [[x, z, yaw, left?, deep?] …] or the same as objects → checked prints */
export const theirs = l => (Array.isArray(l) ? l : []).slice(-PRINTS.friend).map((p, i) => (Array.isArray(p) ? { x: p[0], z: p[1], yaw: p[2], left: p.length > 3 ? !!p[3] : !!(i & 1), deep: p.length > 4 ? p[4] : 1 } : p)).filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.hypot(p.x, p.z) <= LIM).map(p => ({ x: p.x, z: p.z, yaw: Number.isFinite(p.yaw) ? p.yaw : 0, left: !!p.left, deep: Math.max(0, Math.min(3, p.deep | 0)) }));

const VERT = `attribute vec4 aP, aN; varying vec2 vQ; varying vec3 vP; varying vec4 vI; uniform vec3 uEye;
void main() { float c = cos(aP.w), s = sin(aP.w); vec2 q = position.xz * vec2(0.17, 0.25); vQ = q; vec2 o = vec2(q.x * c + q.y * s, -q.x * s + q.y * c); vec3 n = vec3(aN.x, sqrt(max(0.05, 1.0 - dot(aN.xy, aN.xy))), aN.y); float y = -(n.x * o.x + n.z * o.y) / n.y, d = distance(uEye, aP.xyz);
 vP = vec3(aP.x + o.x, aP.y + y, aP.z + o.y); vI = vec4(c, s, aN.zw); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP + vec3(0.0, 0.004 + 0.0035 * d, 0.0), 1.0); }`;
const FRAG = `varying vec2 vQ; varying vec3 vP; varying vec4 vI; ${MOON}${CAST}${PLACE}
// how high the dust lies there, metres (0 = as it was): the sole, a little waist in it, bars across, the hem. x to her left, y forward
float relief(vec2 q) {
    q.x -= vI.z * 0.10 * q.y * q.y * 4.0; float w = 0.070 + 0.010 * smoothstep(-0.02, 0.10, q.y) - 0.011 * exp(-pow((q.y + 0.028) / 0.045, 2.0)), y = max(0.0, abs(q.y) - (0.150 - w)); float d = length(vec2(q.x, y)) - w;      // (− inside the sole)
    float deep = 0.013 + 0.007 * vI.w, bar = 0.5 + 0.5 * cos(q.y * 6.2832 / 0.036), heel = smoothstep(0.010, 0.0, abs(q.y + 0.045) - 0.004), inside = smoothstep(0.004, -0.007, d);
    return -deep * inside * (1.0 - 0.42 * bar * smoothstep(-0.006, -0.018, d) - 0.40 * heel) + (0.0055 + 0.0035 * vI.w) * exp(-pow((d - 0.011) / 0.011, 2.0)) * (0.75 + 0.35 * sin(atan(q.x, q.y) * 5.0 + vP.x * 9.0));
}
void main() {
    vec2 p = vP.xz; vec3 e = uEye - vP; float d = length(e), alb, own; vec3 v = e / d, n; groundAt(p, d, n, alb, own); float px = max(0.0025, max(fwidth(vQ.x), fwidth(vQ.y)) * 0.75), h = relief(vQ);
    vec2 g = vec2(relief(vQ + vec2(px, 0.0)) - relief(vQ - vec2(px, 0.0)), relief(vQ + vec2(0.0, px)) - relief(vQ - vec2(0.0, px))) / (2.0 * px); vec2 gw = vec2(g.x * vI.x + g.y * vI.y, -g.x * vI.y + g.y * vI.x);
    // its own small shadow: what stands between here and the sun?
    vec2 s = normalize(uSun.xz), sq = vec2(s.x * vI.x - s.y * vI.y, s.x * vI.y + s.y * vI.x); float tn = uSun.y / length(uSun.xz), sh = 1.0; for (int i = 1; i < 5; i++) { float t = float(i) * 0.015; sh = min(sh, smoothstep(0.0025, -0.0015, relief(vQ + sq * t) - h - tn * t)); }
    float in0 = smoothstep(0.0, -0.006, h), edge = smoothstep(0.17, 0.13, abs(vQ.x)) * smoothstep(0.25, 0.20, abs(vQ.y)), k = clamp(abs(h) * 260.0 + length(g) * 3.0 + (1.0 - sh), 0.0, 1.0) * edge; if (k < 0.01) discard;
    float c = clearOf(p).x, w = max(0.012, fwidth(c) * 0.7), sun = min(smoothstep(-w, w + 0.02, c - 0.012), castLit(vP, 1.0)); n = normalize(vec3(n.x - gw.x * 1.15, n.y, n.z - gw.y * 1.15));
    gl_FragColor = vec4(moonLight(n, alb * mix(1.06, 0.80, in0), sun * sh * mix(own, 1.0, in0 * 0.8), v), k);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
/** kit = ground-look.js › lightKit, F = the form, saved = the string */
export function makePrints(kit, F, saved = "", tier = "medium") {
    const MAX = PRINTS.max + ({ small: 160, low: 480, medium: 1000, high: 1800 }[tier] || 480), g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const P = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), N = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); P.setUsage(THREE.DynamicDrawUsage); N.setUsage(THREE.DynamicDrawUsage); g.setAttribute("aP", P); g.setAttribute("aN", N); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ name: "moonprint", uniforms: kit.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), obj = new THREE.Mesh(g, m), hers = [], more = new Map(), n = { x: 0, y: 1, z: 0 }; obj.name = "Moon_prints"; obj.frustumCulled = false; obj.renderOrder = 3; kit.own.push(g, m); let head = 0, ver = 0;
    const put = (i, p) => { F.slope(p.x, p.z, n, 0.2); P.setXYZW(i, p.x, F.h(p.x, p.z), p.z, p.yaw); N.setXYZW(i, n.x, n.z, p.left ? 1 : -1, p.deep || 0); }, all = () => { P.clearUpdateRanges(); N.clearUpdateRanges(); P.needsUpdate = N.needsUpdate = true; ver++; };
    // hers lie in the first PRINTS.max places, round and round; whoever else walks here has the places behind them, the newest key first when there are too many
    const count = () => { let c = PRINTS.max; for (const l of [...more.values()].reverse()) for (const p of l) if (c < MAX) put(c++, p); const any = c > PRINTS.max; if (any) for (let i = hers.length; i < PRINTS.max; i++) { P.setXYZW(i, 0, -1e4, 0, 0); N.setXYZW(i, 0, 0, 0, 0); } g.instanceCount = any ? c : hers.length; obj.visible = g.instanceCount > 0; };
    const set = l => { hers.length = 0; head = 0; for (const p of l.slice(-PRINTS.max)) { hers.push(p); put(hers.length - 1, p); } count(); all(); };
    const api = {
        obj, get list() { return hers.slice(head).concat(hers.slice(0, head)); }, get n() { return hers.length; }, get drawnN() { return g.instanceCount; }, get ver() { return ver; },
        /** Her own last n, oldest first: [x, z, yaw, left, deep], rounded for the wire */
        last: (n = 12) => api.list.slice(-n).map(p => [+p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(2), p.left ? 1 : 0, p.deep | 0]),
        /** One more of hers. deep: 0 standing, 1 walking, 2 a long step, 3 down from a jump */
        add(x, z, yaw, left, deep = 1) { const p = { x, z, yaw, left: !!left, deep }; let i; if (hers.length < PRINTS.max) { i = hers.length; hers.push(p); } else { i = head; hers[i] = p; head = (head + 1) % PRINTS.max; } put(i, p); for (const a of [P, N]) { a.addUpdateRange(i * 4, 4); a.needsUpdate = true; } ver++; if (i >= g.instanceCount) g.instanceCount = i + 1; obj.visible = true; },
        /** Somebody else's: key = whose, l = [[x, z, yaw] …] (empty or null = gone). Shown, never saved, at most PRINTS.friend a key; all keys in the one mesh */
        others(key, l) { const ok = theirs(l); more.delete(String(key)); if (ok.length) more.set(String(key), ok); count(); all(); },
        save: () => pack(api.list), load: s => set(unpack(s)),
    }; set(unpack(saved)); return api;
}
