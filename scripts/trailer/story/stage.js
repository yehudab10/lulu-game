// THE STAGE OF THE STORY TRAILER: one shot at a time, on the story's own look (3d/js/features/story/look), drawn frame by frame.   stage.html?shot=<name>&w=1920&h=804   → window.SHOT { n, frame(i) }
import * as THREE from "three";
import { makeLook, U, MOMENTS } from "look/index.js";
import { tick } from "look/light.js";
import { SHOTS } from "./shots.js";
const q = new URLSearchParams(location.search), W = +(q.get("w") || 1920), H = +(q.get("h") || 804), FPS = 24, S = SHOTS[q.get("shot")], R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); document.body.append(R.domElement);
const tall = H > W, L = window.LOOK = S.raw ? null : await makeLook(R, { tier: "high", base: "/3d/assets/story/", width: W, height: H, ratio: 1, surf: S.surf || "surf/egypt", things: S.things || "things/egypt" });
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const X = window.X = { THREE, R, L, U, MOMENTS, W, H, tall, v, clamp, mix, ease, q,
    /** the camera from a to b (each { p, l, f }), and what is sharp */
    cam(a, b, t, { focus = null, wide = 2, blur = 1 } = {}) { const c = L.camera, p = v(...a.p).lerp(v(...b.p), t), l = v(...a.l).lerp(v(...b.l), t), f = mix(a.f, b.f, t); c.aspect = W / H; c.fov = tall ? Math.min(80, f * 1.55) : f; c.updateProjectionMatrix(); c.position.copy(p); c.lookAt(l); L.blur = blur; if (L.post) L.post.u.focus.value.set(focus ? c.position.distanceTo(focus) : p.distanceTo(l), wide, blur); } };
const shot = await S.make(X), n = Math.round(S.sec * FPS); let at = -1;
const go = (i, dry) => { const dt = 1 / FPS, t = i / FPS; shot.step(t, dt); tick(dt); if (shot.draw) return shot.draw(dt, dry); for (const a of [...L.people, ...L.beasts]) a.update(dt); L.draw(shot.place || null, dry, dt); };
if (L) { shot.step(0, 0); await L.warm(); } for (let i = 0; i < (S.pre ?? 48); i++) { shot.step(0, 1 / FPS); if (L) for (const a of [...L.people, ...L.beasts]) a.update(1 / FPS); }
window.SHOT = { n, frame(i) { while (at < i - 1) { at++; go(at, true); } at = i; go(i, false); R.getContext().finish(); } }; window.READY = true;
