// core/frame.js — two things every roadside scene needs on an upright phone, where the picture is only half as wide as it is deep:
//   overShoulder   two people a few meters apart, both in the picture: from behind her, past her shoulder, on to whoever she talks to
//                  (a shot from the side has them both off the edges)
//   keepInView     a line painted over somebody's head (a sprite) slides over its owner, so that it is never cut off by the screen's edge
import * as THREE from "three";

const _p = new THREE.Vector3();
/** Is the screen upright? */
export const upright = cam => !!cam && cam.aspect < 1;
/** The shot from behind A (her car, her) on to B. → from / look are filled in. side: 1 = B stands on the right, -1 = on the left */
export function overShoulder(A, B, from, look, { back = 6.2, up = 2.9, turn = 0.44, y = 1.25, side = 1 } = {}) {
    const ax = B.x - A.x, az = B.z - A.z, L = Math.hypot(ax, az) || 1, th = -turn * side;
    const dx = (ax * Math.cos(th) - az * Math.sin(th)) / L, dz = (ax * Math.sin(th) + az * Math.cos(th)) / L;
    from.set(A.x - dx * back, up, A.z - dz * back);
    const px = B.x - from.x, pz = B.z - from.z, pl = Math.hypot(px, pz) || 1;
    look.set(from.x + (dx + px / pl) * 4.5, y, from.z + (dz + pz / pl) * 4.5);          // (halfway between the two of them)
}
/** Slide a sprite `w` m wide sideways over its place, so that it is whole on the screen; one wider than the screen is drawn smaller (→ × k).
 *  (`full`: the sprite itself, when the words fill only `w` of it.) Whoever is out of the picture altogether takes the line along. */
export function keepInView(s, cam, w, full = w) {
    if (!cam || !cam.isPerspectiveCamera || !(w > 0)) return 1;
    s.getWorldPosition(_p).applyMatrix4(cam.matrixWorldInverse);
    const z = -_p.z; if (z < 0.5) return 1;
    const half = Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1) * cam.aspect * z * 0.96, k = Math.min(1, half * 2 / w), hw = w * k / 2;
    const x = Math.abs(_p.x) > half + hw ? _p.x : Math.max(hw - half, Math.min(half - hw, _p.x));
    s.center.x = 0.5 - (x - _p.x) / (full * k);
    return k;
}
