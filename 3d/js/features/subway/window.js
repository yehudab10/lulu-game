// features/subway/window.js — 🪟 WHAT'S OUTSIDE THE CAR, REALLY: the living town drawn behind the car's own windows, from where the car is
// on the moving train. The car is a room with its own little scene; just before it is drawn, the town is drawn first — only the part of
// the picture the windows cover (its own small viewport + view: what a wall hides costs nothing) — and the car over it.
//   liveWindow(rt, { place(m) → Matrix4 of the car in the world, hide: Object3D (the train's own outside), open() → the doors are open, full: no walls — the platform })
//     → { tick(dt), outside(on), get out(), dispose(), rect, calls }
// `tick` keeps the street alive while she's in the room (the state "interior" doesn't): traffic, the crowd, the trains, the sun's shadow.
import { flatSun } from "../interiors/roomkit.js";
import * as THREE from "three";
import { ctx, runHooks } from "../../core/ctx.js";
import { updateActors } from "../../core/driving.js";
import { updateLods } from "../../lod.js";
import { gfx } from "../../core/quality.js";
import { gfxFrame } from "../../core/gfx.js";
import { toLocal } from "../town/plan.js";
import { CAR as C, OUTSIDE } from "./data.js";

const _c = {};
const NOBODY = { pos: new THREE.Vector3(1e7, 0, 1e7), h: 0, vx: 0, vz: 0, speed: 0, applyImpulse() {} };      // (the traffic's "her car": far away)
const FULL = new THREE.PerspectiveCamera();
export function liveWindow(rt, { place, hide = null, open = () => 0, full = false }) {
    const set = rt.set, room = set.scene, cam = ctx.camera, was = { fov: cam.fov, frame: set.view.frame, bg: room.background };
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), size = new THREE.Vector2(), keep = new THREE.Vector4(), I = new THREE.Matrix4();
    const W = { rect: null, calls: 0, tris: 0, out: false, dead: false };
    const at = new THREE.Vector3(), look = new THREE.Vector3(); let fresh = true;

    /** The town goes on: what the walk's own update does for it, without the walk. */
    W.tick = dt => {
        unfog();
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, car = ctx.car, rd = ctx.world && ctx.world.road;
        place(M); P.setFromMatrixPosition(M);
        if (F && F.pos) {
            F.pos.set(P.x, 0, P.z);
            const n = rd.nearest(P.x, P.z, F.s, {}); F.s = n.s; F.d = n.d;
            car.pos.set(P.x, 0, P.z); car.s = n.s; car.d = n.d; car.vx = car.vz = 0;
        }
        try { ctx.traffic.update(dt, NOBODY, F ? F.s : car.s, F ? F.d : car.d, 0.3, false, ctx.time); } catch (e) { console.error("[subway] traffic", e); }
        updateActors(dt, true);
        if (W.dead) return;
        try { ctx.world.update(dt, car.s, cam.position); } catch (e) { console.error("[subway] world", e); }
        const L = ctx.lights; L.sun.position.copy(P).add(L.sunOffset); L.sun.target.position.copy(P);
        if (W.out) flyBeside(dt);
    };
    /** The camera beside the train (the platforms' side), as far off as shows two cars. */
    function flyBeside(dt) {
        const tall = cam.aspect < 1, k = tall ? OUTSIDE.tall : 1;
        a.set(OUTSIDE.side * k, OUTSIDE.up * k, OUTSIDE.ahead).applyMatrix4(M); b.set(0, OUTSIDE.look, -1.5).applyMatrix4(M);
        // (it hangs a touch behind the train's own start + stop, like someone filming it)
        const e = fresh ? 1 : 1 - Math.exp(-dt * OUTSIDE.ease * 4);
        at.lerp(a, e); look.lerp(b, e); fresh = false;
        cam.position.copy(at); cam.lookAt(look); setFov(tall ? OUTSIDE.fovTall : OUTSIDE.fov);
    }
    const setFov = f => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
    /** What the world's own frame does before it's drawn (app.js › present), for this camera. */
    function before(dt) {
        cam.updateMatrixWorld(true);
        updateLods(cam); runHooks("prerender", dt, cam); gfxFrame(dt, cam);
    }
    const fogged = fn => { const fog = ctx.scene.fog, k = gfx.T.draw; if (!fog || k >= 1) return fn(); const n = fog.near, f = fog.far; fog.near = n * k; fog.far = f * k; try { fn(); } finally { fog.near = n; fog.far = f; } };

    ctx.streetView = W;             // (the sky, the lamps, the lit windows go on: features/atmos, features/life)
    // ── inside: the town first, where the windows are ──
    set.view.frame = dt => {
        if (was.frame) was.frame(dt);
        const rc = set.camera;
        rc.updateMatrixWorld(true); place(M);
        I.multiplyMatrices(M, rc.matrixWorld); I.decompose(P, Q, S);
        cam.position.copy(P); cam.quaternion.copy(Q); setFov(rc.fov);
        before(dt); sortTown(); W.rect = full ? [0, 0, 1, 1] : windows(rc);
    };
    /** The part of the picture where a window (or an open door) is: [x0, y0, x1, y1] in 0…1 from the bottom left | null. */
    function windows(rc) {
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        const lo = open() > 0.02 ? 0 : C.sill - 0.02, hi = C.doorH + 0.02, N = 48;
        for (const s of [-1, 1]) {
            // (slice by slice along the wall: only what's really in the picture counts, not the pane beside the lens)
            let px = null, pa = 0, pb = 0;
            for (let i = 0; i <= N; i++) {
                v.set(s * C.W, s > 0 ? lo : C.sill - 0.02, -C.LEN + (2 * C.LEN * i) / N).applyMatrix4(rc.matrixWorldInverse);
                if (v.z > -0.05) { px = null; continue; }
                v.applyMatrix4(rc.projectionMatrix); const x = v.x, a = v.y;
                v.set(s * C.W, hi, -C.LEN + (2 * C.LEN * i) / N).applyMatrix4(rc.matrixWorldInverse).applyMatrix4(rc.projectionMatrix); const b = v.y;
                if (px != null && Math.min(x, px) < 1 && Math.max(x, px) > -1 && Math.min(a, pa) < 1 && Math.max(b, pb) > -1) {
                    x0 = Math.min(x0, x, px); x1 = Math.max(x1, x, px); y0 = Math.min(y0, a, pa); y1 = Math.max(y1, b, pb);
                }
                px = x; pa = a; pb = b;
            }
        }
        const f = (q, d) => Math.max(0, Math.min(1, (q + 1) / 2 + d));
        const r = [f(x0, -0.01), f(y0, -0.01), f(x1, 0.01), f(y1, 0.01)];
        return r[2] - r[0] > 0.01 && r[3] - r[1] > 0.01 ? r : null;
    }
    // In three steps, on one depth buffer: the car's SHELL (its walls, floor, ceiling: car.js puts them on layer 1) · the town, where a
    // window is — what the shell hides is thrown away before it is ever coloured — · then the people, the signs, the bubbles.
    const SHELL = new THREE.PerspectiveCamera();
    // (below HIGH the car's tubes throw no shadow map of their own: the town's is drawn already, the soft spots under their feet stay)
    if (!full && gfx.tier !== "high") flatSun(set);
    if (!full) { set.camera.near = cam.near; set.camera.far = cam.far; set.camera.updateProjectionMatrix(); SHELL.layers.set(1); room.traverse(o => { if (o.isLight) o.layers.enable(1); else if (o.name === "SubwayShell") o.layers.set(1); }); }
    room.onBeforeRender = (R, sc, camera, target) => {
        if (camera !== set.camera || !W.rect) return;
        room.background = null;
        R.getDrawingBufferSize(size); if (target) size.set(target.width, target.height);
        const [u0, v0, u1, v1] = W.rect, w = size.x, h = size.y, x = Math.floor(u0 * w), y = Math.floor(v0 * h), rw = Math.ceil(u1 * w) - x, rh = Math.ceil(v1 * h) - y;
        FULL.copy(cam, false); FULL.setViewOffset(w, h, x, h - y - rh, rw, rh);
        const gl = R.getContext(), pr = R.getPixelRatio(), seen = hide && hide.visible, sh = R.shadowMap.autoUpdate;
        R.autoClear = true;
        if (!full) {
            const l = SHELL.layers.mask; SHELL.copy(camera, false); SHELL.layers.mask = l;
            // (the car has the front slice of the depth to itself: a fence post by the track never stands in the seat it brushes past)
            gl.depthRange(0, 0.1); R.shadowMap.autoUpdate = false; try { R.render(room, SHELL); } finally { R.shadowMap.autoUpdate = sh; }
            R.autoClear = false; gl.depthRange(0.1, 1);
        }
        if (hide) hide.visible = false;
        if (target) { target.viewport.set(x, y, rw, rh); target.scissor.set(x, y, rw, rh); target.scissorTest = true; R.setRenderTarget(target); }
        else { R.getViewport(keep); R.setViewport(x / pr, y / pr, rw / pr, rh / pr); R.setScissor(x / pr, y / pr, rw / pr, rh / pr); R.setScissorTest(true); }
        try { fogged(() => R.render(ctx.scene, FULL)); } catch (e) { console.error("[subway] window", e); }
        W.calls = R.info.render.calls; W.tris = R.info.render.triangles;
        if (hide) hide.visible = seen;
        if (target) { target.viewport.set(0, 0, w, h); target.scissor.set(0, 0, w, h); target.scissorTest = false; R.setRenderTarget(target); }
        else { R.setViewport(keep); R.setScissorTest(false); }
        if (!full) gl.depthRange(0, 0.1);
        R.autoClear = full; R.autoClearColor = false;            // (nothing is wiped any more; on the platform only the depth starts again)
    };
    room.onAfterRender = (R, sc, camera) => { if (camera !== set.camera) return; R.getContext().depthRange(0, 1); R.autoClear = R.autoClearColor = true; room.background = was.bg; };

    // ── outside: the same ride, seen from beside the train ──
    // (LOW's nearer fog, as app.js pulls it in for one draw: here it's put back before anything reads it again)
    let pulled = null;
    const unfog = () => { if (pulled && ctx.scene.fog) { ctx.scene.fog.near = pulled[0]; ctx.scene.fog.far = pulled[1]; } pulled = null; };
    const flying = { scene: ctx.scene, camera: cam, frame: dt => { unfog(); before(dt); sortTown(); const fog = ctx.scene.fog, k = gfx.T.draw; if (fog && k < 1) { pulled = [fog.near, fog.far]; fog.near *= k; fog.far *= k; } } };
    // (from outside nobody in the car is in the picture: they hold still till she looks in again)
    let resting = null;
    const rest = on => { if (on && !resting) { resting = rt.people; rt.people = []; } else if (!on && resting) { rt.people = resting.concat(rt.people); resting = null; } };
    // The town's merged pieces all stand at the origin, so nothing sorts them: the blocks behind the train were coloured first and then
    // painted over. From outside: the train first, then the town from near to far, the ground last — the same picture, less of it drawn twice.
    const ordered = new Map(); let orderN = 0, under = null;
    const put = (m, k) => { if (!ordered.has(m)) { if ([].concat(m.material).some(x => x && x.transparent)) return; ordered.set(m, m.renderOrder); } if (ordered.get(m) === 0) m.renderOrder = k; };
    function sortTown() {
        const T = ctx.town && ctx.town.debug && ctx.town.debug.S.T; if (!T || (orderN++ % 12)) return;
        if (hide) hide.traverse(o => { if (o.isMesh) put(o, -0.9); });
        const c = toLocal(cam.position.x, cam.position.z, _c);
        for (const m of T.clusters) { const q = m.userData.cell; if (q && m.visible) put(m, Math.min(0.8, Math.hypot(Math.max(q.x0, Math.min(q.x1, c.x)) - c.x, Math.max(q.z0, Math.min(q.z1, c.z)) - c.z) / 1000)); }
        for (const m of T.ground || []) put(m, 0.9);
        // (the country under the town, 1.8 km of it, was a quarter of the frame and nearly all of it hidden: last, a hair lower)
        const g = ctx.world.ground, gm = g && g.material; if (gm && !ordered.has(g)) { put(g, 0.95); under = [gm, gm.polygonOffset, gm.polygonOffsetFactor, gm.polygonOffsetUnits]; gm.polygonOffset = true; gm.polygonOffsetFactor = 1; gm.polygonOffsetUnits = 2; }
    }
    const unsort = () => { for (const [m, k] of ordered) m.renderOrder = k; ordered.clear(); orderN = 0; if (under) { const [m, a, b, c] = under; m.polygonOffset = a; m.polygonOffsetFactor = b; m.polygonOffsetUnits = c; under = null; } };
    W.outside = on => {
        if (W.dead || on === W.out) return;
        unfog(); W.out = on; fresh = true; rest(on);
        if (on) { place(M); flyBeside(0); ctx.view = flying; } else ctx.view = set.view;
    };
    W.dispose = () => {
        if (W.dead) return;
        unfog(); rest(false); unsort(); W.dead = true; if (ctx.streetView === W) ctx.streetView = null;
        if (ctx.view === flying) ctx.view = null;
        room.onBeforeRender = room.onAfterRender = () => {}; set.view.frame = was.frame;
        ctx.renderer.autoClear = ctx.renderer.autoClearColor = true; cam.fov = was.fov; cam.updateProjectionMatrix();
    };
    return W;
}
