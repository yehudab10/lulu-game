// features/space/moon/live-pic.js: 🎥 the little picture of the moon the square's screens show: a scene of its own (the small ground, whoever is on camera, the Kneidel, the flag, Earth), a calm lens on a rail, drawn a few times a second. Nothing of it is in the game's own scene.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { paint, eye } from "../orbit/room.js";
import { stageSteps } from "./live-ground.js";
import { figSteps, kneidel, flag } from "./live-fig.js";
import { SPOT } from "./moon-data.js";
import { FILM, TIME } from "./live-data.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), V = () => new THREE.Vector3(), TAU = Math.PI * 2, turn = a => ((a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
/** The lens, shot by shot: far (she is small, Earth is over the edge) · beside her · close. side = which way round her it stands (from the sun, from Earth, from her face), off = metres away, up = over her feet, at = what it looks at, over her feet, rail = metres it drifts. */
export const SHOTS = [
    { id: "side", of: "sun", a: 0.55, off: 8.4, up: 1.3, at: 0.62, fov: 27, rail: 1.4 },
    { id: "earth", of: "earth", a: Math.PI + 0.15, off: 5.8, up: 1.3, at: 1.7, fov: 30, rail: 2.2 },
    { id: "close", of: "face", a: 0.5, off: 5.4, up: 1.5, at: 0.95, fov: 25, rail: 0.7 },
];
/** Never lower than her belt, however high she jumps. */
export const BELT = 1.0;

