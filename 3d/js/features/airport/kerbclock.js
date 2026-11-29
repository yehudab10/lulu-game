// features/airport — 🌍 THE KERB ON THE WORLD CLOCK (ci/jfkkerb; golden rule 11 — "as much shared as possible"). Online,
// two strangers at JFK see the same taxis + shuttles in the same places: every kerb vehicle's place round the loop is a
// PURE function of the world clock (the pattern of town/shared.js), 0 relay messages. life.js adds only LOCAL offsets on
// top (a lag behind the shared place: yielding to her, being knocked spinning, queueing behind something on this screen)
// that settle back. Offline / in a party / Dina — life.js's own loop, exactly as before.
//
// THE TAXI RANK: N taxis; one leaves the head every D s (a pure rota). Taxi i's cycle is N·D s: it leaves the head, drives
// the lap (a trapezoid: accelerate, cruise, brake) to its place in the queue, then moves up one place each time the head
// leaves (in the first MOVE s of each slot) until it's at the head again.
// THE SHUTTLES: M shuttles spread evenly; each dwells DWELL s at its stand, then drives the lap back to it.
// Positions are "unwrapped" loop distances (cycle n adds n·Lv): continuous for ever.
export const KC = { D: 34, gap: 8.0, move: 4.0, vmax: 8, acc: 1.6, shAcc: 1.2, shDwell: 7 };

/** The kerb's schedule for loop VL ({ len, stops: { taxiHead, shuttle } }), N taxis, M shuttles; `phase` ∈ [0, 1) from
 *  the world seed. → { taxi(i, t), shuttle(j, t) } → { v (unwrapped), sp (m/s), stop ("taxi" | "shuttle" | null), lap } */
export function kerbSchedule(VL, N, M, phase = 0) {
    const Lv = VL.len, vT = VL.stops.taxiHead, vS = VL.stops.shuttle, D = KC.D, C = N * D;
    // the queue's offset (≤ 0, from the head) at w s before a taxi's next departure
    const qRel = w => {
        if (w <= 0) return 0;
        const x = w / D, k = Math.floor(x), f = x - k;
        const into = Math.min(1, (1 - f) * D / KC.move);       // (the first MOVE s of each slot: everyone moves up)
        return -KC.gap * (k + 1 - smooth(into));
    };
    // a trapezoid run of `dist` m starting + ending at rest: → { T, at(s) → [distance, speed] }
    const run = (dist, a, vm) => {
        let va = vm, ta = va / a;
        if (a * ta * ta > dist) { ta = Math.sqrt(dist / a); va = a * ta; }       // (too short to reach top speed)
        const da = 0.5 * a * ta * ta, tc = (dist - 2 * da) / va, T = 2 * ta + tc;
        return {
            T,
            at(s) {
                if (s <= 0) return [0, 0];
                if (s >= T) return [dist, 0];
                if (s < ta) return [0.5 * a * s * s, a * s];
                if (s < ta + tc) return [da + va * (s - ta), va];
                const r = T - s;
                return [dist - 0.5 * a * r * r, a * r];
            },
        };
    };
    // the taxi's lap: from the head round to its arrival place (fixed: the arrival slot is the same every cycle)
    let lapT = Lv / KC.vmax + KC.vmax / KC.acc, lap = null;
    for (let it = 0; it < 4; it++) { const dist = Lv + qRel(C - lapT); lap = run(dist, KC.acc, KC.vmax); lapT = lap.T; }
    const lapDist = Lv + qRel(C - lapT);
    lap = run(lapDist, KC.acc, KC.vmax);
    const shRun = run(Lv, KC.shAcc, KC.vmax), shP = KC.shDwell + shRun.T;
    const t0 = phase * C;
    const mod = (a, b) => ((a % b) + b) % b;
    return {
        Lv, C, lapT: lap.T, shP, ok: lap.T < C - D * 0.25,
        taxi(i, t) {
            const u = t - t0 - i * D, n = Math.floor(u / C), s = u - n * C, base = n * Lv + vT;
            if (s < lap.T) { const [d, sp] = lap.at(s); return { v: base + d, sp, stop: null, lap: true }; }
            const w = C - s, q = qRel(w), q2 = qRel(w - 0.1);
            const head = w <= D && w > 0 && (1 - mod(w / D, 1)) * D >= KC.move;
            return { v: base + Lv + q, sp: Math.max(0, (q2 - q) / 0.1), stop: head ? "taxi" : null, lap: false };
        },
        shuttle(j, t) {
            const u = t - t0 * 0.37 - (j / Math.max(1, M)) * shP, n = Math.floor(u / shP), s = u - n * shP, base = n * Lv + vS;
            if (s < KC.shDwell) return { v: base, sp: 0, stop: "shuttle", lap: false };
            const [d, sp] = shRun.at(s - KC.shDwell);
            return { v: base + d, sp, stop: null, lap: true };
        },
    };
}
function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
