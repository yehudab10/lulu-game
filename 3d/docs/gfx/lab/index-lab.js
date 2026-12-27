// (in the place of look/index.js for the lab's pages: ?gfx=shaft hangs the light in the shop's door and window)
export * from "/3d/js/features/story/look/index.js";
import { makeLook as plain } from "/3d/js/features/story/look/index.js";
import * as THREE from "three";
import { makeShafts } from "./shaft.js";
const Q = new URLSearchParams(location.search), ON = (Q.get("gfx") || "").split(",");
export async function makeLook(r, o) {
    const L = await plain(r, o), place = L.place;
    L.place = async (id, p) => { const P = await place(id, p); if (ON.includes("shaft") && id === "shop/shop") { L.shafts = makeShafts([{ at: [-1.68, .0, -.36], w: [1.06, 0, 0], h: [0, 2.05, 0], reach: 4.2 }, { at: [.245, .84, -.36], w: [1.75, 0, 0], h: [0, 1.18, 0], reach: 4.2 }], { room: [[-2.42, .02, -7.05], [2.38, 2.8, -.30]], k: +(Q.get("shaftk") || 1.1) }); L.scene.add(L.shafts); const draw = L.draw; L.draw = (...a) => { L.shafts.userData.sync(L.camera); return draw(...a); }; } return P; };
    if (ON.includes("kuwa")) kuwahara(L, r);
    return L;
}
// measured and dropped (PROOFS.md): a painter's filter over the finished picture. Four squares round every pixel, the calmest one wins: 4 x 9 reads
function kuwahara(L, r) {
    const V = r.getDrawingBufferSize(new THREE.Vector2()), t = new THREE.FramebufferTexture(V.x, V.y), S = new THREE.Scene(), C = new THREE.Camera(), m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: t }, px: { value: new THREE.Vector2(1 / V.x, 1 / V.y) } }, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
        fragmentShader: "uniform sampler2D t; uniform vec2 px; varying vec2 v; void main() { vec3 best = vec3(0.); float low = 9.; for (int k = 0; k < 4; k++) { vec2 s = vec2(k & 1, k >> 1) * 2. - 1.; vec3 a = vec3(0.), b = vec3(0.); for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 c = texture2D(t, v + s * vec2(i, j) * px * 1.5).rgb; a += c; b += c * c; } a /= 9.; float q = dot(b / 9. - a * a, vec3(1.)); if (q < low) { low = q; best = a; } } gl_FragColor = vec4(best, 1.); }" }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; S.add(q);
    const draw = L.draw; L.draw = (...a) => { draw(...a); if (a[1]) return; r.copyFramebufferToTexture(t); r.render(S, C); };
}
