// features/space/path.js: 🚀 the way up, the way back, as pure functions of the seconds since liftoff. ONE curve for everybody: the show seen from the road, the window she looks out of
// and every friend's screen read the same numbers, so what is seen from below and from inside is the same flight. Pure.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };

/** Seconds: the engines wake before it moves; inside the cloud the world is changed for space; the engines stop; the booster is seen again and lands. */
export const T = { wake: -3.2, cloud0: 25.5, swap: 27.4, cloud1: 29.5, cut: 58, part: 61, seen: 88, down: 106, gone: 70 };
/** The clouds she goes through (m over the ground). */
export const CLOUD = { y0: 600, y1: 810 };

/** t → { y (m over the pad), out (m downrange, away from the road), pitch (rad off straight up), v (m/s), flame 0..1, shake 0..1, white 0..1 (cloud on the window) } */
export function up(t, o = {}) {
    const m = Math.max(0, t), burn = t < T.wake ? 0 : t < 0 ? smooth((t - T.wake) / 2.6) * 0.8 : t < T.cut ? 1 : 0;
    const w = Math.min(m, T.cut), y1 = 0.5 * w * w + 0.0158 * w * w * w, v1 = w + 0.0474 * w * w;
    o.v = v1; o.y = y1 + (m > T.cut ? v1 * (m - T.cut) : 0); o.pitch = 0.62 * smooth((m - 9) / 60); o.out = m > 9 ? 0.0021 * Math.pow(m - 9, 3) : 0;
    o.flame = burn; o.shake = t < T.wake || t >= T.cut ? 0 : t < 0 ? 0.45 * smooth((t - T.wake) / 2.6) : 0.45 + 0.55 * Math.exp(-Math.pow((m - 21) / 12, 2)) - 0.35 * smooth((m - 34) / 20);
    o.white = clamp(Math.min((o.y - CLOUD.y0) / 60, (CLOUD.y1 - o.y) / 60)); return o;
}
/** The booster on its way home (null while nobody sees it): { y (m over the landing cross), k (0..1 from over the pad to the cross), tilt, flame, legs 0..1, v } */
export function booster(t, o = {}) {
    if (t < T.seen) return null; const u = clamp((t - T.seen) / (T.down - T.seen)), n = 1 - u;
    o.y = 1500 * n * n; o.v = 2 * 1500 * n / (T.down - T.seen); o.k = smooth(u * 1.15); o.tilt = 0.16 * Math.sin(u * 7) * n; o.legs = smooth((u - 0.72) / 0.14); o.flame = u >= 1 ? 0 : u > 0.42 ? 1 : u > 0.06 && u < 0.2 ? 0.7 : 0; return o;
}
/** When the tip comes in its slot: how far over it is, seconds after touching down (0..1, 1 = on its side, a bit of dust, somebody says a word). */
export const tip = s => { if (s < 1.2) return 0; const u = clamp((s - 1.2) / 3.4); return u < 0.86 ? Math.pow(u / 0.86, 2.6) : 1 - 0.05 * Math.sin((u - 0.86) / 0.14 * Math.PI); };

/** The capsule under its three chutes (tablecloths): t = seconds since it left the cloud → { y, v, open 0..1 (chutes), sway (rad), puff 0..1 (the cushion at the bottom), down } */
export const FALL = { from: 640, open: 5, rate: 13.4, puff: 1.6 };
export function fall(t, o = {}) {
    const u = Math.max(0, t), free = Math.min(u, FALL.open), k = smooth((u - 1.6) / (FALL.open - 1.6)), y0 = 24 * free - 0.9 * free * free, rest = Math.max(0, u - FALL.open);
    let y = FALL.from - y0 - FALL.rate * rest; o.v = y > 0 ? (u < FALL.open ? 24 - 1.8 * free : FALL.rate) : 0; o.down = y <= 0; o.puff = y < FALL.rate * FALL.puff ? smooth(1 - Math.max(0, y) / (FALL.rate * FALL.puff)) : 0;
    if (o.puff > 0 && y > 0) y = Math.max(0, y); o.y = Math.max(0, y); o.open = k; o.sway = o.down ? 0 : 0.12 * Math.sin(u * 0.9) * k; return o;
}
/** Seconds from the cloud to the grass. */
export const fallTime = () => { const o = {}; let t = 0; while (t < 200 && !fall(t, o).down) t += 0.05; return t; };
