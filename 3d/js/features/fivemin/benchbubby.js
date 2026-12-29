// features/fivemin/benchbubby.js — THE BUBBY ON THE BENCH, her handbag, and the hydrant in front of it (2.6, chapter 3, and the rain after the wedding). People.js hands them out.
//   const b = benchBubby(); b.obj at the middle of HER half of town_mw_bench (0.45 m from the bench's middle, toward her left); b.update(dt, { talk: true });
//   b.look(point | Object3D); b.feel("knows"); b.act("room"): she takes the handbag off the other half, and it stays on her lap (b.room(false): back where it stood).
//   b.wear({ umbrella: false }) · b.wear({ bag: false }) · b.pose("hands"): at her hands, and not at Mirel. On her feet: pose("stand"), update(dt, { walk }).
// What the player should be able to see later, and not now: she knew Mirel at once.
import * as THREE from "three";
import { Folk, folkMaterial } from "./acting.js";
import { models } from "../../models.js";
const sin = Math.sin;
const SEAT = { sit: true, hips: [0, -0.158, -0.050], spine: [0.02, 0, 0], chest: [0.07, 0, 0], neck: [0.04, 0, 0], head: [-0.09, 0, 0], fL: [0.070, 0, 0.255, 0.10, 0], fR: [-0.070, 0, 0.240, -0.12, 0] };
const STAND = { spine: [0.04, 0, 0], chest: [0.09, 0, 0], neck: [0.03, 0, 0], head: [-0.09, 0, 0], fL: [0.065, 0, 0.020, 0.18, 0], fR: [-0.068, 0, -0.010, -0.22, 0] };
// the stick leans out to her left and a little back: her face stays free, and so does the place beside her. (u: the way it points; the palm toward her)
const stick = (h, u, e) => { const l = Math.hypot(...u); u = u.map(q => q / l); const n = Math.hypot(u[0], u[1]), p = [-u[1] / n, u[0] / n, 0]; return { h, e, f: [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]], p, g: 0.86, th: 0.8 }; };
const SUN = stick([0.262, 0.760, 0.150], [0.25, 0.95, -0.10], [0.9, -0.7, -0.5]), RAIN = stick([0.185, 0.985, 0.190], [0.02, 1, -0.10], [0.9, -0.9, -0.4]);
const LAP_L = { h: [0.085, 0.640, 0.185], e: [1, -0.3, -0.5], f: [-0.75, -0.18, 0.60], p: [-0.15, -0.95, -0.25], g: 0.3 }, LAP_R = { h: [-0.085, 0.645, 0.190], e: [-1, -0.3, -0.5], f: [0.75, -0.18, 0.60], p: [0.15, -0.95, -0.25], g: 0.3 };
const ON_BAG = { h: [-0.135, 0.735, 0.165], e: [-1, -0.2, -0.5], f: [0.62, 0.05, 0.78], p: [0.60, -0.62, -0.50], g: 0.30 }, SIDE_R = { h: [-0.250, 0.770, 0.040], e: [-0.6, 0, -1], g: 0.35, free: true }, SIDE_L = { h: [0.250, 0.770, 0.040], e: [0.6, 0, -1], g: 0.35, free: true };
const BAG = 0.262, BENCH = [-0.520, 0.487 + BAG, -0.010, 0, 0.10, 0], LAP = [0.010, 0.572 + BAG, 0.195, 0.08, 0, 0];
const has = (S, t, p) => {          // what depends on what she holds
    const got = p.on && p.on.umbrella; if (S.sun !== false) { if (!got) S.L = { ...(p.onLap && p.cur.name !== "hands" ? { ...LAP_L, h: [0.150, 0.700, 0.200] } : LAP_L) }; else { const a = sin(t * 0.9) * 0.012; S.L.h[0] += a; S.L.h[1] += 0.006 * sin(t * 1.3); } }
    S.bag = p.bagAt || (p.onLap ? LAP : BENCH);
};
const sits = (more, live) => ({ ...SEAT, L: SUN, R: LAP_R, ...more, live(S, t, p) { has(S, t, p); if (p.onLap && !more.R) S.R = { ...ON_BAG, h: ON_BAG.h.slice() }; if (live) live(S, t, p); } });
const up = (more, live) => ({ ...STAND, L: RAIN, R: SIDE_R, bag: "armR", ...more, live(S, t, p) { if (!(p.on && p.on.umbrella)) S.L = { ...SIDE_L, h: SIDE_L.h.slice() }; else { S.L.h[0] += 0.005 * sin(t * 1.7); } S.bag = "armR"; if (live) live(S, t, p); } });
const BUBBY = {
    name: "BenchBubby", still: "sit", seat: "sit", mood: "calm", eager: 0.85, step: { stride: 0.42, lift: 0.028, bob: 0.008, sway: 0.022, roll: 0.055, wide: 0.055, out: 0.18, long: 0.4 },
    moods: {
        calm: { smile: 0.12, heavy: 0.06 }, polite: { smile: 0.50, browL: 0.55, browR: 0.55, heavy: 0.12, head: [-0.04, 0, 0.05] },
        // she has seen who it is. Only the eyes; the mouth keeps it to itself
        knows: { wide: 0.75, browL: 0.35, browR: 0.35, sad: 0.35, press: 0.55, head: [0.015, 0, 0] },
        // she can't look at her
        away: { heavy: 0.55, sad: 0.60, press: 0.55, frown: 0.15, head: [0.10, 0, 0.02] }, warm: { smile: 0.80, sad: 0.30, squint: 0.20, head: [0.02, 0, 0.07] },
    },
    poses: {
        sit: sits({}),
        // ── the handbag: she leans over, takes it by the handles, and has it on her lap
        over: sits({ turn: [0, 0, 0.05], spine: [0.08, -0.16, 0.16], chest: [0.12, -0.16, 0.18], head: [0.04, -0.34, 0.02], R: { h: [-0.493, 0.811, -0.027], e: [-0.7, 0.3, -1], f: [-0.62, -0.72, 0.30], p: [0.68, -0.72, -0.15], g: 0.45 } }),
        lift: sits({ spine: [0.03, -0.08, 0.03], chest: [0.06, -0.08, 0.03], head: [0.08, -0.15, 0], R: { h: [-0.235, 1.000, 0.215], e: [-1, -0.2, -0.6], f: [0.10, -0.80, 0.60], p: [0.80, -0.30, -0.50], g: 0.85 } }),
        // her hands; they're very interesting
        hands: sits({ spine: [0.05, 0, 0], chest: [0.15, 0, 0], neck: [0.10, 0, 0], head: [0.22, 0.04, 0.02] }, (S, t) => { S.R.h[0] += 0.006 * sin(t * 2.2); S.R.h[1] += 0.004 * sin(t * 4.4); }),
        // "Sit, sit." A flat hand on the slats beside her
        pat: sits({ spine: [0.04, -0.08, 0.07], chest: [0.08, -0.08, 0.08], head: [-0.05, -0.18, 0], R: { h: [-0.385, 0.585, 0.075], e: [-0.8, 0.4, -1], f: [-0.45, -0.10, 0.88], p: [0, -1, -0.1], g: 0.06 } }, (S, t) => { S.R.h[1] += 0.045 * Math.max(0, sin(t * 7.5)); }),
        wave: sits({ R: { h: [-0.265, 1.110, 0.150], e: [-1, -0.6, 0.1], f: [-0.10, 1, 0.08], p: [0, 0, 1], g: 0.06 } }, (S, t) => { const a = sin(t * 6); S.R.h[0] += 0.030 * a; S.R.f[0] = -0.10 + 0.3 * a; }),
        stand: up({}), walk: up({}),
    },
    acts: { pat: { pose: "pat", face: "polite", secs: 1.5, in: 0.35 }, wave: { pose: "wave", face: "polite", secs: 1.8, in: 0.35 } },
};
class Bubby extends Folk {
    act(name, secs) { return name === "room" ? this.room() : super.act(name, secs); }
    /** she makes room (about 2 s). now: at once; on = false: the bag stands beside her again */
    room(on = true, now = false) { if (!!this.onLap === on && !this.seq) return this; this.seq = null; if (now || !this.sitting) { this.onLap = on; this.bagAt = null; if (this.sitting) this.pose("sit", now ? 0 : 0.5); return this; } this.seq = on ? [["over", 0.60, 0.72, null], ["lift", 0.50, 0.48, "handR"], ["sit", 0.50, 0.55, null, true]] : [["lift", 0.45, 0.46, "handR"], ["over", 0.50, 0.55, null, false], ["sit", 0.55, 0.6, null]]; this.left = 0; return this; }
    update(dt, o) {
        if (this.seq) { this.left -= dt; if (this.left <= 0) { const q = this.seq.shift(); if (!q) this.seq = null; else { if (q[4] !== undefined) this.onLap = q[4]; this.act_ = null; const at = q[3]; this.pose(q[0], q[1]); this.bagAt = at; this.left = q[2]; } } }
        super.update(dt, o);
    }
}
export const benchBubby = () => new Bubby(models.fiveBenchBubby, BUBBY);
/** the handbag by itself, standing on y = 0 */
export function handbag() { const m = benchBubby().loose("bag"), o = new THREE.Group(); m.position.y = BAG; o.name = "Handbag"; o.add(m); return o; }
/** 0.75 m, red, its front to +z. One mesh; as many as one likes share it */
export function hydrant() {
    let src; models.fiveHydrant.traverse(q => { if (q.isMesh) src = q; }); const g = src.geometry; if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } const m = new THREE.Mesh(g, folkMaterial()); m.name = "Hydrant"; m.castShadow = m.receiveShadow = true; return m;
}
