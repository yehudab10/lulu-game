// features/story/straw.js — GATHER AND LOSE (chapter 1, the straw): an armful that grows until she can hardly see over it, and then, on the way home, a handful let go behind somebody's back, so that it can be found. Hold = she holds it
// tight, let go = a handful slides out. The other one looks around every few steps. Nobody fails: caught once is a scene of its own, and she never ends with nothing. The sums (makeLose) know nothing of the page: test storyegypt.
import { clear } from "./solids.js";
export const LOOK = { ahead: [2.8, 4.2], turn: 0.6, back: [1.1, 1.7], false: 0.7 }, SLIDE = 0.35, GRIP = 0.45;      // (s: she looks ahead · her head comes around: the warning · she looks · she only scratches her neck · let go for so long and a handful slides · held for so long before the next one can)
export function makeLose({ n = 6, least = 3, rnd = Math.random, easy = () => false } = {}) {
    const S = { head: "ahead", t: 0, lost: 0, hers: 0, seen: false, armed: false, idle: 0, off: 0, grip: 0, ready: false, gap: 0, looks: 0 }, between = ([a, b]) => a + rnd() * (b - a); let until = between(LOOK.ahead), scratch = 2;
    const slide = mine => { if (S.lost >= n) return null; S.lost++; S.gap++; if (mine) S.hers++; S.off = 0; S.ready = false; S.grip = 0; return "lost"; };
    return Object.assign(S, {
        /** at = how far home, 0…1. → "lost" | "seen" | null. Every letting go is one handful, two between two looks at the most, and not all of them at the beginning. */
        step(dt, down, at) {
            S.t += dt; if (!S.seen && S.t > until) { S.t = 0; const was = S.head; if (was === "ahead") { S.head = S.looks === scratch ? "false" : "turning"; S.looks++; until = S.head === "false" ? LOOK.false : LOOK.turn * (easy() ? 1.7 : 1); } else if (was === "turning") { S.head = "back"; until = between(LOOK.back); } else { S.head = "ahead"; S.gap = 0; until = between(LOOK.ahead) * (1 - 0.4 * at) * (easy() ? 1.4 : 1); } }
            if (down) { S.armed = true; S.idle = S.off = 0; if ((S.grip += dt) >= GRIP) S.ready = true; } else { S.idle += dt; if (S.idle > 6) S.armed = false; if (S.armed && S.ready) S.off += dt; }
            if (S.armed && S.off > SLIDE) { if (S.head === "back" && !S.seen) { S.seen = true; S.head = "ahead"; S.gap = 0; slide(true); return "seen"; } if (S.gap < 2 && S.lost < Math.ceil((at + 0.14) * n)) return slide(true); }
            // (she does nothing: she carries too much, some slips out by itself, never under her eyes)
            if (!down && !S.armed && S.head === "ahead" && S.lost < least && at > (S.lost + 1) / (least + 1)) return slide(false); return null;
        },
    });
}
/** Where the camera goes that walks ahead of the two and looks back: how far to the side, for every half metre of the way, chosen beforehand as a whole. Neither hides the other, it's never in a wall nor behind one, nobody walks into it, and it
 *  swings slowly. at(d) → [x, z, heading] · free(from, to) → 0…1 · → side(s) in metres */
