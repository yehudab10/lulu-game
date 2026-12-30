// features/fivemin/standin.js — A PICTURE FOR A SCENE THAT ISN'T BUILT YET (chapter 4): the car at the kerb, in front of the house the scene is in; the lines come, and on. It goes when the last scene has a place of its own.
import { ctx } from "../../core/ctx.js";
import * as talk from "./talk.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import { wx, wz, wH } from "../town/plan.js";
/** The town's own metres: where the car stands [x, z, heading], the picture [from, to, how wide] upright and sideways. */
const AT = {
    hall: { car: [-35.7, 151.4, Math.PI / 2], shots: { all: { t: [[-31.5, 2.4, 138.4], [-37.0, 5.2, 158], 74], w: [[-27.0, 2.2, 139.2], [-37.6, 4.6, 158], 56] } } },
    ima: { car: [91.2, 195, 0], shots: { all: { t: [[80.6, 2.2, 187.4], [101, 2.6, 196.5], 70], w: [[79.6, 2.0, 187.2], [101, 2.4, 196], 50] } } },
    bubbe: { car: [11.2, 200, 0], shots: { all: { t: [[0.6, 2.2, 192.4], [21, 2.6, 201.5], 70], w: [[-0.4, 2.0, 192.2], [21, 2.4, 201], 50] } } },
};
export const need = () => K.need();
export function make(W, at) {
    const A = AT[at], view = { shots: A.shots, pic: null, cam: null }, back = () => { const c = ctx.car; c.place(wx(A.car[0], A.car[1]), wz(A.car[0], A.car[1]), wH(A.car[2])); c.vx = c.vz = c.vF = 0; };
    const p = K.make(W, { sky: "night", weather: ["rain", 0.25], night: true, at: ["Avenue K", -120, -1.75, 0, 1] }), T = K.now(); T.radio = null; back(); B.aim(view, "all");
    T.guest = { tick(dt) { if (W.mirel) W.mirel.update(dt, { sit: true, talk: talk.speaking() === "mirel" }); T.lulu.update(dt, { sit: true, talk: talk.speaking() === "lulu" }); T.ears.update({ t: T.t, v: 0, row: 0, still: 1, rain: 1 }); }, look: (dt, cam) => B.picture(view, dt, cam), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; return true; }, dispose() { } }; return p;
}
const place = at => ({ need, make: W => make(W, at) });
export const PLACES = { sthall: place("hall"), stima: place("ima"), stbubbe: place("bubbe") };
