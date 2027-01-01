// features/athome/hill.js — THE HILL SHE RUNS UP, painted (season 2, chapter 7; docs/next/home/cold.md 7.4): one plane, one draw. It's evening, and what light there is comes from behind her (the kitchen lamp over the edge): near things are warm, the top is dark.
//     const H = new Hill(own)     H.mat    H.set({ gone: 0 … 1, post: [u, v], secs })      H.fog: the color the far houses go into
// It begins against one strip of light; then (gone) the light goes, then the windows, row by row from the top down, until only the one in the street is left.
// The one in the street has a light of its own, here, on the picture: a glow round `post` (where on the plane she is), and the street lamps lead up to it and no farther.
import * as THREE from "three";
const N = 1024, LOOK = { fog: "#4A3448", top: "#120F1F", mid: "#3B2A48", near: "#7A5A62", far: "#0B0912", lit: 0.80, band: ["#FFE0A0", "#FF9B5A", "#8A4058"] };
/** By `gone`: the strip of light has gone at `sky`, then the windows begin · glow: how bright it is round whoever stands in the street, at first and at the end */
export const DUSK = { sky: 0.42, windows: 0.30, glow: [0.42, 1] };
const mix = (a, b, k) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
/** → [what's painted, where the windows are (red: a window; green: a street lamp; blue: how high up the hill the house stands, 1 at the top)] */
function paint(L) {
    const make = () => { const c = document.createElement("canvas"); c.width = c.height = N; return [c, c.getContext("2d")]; }, [c, g] = make(), [m, w] = make(), Y0 = 745, Y1 = 462, X = N / 2;
    const S = g.createLinearGradient(0, 0, 0, Y1 + 60); S.addColorStop(0, L.top); S.addColorStop(0.55, L.mid); S.addColorStop(0.76, L.band[2]); S.addColorStop(0.88, L.band[1]); S.addColorStop(1, L.band[0]); g.fillStyle = S; g.fillRect(0, 0, N, N); w.fillStyle = "#000"; w.fillRect(0, 0, N, N);
    // the ground: a street that ends high up
    const G = g.createLinearGradient(0, Y1, 0, Y0); G.addColorStop(0, L.far); G.addColorStop(1, L.near); g.fillStyle = G; g.beginPath(); g.moveTo(0, N); g.lineTo(0, Y1 + 80); g.quadraticCurveTo(350, Y1 + 45, X, Y1); g.quadraticCurveTo(N - 350, Y1 + 45, N, Y1 + 80); g.lineTo(N, N); g.fill();
    const M = 34, at = i => { const k = i / M, q = (1 - k) ** 1.6; return [k, q, Y1 + (Y0 - Y1) * q]; }, half = q => 3 + 52 * q;
    for (let i = M; i >= 0; i--) {
        const [k, q, y] = at(i), s = 7 + 92 * q; for (const d of [-1, 1]) for (let r = 4; r >= 0; r--) {
            const h = s * (0.9 + ((i * 7 + r * 3 + d + 9) % 5) * 0.15), x = X + d * (half(q) + 5 + r * s * 1.16) - (d < 0 ? s : 0), top = y - h - r * s * 0.10; g.fillStyle = mix(mix(L.near, L.far, k ** 0.75), "#000000", ((i * 3 + r * 5 + d + 1) % 4) * 0.07); g.fillRect(x, top, s * 1.02, h + s * 0.7); g.fillStyle = mix(mix(L.near, "#FFD9B0", 0.25), L.far, k ** 0.6); g.fillRect(x - 1, top, s * 1.02 + 2, Math.max(1, s * 0.05));
            const B = Math.round(255 * k); w.fillStyle = `rgb(0,0,${B})`; w.fillRect(x, top, s * 1.02, h + s * 0.7); for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) if (((i * 5 + r * 3 + u * 7 + v * 11 + (d > 0 ? 2 : 0)) % 17) / 17 < L.lit) { /* (somebody's always up later than the others) */ w.fillStyle = `rgb(255,0,${(i * 7 + r * 5 + u * 3 + v + (d > 0 ? 4 : 0)) % 11 === 0 ? Math.round(B * 0.3) : B})`; w.fillRect(x + s * (0.13 + u * 0.29), top + s * (0.17 + v * 0.31), Math.max(1.5, s * 0.16), Math.max(1.5, s * 0.19)); }
        }
        for (const d of [-1, 1]) { const x = X + d * half(q), t = 1.1 + 2.6 * q; w.fillStyle = "#00ff00"; w.beginPath(); w.arc(x, y - 22 * q - 2, t, 0, 7); w.fill(); }
    }
    // the street, on top of what's beside it
    { const a = half(0), b = half(1) + 26, R = g.createLinearGradient(0, Y1, 0, Y0); R.addColorStop(0, mix(L.far, "#FFFFFF", 0.10)); R.addColorStop(1, mix(L.near, "#FFFFFF", 0.14)); g.fillStyle = R; const side = d => { for (let i = 0; i <= 40; i++) { const q = d > 0 ? i / 40 : 1 - i / 40; g.lineTo(X + d * (a + (half(1) - a) * q), Y1 + (Y0 - Y1) * q); } }; void b; g.beginPath(); g.moveTo(X, Y1); side(1); g.lineTo(X + half(1) + 34, N); g.lineTo(X - half(1) - 34, N); side(-1); g.fill(); }
    { const F = g.createLinearGradient(0, 585, 0, 715); F.addColorStop(0, "rgba(0,0,0,0)"); F.addColorStop(1, L.fog); g.fillStyle = F; g.fillRect(0, 585, N, N); }
    return [c, m];
}
export class Hill {
    constructor(own) {
        const L = LOOK, [a, b] = paint(L), tex = (c, s) => { const t = own(new THREE.CanvasTexture(c)); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; }; this.fog = L.fog; this.top = L.top;
        const U = this.U = { map: { value: tex(a, true) }, win: { value: tex(b) }, gone: { value: 0 }, post: { value: new THREE.Vector2(0.5, 0.4) }, secs: { value: 0 }, night: { value: 0 }, glow: { value: 1 }, wide: { value: 1 } };
        this.mat = own(new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, fog: false, vertexShader: "varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: `
            uniform sampler2D map, win; uniform float gone, secs, night, glow; uniform vec2 post; varying vec2 q;
            void main() {
                vec3 c = texture2D(map, q).rgb; vec4 w = texture2D(win, q); { float sky = smoothstep(0.42, 0.50, q.y) * (1.0 - smoothstep(0.35, 0.75, w.b)); c = mix(c, vec3(0.006, 0.005, 0.014), night * sky); c *= 1.0 - 0.45 * night * (1.0 - sky); } float row = 1.0 - gone;
                // (a window: warm; it goes out when the dark has come down to it)
                float in1 = step(0.0, q.x) * step(q.x, 1.0); c += vec3(1.0, 0.52, 0.16) * 0.80 * w.r * in1 * (1.0 - smoothstep(row - 0.012, row + 0.012, w.b));
                float dy = q.y - post.y; c += vec3(1.0, 0.86, 0.60) * 1.5 * w.g * (1.0 - smoothstep(-0.004, 0.012, dy));
                // (whoever's standing in the street: a light on the ground round her, one that goes up, one all around)
                vec2 d = (q - post); float r = length(d * vec2(1.0, 0.9)), t = 1.0 + 0.06 * sin(secs * 2.1); c += vec3(1.0, 0.80, 0.52) * t * glow * (0.85 * exp(-r * r * 6500.0) + 0.34 * exp(-r * 40.0)); c += vec3(1.0, 0.78, 0.5) * 0.30 * (0.4 + 0.6 * glow) * exp(-abs(d.x) * 90.0 / (1.0 + max(0.0, -dy) * 26.0)) * smoothstep(-0.16, 0.0, dy) * (1.0 - smoothstep(0.0, 0.02, dy));
                gl_FragColor = vec4(c, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }` }));
    }
    set({ gone = 0, post = null, secs = 0 }) { const U = this.U, D = DUSK; U.gone.value = Math.max(0, gone - D.windows) / (1 - D.windows); U.night.value = Math.min(1, gone / D.sky); U.glow.value = D.glow[0] + (D.glow[1] - D.glow[0]) * gone; U.secs.value = secs; if (post) U.post.value.set(post[0], post[1]); }
}
