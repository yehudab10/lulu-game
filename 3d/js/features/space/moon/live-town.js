// features/space/moon/live-town.js: 👀 the town looks up. The people who stand on the plaza (timessq/crowd.js › CROWD.stand, everybody where he stood) turn to the tower one after the other, a phone goes up, somebody points; when she jumps so do their arms, when she waves they wave back.
// And when it's HER walk and she stands among them, they turn round. Nobody new is drawn: whoever looks steps out of the crowd's own list (`shoot`, as for corner.js' pictures) and comes back the same frame through CROWD.extra, the same person in the same place, only in our pose.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { CROWD } from "../../timessq/crowd.js";
import { TOWER } from "../../timessq/layout.js";
import { sayAt } from "../../world/places.js";
import { W } from "./live-data.js";

const KEYS = ["armL", "armR", "armLz", "armRz", "elbowL", "elbowR", "bodyX", "hop"], TAU = Math.PI * 2, turn = a => ((a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** The square is busy with its own (the ball, a drop, New Year): we aren't there. */
export const busy = () => /look|count|cheer|party|wait/.test(CROWD.mood || "");
const h1 = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
/** root = the square's own group (town metres). */
export function makeTown(root) {
    const M = new Map(), at = new THREE.Object3D(), T = {}, TOWN = { on: false, looking: 0, turned: 0, said: [] }; at.name = "MoonLive_voice"; root.add(at); let t = 0, talk = 3, hers = -1, last = "", shout = 0;
    const line = (list, p, dur = 2.8) => { const c = list.filter(l => l !== last), s = last = c[Math.floor(Math.random() * c.length)] || list[0]; at.position.set(p.x + (p.dx || 0), 0, p.z + (p.dz || 0)); at.updateMatrixWorld(true); sayAt(s, at, { y: 2.05, dur }); TOWN.said.push(s); if (TOWN.said.length > 12) TOWN.said.shift(); };
    /** Somebody she can see and hear. */
    const near = (her, a, b, ok = () => true) => { const o = ctx.manhattan.origin, c = ctx.camera, d = c.getWorldDirection(new THREE.Vector3()), cx = c.position.x - o.x, cz = c.position.z - o.z; let best = null, bs = 1e9; for (const p of M.keys()) { if (!ok(p)) continue; const D = Math.hypot(p.x - her.x, p.z - her.z), x = p.x - cx, z = p.z - cz, l = Math.hypot(x, z) || 1; if (D < a || D > b || (x * d.x + z * d.z) / l < 0.75) continue; const s = Math.random() * 4 + D * 0.3; if (s < bs) { bs = s; best = p; } } return best; };
    return {
        TOWN, get n() { return M.size; },
        /** st = { on, mode, jump 0..1, wave, know: the seconds since they noticed that it's her (or −1) } · her = where she stands (town metres) */
        tick(dt, st, her) {
            t += dt; const on = st.on && !busy() && !!her; if (on && !TOWN.on) { t = 0; talk = 2.2; shout = 0; } TOWN.on = on; const all = CROWD.stand || [], n = Math.min(CROWD.standing || 0, all.length); TOWN.looking = TOWN.turned = 0; if (!on && !M.size) return;
            if (on) for (let i = 0; i < n; i++) { const p = all[i]; if (M.has(p) || p.shoot || p.call || t < 0.25 + h1(p.i) * 2.2 + Math.hypot(p.x - TOWER.cx, p.z - TOWER.z0) * 0.012) continue; M.set(p, { h: p.h, v: 0, k: [0, 0, 0, 0, 0, 0, 0, 0], a: { y: 0.08 }, r: h1(p.i + 7), r2: h1(p.i + 9), id: { id: p.i, s: p.s } }); }
            hers = st.know; const q = Math.min(1, dt * 7);
            for (const [p, m] of M) {
                const k0 = all.indexOf(p), X = p.x + (p.dx || 0), Z = p.z + (p.dz || 0); if (k0 < 0 || k0 >= n) { p.shoot = false; M.delete(p); continue; } m.go = on && !p.call ? 0 : (m.go || 0) + dt; if (m.go > 0.6 || p.call) { p.shoot = false; M.delete(p); continue; }
                // whom does he look at: the tower; or HER, once it has dawned on whoever is close to her
                let look = Math.atan2(TOWER.cx - X, TOWER.z0 - Z), knows = false; if (her && hers >= 0) { const d = Math.hypot(her.x - X, her.z - Z); knows = d < 17 && hers > d * 0.22 + m.r * 1.6 && hers < 15 + m.r * 5; if (knows) look = Math.atan2(her.x - X, her.z - Z); }
                if (m.go) look = p.h; const e = turn(look - m.h); m.v += (clamp(e * 5, -4.5, 4.5) - m.v) * Math.min(1, dt * 9); m.h += m.v * dt; if (Math.abs(e) < 0.4) TOWN[knows ? "turned" : "looking"]++;
                for (const k of KEYS) T[k] = 0; const w = Math.sin(t * 1.1 + p.ph) * 0.05, c = (t + p.ph) % 11; T.bodyX = -0.17 + w * 0.5; T.armL = w; T.armR = -w; let phone = 0;
                if (m.go) T.bodyX = 0;
                else if (knows) { T.bodyX = 0.03; if (m.r2 < 0.55) { T.armR = -2.7; T.armRz = Math.sin(t * 8 + p.ph) * 0.4; T.armL = -0.5; T.elbowL = 0.6; T.hop = Math.abs(Math.sin(t * 4 + p.ph)) * 0.05; } else if (m.r2 < 0.8) { T.armL = T.armR = -1.7; T.elbowL = T.elbowR = 0.9; phone = 1; } else { T.armR = -1.45; T.elbowR = 0.1; T.armL = -1.2; T.elbowL = 1.7; } }
                else if (st.wave && m.r < 0.72) { T.armR = -2.75; T.armRz = Math.sin(t * 7 + p.ph) * 0.42; }
                else if (m.r < 0.36) { T.armL = T.armR = -1.95; T.elbowL = T.elbowR = 0.85; phone = 1; } else if (m.r < 0.52) { if (c < 5) { T.armR = -2.3; T.elbowR = 0.1; } } else if (m.r < 0.66) { T.armR = -2.5; T.armRz = 0.35; T.elbowR = 1.9; } else if (m.r < 0.76) { T.armL = T.armR = -1.0; T.elbowL = T.elbowR = 1.9; }
                if (st.jump > 0.02 && !knows && !phone && !m.go) { const J = st.jump * (0.55 + 0.45 * m.r2); T.armL += (-2.7 - T.armL) * J; T.armR += (-2.7 - T.armR) * J; T.armLz = 0.25 * J; T.armRz = -0.25 * J; T.elbowL *= 1 - J; T.elbowR *= 1 - J; T.hop = 0.05 * J; }
                const a = m.a; for (let i = 0; i < 8; i++) { m.k[i] += (T[KEYS[i]] - m.k[i]) * q; if (i < 7) a[KEYS[i]] = m.k[i]; } a.y = 0.08 + m.k[7]; a.phone = phone; p.shoot = true; const o = m.id; o.x = X; o.z = Z; o.y = a.y; o.h = m.h; o.a = a; CROWD.extra.push(o);
            }
            if (!on || !(ctx.foot && ctx.foot.active) || ctx.dialogOpen) return; talk -= dt; shout -= dt;
            const say = (list, a, b, ok, dur) => { const p = near(her, a, b, ok); if (p) line(list, p, dur); return !!p; };
            if (st.jump > 0.55 && shout <= 0) { shout = 14; if (say(W.crowd.jump, 2.5, 16)) talk = Math.max(talk, 4); } else if (st.wave && shout <= 0) { shout = 12; if (say(W.crowd.wave, 2.5, 16)) talk = Math.max(talk, 4); }
            else if (talk <= 0) { if (hers >= 0) { if (hers > 1.6 && hers < 18) talk = say(W.crowd.turn, 1.5, 12, p => Math.abs(turn(M.get(p).h - Math.atan2(her.x - p.x, her.z - p.z))) < 0.6) ? 3.6 : 0.5; } else talk = say(W.crowd.live, 2.5, 13) ? (st.mode === "live" ? 8 + Math.random() * 6 : 4.5) : 0.8; }
        },
        dispose() { for (const p of M.keys()) p.shoot = false; M.clear(); TOWN.on = false; TOWN.looking = TOWN.turned = 0; at.removeFromParent(); },
    };
}
