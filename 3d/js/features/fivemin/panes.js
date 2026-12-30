// features/fivemin/panes.js — SMALL PICTURES IN THE BIG ONE: what somebody sets off in another room, seen at the same time (chapter 4's strings). Each one is a second lens in the same scene.
//   const P = panes(set, { id: { from, to, fov, tall: [x, y, w, h], wide: [x, y, w, h] }, … })   (parts of the screen, from its upper left corner)
//   P.wake(id, sec)   it opens, and what's in it moves for so long · P.hush()   all of them close · P.hide(on)   none for a moment · P.tick(dt) each frame · P.dispose()
// A pane is only drawn anew while something in it moves, one of them per picture; otherwise it keeps what it showed last.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), size = new THREE.Vector2();
export function panes(set, list) {
    const all = Object.entries(list).map(([id, d], i) => {
        const cam = new THREE.PerspectiveCamera(d.fov || 45, 1, 0.05, 40); cam.position.set(...d.from); cam.lookAt(...d.to); cam.updateMatrixWorld();
        const u = { t: { value: null }, r: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2(1, 1) }, k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, fog: false, vertexShader: "varying vec2 v; uniform vec4 r; void main(){ v = uv; gl_Position = vec4(r.xy + uv * r.zw, 0.0, 1.0); }",
            fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec2 h = px * 0.5, q = abs(v * px - h); float open = h.y * k, d = length(max(q - vec2(h.x - 9.0, open - 9.0), 0.0)) - 9.0; if (d > 0.0 || open < 9.0) discard; vec3 c = texture2D(t, v).rgb; gl_FragColor = vec4(mix(vec3(0.62, 0.45, 0.17), c, smoothstep(-1.6, -2.6, d)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
        m.frustumCulled = false; m.renderOrder = 900 + i; m.visible = false; m.name = "smPane"; m.raycast = () => {}; set.scene.add(m); set.own(m.geometry, m.material); return { id, d, cam, u, m, k: 0, open: false, live: 0, rt: null, dirty: false };
    });
    let turn = 0, last = 0; const by = id => all.find(p => p.id === id), old = set.view.frame;
    const lay = () => { const c = set.camera, tall = c.aspect < 1; ctx.renderer.getSize(size); for (const p of all) { const [x, y, w, h] = tall ? p.d.tall : p.d.wide; p.u.r.value.set(x * 2 - 1, 1 - (y + h) * 2, w * 2, h * 2); p.u.px.value.set(w * size.x, h * size.y); const a = w * size.x / (h * size.y); if (Math.abs(p.cam.aspect - a) > 0.01) { p.cam.aspect = a; p.cam.updateProjectionMatrix(); p.dirty = true; } } };
    const shoot = p => {
        const r = ctx.renderer, k = Math.min(r.getPixelRatio(), 2), w = Math.round(cl(p.u.px.value.x * k, 32, 640)), h = Math.round(cl(p.u.px.value.y * k, 32, 480)); if (!p.rt) p.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: gfx.tier === "low" ? 0 : 4 }); else if (p.rt.width !== w || p.rt.height !== h) p.rt.setSize(w, h);
        const was = r.getRenderTarget(), on = all.map(q => q.m.visible); for (const q of all) q.m.visible = false; r.setRenderTarget(p.rt); r.clear(); r.render(set.scene, p.cam); r.setRenderTarget(was); all.forEach((q, i) => { q.m.visible = on[i]; }); p.u.t.value = p.rt.texture; p.dirty = false; p.shot = true;
    };
    set.view.frame = dt => { old(dt); const n = performance.now(); if (n - last < 14 || !ctx.renderer) return; const w = all.filter(p => p.m.visible && (p.live > 0 || p.dirty || !p.shot)); if (!w.length) return; last = n; shoot(w.find(p => !p.shot) || w[turn++ % w.length]); };
    return {
        wake(id, sec = 1.2) { const p = by(id); if (!p) return; p.open = true; p.live = Math.max(p.live, sec); }, hush() { for (const p of all) p.open = false; }, get open() { return all.filter(p => p.open).map(p => p.id); },
        hide(on) { for (const p of all) p.off = on; },
        tick(dt) { lay(); for (const p of all) { p.live = Math.max(0, p.live - dt); if (p.live === 0 && p.was) p.dirty = true; p.was = p.live > 0; p.k = cl(p.k + (p.open ? dt / 0.22 : -dt / 0.18)); p.u.k.value = 1 - (1 - p.k) ** 3; p.m.visible = p.k > 0.01 && !p.off; } },
        dispose() { set.view.frame = old; for (const p of all) { p.m.removeFromParent(); if (p.rt) p.rt.dispose(); } },
    };
}
