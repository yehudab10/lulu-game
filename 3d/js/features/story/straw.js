// features/story/straw.js — GATHER AND LOSE (chapter 1, the straw): an armful that grows until she can hardly see over it, and then, on the way home, a handful let go behind somebody's back, so that it can be found. Hold = she holds it
// tight, let go = a handful slides out. The other one looks around every few steps. Nobody fails: caught once is a scene of its own, and she never ends with nothing. The sums (makeLose) know nothing of the page: test storyegypt.
export const LOOK = { ahead: [2.6, 4.2], turn: 0.55, back: [1.1, 1.7] }, SLIDE = 0.4;      // (s: she looks ahead · her head comes around: the warning · she looks · let go for so long and it slides)
export function makeLose({ n = 6, least = 3, rnd = Math.random, easy = () => false } = {}) {
    const S = { head: "ahead", t: 0, lost: 0, hers: 0, seen: false, armed: false, idle: 0, off: 0, next: 0 }, between = ([a, b]) => a + rnd() * (b - a); let until = between(LOOK.ahead);
    const slide = mine => { if (S.lost >= n) return null; S.lost++; if (mine) S.hers++; S.off = 0; return "lost"; };
    return Object.assign(S, {
        /** at = how far home, 0…1. → "lost" | "seen" | null */
        step(dt, down, at) {
            S.t += dt; if (!S.seen && S.t > until) { S.t = 0; S.head = { ahead: "turning", turning: "back", back: "ahead" }[S.head]; until = S.head === "ahead" ? between(LOOK.ahead) * (easy() ? 1.4 : 1) : S.head === "turning" ? LOOK.turn * (easy() ? 1.7 : 1) : between(LOOK.back); }
            if (down) { S.armed = true; S.idle = S.off = 0; } else { S.idle += dt; if (S.idle > 6) S.armed = false; if (S.armed) S.off += dt; }
            if (S.armed && S.off > SLIDE) { if (S.head === "back" && !S.seen) { S.seen = true; S.head = "ahead"; S.off = 0; slide(true); return "seen"; } S.off = SLIDE - 0.9; return slide(true); }      // (as long as she lets go, one after the other)
            // (she does nothing: she carries too much, some slips out by itself, never under her eyes)
            if (!down && !S.armed && S.head === "ahead" && S.lost < least && at > (S.lost + 1) / (least + 1)) return slide(false); return null;
        },
    });
}
/** { gather: [spots], as: "armful", t, goal } and { lose: who, along: [places], what: [things], by: who picks them up, id, seen: [], none: [], fine: [] } */
export function makeStraw(G, { beats, facts, sound, hold, talk }) {
    const S = {
        async gather(b) {
            const left = [...b.gather], all = left.length; let k = 0, idle = 0; talk.goal(b.goal || ""); G.walk(true, true); while (left.length) {
                let got = null; await G.until(dt => { const D = left.map(s => { const p = G.at(s); return { s, p, q: Math.hypot(G.her.x - p[0], G.her.z - p[1]) }; }).sort((x, y) => x.q - y.q)[0]; G.mark = D.p; idle = G.her.speed > 0.1 || hold.down ? 0 : idle + dt; if (idle > 14) { idle = 0; G.walk(false); G.stroll(G.her, D.p, 1).then(() => G.walk(true, true), () => { }); }
                    if (D.q < 1.5) { G.offer("use", b.t || "Gather (hold)", null); if (hold.down || idle > 5) { k += dt / 1.5; G.her.pose("bow"); } else { k = Math.max(0, k - dt * 0.5); G.her.pose(null); } if (k >= 1) got = D.s; } else { G.unoffer("use"); G.her.pose(null); k = 0; } return !!got; });
                k = 0; left.splice(left.indexOf(got), 1); sound.one("cloth", 0.7); G.her.pose(null); G.take(b.as); const o = G.things.get(b.as).obj; if (o.userData.grow) o.userData.grow((all - left.length) / all); if (G.things.has(got)) G.binThing(got); hold.release();
            } G.unoffer("use"); G.mark = null; talk.goal(""); G.walk(false);
        },
        async lose(b, id) {
            const f = G.folk.get(b.lose), boy = b.by && G.folk.get(b.by), L = makeLose({ n: b.what.length, easy: () => G.set.gentle }), P = b.along.map(s => G.at(s)), legs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = legs.reduce((x, y) => x + y, 0), lying = [], v = b.speed || 0.9; let s = 0, pace = v, stop = false, shown = 0; G.losing = L;
            const put = (o, d) => { let q = Math.max(0, Math.min(all, d)), i = 0; while (i < legs.length - 1 && q > legs[i]) q -= legs[i++]; const a = P[i], c = P[i + 1], k = q / legs[i], h = Math.atan2(c[0] - a[0], c[1] - a[1]), x = a[0] + (c[0] - a[0]) * k, z = a[1] + (c[1] - a[1]) * k, t = o.h === undefined ? "face" : "h"; o.x += (x - o.x) * 0.25; o.z += (z - o.z) * 0.25; o[t] += Math.atan2(Math.sin(h - o[t]), Math.cos(h - o[t])) * 0.12; };
            const step = dt => {
                s = Math.min(all, s + pace * dt); put(f, s + 2.6); put(G.her, s); if (boy) put(boy, s - 3.2); for (const o of [f, boy]) if (o) { o.pace = pace; o.walks = true; o.pose("walk"); } G.her.led = pace; shown += dt; if (!L.armed && shown > 2 && shown < 14) G.offer("use", b.t || "Hold it tight", null); else G.unoffer("use");
                const was = L.head, r = L.step(dt, hold.down, s / all); if (L.head !== was) L.head === "ahead" ? f.p.look(null) : f.p.look(G.her.x, 1.5, G.her.z); if (r) { const w = b.what[L.lost - 1], sd = L.lost % 2 ? 0.75 : -0.75, a = G.her.face; if (w) { G.drop(w, [+(G.her.x + Math.cos(a) * sd).toFixed(2), +(G.her.z - Math.sin(a) * sd).toFixed(2), L.lost * 50, 0.03]); lying.push(w); } sound.one("cloth", 0.35); const o = G.things.get(b.of); if (o && o.obj.userData.grow) o.obj.userData.grow(1 - L.lost * 0.09); if (r === "seen") stop = true; }
                if (boy) for (const w of [...lying]) { const p = G.at(w); if (Math.hypot(p[0] - boy.x, p[1] - boy.z) < 0.95) { lying.splice(lying.indexOf(w), 1); G.binThing(w); boy.p.hold && (boy.got = (boy.got || 0) + 1); } } return stop || s >= all; };
            const rest = () => { G.her.led = 0; for (const o of [f, boy]) if (o) { o.walks = false; o.pace = 0; o.pose("stand"); } G.unoffer("use"); };
            while (s < all) { await G.until(step); if (stop) { stop = false; rest(); f.p.look(G.her.x, 1.5, G.her.z); if (b.seen) { const r = await beats(b.seen, id); if (r) return r; } f.p.look(null); pace = v * 0.8; hold.release(); } }
            rest(); f.p.look(null); for (const w of lying) G.binThing(w); G.losing = null; facts["lost_" + b.id] = L.lost; facts["seen_" + b.id] = L.seen ? 1 : 0; return beats((L.seen ? [] : L.lost ? b.fine : b.none) || [], id);
        },
    }; return S;
}
