// features/space/moon/live-wall.js: 📺 the moon on the walls of Times Square-ish: the two bent corners at the waist (the whole picture on each side of the corner), the tower (one tall picture over two screens, the title over it). One mesh, one draw, one small sheet of words.
import * as THREE from "three";
import { SCREENS, SEGS, on } from "../../timessq/layout.js";
import { pieces, meet } from "../../timessq/screens.js";
import { PIC, TITLE, W } from "./live-data.js";

const SHEET = [1024, 768], ROW = 128, by = id => SCREENS.find(s => s.id === id), OUT = id => (id === "w3-big" ? 0.86 : 1.02);          // (live.js, her face on w3-big, hangs at 1.0: before ours)
/** The panels: [{ ids it covers, w, h, quads: [[A, B, y0, y1, u0, u1, v0, v1]] }]. skip = screens somebody else has now. */
export function panels(skip = new Set()) {
    const out = [], q = (id, k, ids) => { const S = by(id), P = pieces(S.parts).list, p = P[k], b = OUT(id), A = on(p.s, p.l, b), B = on(p.s, p.r, b); if (P[k + 1]) Object.assign(B, meet(p, P[k + 1], b)); if (P[k - 1]) Object.assign(A, meet(P[k - 1], p, b)); out.push({ ids: ids || [id], kind: 0, w: Math.hypot(B.x - A.x, B.z - A.z), h: S.y1 - S.y0, quads: [[A, B, S.y0, S.y1, 0, 1]] }); };
    for (const id of PIC) if (!id.startsWith("tower")) if (!skip.has(id)) for (let k = 0; k < by(id).parts.length; k++) q(id, k);
    const lo = !skip.has("tower-1") && by("tower-1"), hi = !skip.has("tower-2") && by("tower-2");
    if (lo && hi) { q("tower-1", 0, ["tower-1", "tower-2"]); const p = out[out.length - 1], [A, B] = p.quads[0], H = hi.y1 - lo.y0; p.h = H; p.quads = [[A, B, lo.y0, lo.y1, 0, (lo.y1 - lo.y0) / H], [A, B, hi.y0, hi.y1, (hi.y0 - lo.y0) / H, 1]]; } else if (lo) q("tower-1", 0); else if (hi) q("tower-2", 0);
    if (!skip.has(TITLE)) { q(TITLE, 0); out[out.length - 1].kind = 1; } return out;
}
export const ids = P => [...new Set(P.flatMap(p => p.ids))];
export const ALL = PIC.concat(TITLE);

