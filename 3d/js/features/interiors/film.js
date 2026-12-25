// features/interiors/film.js — 🎥 A ROOM FILMED LIKE A SCENE (ci/seenplay): a feature that stages a moment names where the lens
// stands and what it looks at, sideways and upright; it glides there from the picture on screen, holds through her lines and
// choices (the room's own rig, the talk camera, the see-through of furniture all stand down: rt.camFn) and hands back without a cut.
//   const F = film(rt);  F.to({ pos: [x, y, z], look: [x, y, z], fov, up: { pos, look, fov } }, { k: 5 });  …  F.off();      { cut: true } = there at once
//   (two people at two ends of a room: gliding from one to the other shows the floor between them)
// `look` may be a function → [x, y, z] (somebody who moves).
import * as THREE from "three";

export function film(rt) {
    const cam = rt.set.camera, fov0 = cam.fov, P = new THREE.Vector3(), L = new THREE.Vector3(), at = new THREE.Vector3();
    let shot = null, k = 5, on = false, cut = false;
    const fn = (r, dt, snap) => {
        const S = innerHeight > innerWidth && shot.up ? Object.assign({}, shot, shot.up) : shot, q = snap || cut ? 1 : 1 - Math.exp(-dt * k);
        cut = false; const lk = typeof S.look === "function" ? S.look() : S.look;
        cam.position.lerp(P.set(...S.pos), q); at.lerp(L.set(...lk), q); cam.lookAt(at);
        cam.fov += ((S.fov || fov0) - cam.fov) * q; cam.updateProjectionMatrix();
        return true;
    };
    return {
        get on() { return on; },
        to(s, o = {}) {
            shot = s; k = o.k || 5; cut = !!o.cut;
            if (on) return;
            on = true;
            // (what the room's camera had made see-through is solid again)
            try { if (rt.clearFades) rt.clearFades(); rt.fadePeople(0, true); } catch (e) { /* an older room */ }
            cam.getWorldDirection(at).multiplyScalar(3).add(cam.position);
            rt.staged = true; rt.camFn = fn;
        },
        off() {
            if (!on) return;
            on = false; rt.staged = false;
            if (rt.camFn === fn) rt.camFn = null;
            cam.fov = fov0; cam.updateProjectionMatrix();
            rt.orbiting = false;            // (the rig takes over from the picture on screen)
        },
    };
}