export function makeRail({ all, at, free, lead, ahead, base = 1.15, near = [] }) {
    const N = Math.ceil(all / 0.5) + 1, W = Array.from({ length: 23 }, (_, i) => -2.75 + i * 0.25), cost = [], from = [], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), eye = (s, w) => { const [x, z, h] = at(ahead(s)); return [x - Math.cos(h) * w, z + Math.sin(h) * w]; };
    for (let n = 0; n < N; n++) { const s = Math.min(all, n * 0.5), her = at(s), other = at(s + lead(s)), row = [], back = []; for (let i = 0; i < W.length; i++) {
        const e = eye(s, W[i]), a = Math.atan2(her[0] - e[0], her[1] - e[1]), b = Math.atan2(other[0] - e[0], other[1] - e[1]), sep = Math.abs(wrap(a - b)), dist = Math.hypot(other[0] - e[0], other[1] - e[1]); let c = Math.abs(W[i] - base) * 0.12 + Math.max(0, 0.24 - sep) * 60 + Math.max(0, sep - 0.55) * 12 + Math.max(0, 1.5 - dist) * 20;
        if (free([e[0], 1.55, e[1]], [her[0], 1.3, her[1]]) < 1) c += 14; if (free([e[0], 1.55, e[1]], [other[0], 1.4, other[1]]) < 1) c += 14; for (const q of near) if (Math.hypot(q[0] - e[0], q[1] - e[1]) < 1.8) c += 10;
        let best = 0, k = i; if (n) { best = Infinity; for (let j = Math.max(0, i - 2); j <= Math.min(W.length - 1, i + 2); j++) { const v = cost[n - 1][j] + Math.abs(i - j) * 0.25; if (v < best) { best = v; k = j; } } } row.push(best + c); back.push(k); } cost.push(row); from.push(back); }
    const path = Array(N); let i = cost[N - 1].indexOf(Math.min(...cost[N - 1])); for (let n = N - 1; n >= 0; n--) { path[n] = W[i]; i = from[n][i]; } return s => { const q = Math.max(0, Math.min(N - 1.001, s / 0.5)), k = Math.floor(q); return path[k] + (path[k + 1] - path[k]) * (q - k); };
}
/** { gather: [spots], as: "armful", t, goal } and { lose: who, along: [places], what: [things], by: who picks them up, id, seen: [], none: [], fine: [] } */
export function makeStraw(G, { beats, facts, sound, hold, talk }) {
    const S = {
        async gather(b) {
            const left = [...b.gather], all = left.length; let k = 0, idle = 0, lost = 0; talk.goal(b.goal || ""); G.walk(true); while (left.length) {
                let got = null; await G.until(dt => { const D = left.map(s => { const p = G.at(s); return { s, p, q: Math.hypot(G.her.x - p[0], G.her.z - p[1]) }; }).sort((x, y) => x.q - y.q)[0]; G.mark = D.p; const by = D.q < 1.5; if (hold.edge && !by) lost++; idle = G.her.speed > 0.1 || hold.long && by ? 0 : idle + dt; if (G.her.speed > 0.1) lost = 0; if (idle > 14 || lost > 1) { idle = lost = 0; G.walk(false); G.stroll(G.her, D.p, 1).then(() => G.walk(true), () => { }); }
                    if (D.q < 1.5) { G.offer("use", b.t || "Gather (hold)", null); if (hold.down || idle > 5) { k += dt / 1.5; G.her.pose("bow"); } else { k = Math.max(0, k - dt * 0.12); G.her.pose(null); } if (k >= 1) got = D.s; } else { G.unoffer("use"); G.her.pose(null); k = 0; } return !!got; });
                k = 0; left.splice(left.indexOf(got), 1); sound.one("gather", 0.7); G.her.pose(null); G.take(b.as); const o = G.things.get(b.as).obj; if (o.userData.grow) o.userData.grow((all - left.length) / all); if (G.things.has(got)) G.binThing(got); hold.release();
            } G.unoffer("use"); G.mark = null; talk.goal(""); G.walk(false);
        },
        async lose(b, id) {
            const f = G.folk.get(b.lose), boy = b.by && G.folk.get(b.by), kid = b.with && G.folk.get(b.with), L = makeLose({ n: b.what.length, easy: () => G.set.gentle }), P = b.along.map(s => G.at(s)), legs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = legs.reduce((x, y) => x + y, 0), lying = [], v = b.speed || 0.9; let s = 0, pace = v, stop = false, shown = 0, turn = 0; G.losing = L;
            const spot = d => { let q = Math.max(-4, d), i = 0; while (i < legs.length - 1 && q > legs[i]) q -= legs[i++]; const a = P[i], c = P[i + 1], k = q / legs[i], h = Math.atan2(c[0] - a[0], c[1] - a[1]); return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, h]; };
            const put = (o, d, side = 0) => { let [x, z, h] = spot(d); x += Math.cos(h) * side; z -= Math.sin(h) * side; const t = o.h === undefined ? "face" : "h"; o.x += (x - o.x) * 0.25; o.z += (z - o.z) * 0.25; o[t] += Math.atan2(Math.sin(h - o[t]), Math.cos(h - o[t])) * 0.12; };
            // the picture: ahead of both and to one side, looking back. Meryt's face large, behind it Atara with too much straw, behind her the boy who finds it
            const lead = d => Math.min(2.6, Math.max(1.3, all + 1.3 - d)), ahead = d => d + 2.4 + lead(d), rail = makeRail({ all, at: spot, lead, ahead, free: (a, c) => clear(G.solids, a, c, 0, 0.25), base: G.wide() ? 1.15 : 0.75, near: [...G.folk.values()].filter(o => o !== f && o !== boy && o !== kid).map(o => [o.x, o.z]) });
            const E = [0, 1.4, 0], A = [0, 1.1, 0], cam = { from: E, at: () => A, fov: 44 }; /* (near: from that place on the picture comes closer and lower, once: another picture of the same walk) */ const mark = b.near ? b.along.indexOf(b.near) : -1, from = mark > 0 ? legs.slice(0, mark).reduce((x, y) => x + y, 0) - 0.6 : Infinity; let close = false;
            const film = snap => { if (!close && s > from) { close = snap = true; cam.fov = 35; G.camera.hold(cam, 0); } const [x, z, h] = spot(ahead(s) - (close ? 0.35 : 0)), W = rail(s) * (close ? 0.9 : 1), T = [x - Math.cos(h) * W, close ? 1.28 : 1.55, z + Math.sin(h) * W], a = spot(s), m = spot(s + lead(s)); for (const n of [0, 1, 2]) E[n] += (T[n] - E[n]) * (snap ? 1 : 0.08); for (const n of [0, 2]) { const w = (a[n ? 1 : 0] + m[n ? 1 : 0]) / 2; A[n] += (w - A[n]) * (snap ? 1 : 0.12); } }; film(true); G.camera.hold(cam, 0);
            const picks = [];
            const step = dt => {
                s = Math.min(all, s + pace * dt); put(f, s + lead(s)); put(G.her, s); film(false); if (kid) { put(kid, s - 3.4, boy ? -0.55 : 0);          /* (beside the boy who picks up, not in him) */ kid.walks = true; kid.pace = pace; kid.pose("walk"); } if (boy) { if (picks.length) { picks[0].t -= dt; boy.pace = 0; boy.pose("bow"); if (picks[0].t <= 0) { G.binThing(picks[0].w); picks.shift(); sound.one("gather", 0.3); boy.behind = (boy.behind || 0) + 0.65 * pace; } } else { boy.behind = Math.max(0, (boy.behind || 0) - dt * 0.7); boy.pose("walk"); boy.pace = pace * (boy.behind > 0 ? 1.6 : 1); put(boy, s - 2.3 - boy.behind); } boy.walks = true; } f.pace = pace; f.walks = true; f.pose("walk"); G.her.led = pace; shown += dt; if (!L.armed && shown > 1.5 && shown < 14) G.offer("use", b.t || "Hold it tight", null); else G.unoffer("use");
                const was = L.head, had = L.lost, r = L.step(dt, hold.down, s / all); if (L.head !== was) { if (L.head === "ahead") f.p.look(null); else if (L.head === "false") f.p.look(f.x + Math.cos(f.h) * 3, 1.2, f.z - Math.sin(f.h) * 3); else f.p.look(G.her.x, 1.5, G.her.z); }
                // (a gray head is small: her shoulders come round with it)
                turn += ((L.head === "turning" ? 0.9 : L.head === "back" ? 1.5 : L.head === "false" ? -0.25 : 0) - turn) * Math.min(1, dt * 6); f.p.obj.rotation.y = f.h + turn; f.twist = turn;
                if (r) { const w = L.lost > had ? b.what[L.lost - 1] : null, /* (caught when nothing was left to fall: then nothing falls) */ sd = L.lost % 2 ? 0.7 : -0.7, a = G.her.face; if (w) { G.drop(w, [+(G.her.x + Math.cos(a) * sd).toFixed(2), +(G.her.z - Math.sin(a) * sd).toFixed(2), L.lost * 50, 0.03]); lying.push(w); } sound.one("strawdrop", 0.7); const o = G.things.get(b.of); if (o && o.obj.userData.grow) o.obj.userData.grow(1 - L.lost * 0.1); if (r === "seen") stop = true; }
                if (boy) for (const w of [...lying]) { const p = G.at(w); if (Math.hypot(p[0] - boy.x, p[1] - boy.z) < 1.05) { lying.splice(lying.indexOf(w), 1); picks.push({ w, t: 0.65 }); } } return stop || s >= all; };
            const rest = () => { G.her.led = 0; f.twist = 0; for (const o of [f, boy, kid]) if (o) { o.walks = false; o.pace = 0; o.pose("stand"); } G.unoffer("use"); };
            while (s < all) { await G.until(step); if (stop) { stop = false; rest(); f.h += Math.PI * 0.75; f.p.look(G.her.x, 1.5, G.her.z); if (b.seen) { const r = await beats(b.seen, id); if (r) return r; } f.h -= Math.PI * 0.75; f.p.look(null); G.camera.hold(cam, 0); pace = v * 0.85; hold.release(); } }
            for (const q of picks) G.binThing(q.w);
            rest(); f.p.look(null); for (const w of lying) G.binThing(w); G.losing = null; facts["lost_" + b.id] = L.lost; facts["seen_" + b.id] = L.seen ? 1 : 0; return beats((L.seen ? [] : L.lost ? b.fine : b.none) || [], id);
        },
    }; return S;
}