const FRAG = `varying vec2 vUv; varying vec4 vP; uniform sampler2D tPic, tW; uniform float uT, uK, uAsp, uNew;
float h1(float n) { return fract(sin(n * 91.7) * 43758.5); }
vec4 row(float r, vec2 q) { if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return vec4(0.0); return texture2D(tW, vec2(q.x, 1.0 - (r + 1.0 - q.y) / 6.0)); }
void main() {
    vec2 q = vUv, m = vP.yz; float asp = m.x / m.y, rows = floor(m.y * 2.2), r = floor(q.y * rows);
    if (step(h1(r + 3.0) * 0.7, vP.w * 1.05 - 0.02) < 0.5) discard;                     // (it comes on in strips, like the other one)
    vec2 e = min(q, 1.0 - q) * m; vec3 col = vec3(0.0); float wob = vP.w < 1.0 ? (h1(r + floor(uT * 24.0)) - 0.5) * 0.05 * (1.0 - vP.w) : 0.0;
    if (vP.x < 0.5) {
        vec2 p = q - 0.5; if (asp < uAsp) p.x *= asp / uAsp; else p.y *= uAsp / asp; vec3 c = texture2D(tPic, p + 0.5 + vec2(wob, 0.0)).rgb * uK; col = 1.0 - exp(-c * 0.98); col = mix(col, col * col * (3.0 - 2.0 * col), 0.45);
        float g = min(m.x, m.y * 1.35); // the words keep one size on every wall
        // LIVE, its red box and its dot
        vec2 t = (vec2(q.x * m.x, (1.0 - q.y) * m.y) - vec2(0.045, 0.055) * g) / g; vec2 b = vec2(0.255, 0.082); float in1 = step(0.0, t.x) * step(t.x, b.x) * step(0.0, t.y) * step(t.y, b.y); vec4 w = row(0.0, vec2((t.x - 0.045) / (b.x - 0.045), 1.0 - t.y / b.y)); col = mix(col, mix(vec3(0.72, 0.0, 0.04), vec3(1.0), w.a), in1); col = mix(col, vec3(1.0), in1 * smoothstep(0.016, 0.011, length(t - vec2(0.026, 0.041))) * step(0.5, fract(uT * 0.8)));
        // her name, and a line under it
        col *= 1.0 - 0.45 * smoothstep(0.30, 0.0, q.y); vec2 n = vec2((q.x - 0.5) * m.x / g + 0.5, q.y * m.y / g); w = row(1.0, vec2((n.x - 0.10) / 0.80, (n.y - 0.092) / 0.100)); col = mix(col, w.rgb, w.a); w = row(2.0, vec2((n.x - 0.14) / 0.72, (n.y - 0.012) / 0.088)); col = mix(col, w.rgb, w.a);
    } else { col = mix(vec3(0.004, 0.006, 0.02), vec3(0.03, 0.05, 0.13), q.y); vec2 s = floor(q * m * 1.6); float st = step(0.965, h1(s.x * 7.3 + s.y * 151.7)); col += st * (0.25 + 0.75 * h1(s.x + floor(uT * 0.7 + s.y))) * smoothstep(0.28, 0.0, length(fract(q * m * 1.6) - 0.5)); vec2 z = vec2((q.x - 0.03) / 0.94, (q.y - 0.5) * m.y / (0.94 * m.x) * 4.0 + 0.5); vec4 w = q.y > 0.5 ? row(3.0, vec2(z.x, z.y * 1.0 - 0.45)) : row(4.0, vec2(z.x, z.y + 0.45)); col = mix(col, w.rgb, w.a); }
    col += vec3(0.10) * uNew;
    vec2 L = q * m * 7.0; float px = max(fwidth(L.x), fwidth(L.y)); col *= mix(1.18 - 0.62 * smoothstep(0.30, 0.52, length(fract(L) - 0.5)), 0.94, smoothstep(0.25, 0.75, px));         // (the little lamps, near enough to see them)
    col *= smoothstep(0.0, 0.16, min(e.x, e.y)); gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
}`;
export function buildWall({ skip, pic = null, asp = 1.4 } = {}) {
    const P = panels(skip), pos = [], uv = [], p3 = []; for (const p of P) for (const [A, B, y0, y1, v0, v1] of p.quads) for (const [q, y, u, v] of [[A, y0, 0, v0], [B, y0, 1, v0], [B, y1, 1, v1], [A, y0, 0, v0], [B, y1, 1, v1], [A, y1, 0, v1]]) { pos.push(q.x, y, q.z); uv.push(u, v); p3.push(p.kind, p.w, p.h, ALL.indexOf(p.ids[0])); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute("aP", new THREE.Float32BufferAttribute(p3, 4)); geo.computeBoundingSphere();
    const cv = document.createElement("canvas"); cv.width = SHEET[0]; cv.height = SHEET[1]; const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.ShaderMaterial({ name: "MoonLiveWall", uniforms: { tPic: { value: pic }, tW: { value: tex }, uT: { value: 0 }, uOn: { value: 0 }, uK: { value: 1 }, uAsp: { value: asp }, uNew: { value: 0 }, uS: { value: ALL.map(() => 1) } }, vertexShader: `uniform float uOn, uS[${ALL.length}]; attribute vec4 aP; varying vec2 vUv; varying vec4 vP; void main() { vUv = uv; vP = vec4(aP.xyz, min(uOn, uS[int(aP.w + 0.5)])); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: FRAG });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = "MoonLiveWall"; mesh.visible = false; mesh.renderOrder = -3; mesh.matrixAutoUpdate = false; let key = "";
    const say = (s, r, y, h, o = {}) => { g.font = `900 ${h}px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; const Y = r * ROW + y; if (o.line !== 0) { g.lineWidth = o.line || 16; g.strokeStyle = "#0B0E1A"; g.strokeText(s, SHEET[0] / 2, Y, 990); } g.fillStyle = o.ink || "#FFF8EE"; if (o.stretch) { g.save(); g.translate(SHEET[0] / 2, Y); g.scale(o.stretch, 1); g.fillText(s, 0, 0, 990 / o.stretch); g.restore(); } else g.fillText(s, SHEET[0] / 2, Y, 990); };
    return {
        mesh, mat, tex, panels: P, ids: ids(P),
        /** How far our picture is open on one screen (1 all of it … 0 gone, in the same strips): that one's ad is having its turn. */
        side(id, k) { mat.uniforms.uS.value[ALL.indexOf(id)] = k; }, open: id => mat.uniforms.uS.value[ALL.indexOf(id)],
        /** What stands on it: mode "live" | "early", her name, the line. Painted only when it changes. */
        words(mode, name, line) { const k = [mode, name, line].join("|"); if (k === key) return false; key = k; g.clearRect(0, 0, ...SHEET); const T = W.title[mode]; g.save(); g.scale(1, 1); const tag = mode === "live" ? W.live : W.early; g.font = "900 104px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.save(); g.translate(512, 68); g.scale(mode === "live" ? 3.1 : 2.0, 1); g.fillText(tag, 0, 0); g.restore(); g.restore(); say(name.toUpperCase(), 1, 66, 108, { ink: "#FFD54F", line: 20 }); say(line, 2, 66, 74); say(T[0], 3, 66, 118, { line: 0, stretch: 1.25 }); say(T[1], 4, 66, 118, { line: 0, stretch: 1.25, ink: "#FFD54F" }); tex.needsUpdate = true; return true; },
        dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); tex.dispose(); cv.width = cv.height = 1; },
    };
}
