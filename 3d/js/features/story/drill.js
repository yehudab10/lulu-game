// features/story/drill.js — A HOLE THROUGH A STONE (chapter 1, the night): a bow back and forth, the stick turns, the stone gets warm. Hold = the bow goes out, let go = it comes back. Even strokes go deeper; hurried ones squeak and
// slow ones stick, and both get there too. With `slip` (0…1, how deep) the hand slips once there, whatever she does: that isn't hers. No meter: one hears it and sees the hole. The sums know nothing of the page: test storyegypt.
export const STROKE = [0.35, 1.1], WORK = 30, OWN = 7;      // (s: an even stroke · s of good drilling for the whole hole · without a press for so long her hand goes by itself)
export function makeDrill({ slip = 0, gentle = () => false, own = () => false, feel = () => { } } = {}) {
    const S = { s: 0, w: 0, turn: 0, deep: 0, even: 0.5, strokes: 0, idle: 0, slipped: false, jerk: 0, off: 0, done: false, tone: "", stop: false }; let all = 0, dir = -1, from = 0, t = 0, last = 0, mine = false, beat = 0;
    return Object.assign(S, {
        step(dt, down) {
            if (S.done || S.stop) { S.w = Math.max(0, S.w - dt * 4); return S.done; } S.idle = down || mine !== down ? 0 : S.idle + dt; mine = down; t += dt; all += dt; S.jerk = Math.max(0, S.jerk - dt * 1.6);
            let on = down; if (own() || S.idle > OWN) { beat += dt; on = beat % 1.3 < 0.65; } const d = on ? 1 : -1;
            if (d !== dir) { const L = Math.abs(S.s - from); if (L > 0.12) { const lo = STROKE[0] * (gentle() ? 0.6 : 1), hi = STROKE[1] * (gentle() ? 1.6 : 1), good = t >= lo && t <= hi && (!last || Math.abs(t - last) < 0.3 * (gentle() ? 2 : 1)); S.even = Math.max(0, Math.min(1, S.even + (good ? 0.2 : -0.16))); S.tone = t < lo ? "squeak" : t > hi ? "stick" : "even"; S.strokes++; last = t; feel("stroke", S.tone); } dir = d; from = S.s; t = 0; }
            const v = 1.75, s0 = S.s; S.s = Math.max(0, Math.min(1, S.s + d * v * dt)); const m = Math.abs(S.s - s0) / dt / v; S.w += (m - S.w) * Math.min(1, dt * 12); S.turn += (S.s - s0) * 26; S.deep = Math.min(1, S.deep + S.w * dt / WORK * (0.45 + 0.75 * S.even) * (1 + Math.max(0, all - 45) / 40));      // (whoever finds no rhythm: the stone gets softer, nobody says so)
            if (slip && !S.slipped && S.deep >= slip) { S.slipped = true; S.jerk = 1; S.off = 1; S.stop = true; feel("slip"); } if (S.deep >= 1) { S.done = true; feel("through"); } return S.done;
        },
        /** After the slip: on again. */
        go() { S.stop = false; S.idle = 0; },
    });
}
