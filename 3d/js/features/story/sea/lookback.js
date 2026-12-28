// features/story/sea/lookback.js — NOA LOOKS BACK: the chapter's toy { play: "back" }, a few steps in under the sea. Noa stands still and turns round. Atara sees that she does, and looks where she looks: the mouth, the gold in the water, the strip of night, and everybody who is still coming. Nobody says anything.
// Nobody takes the camera out of the player's hand: it is drawn round softly (camera.js › sky.toward), and whoever turns it himself keeps it. It lasts as long as he likes; with the thumb forward, or after a while, they turn again and go on.
import * as THREE from "three";
import { at, back, heading, UNDER } from "./way.js";
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x)), V = (x, y, z) => new THREE.Vector3(x, y, z);
/** where they look: the crests over the way, a little before they close */
const MOUTH = UNDER - 40, STAY = 15;
export const lookback = async (G, b, { input }) => {
    const h = G.her, noa = G.folk.get("hadas"), [s, u] = back(h.x, h.z), on = heading(s), [mx, mz] = at(MOUTH, 0), mouth = () => V(mx, 11, mz), there = Math.atan2(mx - h.x, mz - h.z), sky = G.piece.skyward[0], was = { ...sky }, a = h.p.actor, n = noa && noa.p.actor;
    G.walk(false); h.speed = 0; let t = 0, go = 0, way = 0, y0 = G.camera.yaw; const turn = wrap(there - y0);
    if (noa) { const side = u > 0 ? -1 : 1, [x, z] = at(s - 1.9, u + side * .75); G.stroll(noa, [x, z, there * 180 / Math.PI], 1.1).catch(() => { }); }
    const head = (f, to) => { if (f) f.lookAt = to; };
    try {
        await G.until(dt => {
            t += dt; if (noa && !noa.to) { noa.h += wrap(there - noa.h) * Math.min(1, dt * 2.2) * (go ? 0 : 1); if (!go) head(n, mouth()); }
            /* first the child; then she sees the child; then what the child sees */ if (!go) { if (t > 1.5 && t < 2.7 && noa) head(a, V(noa.x, noa.y + 1.1, noa.z)); else if (t >= 2.7) head(a, mouth()); }
            const thumb = Math.hypot(input.moveX, input.moveY) > .3; if (!go && t > 5.5 && (thumb || t > STAY)) { go = t; head(a, null); head(n, null); }
            const k = go ? 1 - ease((t - go) / 2.2) : ease((t - 2.6) / 3.2); way = y0 + (go ? turn * k + wrap(on - y0) * (1 - k) : turn * k);
            const face = t < 2.6 ? h.face : way; h.face += wrap(face - h.face) * Math.min(1, dt * 2.2); if (go && noa) noa.h += wrap(way - noa.h) * Math.min(1, dt * 2.4);
            if (t > 2.6) { sky.toward = [h.x + Math.sin(way) * 9, h.z + Math.cos(way) * 9]; sky.draw = .36 + .10 * k; } return go && (t - go > 2.4 && Math.abs(wrap(on - G.camera.yaw)) < .22 || t - go > 7);
        });
    } finally { Object.assign(sky, was); if (!("toward" in was)) delete sky.toward; head(a, null); head(n, null); }
    G.walk(true);
};
