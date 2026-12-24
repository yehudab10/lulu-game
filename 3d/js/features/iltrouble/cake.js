// features/iltrouble/cake.js — 🎂 SLIPPING OUT DURING THE CAKE. Somebody opens the pink box, the whole shift crowds round the table and sings, and nobody looks at her —
// while they sing. Between two lines somebody counts slices, and whoever is moving gets a plate. Her own legs, the ordinary controls: walk while they sing, stand when they look.
import { tone } from "../interiors/fx.js";
import * as H from "../../hud.js";
import { CAKE } from "./data.js";
import { cakeBeats } from "./rules.js";
import { S, V, save, log, pick, tire } from "./state.js";
import { held, free, up } from "./ask.js";
import { goAlley } from "./go.js";

const C0 = { x: 0, z: 2.35 }, SPOTS = { miz: [1.95, 2.5], clerk: [-0.75, 3.25], perp: [0.75, 1.45] };
export const inCake = rt => rt.data.play === "cake";
export const cakeReady = rt => held() && !rt.data.play && rt.data.box.visible;

export async function cakeStart(rt) {
    const d = rt.data, n = S.slips; if (!cakeReady(rt)) return;
    rt.lulu.act && rt.lulu.act("reach"); rt.bubble(CAKE.ask[n % 2], rt.lulu.obj, 1.8); await rt.wait(1.1); if (rt.disposed) return;
    d.play = "cake"; d.box.visible = false; const K = d.cakeRun = { n, B: cakeBeats(n), ph: "gather", t: 0, line: 0, seen: 0, safe: 0, over: 0, notes: 0, who: "clerk", home: {} };
    rt.bubble(CAKE.start[Math.min(2, n)], rt.byId.miz.p.obj, 4.2, { hold: true }); d.cake.visible = true; if (n > 0) rt.timers.push({ once: true, t: 5, gate: false, fn: () => { if (inCake(rt)) rt.bubble(CAKE.bell, rt.lulu.obj, 2.6); } });
    for (const id in SPOTS) { const r = rt.byId[id], o = r.p.obj; K.home[id] = { x: o.position.x, z: o.position.z, ry: o.rotation.y, pose: r.pose }; r.pose = { walk: 2 }; }
    d.slip = () => slip(rt); H.roomSignHide && H.roomSignHide(); log("cake", { n });
}
function look(rt, id, atHer, dt) { const o = rt.byId[id].p.obj, L = rt.lulu.obj.position, x = atHer ? L.x : C0.x, z = atHer ? L.z : C0.z; let a = Math.atan2(x - o.position.x, z - o.position.z) - o.rotation.y; while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; o.rotation.y += a * Math.min(1, dt * 9); }
export function cakeTick(rt, dt) {
    const d = rt.data, K = d.cakeRun; if (!K || !inCake(rt)) return; K.t += dt; K.safe -= dt; const L = rt.lulu.obj.position, moving = Math.hypot(rt.vel.x, rt.vel.z) > 0.55;
    for (const id in SPOTS) { const r = rt.byId[id], o = r.p.obj.position, [x, z] = SPOTS[id], dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz); if (l > 0.06) { const s = Math.min(l, dt * 3) / l; o.x += dx * s; o.z += dz * s; r.p.obj.rotation.y = Math.atan2(dx, dz); r.pose = { walk: 3 }; } else { r.pose = K.ph === "sing" ? { clap: true } : {}; look(rt, id, K.ph === "look" && id === K.who, dt); } }
    if (K.over) { if ((K.over -= dt) <= 0) end(rt); return; }
    if (K.ph === "gather") { if (K.t > 2.6) phase(rt, K, "sing"); return; }
    if (K.ph === "sing") {
        if ((K.notes -= dt) <= 0) { K.notes = 0.34; const N = [392, 392, 440, 392, 523, 494, 392, 440, 587, 523]; tone(N[(K.beat = (K.beat | 0) + 1) % N.length], 0.24, "triangle", 0.09); tone(N[K.beat % N.length] / 2, 0.24, "square", 0.025); }
        if (K.t > K.B.sing + K.line % 2 * 0.5) phase(rt, K, "warn");
    } else if (K.ph === "warn") { if (K.t > K.B.warn) phase(rt, K, "look"); }
    else if (K.ph === "look") {
        if (moving && K.t > 0.28 && K.safe <= 0) {
            K.seen++; K.safe = 2.2; log("seen", { n: K.seen }); tone(760, 0.12, "square", 0.08); tone(520, 0.2, "square", 0.08, 0, 0.12);
            if (K.seen > 1) { rt.bubble(CAKE.caught[0], rt.byId.miz.p.obj, 3.6, { hold: true }); K.over = 1.6; const c = S.case; if (c) { c.word = Math.max(-1, (c.word || 0) - 0.5); save(); } return; }
            rt.bubble(pick(CAKE.seen), rt.byId[K.who].p.obj, 3, { hold: true }); rt.lulu.act && rt.lulu.act("flinch");
        }
        if (K.t > K.B.look) phase(rt, K, "sing");
    }
    if (L.x < -3.9 && L.z > 3.25) slip(rt);
}
function phase(rt, K, ph) {
    K.ph = ph; K.t = 0; if (ph === "sing") { K.line++; if (K.line > 8) { rt.bubble("Everybody has cake! Lulu, take a corner. You were very well behaved.", rt.byId.miz.p.obj, 3.4, { hold: true }); rt.lulu.act && rt.lulu.act("eat"); K.over = 2; return; } rt.bubble("♪ " + CAKE.sing[K.line % CAKE.sing.length], rt.byId.miz.p.obj, K.B.sing, { hold: true }); if (K.line === 2) rt.bubble(CAKE.hers[0], rt.lulu.obj, 2.4); }
    if (ph === "warn") { K.who = ["clerk", "perp", "miz"][K.line % 3]; if (rt.lineUp) rt.lineUp.till = 0; rt.bubble(CAKE.count[K.line % CAKE.count.length], rt.byId[K.who].p.obj, K.B.warn + K.B.look, { hold: true }); tone(980, 0.08, "sine", 0.1); }
}
function home(rt) { const d = rt.data, K = d.cakeRun; if (!K) return; for (const id in K.home) { const h = K.home[id], r = rt.byId[id]; r.p.obj.position.x = h.x; r.p.obj.position.z = h.z; r.p.obj.rotation.y = h.ry; r.pose = h.pose; } d.cake.visible = false; d.cakeRun = null; d.play = null; d.slip = null; }
/** The song is over and she's still here: everybody back to their chairs. */
function end(rt) { home(rt); up(rt); log("cakeOver"); }
/** Out of the back door with the second verse behind her. */
async function slip(rt) {
    const c = S.case; if (!c || rt.leaving || !inCake(rt)) return; rt.data.play = "out"; S.slips++; S.slip = { case: { what: c.what, kind: c.kind, cost: c.cost, who: c.who, where: c.where }, at: S.play }; save(); tone(500, 0.12, "triangle", 0.08, 900);
    await free(rt, "slipped", { lift: false }); if (!rt.disposed) goAlley(rt); void V; void tire;
}
