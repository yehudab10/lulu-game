// features/story/sea/way.js — THE MEASURES OF THE WAY THROUGH THE SEA. Twelve ways, one beside the other, bent like a bow (Rambam on Avos 5:4); ours is a piece of a ring. Nothing here knows the page: only sums.
// s = how far along the way, u = how far off its middle (+ = the outer wall, on her left), h = height. The ring's middle is at (-R, 0); s = 0 is at the origin and leads toward +z.
export const R = 90, HALF = 5.5, /* how thick the water is between two ways */ WATER = 5, NEXT = 2 * HALF + WATER, /* 600 amos */ HIGH = 290, FROM = -70, /* where the way goes in under the water */ UNDER = 104, TO = 220, /* how high the vault is in its middle, and where it begins at the sides */ CROWN = 9.5, SPRING = 3.2;
export const at = (s, u = 0) => { const a = s / R; return [-R + (R + u) * Math.cos(a), (R + u) * Math.sin(a)]; };
/** which way one looks who walks on (radians, 0 = +z) */
export const heading = s => -s / R;
export const back = (x, z) => { const X = x + R; return [Math.atan2(z, X) * R, Math.hypot(X, z) - R]; };
/** a spot for the script: [x, z, turn°] */
export const spot = (s, u = 0, turn = 0) => { const [x, z] = at(s, u); return [x, z, (heading(s) * 180) / Math.PI + turn]; };
/** where the light comes from there: behind them and high, a little from the outer side */
export function toFire(s, out, high = 0.40, side = 0.7) { const a = heading(s), n = Math.hypot(1, high, side); return out.set((-Math.sin(a) + side * Math.cos(a)) / n, high / n, (-Math.cos(a) - side * Math.sin(a)) / n); }
/** both walls as boxes she can't walk through */
export function solids(s0 = -30, s1 = 200, step = 6) { const L = []; for (let s = s0; s < s1; s += step) for (const g of [1, -1]) { const u = g * (HALF + 1), [x, z] = at(s + step / 2, u); L.push({ x, z, w: 2, d: step * (1 + (g * (HALF + 1)) / R) + 0.6, h: 200, turn: (heading(s + step / 2) * 180) / Math.PI }); } return L; }
/** here and there the water between two ways is thin, and there the neighbors come close (every 42 m, first at s = 15) */
export const thin = s => WATER - 4.0 * Math.pow(0.5 + 0.5 * Math.cos(((s - 15) / 42) * 2 * Math.PI), 5);
export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** scene `opening`: the shore. Where the water's edge is (s = -SH), how deep it is where the bottom is level (DEEP = to the chin), and how high the ground is there */
export const SH = 12, DEEP = 1.35;
export const bottom = s => { if (s >= 0) return 0; const x = -s / SH; return x < 1 ? DEEP * x * x * (1.6 - 0.6 * x) : DEEP + 0.55 * (1 - Math.exp(-(-s - SH) * 0.2864)); };
