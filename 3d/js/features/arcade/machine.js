// features/arcade/machine.js — what every machine shares while she plays it: the camera that goes TO the cabinet (the game is
// played on it, never on a card), her spot + pose at it, the power meter by her hand, the aim dots, the one hint line (the
// room chip's extra line — no pop-up), and a sound that gets quieter the further the machine is from her.
import * as THREE from "three";
import { input, glyph } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";

const CP = new THREE.Vector3(), CL = new THREE.Vector3();
/** Ease the room's camera to a cabinet's shot: pos / look in the cabinet's metres. */
export function cabCamera(rt, cab, pos, look, dt, snap, k = 3.2) {
    const cam = rt.set.camera;
    cab.v3(pos[0], pos[1], pos[2], CP); cab.v3(look[0], look[1], look[2], CL);
    const a = snap ? 1 : 1 - Math.exp(-dt * k);
    cam.position.lerp(CP, a);
    rt.camLook.lerp(CL, snap ? 1 : 1 - Math.exp(-dt * (k + 0.8)));
    cam.lookAt(rt.camLook);
}

/** Her at the machine: walk the last bit to its stand spot, facing it. */
export function standAt(rt, cab, dt, d = 0.55, side = 0) {
    const s = cab.w(side, 0, d), o = rt.lulu.obj.position;
    const dx = s.x - o.x, dz = s.z - o.z, dd = Math.hypot(dx, dz);
    o.x += dx * Math.min(1, dt * 8); o.z += dz * Math.min(1, dt * 8);
    rt.lulu.obj.rotation.y = cab.ry + Math.PI;
    return dd;
}

/** The power meter beside her + the aim dots — one set for the room (shown at the machine she's at). */
export function aimKit(rt) {
    if (rt.data.aimKit) return rt.data.aimKit;
    const N = 12;
    const dots = new THREE.InstancedMesh(rt.own(new THREE.CircleGeometry(0.03, 10)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFE14F", transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false })), N);
    dots.frustumCulled = false; dots.renderOrder = 4; dots.visible = false; rt.add(dots);
    const frame = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.06, 0.5, 0.03)), rt.own(new THREE.MeshBasicMaterial({ color: "#1A1033", toneMapped: false })));
    const fill = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.044, 0.48, 0.035)), rt.own(new THREE.MeshBasicMaterial({ color: "#FF4F9A", toneMapped: false })));
    fill.geometry.translate(0, 0.24, 0);
    frame.visible = fill.visible = false;
    rt.add(frame); rt.add(fill);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color();
    const K = rt.data.aimKit = {
        N, dots, frame, fill,
        /** dots along pts [{x,y,z} world, normal-up] (null = hide) */
        dotsAt(pts, flat = true) {
            dots.visible = !!pts;
            if (!pts) return;
            Q.setFromEuler(new THREE.Euler(flat ? -Math.PI / 2 : 0, 0, 0));
            for (let i = 0; i < N; i++) {
                const p = pts[i];
                if (!p) { M4.makeScale(0, 0, 0); dots.setMatrixAt(i, M4); continue; }
                M4.compose(P3.set(p.x, p.y, p.z), Q, S3.setScalar(1 - i / (N * 1.4)));
                dots.setMatrixAt(i, M4);
            }
            dots.instanceMatrix.needsUpdate = true;
        },
        /** the meter at a world spot (p 0..1; null = hide); the colour says when it's in the sweet spot */
        meter(at, p, sweet = null) {
            frame.visible = fill.visible = at != null && p != null;
            if (!frame.visible) return;
            frame.position.set(at.x, at.y, at.z); fill.position.set(at.x, at.y - 0.24, at.z + 0.005);
            fill.scale.y = Math.max(0.02, p);
            fill.material.color.copy(C.set(sweet && p >= sweet[0] && p <= sweet[1] ? "#7CFF6B" : "#FF4F9A"));
            frame.lookAt(rt.set.camera.position.x, at.y, rt.set.camera.position.z); fill.quaternion.copy(frame.quaternion);
        },
        hide() { dots.visible = false; frame.visible = fill.visible = false; },
    };
    return K;
}

/** The one line in the room chip (top-right) — what to do now, for her device. */
export function hint(rt, text) {
    if (!rt.extraEl) return;
    if (rt.extraEl.dataset.k !== text) { rt.extraEl.dataset.k = text; rt.extraEl.innerHTML = text ? `<div class="int-meter">${text}</div>` : ""; }
}
export function throwHint(what) {
    return input.device === "touch" ? `swipe up to ${what}` : input.device === "gamepad" ? `${glyph("move")} aim · hold ${glyph("confirm")}, let go to ${what}` : `← → aim · hold Space, let go to ${what}`;
}
export const backHint = () => (input.device === "touch" ? "" : ` · ${glyph("back")} step away`);

/** A machine's sound: quieter with distance from her (≤ 12 m), never louder than a game's own. */
export function near(rt, cab) {
    const o = rt.lulu && rt.lulu.obj ? rt.lulu.obj.position : null;
    if (!o) return 0;
    const d = Math.hypot(o.x - cab.x, o.z - cab.z);
    return Math.max(0, 1 - d / 12);
}
export function blip(rt, cab, f, dur = 0.08, type = "square", vol = 0.05, slide = 0, when = 0) {
    const k = near(rt, cab);
    if (k > 0.03) tone(f, dur, type, vol * k, slide, when);
}
export function jingle(rt, cab, notes, step = 0.09, type = "square", vol = 0.04) {
    const k = near(rt, cab);
    if (k < 0.05) return;
    notes.forEach((f, i) => { if (f) tone(f, step * 0.9, type, vol * k, 0, i * step); });
}
export function thud(rt, cab, vol = 0.08, freq = 180) { const k = near(rt, cab); if (k > 0.05) noise(0.12, vol * k, freq); }
