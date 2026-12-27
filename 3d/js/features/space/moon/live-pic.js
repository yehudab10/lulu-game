// features/space/moon/live-pic.js: 🎥 the little picture of the moon the square's screens show: a scene of its own (the small ground, whoever is on camera, the Kneidel, her flag, Earth), a calm lens on a rail, drawn a few times a second. Nothing of it is in the game's own scene.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { paint, eye } from "../orbit/room.js";
import { stageSteps } from "./live-ground.js";
import { figSteps } from "./live-fig.js";
import { lightShip } from "./far-ship.js";
import { Hang, POLE, drop, mop } from "./there-things.js";
import { SPOT } from "./moon-data.js";
import { makeLens } from "./live-lens.js";
import { FILM } from "./live-data.js";

const V = () => new THREE.Vector3();
export function* picSteps({ tier = "medium", flag = null, prints = "" } = {}) {
    const F = FILM[tier] || FILM.medium, G = yield* stageSteps({ tier, prints }), scene = G.scene, L = G.L, sun = G.sun || L.uRSun.value;
    yield;
    // the Kneidel as everybody else's stands up there (far-ship.js), and her own flag: her mop, the cloth and the hem she picked, where she put it (S.w.flag)
    const pod = new THREE.Mesh(lightShip(), paint(L)); pod.position.set(SPOT.pod.x, G.h(SPOT.pod.x, SPOT.pod.z), SPOT.pod.z); pod.name = "MoonLive_pod"; let fl = null; yield;
    if (flag) { const g = { tier, L }, H = new Hang(g, flag.cloth, flag.edge); H.mesh.position.set(0.02, POLE.bar, 0); fl = new THREE.Group(); fl.name = "MoonLive_flag"; fl.add(mop(g), H.mesh); fl.position.set(flag.x, G.h(flag.x, flag.z) - POLE.deep, flag.z); fl.rotation.y = flag.yaw; for (const m of fl.children) m.renderOrder = 2.6; G.obj.add(fl); G.cast(fl, "still"); yield; } pod.renderOrder = 2.6;
    G.obj.add(pod); G.pod(pod); const cam = new THREE.PerspectiveCamera(28, F.w / F.h, 0.2, 900), r = ctx.renderer, half = r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float");
    const rt = new THREE.WebGLRenderTarget(F.w, F.h, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: tier === "low" ? 0 : 2 }); rt.texture.name = "MoonLive_pic"; rt.texture.generateMipmaps = false;
    const look = V(), d = V(), L0 = makeLens({ h: G.h, rocks: G.rocks, sun, earth: G.earthDir }), figs = new Map(), making = new Set(); let n = 0;
    /** The lens for walker w, s seconds into shot number q (live-lens.js decides where). */
    function lens(w, q, s, dt) { const o = L0.at(w, q, s, dt); cam.position.set(o.x, o.y, o.z); if (Math.abs(cam.fov - o.fov) > 0.01) { cam.fov = o.fov; cam.updateProjectionMatrix(); } cam.lookAt(look.set(o.lx, o.ly, o.lz)); cam.updateMatrixWorld(true); return o; }
    const want = (w, sl) => { const f = figs.get(w.uid); if (f || making.has(w.uid)) return f; making.add(w.uid); sl(figSteps({ tier, o: w, light: L })).then(q => { making.delete(w.uid); if (!q) return; if (P.dead) return q.dispose(); figs.set(w.uid, q); q.obj.visible = false; scene.add(q.obj); }).catch(e => { making.delete(w.uid); P.err = P.err || String(e && e.stack || e); console.error("[moon live] figure", e); }); return null; };
    /** Their prints, as they walk (a boot down = half a turn of the walk): the last few of each, in the ground's own mesh. */
    function feet(list) { for (const w of list) { const f = figs.get(w.uid); if (!f) continue; const X = f.X, i = Math.floor(X.ph / Math.PI), l = X.trail || (X.trail = []); if (X.step === i || w.y > 0.12) continue; X.step = i; if (X.v < 0.4) continue; const s = i & 1 ? 1 : -1; l.push([w.x + Math.cos(w.yaw) * 0.12 * s, w.z - Math.sin(w.yaw) * 0.12 * s, w.yaw, s > 0 ? 1 : 0, 1]); if (l.length > 40) l.shift(); G.prints.others(w.uid, l); } }
    const P = {
        G, scene, cam, rt, F, figs, pod, flag: fl, dead: false, err: null, shot: "", last: null, draws: 0, tris: 0,
        /** The figures of these walkers, made in the background (sl(generator) → a promise); the one on camera first. → is the first one ready? */
        cast(list, sl) { const keep = list.slice(0, F.people); for (const [k, f] of figs) if (!keep.some(w => w.uid === k)) { if (figs.size > F.people) { f.dispose(); figs.delete(k); } else f.obj.visible = false; } for (const w of keep) if (!making.size) want(w, sl); return !!(keep[0] && figs.get(keep[0].uid)); },
        /** One picture: list[0] is on camera, the others are where they are. */
        film(list, q, s, dt) {
            const w = list[0]; for (const [k, f] of figs) { const o = list.find(p => p.uid === k); f.obj.visible = !!o; if (o) f.put(o, G, dt, sun); } feet(list); P.last = { x: w.x, y: w.y, z: w.z }; P.shot = lens(w, q, s, dt).id; G.look(cam, dt, r); eye(L, cam, G.obj);
            const t0 = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, tris = r.info.render.triangles, draws = r.info.render.calls; r.info.render.frame++;
            try { r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); (ctx.rawRender || r.render.bind(r))(scene, cam); n++; } finally { r.setRenderTarget(t0); r.shadowMap.autoUpdate = auto; } P.draws = r.info.render.calls - (r.info.autoReset ? 0 : draws); P.tris = r.info.render.triangles - (r.info.autoReset ? 0 : tris);
        },
        /** Is her flag in the ground already? (her own walk begins before that) */
        planted(on) { if (fl && fl.visible !== on) { fl.visible = on; G.cast(fl, "still"); } },
        get n() { return n; },
        /** Its shaders, built ahead (a promise). */
        warm() { const was = r.getRenderTarget(); try { r.setRenderTarget(rt); return r.compileAsync ? r.compileAsync(scene, cam).catch(() => {}) : Promise.resolve(); } finally { r.setRenderTarget(was); } },
        /** Where her feet and her head are in the picture (0..1 from the top left): the test looks there. */
        where(w = P.last) { const g = G.h(w.x, w.z) + w.y, a = d.set(w.x, g, w.z).project(cam).clone(), b = d.set(w.x, g + 1.8, w.z).project(cam); return { feet: [(a.x + 1) / 2, (1 - a.y) / 2], head: [(b.x + 1) / 2, (1 - b.y) / 2], lens: cam.position.y - g }; },
        dispose() { P.dead = true; for (const f of figs.values()) f.dispose(); figs.clear(); drop(pod); drop(fl); rt.dispose(); G.dispose(); },
    }; return P;
}
