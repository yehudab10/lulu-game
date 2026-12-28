// features/story/camera.js — a FREE camera (behind her, turned by the right stick, the mouse or a finger, never through a wall) and a HELD one (it stands where the scene wants it and looks where it's told).
import * as THREE from "three";
import { clear } from "./solids.js";
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function makeCamera() {
    const cam = new THREE.PerspectiveCamera(50, 1, 0.08, 160), eye = new THREE.Vector3(), aim = new THREE.Vector3(), E = new THREE.Vector3(), A = new THREE.Vector3(); let tall = 1, held = null, yaw = 0, pitch = 0.16, idle = 9, dist = 3.4, snap = true, side = 0, lift = 0, hands = 9, k = 1, secs = 1; const e0 = new THREE.Vector3(), a0 = new THREE.Vector3(); let f0 = 50, fov = 50, lx = 0, ly = 0;
    return {
        cam, get held() { return !!held; }, /** which way "up" on the stick is */ get yaw() { const d = A.copy(aim).sub(eye); return Math.atan2(d.x, d.z); },
        /** Which way it looks once it is free again (it glides there from the held picture). */
        turn(h) { yaw = h; pitch = 0.16; },
        behind(h) { yaw = h; pitch = 0.16; snap = true; },
        /** shot: { from: [x, y, z], at: () => [x, y, z], fov, to: [x, y, z] (it glides there), secs } | null = free */
        hold(shot, s = 0) { held = shot; e0.copy(eye); a0.copy(aim); f0 = fov; k = s > 0 ? 0 : 1; secs = s || 1; if (held) held.t = 0; else if (!s) snap = true; },
        /** The held picture gives a little: it looks so much to the side and up (parts of the way to what it looks at). */
        lean(x, y) { lx = x; ly = y; },
        /** sky: where she stands one looks UP ({ up: how far by hand, draw: how far by itself, toward: [x, z], back: so many times farther behind her, fov }): nobody takes the camera out of the player's hand; whoever leaves it alone is drawn there gently */
        update(dt, her, look, boxes, low, upright, ground = () => 0, sky = null) {
            hands = look.x || look.y ? 0 : hands + dt;
            idle = look.x || look.y ? 0 : idle + dt; yaw = wrap(yaw - look.x); { const least = sky ? -(sky.up || 0.95) : Math.min(-0.35, pitch + dt * 0.5); pitch = Math.max(least, Math.min(0.9, pitch + look.y)); if (sky && !held && hands > 1.2) { pitch += (-(sky.draw ?? 0.6) - pitch) * (1 - Math.exp(-dt * 0.55)); if (sky.toward && (her.speed || 0) < 0.5) yaw = wrap(yaw + wrap(Math.atan2(sky.toward[0] - her.x, sky.toward[1] - her.z) - yaw) * (1 - Math.exp(-dt * 0.6))); } else if (!sky && pitch < -0.1 && hands > 2) pitch += (0.16 - pitch) * (1 - Math.exp(-dt * 0.8)); } let want = (sky && sky.fov) || 50;
            if (held) { held.t += dt; E.set(...held.from); if (held.to) { const q = Math.min(1, held.t / (held.secs || 8)); E.lerp(A.set(...held.to), q * q * (3 - 2 * q)); } A.set(...held.at()); if (lx || ly) { const dx = A.x - E.x, dz = A.z - E.z, L = Math.hypot(dx, dz); A.x -= dz * lx; A.z += dx * lx; A.y += L * ly; } want = held.fov || 50; /* (fovTo: it comes closer without moving, over `secs`) */ if (held.fovTo) { const q = Math.min(1, held.t / (held.secs || 20)); want += (held.fovTo - want) * q * q * (3 - 2 * q); } }
            else {
                if (her.speed > 0.4 && idle > 2.2) yaw = wrap(yaw + wrap(her.face - yaw) * Math.min(1, dt * 0.9)); const T = (her.tall || 1.65) / 1.65; tall += (T - tall) * Math.min(1, snap ? 1 : dt * 1.2); const y = her.y + (low ? 0.95 : 1.42) * tall; A.set(her.x, y, her.z); const full = (upright ? 3.9 : 3.3) * (0.4 + 0.6 * tall) * ((sky && sky.back) || 1), /* (looking up: the eye stays behind her, sinks a little, and it's the look that rises) */ p2 = Math.max(-0.12, pitch), c = Math.cos(p2); lift = pitch < -0.12 ? full * (Math.tan(-pitch) - Math.tan(0.12)) : 0; const sink = Math.min(0.55, lift * 0.25) * tall; E.set(her.x - Math.sin(yaw) * full * c, y + 0.25 - sink + Math.sin(p2) * full, her.z - Math.cos(yaw) * full * c);
                const free = clear(boxes, [A.x, A.y, A.z], [E.x, E.y, E.z], 0, 0.16) * full, d = Math.max(0.75, free < full ? free - 0.05 : full); dist = snap || d < dist ? d : dist + (d - dist) * Math.min(1, dt * 2.5); E.sub(A).multiplyScalar(dist / full).add(A); const up = Math.max(0, 1.9 - dist) * 0.42; E.y += up; A.y += up * 0.25;
                // (and beside her: whoever looks sees the room, not the back of her head. To the side that has room, else not)
                const want2 = Math.min(0.62, Math.max(0, 2.7 - dist) * 0.5), rx = -Math.cos(yaw), rz = Math.sin(yaw), fits = s => clear(boxes, [A.x, A.y, A.z], [A.x + rx * s * 1.3, A.y, A.z + rz * s * 1.3], 0, 0.1) >= 1 && clear(boxes, [E.x, E.y, E.z], [E.x + rx * s * 1.3, E.y, E.z + rz * s * 1.3], 0, 0.1) >= 1, first = side < 0 ? -1 : 1, to = upright || want2 < 0.05 ? 0 : fits(want2 * first) ? want2 * first : fits(-want2 * first) ? -want2 * first : 0;
                side = snap ? to : side + (to - side) * Math.min(1, dt * 2.5); E.x += rx * side; E.z += rz * side; A.x += rx * side; A.z += rz * side;        // (a wall close behind her: over her shoulder, not into her back)
                A.y += lift * (dist / full);
                const g = ground(E.x, E.z, her.y) + 0.25; if (E.y < g) E.y = g;
            }
            if (k < 1) { k = Math.min(1, k + dt / secs); const q = k * k * (3 - 2 * k); E.lerpVectors(e0, E, q); A.lerpVectors(a0, A, q); fov = f0 + (want - f0) * q; } else fov = want;
            const e = snap || held || k < 1 ? 1 : 1 - Math.exp(-dt * 14); eye.lerp(E, e); aim.lerp(A, e); snap = false; cam.position.copy(eye); cam.lookAt(aim);
            const v = upright ? Math.min(78, fov * 1.28) : fov; if (Math.abs(cam.fov - v) > 0.01) { cam.fov = v; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
        },
        size(w, h) { cam.aspect = w / h; cam.updateProjectionMatrix(); },
    };
}
