// features/story/mountwalk/dressed.js — HAR HABAYIS IN ITS STONE AND LIGHT for the stage: the same ground, walls and spots as in gray (mount.json), and over them look/mount.js with its people (look/throng.js, look/mountlife.js).
//   pieces: { mount: dressed(false), night: dressed(true) } · draw: drawMount (the chapter's own `draw`: it finds the piece that is up; without one it draws as always)
import * as THREE from "three";
import { standing } from "./ground.js";
import { again } from "../net.js";
import { SIGHT, SKY } from "./sky.js";
const AT = new URL("../../../../assets/story/", import.meta.url).href, D = new THREE.Vector3();
const picture = (n, low) => new Promise((ok, no) => new THREE.TextureLoader().load(AT + "mountwalk/" + n, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = low ? 2 : 6; ok(t); }, undefined, no));
async function dress(night, low, T, gone) {
    const [L, C_, H, F, a, b] = await Promise.all([again(() => import("../look/mount.js")), again(() => import("../look/crowd.js")), again(() => import("../look/throng.js")), again(() => import("../look/mountlife.js")), picture("marble_c.webp", low), picture("marble_n.webp", low)]);
    const [m, C] = await Promise.all([L.loadMount(`${AT}mountwalk/mount_${night ? "night" : "day"}.bin`, { low, marble: [a, b] }), C_.loadCrowd(AT + "people/crowd_mount.crowd", { max: low ? night ? 900 : 460 : night ? 1340 : 680, defines: { FOLDS: 1 } })]), t = H.makeThrong(C, T, { night, low, ground: standing(T.zones), more: night ? [] : F.dayPeople(T) }); if (night) F.nightPeople(t, T, m); m.moment(); m.crowd(C);
    const all = { m, C, t, clock: 0, was: 0, dispose() { C.dispose(); m.dispose(); a.dispose(); b.dispose(); } }; if (gone()) all.dispose(); return all;
}
/** what the story decides on the mount: set_bow (everybody down to the ground), set_lamps 0 to 4 (how many of the four stands burn), set_dance, set_boys (are they up?), set_elazar 0 to 1 (how far up his ladder is he; he goes on while she holds her breath). Without those facts: everything as in the walk */
function told(all, dt, G) {
    const f = G.facts, { m, t } = all, S = all.S || (all.S = { lamps: null, dance: null, boys: 0, e: 0 }); if ("set_bow" in f && !!f.set_bow !== S.bow) t.bow((S.bow = !!f.set_bow) ? 1 : 0, 1.3); if (!t.boys) return;
    if ("set_lamps" in f) { const n = f.set_lamps; if (S.lamps == null) { S.lamps = n; for (let i = 0; i < 4; i++) m.light(ORDER[i], i < n ? 1 : 0); } else if (S.lamps !== n) { S.lamps += Math.sign(n - S.lamps) * Math.min(Math.abs(n - S.lamps), dt / 1.6); for (let i = 0; i < 4; i++) m.light(ORDER[i], Math.max(0, Math.min(1, S.lamps - i))); } }
    if ("set_dance" in f && !!f.set_dance !== S.dance) t.dance(S.dance = !!f.set_dance);
    if ("set_boys" in f) { const u = f.set_boys; S.boys = S.has ? S.boys + Math.sign(u - S.boys) * Math.min(Math.abs(u - S.boys), dt / 26) : u; const e = +f.set_elazar || 0; S.e = S.has ? S.e + Math.max(-dt * 0.5, Math.min(e - S.e, dt / 24 * (G.breath || 1))) : e; S.has = true; for (const b of t.boys) b.at(b.k === HIS ? S.e : Math.min(b.f0 + .04, S.boys * (1 + b.f0 * .5))); }
    G.climbed = S.e;
}
/** which stand is lit first (his), and his ladder in mount.json › ladders */
const ORDER = [0, 1, 2, 3], HIS = 1;
/** The mount's sun knows only its own thousands: whoever the story puts there has his shadow from here. By day a long soft one, away from the sun; in the dark and by night a small one round the feet. */
function makeFeet(sun) {
    const n = 12, g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), end = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute("at", at); g.setAttribute("end", end); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: "attribute vec4 at, end; varying vec3 q; void main() { vec3 a = at.xyz, b = end.xyz, d = b - a; float L = max(length(d.xz), .001); vec2 u = d.xz / L; float s = -.25 + position.z * (L + .5); vec3 p = a + vec3(u.x, 0., u.y) * s + vec3(-u.y, 0., u.x) * position.x * .34; p.y = mix(a.y, b.y, clamp(s / L, 0., 1.)) + .03; q = vec3(position.x, s / L, at.w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }", fragmentShader: "varying vec3 q; void main() { float y = q.y, w = y < .12 ? .55 + y * 3.2 : y < .78 ? .93 - .25 * (y - .12) : .34 * sqrt(max(0., 1. - pow(max(0., y - .88) / .14, 2.))) + .22 * step(y, .8), a = smoothstep(w, w * .55, abs(q.x)) * smoothstep(-.12, .02, y) * smoothstep(1.05, .97, y); gl_FragColor = vec4(.05, .035, .03, a * q.z * mix(1., .72, clamp(y, 0., 1.))); }" })); m.frustumCulled = false; m.renderOrder = 3; m.name = "feet";
    return { obj: m, step(G, ground) { let i = 0; for (const f of [G.her, ...G.folk.values()]) { const o = f.p.obj; if (!o || !o.visible || i >= n || o.userData.standIn) continue; const p = o.position, inside = p.y < -1 && p.z < 248, day = sun && !inside, h = (f.tall || f.p.actor && f.p.actor.k * 1.66 || 1.6) * (/^(crouch|kneel|floor|prone|bow)/.test(f.posed || "") ? .55 : 1), L = day ? h * Math.hypot(sun[0], sun[2]) / sun[1] : .3, q = Math.hypot(sun ? sun[0] : 1, sun ? sun[2] : 0), x = p.x - (day ? sun[0] / q * L : -.15), z = p.z - (day ? sun[2] / q * L : 0); at.setXYZW(i, p.x, p.y, p.z, day ? .5 : .42); end.setXYZW(i++, x, ground(x, z, p.y + .3), z, 0); } g.instanceCount = i; at.needsUpdate = end.needsUpdate = true; } };
}
export const dressed = (night, { files = ["mount.json"] } = {}) => ({ files, *build({ piece: P, models, low }) {
    const T = models.mount.json, ground = standing(T.zones), spots = {}; let all = null, err = null, dead = false; dress(night, low, T, () => dead).then(q => { all = q; }, e => { err = e; }); P.dispose = () => { dead = true; if (all) all.dispose(); };
    while (!all && !err) yield; if (err) throw err; const feet = makeFeet(night ? null : all.m.head.sun.dir); P.root.add(all.m.obj, all.C.obj, feet.obj); P.root.userData.mount = all; for (const s of T.spots) spots[s.id] = [s.x, s.z, s.facing, .05, s.y]; return { solids: T.solids, spots, height: ground, sight: SIGHT, skyward: SKY, dispose: P.dispose, update(dt, G) { told(all, dt, G); feet.step(G, ground); } };
} });
export function drawMount(r, scene, cam) {
    if (cam.far < 1000) { cam.near = .12; cam.far = 1400; cam.updateProjectionMatrix(); } const root = scene.children.find(o => o.visible && o.userData.mount), q = root && root.userData.mount; if (!q) return r.render(scene, cam);
    const now = performance.now(), dt = Math.min(.1, (now - q.was) / 1000); q.was = now; q.clock += dt; q.m.update(q.clock); cam.updateMatrixWorld(); cam.getWorldDirection(D); D.y = 0; D.normalize(); if (q.t.follow(cam.position, D, q.t.again && !(q.t.again = false))) q.m.sun && q.m.sun.again(); q.t.update(q.clock, Math.max(.001, dt)); q.m.render(r, scene, cam);
}
