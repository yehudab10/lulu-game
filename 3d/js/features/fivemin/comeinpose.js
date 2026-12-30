// features/fivemin/comeinpose.js — 6.8 to 6.10 (comein.js): HOW THEY STAND, WHAT'S ON THEIR FACES, AND THE PICTURES. The faces have the names the artist gives them (mirel.js, bubbe.js …); until they're there, a rough one of the same name stands in.
const both = (hip, far) => ({ sit: true, hips: [0, hip, -0.02], spine: [0.20, 0, 0], chest: [0.14, 0, 0], neck: [0.02, 0, 0], head: [-0.22, 0, 0], fL: [0.09, 0, 0.40 * far, 0.10, 0], fR: [-0.09, 0, 0.36 * far, -0.10, 0] });
const FACES = {
    M: { up: { heavy: 0.42, browL: 0.4, browR: 0.25, press: 0.3, head: [-0.06, 0, 0.02] }, spot: { heavy: 0.55, browL: 0.35, browR: 0.35, sad: 0.2, head: [0.08, 0, 0] }, old: { heavy: 0.2, sad: 0.3, head: [0, 0, 0.03] }, sosay: { mad: 0.38, press: 0.25, heavy: 0.24, squint: 0.18, head: [-0.05, 0, 0] }, only: { heavy: 0.06, open: 0.04, head: [0, 0, 0] }, rolls: { heavy: 0.12, sad: 0.28, press: 0.2, head: [0.01, 0, 0] }, worthit: { sad: 0.45, heavy: 0.16, open: 0.05, browL: 0.2, browR: 0.2 }, wellgood: { sad: 0.42, smile: 0.16, heavy: 0.2, head: [0.03, 0, 0.03] }, forgive: { press: 0.35, heavy: 0.2, browL: 0.2, browR: 0.2, head: [-0.04, 0, 0] }, without: { heavy: 0.3, sad: 0.2, head: [-0.05, 0, 0] }, five: { smirk: 0.62, squint: 0.22, sad: 0.2, browR: 0.25, head: [0, 0, 0.05] } },
    B: { caught: { wide: 0.3, browL: 0.55, browR: 0.55, sad: 0.45, press: 0.15 }, idiot: { smile: 0.3, sad: 0.85, squint: 0.25, browL: 0.2, browR: 0.2, head: [0.05, 0, 0.05] }, leftoff: { sad: 0.6, heavy: 0.2, head: [0.03, 0, 0] }, knees: { smile: 0.25, sad: 0.4, heavy: 0.15, head: [0, 0, 0.05] }, keys: { sad: 0.55, heavy: 0.12, head: [0.02, 0, 0] }, no: { press: 0.55, sad: 0.55, heavy: 0.08, head: [0, 0, 0] }, noword: { open: 0.42, sad: 0.75, browL: 0.35, browR: 0.35 }, asking: { sad: 0.6, browL: 0.35, browR: 0.35, head: [0, 0, 0.03] }, yes: { press: 0.35, sad: 0.25, head: [-0.03, 0, 0] }, iknow: { sad: 0.5, heavy: 0.25, press: 0.25, head: [0.03, 0, 0] }, cold: { smile: 0.2, sad: 0.55, head: [0.02, 0, 0.06] }, held: { heavy: 0.55, smile: 0.12, sad: 0.4, head: [-0.10, 0, 0] }, soup: { smile: 0.5, squint: 0.3, sad: 0.3, head: [0, 0, 0.06] } },
};
const add = (def, moods) => { def.moods = def.moods || {}; for (const k in moods) if (!def.moods[k]) def.moods[k] = moods[k]; };
/** A face by its name. */
export const feel = (f, name) => f.feel(name);
export function poses(M, B, L, U) {
    const m = M.def, b = B.def, l = L.def, n = U.def, up = b.poses.stand; add(m, FACES.M); add(b, FACES.B); if (m.poses.cmCoin) return;
    // a knock that really knocks; the coin between her fingers; an arm behind her, with a coat on it
    m.poses.cmKnock = { ...m.poses.knock, live(S, t) { S.R.h[2] += t < 1.1 ? 0.055 * Math.max(0, Math.sin(t * 11.5)) : 0; } };
    m.poses.cmCoin = { ...m.poses.stand, head: [-0.02, 0, 0], R: { h: [-0.075, 0.905, 0.245], e: [-1, -0.6, -0.3], f: [0.62, 0.50, 0.45], p: [0.30, 0.35, -0.88], g: 0.82, ix: 0.6, th: 1.0 }, live(S, t) { S.R.f[0] += 0.22 * Math.sin(t * 2.6); S.R.h[1] += 0.006 * Math.sin(t * 2.6 + 1); } };
    m.poses.cmAway = { ...m.poses.stand, R: { h: [-0.10, 0.90, -0.34], e: [-1, 0, -0.4], f: [0, -0.25, -0.95], p: [0, -0.95, 0.2], g: 0.6 } };
    // the fist before her chest, all that time; and open
    b.poses.cmFist = { ...up, R: { h: [-0.050, 0.835, 0.225], e: [-1, -0.6, -0.3], f: [0.72, 0.42, 0.25], p: [0.30, 0, -0.95], g: 1, ix: 1, th: 0.9 } };
    b.poses.cmOpen = { ...up, R: { h: [-0.085, 0.845, 0.350], e: [-1, -0.6, -0.4], f: [0.15, 0.10, 0.98], p: [0.10, 0.98, -0.05], g: 0.06, th: 0.1 } };
    // the kerb: low, their feet in the street
    l.poses.cmKerb = { ...both(-0.665, 1), L: { h: [0.115, 0.520, 0.330], e: [1, 0, -0.5], f: [-0.75, -0.10, 0.60], p: [0, -0.95, -0.2], g: 0.25 }, R: { h: [-0.105, 0.535, 0.330], e: [-1, 0, -0.5], f: [0.75, -0.10, 0.60], p: [0, -0.95, -0.2], g: 0.25 } };
    n.poses.cmKerb = { ...both(-0.500, 0.86), L: { h: [0.105, 0.430, 0.270], e: [1, 0, -0.5], f: [-0.5, -0.2, 0.8], p: [0, -0.95, -0.2], g: 0.3 }, R: { h: [-0.105, 0.430, 0.270], e: [-1, 0, -0.5], f: [0.5, -0.2, 0.8], p: [0, -0.95, -0.2], g: 0.3 } };
    n.poses.cmWipe = { ...n.poses.stand, hips: [0, -0.24, -0.16], turn: [0.5, 0, 0], spine: [0.42, 0, 0], chest: [0.26, 0, 0], head: [-0.25, 0, 0], R: { h: [-0.10, 0.22, 0.40], e: [-1, 0.3, -0.4], f: [0.1, -0.5, 0.85], p: [0, -0.95, -0.2], g: 0.3 }, live(S, t) { S.R.h[0] += 0.10 * Math.sin(t * 7); } };
    // one shining shoe before the wheel
    n.poses.cmShoe = { ...n.poses.hathands, fL: [0.05, 0.03, 0.34, 0.05, -0.25], hips: [-0.03, -0.01, -0.02] };
}

