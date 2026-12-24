// features/dealers/sal.js — SAL ON HIS FEET (ci/polish-road, 2026-12-23): he used to stand at the door like a coat rack.
//   • she gets out: he comes out to meet her, and what he says is about what she drove UP in (a bus, the ice-cream truck, a
//     police car, a Tushla, one of his own, her pink one, a filthy one, a dented one, nothing at all);
//   • while she looks round he strolls along, a few steps behind; by a car on show he has a word about it (once a car);
//   • inside he goes behind his desk, or stands by THE ENGINE; he never opens a dialog by himself (✋ is hers: lux.js).
// Bubbles only. index.js spawns him, this moves him.
import { ctx } from "../../core/ctx.js";
import { SKINS } from "../../car.js";
import { local, sayAt } from "../world/places.js";
import { SHOW } from "./models.js";
import { inLot, inside } from "./lot.js";
import { SAL, LUX_IDS, EV_IDS } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
/** What she last drove near a lot: { ride, key, dirt, dents, t } (ride: a borrowed one's id). */
export const CAME = { ride: null, key: null, dirt: 0, dents: 0, t: -1e9 };
export function noteArrival() {
    if (ctx.state !== "playing" || !ctx.car) return;
    CAME.ride = (ctx.rides && ctx.rides.id) || (ctx.foot && ctx.foot.vehicle ? "borrowed" : null);
    CAME.key = ctx.car.skinKey; CAME.t = ctx.time;
    try { const c = !CAME.ride && ctx.carcare && ctx.carcare.cond ? ctx.carcare.cond(CAME.key) : null; CAME.dirt = c ? c.dirt || 0 : 0; CAME.dents = c ? c.dents || 0 : 0; } catch (e) { CAME.dirt = CAME.dents = 0; }
}
/** Which of his greetings fits (data.js SAL.came). Pure: tests. */
export function cameAs(c, now = ctx.time) {
    if (now - c.t > 240) return "walk";
    if (c.ride) return SAL.came[c.ride] ? c.ride : "borrowed";
    if (LUX_IDS.includes(c.key)) return "ours";
    if (c.key === "tushla_luft") return "luft";
    if (EV_IDS.includes(c.key)) return "tushla";
    if (c.dents >= 2) return "dents";
    if (c.dirt >= 0.6) return "dirty";
    return c.key === "pink" ? "pink" : "other";
}

const V = { sp: null, x: 0, z: 0, mode: "door", t: 0, met: false, said: null, still: 0, quiet: 0, from: null };
// (what he walks round: the pedestals, the desk, the engine, the bar…)
const ROUND = () => { const S = SHOW; return [...S.pads.map(p => [p.x, p.z, 2.45]), [S.engine.x, S.engine.z, 1.9], [S.desk.x, S.desk.z, 1.6], [S.sofa.x, S.sofa.z - 0.4, 2.0], [S.bar.x - 1, S.bar.z + 0.6, 1.4], [S.bar.x + 1.2, S.bar.z + 0.6, 1.4]]; };
let round = null;
const DESK = () => ({ x: SHOW.desk.x, z: SHOW.desk.z - 1.0 });

