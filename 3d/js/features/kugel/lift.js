// features/kugel/lift.js — 🪢 THE DISH LIFT JAMS, and whoever is down there leans on the rope (roadmap 120's ctx.hands: one ✋, one can always finish, a friend at the next bowl
// sees the same rope). Without ctx.hands it never jams. Nothing waits for it, nothing is paid for it: it was a teaspoon.
//   hers:   S.jams = how often it came free · d.x.kj = [which jam] while it's stuck (friends.js) · a friend's screen opens the same id and saves nothing
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { tone, noise } from "../interiors/fx.js";
import { Bag } from "../bunker/kit.js";
import { put } from "../bunker/walls.js";
import { LIFT } from "./data.js";
import { S, R, pick, rest, did } from "./state.js";
import * as Fr from "./friends.js";

export const AT = { x: 3.55, z: -4.2 }, STUCK = 1.5, REST = 1.02, NEED = 30;
/** Along the rope, one left, one right, everybody looking at the lift (the thing's own frame: it looks at the wall, so z is minus "into the room"). */
export const GRIPS = [[0.17, -0.75], [-0.17, -1.35], [0.17, -1.95], [-0.17, -2.55]].map(([x, z]) => ({ x, z, h: 0, high: 0.95 }));
const idOf = (uid, n) => `oneinch:lift:${uid}:${n}`, mine = () => (ctx.party && ctx.party.uid) || "me";
const say = (rt, a, sec = 3.4, skip = 0) => { const p = rt.people.filter(q => q.wash)[skip]; if (p) rt.bubble(pick(a), p.p.obj, sec); };

export function build(rt) {
    const X = rt.data, b = new Bag(); b.cyl(0.09, 0.09, 0.05, "#6E7F78", AT.x, 0.88, AT.z + 0.1, { rz: Math.PI / 2 }, 14); b.box(0.16, 0.16, 0.08, "#4A3226", AT.x, 0.86, AT.z + 0.02); put(rt, b, "KugelLiftWheel", "other", false);
    const r = new Bag(); r.beam([0, 0, 0], [0, 0, 3.05], 0.032, "#D9CDB4"); for (let i = 0; i < 4; i++) r.ball(0.05, "#C9B68C", 0, 0, 0.75 + i * 0.6, {}, 8); r.ball(0.07, "#C9B68C", 0, 0, 3.05, {}, 9); const rope = put(rt, r, "KugelLiftRope", "other", false); rope.position.set(AT.x, 0.93, AT.z + 0.1); rope.visible = false;
    X.jam = { rope, h: null, n: -1, last: -1, t: 0, lost: 0, once: false, film: false, crash: 0, k: 0 };
}
export const stuck = rt => !!(rt.data.jam && rt.data.jam.h);
/** It stops half-way. uid: whose basement · n: which jam it is */
export function jam(rt, uid, n) {
    const X = rt.data, J = X.jam; if (!J || J.h || !ctx.hands || !ctx.hands.open) return false;
    const h = ctx.hands.open({ id: idOf(uid, n), rt, kind: "push", need: NEED, at: { x: AT.x, z: AT.z, h: Math.PI }, grips: GRIPS, reach: 1.1, label: LIFT.label, word: LIFT.word, cry: LIFT.cry, can: () => !rest(), draw: s => draw(rt, s), done: r => done(rt, r) });
    if (!h) return false; J.h = h; J.uid = uid; J.n = n; J.once = true; J.lost = 0; J.rope.visible = true; X.lift.visible = true; if (!X.help) Fr.G.jam = n; tone(210, 0.5, "sawtooth", 0.05, 70); noise(0.3, 0.09, 900); if (h.p === 0) { say(rt, LIFT.stop); rt.wait(2.6).then(() => { if (!rt.disposed && J.h === h && !h.over) say(rt, LIFT.idle, 3.6, 1); }); } return true;
}
function draw(rt, s) {
    const X = rt.data, J = X.jam; if (rt.disposed || s.over || !J.h) return; const k = s.n ? Math.max(0, s.beat) : 0; J.k = k;
    X.lift.position.y = STUCK - s.p * 0.22 + k * 0.03; X.lift.rotation.z = 0.24 * (1 - s.p * 0.5) + Math.sin(ctx.time * 31) * 0.02 * k; J.rope.position.z = AT.z + 0.1 + k * 0.05; J.rope.position.y = 0.93 + (s.n ? 0 : Math.sin(ctx.time * 1.6) * 0.008);
    if (J.h.mine !== J.film) { J.film = J.h.mine; if (J.film) X.film.shot((r, tall) => ({ eye: tall ? [2.95, 2.2, 0.15] : [1.95, 1.75, -1.95], look: tall ? [3.5, 1.0, -3.2] : [3.6, 1.12, -3.2], fov: tall ? 62 : 58 }), { rate: 1.6 }); else X.film.cut(); }
}
function off(rt) { const X = rt.data, J = X.jam, h = J.h; J.h = null; J.last = J.n; J.rope.visible = false; X.lift.rotation.z = 0; if (J.film) { J.film = false; X.film.cut(); } if (!X.help) Fr.G.jam = -1; X.liftT = 1.2; X.lift.position.y = REST; return h; }
function done(rt, r) {
    if (rt.disposed) return; const X = rt.data, J = X.jam, h = off(rt); if (!X.help) { S.jams = Math.max(S.jams, J.n + 1); did("lift", { n: S.jams, hands: r.n, mine: r.mine }); } if (h) rt.wait(0.1).then(() => h.close());
    if (r.late) return;          // (it came free before she was here: it just runs)
    noise(0.7, 0.16, 1500); for (let i = 0; i < 7; i++) tone(700 + Math.random() * 1300, 0.09, "triangle", 0.06, 0, i * 0.06); rt.burst(new THREE.Vector3(AT.x, 1.15, AT.z + 0.35), ["#F7F5EE", "#DCC79A", "#CFE8F2"], 16, 1.6, 0.06); for (const p of rt.people) if (p.wash) p.p.act("clap");
    rt.bubble(pick(LIFT.spoon), rt.lulu.obj, 3.4); rt.wait(2.4).then(() => { if (!rt.disposed) say(rt, r.n > 1 ? LIFT.two : LIFT.free, 3.6); });
}
/** Every frame. → true while it's stuck (the dishes don't move by themselves then) */
export function tick(rt, dt, cycle) {
    const X = rt.data, J = X.jam; if (!J) return false; J.t += dt; const idle = !rt.busy && !rt.mode && !rt.lock;
    if (X.help) {          // (her friend's lift, not hers)
        const n = Fr.jamOf(); if (n >= 0) { J.lost = 0; if (!J.h && n !== J.last) jam(rt, X.help.uid, n); } else if (J.h && (J.lost += dt) > 3) { const h = off(rt); if (h) h.close(); }
        return !!J.h;
    }
    if (J.h) { if (J.uid !== mine() && !J.h.mine && !J.h.over) { const n = J.n, h = off(rt); h.close(); J.last = -1; jam(rt, mine(), n); } return !!J.h; }
    if (!J.once && !X.first && idle && J.t > 14 && cycle > 0.35 && cycle < 0.75 && !rest() && R.jams(S, Fr.G.got.size)) jam(rt, mine(), S.jams);
    return !!J.h;
}