/** t upright, w sideways: [from, to, how wide] · rel: goes along with the two who walk ahead · slow: comes nearer (m in 3 s) · face: somebody's face, `by` degrees beside whoever they're talking to, d metres away [upright, sideways] */
export const SHOT = {
    untie: { t: [[1.5, 1.15, 5.0], [-1.6, 0.62, 2.7], 50], w: [[1.2, 1.05, 4.9], [-1.5, 0.72, 2.9], 36] },
    pair: { rel: 1, t: [[0.4, 1.45, 4.4], [-1.05, 1.02, -0.6], 50], w: [[0.6, 1.35, 3.9], [-0.95, 1.05, -0.8], 36] },
    coat: { rel: 1, t: [[-3.1, 1.45, -0.2], [-0.9, 0.95, -1.5], 52], w: [[-3.0, 1.35, -0.3], [-0.9, 0.95, -1.4], 38] },
    bank: { rel: 1, t: [[-3.7, 1.75, -3.6], [1.2, 1.35, 2.2], 62], w: [[-3.6, 1.65, -3.0], [1.4, 1.35, 2.0], 44] },
    pair2: { rel: 1, t: [[-0.9, 1.40, 3.0], [-1.1, 1.18, 0], 44], w: [[-0.8, 1.35, 2.9], [-1.1, 1.12, 0], 32] },
    street: { rel: 1, t: [[1.6, 2.7, -7.6], [-2.0, 0.9, 2.0], 52], w: [[1.6, 2.2, -6.4], [-1.9, 1.0, 2.0], 40] },
    ninth: { t: [[1.0, 1.62, 53.9], [-1.75, 0.88, 51.75], 50], w: [[0.9, 1.50, 53.9], [-1.70, 0.98, 51.7], 38] },
    goes: { t: [[1.9, 1.9, 47.6], [-4.4, 1.10, 52.2], 60], w: [[1.6, 1.8, 47.4], [-4.6, 1.15, 52.0], 44] },
    hand: { t: [[-11.55, 1.52, 51.85], [-9.62, 1.24, 52.95], 46], w: [[-11.70, 1.45, 51.85], [-9.75, 1.28, 52.95], 36], slow: 0.04 },
    two: { t: [[-10.95, 1.55, 51.15], [-9.42, 1.36, 53.30], 38], w: [[-11.15, 1.50, 51.05], [-9.45, 1.34, 53.25], 32], slow: 0.03 },
    M: { face: "M", by: 21, d: [1.55, 1.55], fov: [31, 22], low: 0.05, slow: 0.02 }, Mnear: { face: "M", by: 18, d: [1.45, 1.45], fov: [26, 18], low: 0, slow: 0.02 },
    B: { face: "B", by: 21, d: [1.55, 1.55], fov: [31, 22], low: 0.05, slow: 0.02 }, Bnear: { face: "B", by: 18, d: [1.45, 1.45], fov: [26, 18], low: 0, slow: 0.02 },
    feet: { t: [[-11.0, 0.72, 52.35], [-9.45, 0.46, 53.20], 38], w: [[-10.9, 0.66, 52.3], [-9.45, 0.48, 53.20], 32] },
    far: { t: [[0.95, 1.55, 48.6], [-4.6, 1.15, 53.0], 56], w: [[0.75, 1.45, 48.9], [-5.0, 1.15, 52.9], 40], slow: 0.03 },
    coin: { t: [[-10.05, 1.55, 53.45], [-9.62, 1.24, 52.92], 38], w: [[-10.05, 1.55, 53.45], [-9.62, 1.24, 52.92], 28] },
    palm: { t: [[-9.95, 1.72, 52.75], [-9.42, 1.20, 53.36], 36], w: [[-9.95, 1.72, 52.75], [-9.42, 1.20, 53.36], 27] },
    ear: { t: [[-10.62, 1.56, 52.35], [-9.42, 1.40, 53.32], 40], w: [[-10.75, 1.52, 52.25], [-9.45, 1.38, 53.28], 30], slow: 0.03 },
    goesin: { t: [[-10.9, 1.62, 50.2], [-9.5, 1.20, 53.6], 44], w: [[-11.1, 1.55, 50.1], [-9.3, 1.25, 53.6], 34] },
    light: { t: [[3.0, 1.55, 51.4], [-3.4, 1.35, 55.0], 58], w: [[2.9, 1.50, 51.2], [-3.6, 1.35, 54.8], 42] },
    kerb: { t: [[2.7, 1.32, 55.7], [-3.3, 0.96, 55.85], 52], w: [[1.7, 1.12, 55.6], [-3.4, 0.98, 55.85], 42] },
    sit: { t: [[2.3, 1.12, 55.8], [-3.3, 0.98, 55.85], 50], w: [[1.3, 0.98, 55.8], [-3.4, 0.98, 55.85], 40], slow: 0.02 },
    okay: { t: [[-0.9, 1.42, 56.2], [-2.55, 1.30, 54.95], 36], w: [[-1.0, 1.40, 56.2], [-2.55, 1.32, 54.95], 27] },
    in: { t: [[2.4, 1.75, 57.2], [-4.6, 1.15, 53.0], 60], w: [[1.6, 1.60, 57.4], [-5.0, 1.15, 53.2], 46] },
    alone: { t: [[2.5, 1.35, 55.4], [-3.2, 1.05, 56.4], 54], w: [[1.6, 1.15, 55.3], [-3.3, 1.02, 56.3], 44] },
    window: { t: [[-0.6, 1.62, 55.9], [-5.2, 1.52, 56.15], 34], w: [[-0.9, 1.60, 55.9], [-5.2, 1.52, 56.15], 27] },
    end: { t: [[4.2, 1.9, 51.2], [-3.4, 1.7, 57.4], 58], w: [[3.6, 1.7, 51.0], [-3.6, 1.7, 57.0], 46] },
};
