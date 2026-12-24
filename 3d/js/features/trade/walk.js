// features/trade/walk.js — 🟩 NOTHING TO DECLARE, WALKED (ci/seenplay): she said it; now she has to walk past him with the bags. ✋ = a step: her pace
// drops by itself and every press adds to it. The trick is walking NORMALLY: standing there, or hurrying, is what he notices, and only
// while he looks up. Half way he asks one thing (the short answer is the good one). B / TURN BACK = she'll declare after all. What comes out is a factor on
// the lane's own odds (GREEN.walk: a clean walk a little under them, a bad one over: about 1 on average); index.js rolls, as ever.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { film } from "../interiors/film.js";
import { tone, noise } from "../interiors/fx.js";
import { GREEN, L as LINES } from "./data.js";

const W = GREEN.walk, L = LINES.walk, any = a => a[Math.floor(Math.random() * a.length)];
export const WALK = { on: null, force: null };       // (tests: force = a factor → no walk)
/** 0 (nobody would look twice) … 1 → × the odds. */
export const factor = sus => W.clean + (W.bad - W.clean) * Math.max(0, Math.min(1, sus));

function shleppers(rt, n) {
    const out = [], M = (c, r = 0.8) => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: r })), body = M("#C62828"), dark = M("#37474F"), tape = M("#FFD54F");
    const G = { b: rt.own(new THREE.BoxGeometry(0.42, 0.62, 0.3)), t: rt.own(new THREE.BoxGeometry(0.44, 0.06, 0.32)), h: rt.own(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6)), w: rt.own(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10)) };
    for (let i = 0; i < n; i++) {
        const g = new THREE.Group(), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
        add(G.b, body, 0, 0.42, 0).castShadow = true; add(G.t, tape, 0, 0.5, 0); for (const s of [-1, 1]) { add(G.h, dark, s * 0.13, 0.95, 0.1); add(G.w, dark, s * 0.16, 0.05, -0.1).rotation.z = Math.PI / 2; } add(G.h, dark, 0, 1.2, 0.1).rotation.z = Math.PI / 2;
        rt.add(g); out.push(g);
    }
    return out;
}

/** o: { from, to: {x, z}, officer (a crowd record: x, z, faceTo, talkT), desk: {x, z} (what he looks at when he doesn't), bags, cam(look, between) }
 *  → { how: "past" | "back", factor } */
export async function walkPast(rt, o) {
    if (WALK.force != null) return { how: "past", factor: WALK.force };
    const F = film(rt), me = rt.lulu.obj, off = o.officer, len = Math.hypot(o.to.x - o.from.x, o.to.z - o.from.z), ux = (o.to.x - o.from.x) / len, uz = (o.to.z - o.from.z) / len;
    const P = WALK.on = { off, len, d: 0, pace: 0, sus: 0, look: false, asked: false, t: 0, st: 0, how: "" }, top = len / 3.4, was = off ? { f: off.faceTo, t: off.talkT } : null;
    const bags = shleppers(rt, Math.max(1, Math.min(3, o.bags || 1)));
    const place = () => { me.position.x = o.from.x + ux * P.d; me.position.z = o.from.z + uz * P.d; bags.forEach((b, i) => { b.position.set(me.position.x - ux * (0.62 + i * 0.5), Math.abs(Math.sin(P.d * 9 + i)) * 0.015, me.position.z - uz * (0.62 + i * 0.5)); b.rotation.set(-0.12, Math.atan2(ux, uz), Math.sin(P.d * 7 + i) * 0.03); }); };
    const see = v => { P.look = v; P.st = 0; if (off) { off.faceTo = v ? me.position : o.desk; off.talkT = v ? 0.6 : 0; } if (v) { tone(520, 0.08, "sine", 0.05); say(any(L.up), 1.1); } };
    const say = (t, sec) => { if (off) rt.bubble(t, new THREE.Vector3(off.x, 1.95, off.z), sec, { hold: true }); };
    // (a look for the lens at `pos`: the bearing half way between her and his head, so both stay in the picture all the way)
    const between = (pos, y) => () => { const u = p => { const x = p.x - pos[0], z = p.z - pos[2], l = Math.hypot(x, z) || 1; return [x / l, z / l]; }, a = u(me.position), b = u(off || o.to); return [pos[0] + (a[0] + b[0]) * 2, y, pos[2] + (a[1] + b[1]) * 2]; };
    let next = W.first, hint = null;
    try {
        F.to(o.cam(() => [(me.position.x * 2 + (off ? off.x : o.to.x)) / 3, 1.05, (me.position.z * 3 + (off ? off.z : o.to.z)) / 4], between), { k: 4 });
        if (ctx.G) { hint = ctx.G.hint; ctx.G.hint = null; }          // (the hall's own controls line: not under hers)
        await rt.walkTo(o.from.x, o.from.z, 2.4); if (rt.disposed) return { how: "back", factor: 1 };
        see(false);
        const leg = until => rt.runMode({
            tap: true, up: L.back, prompt: () => (P.pace < W.band[0] ? (P.look ? L.slow : L.step) : P.pace > W.band[1] ? L.fast : L.good),
            update(r, dt, I) {
                P.t += dt; P.st += dt;
                if (I.back) { P.how = "back"; return true; }
                if (I.interact || I.confirm) { P.pace = Math.min(1, P.pace + W.press); noise(0.04, 0.03, 500); }
                P.pace = Math.max(0, P.pace - W.drop * dt);
                P.d += top * P.pace * dt; place();
                rt.luluPose = { walk: P.pace > 0.06 ? 0.6 + P.pace * 3 : 0 }; me.rotation.y = Math.atan2(ux, uz);
                const odd = P.pace < W.band[0] || P.pace > W.band[1];
                if (P.look && P.st > 0.35 && odd) { P.sus += dt * W.notice; if (Math.random() < dt * 2) rumble(0.15, 0.1, 60, true); }
                if (P.st > next) { see(!P.look); next = P.look ? W.looks : W.reads[0] + Math.random() * (W.reads[1] - W.reads[0]); }
                // (she can't stand there all night: he comes to the end of his form)
                if (P.t > W.most) { P.sus = 1; return true; }
                return P.d >= until;
            },
        });
        await leg(len * 0.5);
        if (!P.how && !rt.disposed && P.t <= W.most) {
            see(true); P.pace = 0; rt.luluPose = null;
            const order = [0, 1, 2].sort(() => Math.random() - 0.5), k = await rt.choose(o.who, o.ask || any(L.ask), order.map(i => L.answers[i][0]), o.sp || {}), A = L.answers[order[k]];
            if (rt.disposed) return { how: "back", factor: 1 };
            if (A) { P.sus += A[1]; say(A[2], 1.6); }
            if (off) off.talkT = 0;
            next = 0.8; await leg(len);
        }
        if (rt.disposed || P.how === "back") return { how: "back", factor: 1 };
        return { how: "past", factor: factor(P.sus), sus: P.sus };
    } finally {
        WALK.on = null; rt.luluPose = null; F.off(); if (ctx.G && hint && !ctx.G.hint) ctx.G.hint = hint; for (const b of bags) b.removeFromParent(); if (off) { off.faceTo = was.f; off.talkT = was.t; }
    }
}