export function salReset(sp) { Object.assign(V, { sp, x: SHOW.sal.x, z: SHOW.sal.z, mode: "door", t: 0, met: false, said: new Set(), quiet: 0, vx: 0 }); }
export const salAt = () => V;
/** One frame of him. busy: she's talking with him (he stands and faces her). */
export function salTick(dt, sal, sp, busy) {
    if (V.sp !== sp) salReset(sp);
    round = round || ROUND();
    // (still in her car, stopped on the lot: he comes to the car)
    const inCar = !(ctx.foot && ctx.foot.active) && ctx.state === "playing" && ctx.car.speed < 1.2;
    const her = inLot(sp) || (inCar ? inLot(sp, ctx.car.pos) : null), hw = her || inLot(sp, ctx.car.pos), near = her && Math.abs(her.x) < 21 && her.z < 19 && her.z > -16;
    V.t += dt; V.quiet -= dt;
    let to = null, stop = 0.25;
    if (busy) to = null;
    else if (!near) { V.met = her ? V.met : false; if (!V.met) V.said.clear(); to = { x: SHOW.sal.x, z: SHOW.sal.z }; V.mode = "door"; }
    else if (!V.met) {
        // out to meet her
        V.mode = "greet"; to = her; stop = inCar ? 3 : 2.4;
        if (Math.hypot(her.x - V.x, her.z - V.z) < (inCar ? 6.5 : 5.5) && V.quiet <= 0) {
            V.met = true; V.quiet = 6.5; V.mode = "tour";
            const as = cameAs(CAME); V.from = as;
            sayAt(pick(SAL.came[as]), sal.obj, { who: SAL.name, dur: 4.6 }); if (sal.act) sal.act(as === "ours" ? "clap" : as === "tushla" || as === "luft" ? "facepalm" : "wave");
        }
    } else {
        V.mode = "tour";
        const inn = inside(SHOW, her);
        if (inn && Math.hypot(her.x - SHOW.desk.x, her.z - SHOW.desk.z) < 4.2) { to = DESK(); }
        else { to = her; stop = 3.4; }
        if (V.quiet <= 0) {
            const k = SHOW.pads.findIndex(p => Math.hypot(p.x - her.x, p.z - her.z) < 4.2);
            const key = k >= 0 ? LUX_IDS[k] : inn && Math.hypot(her.x - SHOW.engine.x, her.z - SHOW.engine.z) < 3.2 ? "engine" : inn && Math.hypot(her.x - SHOW.bar.x, her.z - SHOW.bar.z) < 3.6 ? "bar" : inn && her.z < -12 && Math.abs(her.x) < 6 ? "pictures" : null;
            if (key && !V.said.has(key) && SAL.floor[key]) { V.said.add(key); V.quiet = 9; sayAt(pick(SAL.floor[key]), sal.obj, { who: SAL.name, dur: 4 }); if (sal.act) sal.act(pick(["show", "point", "gab"])); }
        }
    }
    let walk = 0;
    if (to) {
        // through the doorway if the two of them are on different sides of the glass
        const si = V.z < SHOW.z0, ti = to.z < SHOW.z0;
        let tx = to.x, tz = to.z, st = stop;
        if (si !== ti) { const dx = SHOW.door.x; st = 0.15; tz = SHOW.z0 + (si ? 1 : -1) * (Math.abs(V.x - dx) < 0.5 ? 1.2 : -1) ; tx = dx; if (Math.abs(V.x - dx) >= 0.5) tz = SHOW.z0 + (si ? -1.1 : 1.1); }
        // past the row of cars: down the red carpet between them, never through a pedestal
        else if ((V.z < 5) !== (to.z < 5) && Math.abs(V.z - to.z) > 1) { const front = V.z < 5; st = 0.15; tx = 0; tz = Math.abs(V.x) > 0.6 ? (front ? Math.min(V.z, 1.7) : Math.max(V.z, 8.4)) : front ? 8.6 : 1.5; if (Math.abs(V.x) > 0.6 && Math.abs(tz - V.z) < 0.05) tz = V.z; }
        const dx = tx - V.x, dz = tz - V.z, d = Math.hypot(dx, dz);
        if (d > st + (V.walking ? 0 : 0.5)) {
            const v = Math.min(2.3, Math.max(0.7, (d - st) * 1.3)), nx = V.x + dx / d * v * dt, nz = V.z + dz / d * v * dt;
            let x = nx, z = nz;
            for (const [cx, cz, r] of round) { const ex = x - cx, ez = z - cz, e = Math.hypot(ex, ez); if (e < r && e > 0.01) { const side = Math.sign(ex * dz - ez * dx) || 1, k = r / e; x = cx + ex * k + side * (ez / e) * v * dt * 0.8; z = cz + ez * k - side * (ex / e) * v * dt * 0.8; } }
            if (her && !busy) { const ex = x - her.x, ez = z - her.z, e = Math.hypot(ex, ez); if (e < 1.1 && e > 0.01) { x = her.x + ex / e * 1.1; z = her.z + ez / e * 1.1; } }
            walk = v; V.head = Math.atan2(x - V.x, z - V.z); V.x = x; V.z = z; V.walking = true;
        } else V.walking = false;
    } else V.walking = false;
    const w = local(sp, V.x, V.z, {}), o = sal.obj;
    o.position.set(w.x, V.z < SHOW.z0 ? 0.13 : SHOW.pads.some(p => Math.hypot(p.x - V.x, p.z - V.z) < 2.75) ? 0.2 : 0.07, w.z);
    if (walk > 0.05) { const a = V.head + sp.rot; o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * Math.min(1, dt * 8); }
    else if (hw) { const q = local(sp, hw.x, hw.z, {}); sal.face(q.x, q.z, dt, 4); }
    sal.update(dt, { walk, talk: busy, wave: V.mode === "door" && !busy && !walk && Math.hypot(hw.x, hw.z) < 60 && Math.sin(ctx.time * 0.9) > 0.92 });
}
