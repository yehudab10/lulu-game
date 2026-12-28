// features/story/sea/lookback.js — NOA LOOKS BACK: the chapter's toy { play: "back" }, a few steps in under the sea. Noa stands still and turns round. Atara sees that she does, and looks where she looks: the mouth, the gold in the water, the strip of night, and everybody who is still coming. Nobody says anything.
// The two of them are what it's about: Noa stands beside her and takes her hand, and a little of the light of a torch somebody carries behind them lies on their backs and hair.
// Nobody takes the camera out of the player's hand: it is drawn round softly (camera.js › sky.toward), and whoever turns it himself keeps it. It lasts as long as he likes; with the thumb forward, or after a while, they turn again and go on.
import * as THREE from "three";
import { lamp } from "../look/light.js";
import { at, back, heading, UNDER } from "./way.js";
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x)), V = (x, y, z) => new THREE.Vector3(x, y, z);
/** where they look: the crests over the way, a little before they close */
const MOUTH = UNDER - 40, STAY = 15;
export const lookback = async (G, b, { input }) => {
    const h = G.her, noa = G.folk.get("hadas"), [s, u] = back(h.x, h.z), on = heading(s), [mx, mz] = at(MOUTH, 0), mouth = () => V(mx, 11, mz), there = Math.atan2(mx - h.x, mz - h.z), sky = G.piece.skyward[0], was = { ...sky }, a = h.p.actor, n = noa && noa.p.actor, /* on her right as they look back; close to the outer wall on the other side */ side = u > 3 ? -1 : 1, [HR, NL] = side > 0 ? ["R", "L"] : ["L", "R"], torch = lamp([h.x, 2, h.z], { color: "#ffbc7c", k: 1.9, reach: 7, flicker: .5 }), P = V(0, 0, 0), Q = V(0, 0, 0); torch.on = 0; torch.flame = false; let hands = false;
    /* the child's hand goes up, the mother's comes down to it */ const mid = () => { P.set((h.x + noa.x) / 2, h.y + .74 * (a.k || 1), (h.z + noa.z) / 2); return P; }, take = on => { if (!a || !n || on === hands) return; hands = on; a.arm(HR, on ? "reach" : "hang", on ? { slow: 1.1, grip: .55, thumb: .5, elbow: [side > 0 ? -.6 : .6, -.6, -.3], to: mid } : { slow: 1.4 }); n.arm(NL, on ? "reach" : "hang", on ? { slow: .9, grip: .7, thumb: .6, elbow: [side > 0 ? .6 : -.6, -.6, -.3], to: () => Q.copy(mid()) } : { slow: 1.2 }); };
    G.walk(false); h.speed = 0; let t = 0, go = 0, way = 0, y0 = G.camera.yaw; const turn = wrap(there - y0);
    if (noa) { const [x, z] = at(s - .22, u + side * .62); G.stroll(noa, [x, z, there * 180 / Math.PI], Math.max(1.1, Math.min(1.7, Math.hypot(x - noa.x, z - noa.z) / 2.6))).catch(() => { }); }
    const head = (f, to) => { if (f) f.lookAt = to; };
    try {
        await G.until(dt => {
            t += dt; if (noa && !noa.to) { noa.h += wrap(there - noa.h) * Math.min(1, dt * 2.2) * (go ? 0 : 1); if (!go) head(n, mouth()); }
            /* first the child; then she sees the child; then what the child sees */ if (!go) { if (t > 1.5 && t < 2.7 && noa) head(a, V(noa.x, noa.y + 1.1, noa.z)); else if (t >= 2.7) head(a, mouth()); }
            const thumb = Math.hypot(input.moveX, input.moveY) > .3; if (noa && !go && t > 3.4 && !noa.to) take(true); if (!go && t > 5.5 && (thumb || t > STAY)) { go = t; take(false); head(a, null); head(n, null); }
            const k = go ? 1 - ease((t - go) / 2.2) : ease((t - 2.6) / 3.2); way = y0 + (go ? turn * k + wrap(on - y0) * (1 - k) : turn * k);
            const face = t < 2.6 ? h.face : way; h.face += wrap(face - h.face) * Math.min(1, dt * 2.2); if (go && noa) noa.h += wrap(way - noa.h) * Math.min(1, dt * 2.4);
            torch.on = go ? k : ease((t - 2.8) / 3); { const y = way + side * 1.15; torch.p.set(h.x - Math.sin(y) * 2.3, h.y + 2.2, h.z - Math.cos(y) * 2.3); } if (t > 2.6) { sky.toward = [h.x + Math.sin(way) * 9, h.z + Math.cos(way) * 9]; sky.draw = .36 + .10 * k; } return go && (t - go > 2.4 && Math.abs(wrap(on - G.camera.yaw)) < .22 || t - go > 7);
        });
    } finally { torch.out(); take(false); Object.assign(sky, was); if (!("toward" in was)) delete sky.toward; head(a, null); head(n, null); }
    G.walk(true);
};