export function* picSteps({ tier = "medium", hasFlag = false, prints = "" } = {}) {
    const F = FILM[tier] || FILM.medium, G = yield* stageSteps({ tier, prints }), scene = G.scene, L = G.L, sun = G.sun || L.uRSun.value;
    yield;
    const pod = kneidel(L, paint); pod.position.set(SPOT.pod.x, G.h(SPOT.pod.x, SPOT.pod.z), SPOT.pod.z); pod.name = "MoonLive_pod"; let fl = null; yield; if (hasFlag) { fl = flag(L, paint); fl.position.set(SPOT.flag.x, G.h(SPOT.flag.x, SPOT.flag.z), SPOT.flag.z); fl.rotation.y = 0.5; G.obj.add(fl); G.cast(fl, "still"); }
    G.obj.add(pod); G.pod(pod); const cam = new THREE.PerspectiveCamera(28, F.w / F.h, 0.2, 900), r = ctx.renderer, half = r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float");
    const rt = new THREE.WebGLRenderTarget(F.w, F.h, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: tier === "low" ? 0 : 2 }); rt.texture.name = "MoonLive_pic"; rt.texture.generateMipmaps = false;
    const c = V(), look = V(), from = V(), d = V(), C = { key: "", on: "", y: 0, x: 0, z: 0, hi: 0 }, figs = new Map(), making = new Set(), eAz = Math.atan2(G.earthDir.x, G.earthDir.z), sAz = Math.atan2(sun.x, sun.z); let n = 0;
    const sees = (a, b) => { let up = 0; for (let k = 1; k < 8; k++) { const u = k / 8, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, y = a.y + (b.y - a.y) * u; up = Math.max(up, (G.h(x, z) + 0.35 - y) / (1 - u * 0.9)); } return up; };
    /** Where the lens stands for walker w, s seconds into shot number q. */
    function lens(w, q, s, dt) {
        const S = SHOTS[q % SHOTS.length], key = w.uid + ":" + q, cut = C.key !== key; if (cut) { C.key = key; C.face = w.yaw; C.x = w.x; C.z = w.z; C.hi = w.y; C.vx = C.vz = 0; C.px = w.x; C.pz = w.z; C.side = (q * 7 + (w.uid + "").length) % 2 ? 1 : -1; } else { const k = Math.min(1, dt * 1.9), j = Math.min(1, dt * 1.6); C.vx += (clamp((w.x - C.px) / Math.max(0.01, dt), -5, 5) - C.vx) * j; C.vz += (clamp((w.z - C.pz) / Math.max(0.01, dt), -5, 5) - C.vz) * j; C.px = w.x; C.pz = w.z; C.x += (w.x + C.vx * 0.72 - C.x) * k; C.z += (w.z + C.vz * 0.72 - C.z) * k; C.hi += (w.y - C.hi) * Math.min(1, dt * 2.5); C.face += turn(w.yaw - C.face) * Math.min(1, dt * 0.35); }
        const base = S.of === "sun" ? sAz : S.of === "earth" ? eAz : C.face, a = base + S.a * (S.of === "earth" ? 1 : C.side), slide = (s / TIME.shot - 0.5) * S.rail * C.side, sx = Math.sin(a), cz = Math.cos(a); from.set(C.x + sx * S.off + cz * slide, 0, C.z + cz * S.off - sx * slide);
        const gy = G.h(w.x, w.z), wide = S.of === "earth", feet = gy + (Math.max(C.hi * 0.8, w.y - 0.85)); look.set(C.x, feet + S.at, C.z); let y = Math.max(feet + S.up, G.h(from.x, from.z) + 1.3, gy + w.y + BELT); from.y = y; const over = sees(from, c.set(w.x, gy + w.y + 0.5, w.z)); if (over > 0) y += over * 1.25;
        if (cut) C.y = y; else C.y += (y - C.y) * Math.min(1, dt * 3); from.y = Math.max(C.y, gy + w.y + BELT); cam.position.copy(from); let fov = S.fov; if (wide) { const e = Math.asin(G.earthDir.y) + 0.085, f = Math.atan2(Math.max(0.6, from.y - feet), S.off), v = (e + f) / 0.70; fov = clamp(v * 57.3, 26, 50); look.set(C.x, from.y + S.off * Math.tan(e - v / 2), C.z); }          // (the top of Earth and her feet in one picture, and room for the words under them)
        if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(look); cam.updateMatrixWorld(true); return S;
    }
    const want = (w, sl) => { const f = figs.get(w.uid); if (f || making.has(w.uid)) return f; making.add(w.uid); sl(figSteps({ tier, o: w, light: L })).then(q => { making.delete(w.uid); if (!q) return; if (P.dead) return q.dispose(); figs.set(w.uid, q); q.obj.visible = false; scene.add(q.obj); }).catch(e => { making.delete(w.uid); P.err = P.err || String(e && e.stack || e); console.error("[moon live] figure", e); }); return null; };
    /** Their prints, as they walk (a boot down = half a turn of the walk): the last few of each, in the ground's own mesh. */
    function feet(list) { for (const w of list) { const f = figs.get(w.uid); if (!f) continue; const X = f.X, i = Math.floor(X.ph / Math.PI), l = X.trail || (X.trail = []); if (X.step === i || w.y > 0.12) continue; X.step = i; if (X.v < 0.4) continue; const s = i & 1 ? 1 : -1; l.push([w.x + Math.cos(w.yaw) * 0.12 * s, w.z - Math.sin(w.yaw) * 0.12 * s, w.yaw, s > 0 ? 1 : 0, 1]); if (l.length > 40) l.shift(); G.prints.others(w.uid, l); } }
    const P = {
        G, scene, cam, rt, F, figs, C, SHOTS, dead: false, err: null, shot: "", last: null, draws: 0, tris: 0,
        /** The figures of these walkers, made in the background (sl(generator) → a promise); the one on camera first. → is the first one ready? */
        cast(list, sl) { const keep = list.slice(0, F.people); for (const [k, f] of figs) if (!keep.some(w => w.uid === k)) { if (figs.size > F.people) { f.dispose(); figs.delete(k); } else f.obj.visible = false; } for (const w of keep) if (!making.size) want(w, sl); return !!(keep[0] && figs.get(keep[0].uid)); },
        /** One picture: list[0] is on camera, the others are where they are. */
        film(list, q, s, dt) {
            const w = list[0]; for (const [k, f] of figs) { const o = list.find(p => p.uid === k); f.obj.visible = !!o; if (o) f.put(o, G, dt, sun); } feet(list); P.last = { x: w.x, y: w.y, z: w.z }; P.shot = lens(w, q, s, dt).id; G.look(cam, dt, r); eye(L, cam, G.obj);
            const t0 = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, tris = r.info.render.triangles, draws = r.info.render.calls; r.info.render.frame++;
            try { r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); (ctx.rawRender || r.render.bind(r))(scene, cam); n++; } finally { r.setRenderTarget(t0); r.shadowMap.autoUpdate = auto; } P.draws = r.info.render.calls - (r.info.autoReset ? 0 : draws); P.tris = r.info.render.triangles - (r.info.autoReset ? 0 : tris);
        },
        get n() { return n; },
        /** Its shaders, built ahead (a promise). */
        warm() { const was = r.getRenderTarget(); try { r.setRenderTarget(rt); return r.compileAsync ? r.compileAsync(scene, cam).catch(() => {}) : Promise.resolve(); } finally { r.setRenderTarget(was); } },
        /** Where her feet and her head are in the picture (0..1 from the top left): the test looks there. */
        where(w = P.last) { const g = G.h(w.x, w.z) + w.y, a = d.set(w.x, g, w.z).project(cam).clone(), b = d.set(w.x, g + 1.8, w.z).project(cam); return { feet: [(a.x + 1) / 2, (1 - a.y) / 2], head: [(b.x + 1) / 2, (1 - b.y) / 2], lens: cam.position.y - g }; },
        dispose() { P.dead = true; for (const f of figs.values()) f.dispose(); figs.clear(); for (const m of [pod, fl]) if (m) { m.geometry.dispose(); m.material.dispose(); } rt.dispose(); G.dispose(); },
    }; return P;
}
