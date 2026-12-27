// (in the place of look/index.js for the lab's pages: ?gfx=shaft hangs the light in the shop's door and window)
export * from "/3d/js/features/story/look/index.js";
import { makeLook as plain, MOMENTS } from "/3d/js/features/story/look/index.js";
import * as THREE from "three";
import { makeShafts } from "./shaft.js";
const Q = new URLSearchParams(location.search), ON = (Q.get("gfx") || "").split(",");
export async function makeLook(r, o) {
    const L = await plain(r, o), place = L.place, CRACK = Q.get("scene") === "crack"; if (CRACK) { const lamp = L.lamp; let n = 0; L.lamp = (at, q) => lamp(at, { ...q, k: q.k * (n++ ? 0 : .42) }); }
    L.place = async (id, p) => { const P = await place(id, p); if (CRACK) { cracks(L); return P; } if (ON.includes("shaft") && id === "shop/shop") { L.shafts = makeShafts((q => Q.has("only") ? [q[+Q.get("only")]] : q)([{ at: [-1.68, .0, -.36], w: [1.06, 0, 0], h: [0, 2.05, 0], reach: 4.2 }, { at: [.245, .84, -.36], w: [1.75, 0, 0], h: [0, 1.18, 0], reach: 4.2 }]), { room: [[-2.42, .02, -7.05], [2.38, 2.8, -.30]], k: +(Q.get("shaftk") || 1.1) }); L.scene.add(L.shafts); const draw = L.draw; L.draw = (...a) => { L.shafts.userData.sync(L.camera); return draw(...a); }; } return P; };
    if (ON.includes("kuwa")) kuwahara(L, r);
    return L;
}
// measured and dropped (PROOFS.md): a painter's filter over the finished picture. Four squares round every pixel, the calmest one wins: 4 x 9 reads
function kuwahara(L, r) {
    const V = r.getDrawingBufferSize(new THREE.Vector2()), t = new THREE.FramebufferTexture(V.x, V.y), S = new THREE.Scene(), C = new THREE.Camera(), m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: t }, px: { value: new THREE.Vector2(1 / V.x, 1 / V.y) } }, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
        fragmentShader: "uniform sampler2D t; uniform vec2 px; varying vec2 v; void main() { vec3 best = vec3(0.); float low = 9.; for (int k = 0; k < 4; k++) { vec2 s = vec2(k & 1, k >> 1) * 2. - 1.; vec3 a = vec3(0.), b = vec3(0.); for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 c = texture2D(t, v + s * vec2(i, j) * px * 1.5).rgb; a += c; b += c * c; } a /= 9.; float q = dot(b / 9. - a * a, vec3(1.)); if (q < low) { low = q; best = a; } } gl_FragColor = vec4(best, 1.); }" }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; S.add(q);
    const draw = L.draw; L.draw = (...a) => { draw(...a); if (a[1]) return; r.copyFramebufferToTexture(t); r.render(S, C); };
}

// the scene Egypt asks for, tried in the shop: a plank door shut before a full moon, one small lamp. The planks are real boxes, so the moon's stripes on the floor come from the place's own shadow picture
function cracks(L) {
    Object.assign(MOMENTS.night, { keyDir: [-.40, .50, .76], key: ["#9db4ee", .95] });          // a full moon that looks in at the door
    const X0 = -1.70, W = 1.10, N = 5, gap = .045, pw = (W - gap * (N - 1)) / N, m = new THREE.MeshBasicMaterial({ color: "#0d0a09" }), box = (x, y, z, w, h, d) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.updateMatrixWorld(); L.scene.add(b); }, open = [];
    for (let i = 0; i < N; i++) { box(X0 + pw / 2 + i * (pw + gap), 1.05, -.12, pw, 2.2, .05); if (i < N - 1) open.push({ at: [X0 + pw + i * (pw + gap), .05, -.10], w: [gap, 0, 0], h: [0, 1.95, 0], reach: 3.2 }); }
    box(X0 + W / 2, 1.62, -.17, W, .10, .03); box(X0 + W / 2, .45, -.17, W, .10, .03); box(1.12, 1.4, .10, 1.95, 1.4, .05);          // two ledges, and the window shut
    if (ON.includes("shaft")) { L.shafts = makeShafts(open, { room: [[-2.42, .02, -7.05], [2.38, 2.8, -.12]], k: +(Q.get("shaftk") || 4) }); L.scene.add(L.shafts); const draw = L.draw; L.draw = (...a) => { L.shafts.userData.sync(L.camera); return draw(...a); }; }
}
