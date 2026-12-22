// features/subway/window.js — 🪟 WHAT'S OUTSIDE THE CAR, REALLY: the living town drawn behind the car's own windows, from where the car is
// on the moving train. The car is a room with its own little scene; just before it is drawn, the town is drawn first — only the part of
// the picture the windows cover (its own small viewport + view: what a wall hides costs nothing) — and the car over it.
//   liveWindow(rt, { place(m) → Matrix4 of the car in the world, hide: Object3D (the train's own outside), open() → the doors are open })
//     → { tick(dt), outside(on), get out(), dispose(), rect, calls }
// `tick` keeps the street alive while she's in the room (the state "interior" doesn't): traffic, the crowd, the trains, the sun's shadow.
import * as THREE from "three";
import { ctx, runHooks } from "../../core/ctx.js";
import { updateActors } from "../../core/driving.js";
import { updateLods } from "../../lod.js";
import { gfx } from "../../core/quality.js";
import { gfxFrame } from "../../core/gfx.js";
import { CAR as C, OUTSIDE } from "./data.js";

const NOBODY = { pos: new THREE.Vector3(1e7, 0, 1e7), h: 0, vx: 0, vz: 0, speed: 0, applyImpulse() {} };      // (the traffic's "her car": far away)
const FULL = new THREE.PerspectiveCamera();
export function liveWindow(rt, { place, hide = null, open = () => 0 }) {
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
        cam.position.copy(at); cam.lookAt(look); setFov(tall ? 62 : 50);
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
        before(dt); W.rect = windows(rc);
    };
    /** The part of the picture where a window (or an open door) is: [x0, y0, x1, y1] in 0…1 from the bottom left | null. */
    function windows(rc) {
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        const lo = open() > 0.02 ? 0 : C.sill - 0.02, hi = C.doorH + 0.02;
        for (const s of [-1, 1]) for (let z = -C.LEN; z <= C.LEN; z += 0.4) for (const y of [s > 0 ? lo : C.sill - 0.02, hi]) {
            v.set(s * C.W, y, z).applyMatrix4(rc.matrixWorldInverse);
            if (v.z > -0.06) continue;
            v.applyMatrix4(rc.projectionMatrix);
            x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
        const f = (q, d) => Math.max(0, Math.min(1, (q + 1) / 2 + d));
        const r = [f(x0, -0.01), f(y0, -0.01), f(x1, 0.01), f(y1, 0.01)];
        return r[2] - r[0] > 0.01 && r[3] - r[1] > 0.01 ? r : null;
    }
    room.onBeforeRender = (R, sc, camera, target) => {
        if (camera !== set.camera || !W.rect) return;
        room.background = null; R.autoClearColor = true;
        R.getDrawingBufferSize(size); if (target) size.set(target.width, target.height);
        const [u0, v0, u1, v1] = W.rect, w = size.x, h = size.y, x = Math.floor(u0 * w), y = Math.floor(v0 * h), rw = Math.ceil(u1 * w) - x, rh = Math.ceil(v1 * h) - y;
        FULL.copy(cam, false); FULL.setViewOffset(w, h, x, h - y - rh, rw, rh);
        const pr = R.getPixelRatio(), seen = hide && hide.visible;
        if (hide) hide.visible = false;
        if (target) { target.viewport.set(x, y, rw, rh); target.scissor.set(x, y, rw, rh); target.scissorTest = true; R.setRenderTarget(target); }
        else { R.getViewport(keep); R.setViewport(x / pr, y / pr, rw / pr, rh / pr); R.setScissor(x / pr, y / pr, rw / pr, rh / pr); R.setScissorTest(true); }
        try { fogged(() => R.render(ctx.scene, FULL)); } catch (e) { console.error("[subway] window", e); }
        W.calls = R.info.render.calls; W.tris = R.info.render.triangles;
        if (hide) hide.visible = seen;
        if (target) { target.viewport.set(0, 0, w, h); target.scissor.set(0, 0, w, h); target.scissorTest = false; R.setRenderTarget(target); }
        else { R.setViewport(keep); R.setScissorTest(false); }
        R.autoClearColor = false;            // (the car is drawn over it: only the depth starts again)
    };
    room.onAfterRender = R => { R.autoClearColor = true; room.background = was.bg; };

    // (LOW's nearer fog, as app.js pulls it in for one draw: here it's put back before anything reads it again)
    let pulled = null;
    const unfog = () => { if (pulled && ctx.scene.fog) { ctx.scene.fog.near = pulled[0]; ctx.scene.fog.far = pulled[1]; } pulled = null; };
    // ── outside: the same ride, seen from beside the train ──
    const flying = { scene: ctx.scene, camera: cam, frame: dt => { unfog(); before(dt); const fog = ctx.scene.fog, k = gfx.T.draw; if (fog && k < 1) { pulled = [fog.near, fog.far]; fog.near *= k; fog.far *= k; } } };
    W.outside = on => {
        if (W.dead || on === W.out) return;
        unfog(); W.out = on; fresh = true;
        if (on) { place(M); flyBeside(0); ctx.view = flying; } else ctx.view = set.view;
    };
    W.dispose = () => {
        if (W.dead) return;
        unfog(); W.dead = true; if (ctx.streetView === W) ctx.streetView = null;
        if (ctx.view === flying) ctx.view = null;
        room.onBeforeRender = room.onAfterRender = () => {}; set.view.frame = was.frame;
        ctx.renderer.autoClearColor = true; cam.fov = was.fov; cam.updateProjectionMatrix();
    };
    return W;
}
