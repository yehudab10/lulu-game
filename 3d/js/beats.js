// beats.js — 🥁 DANCING ON THE BEAT (ci/soundsync). Everybody who danced or applauded did it at 67 a minute, whatever was playing. Here is where the
// beat falls in every song of the game (tracked from the recordings by scripts/beats.py), and how far a dancer is on it.
//   const g = groove(own, dt)    own = a dancer's { g: null } → his place in beats (a float: a whole number = ON the beat); eased onto the music,
//                                never jumped; without a song (or its sound held back) it goes on at the old pace
//   setGroove({ per, at })       a scene with a band of its own (interiors/fx.js › klezmer): s a beat, seconds since its first beat; null = over
import { musicAt, musicSrc } from "./audio.js";

export const BEATS = {
// <table>
    "avigail": [[0.221,0.43569,108],[47.275,0.43766,79],[81.849,0.43949,142],[144.258,0.44269,40],[161.965,0.4529,15],[168.759,0.44565,12]],
    "court": [[1.105,0.72128,35],[26.35,0.7138,98]],
    "dina": [[0.498,0.69635,43]],
    "dont-wanna-be-frum": [[0.466,0.65128,31],[20.655,0.64476,217],[160.567,0.64354,16],[170.864,0.64409,20],[183.746,0.64071,37],[207.452,0.65567,9]],
    "er1": [[0.418,0.638,126]],
    "er2": [[0.501,0.5,268]],
    "lulu": [[0.452,0.44675,104],[46.914,0.44494,42]],
    "luludriving": [[0.223,0.44343,119],[52.991,0.44041,101],[97.472,0.43821,52],[120.259,0.43568,2]],
    "parking": [[0.275,0.55568,107]],
    "prison": [[0.025,0.5254,16],[8.432,0.5166,13],[15.148,0.5267,81],[57.811,0.5125,10],[62.936,0.52807,35]],
    "salon": [[0.681,0.6877,15],[10.996,0.68764,7],[15.81,0.67136,10],[22.523,0.68859,35],[46.624,0.69515,17],[58.442,0.69509,14],[68.173,0.69016,25]],
    "story-beach": [[0.273,0.44161,91],[40.459,0.4399,125],[95.446,0.43899,89]],
    "story-electric": [[0.336,0.43865,28],[12.618,0.43043,19],[20.796,0.44294,92],[61.547,0.44105,142],[124.176,0.43943,99],[167.679,0.43829,95],[209.316,0.44391,14],[215.531,0.43874,21]],
    "story-relax": [[0.115,0.44072,326],[143.79,0.44008,126]],
    "walking": [[0.13,0.43862,149],[65.484,0.43862,139],[126.453,0.43743,108],[173.695,0.44765,20],[182.648,0.44011,4]],
    "wedding": [[0.216,0.41677,238]],
    "bowling": [[0.184,0.4498,217]],
    "chase": [[0.017,0.51603,23],[11.885,0.51968,54],[39.948,0.53323,10],[45.28,0.51817,123]],
    "cholent-tailgate": [[0.134,0.57598,95],[54.852,0.57245,53],[85.192,0.56849,36],[105.658,0.56387,50],[133.851,0.56104,23]],
    "dreidel-drop": [[0.481,0.46149,315],[145.851,0.45563,5]],
    "home": [[0.152,0.34628,80],[27.854,0.34786,204],[98.819,0.34921,5]],
    "linen-candle": [[0.029,0.46321,144],[66.731,0.46203,140],[131.415,0.45445,16],[138.686,0.46117,19]],
    "lulu-got-my-mailbox": [[0.129,0.41116,18],[7.529,0.40953,12],[12.444,0.40004,14],[18.044,0.41166,15],[24.219,0.39747,30],[36.143,0.40469,88],[71.756,0.4074,92],[109.236,0.41018,8]],
    "merge-left": [[0.012,0.40003,363],[145.222,0.40719,10]],
    "minivan-left-me": [[0.156,0.36423,38],[13.997,0.36667,52],[33.064,0.3693,143],[85.874,0.37128,46],[102.953,0.37163,65],[127.109,0.37749,45],[144.096,0.36916,9]],
    "nobody-swims": [[0.531,0.55836,12],[7.231,0.56641,29],[23.657,0.57235,14],[31.67,0.56112,72],[72.071,0.5563,121]],
    "not-the-q": [[0.083,0.43804,22],[9.72,0.43523,45],[29.306,0.43864,119],[81.504,0.44071,24],[92.081,0.43963,60],[118.458,0.44188,35],[133.924,0.4512,6]],
    "office": [[0.161,0.62999,152]],
    "shops": [[0.051,0.53582,183]],
    "slow-merge": [[0.427,0.43876,37],[16.661,0.44233,32],[30.815,0.44572,125],[86.53,0.44691,123],[141.499,0.45053,20]],
    "stuck-on-route-9": [[0.329,0.43704,160],[70.256,0.43539,88],[108.57,0.43492,92]],
    "table-nine": [[0.175,0.48284,33],[16.109,0.47641,78],[53.269,0.47381,104],[102.545,0.47086,88],[143.98,0.47115,10]],
    "terminal": [[0.125,0.56169,113],[63.597,0.55965,60]],
    "tiptoe": [[0.154,0.6013,50],[30.219,0.60432,96],[88.234,0.60661,16]],
// </table>
};
/** s a beat when nothing plays (what the dancing pose has always done: sin(7 t), an arm a beat). */
export const PACE = Math.PI / 7;
let own = null, key = "", list = null, at = 0, seenAt = -1e9, now = { beat: 0, per: 0 };
export function setGroove(g) { own = g || null; }
const songOf = src => { const i = src.lastIndexOf("/"), j = src.lastIndexOf("."); return src.slice(i + 1, j); };
/** The beat `s` seconds into a song of the table → out { beat, per }. */
export function beatAt(list, s, out = {}) {
    let n = 0;
    for (let i = 0; i < list.length; i++) {
        const [t0, per] = list[i], next = list[i + 1];
        if (!next || s < next[0] - per / 2) { out.beat = n + (s - t0) / per; out.per = per; return out; }
        n += Math.round((next[0] - t0) / per);
    }
    return out;
}
/** The music's beat at this moment: { beat, per } (per 0 = no beat to be had). Asked by many in a frame, worked out once. */
export function beatNow() {
    if (own) { const s = own.at(); if (s > -0.6) { now.beat = s / own.per; now.per = own.per; return now; } }
    const t = performance.now(); if (t - seenAt < 4) return now;
    const dt = Math.min(0.25, (t - seenAt) / 1000); seenAt = t; now.per = 0;
    const src = musicSrc(), m = src ? musicAt() : null; if (m == null) { key = ""; return now; }
    if (src !== key) { key = src; list = BEATS[songOf(src)] || null; at = m; }
    if (!list) return now;
    // (a browser moves an element's clock in small hops: ours runs on and leans towards it)
    at += dt; at = Math.abs(m - at) > 0.12 ? m : at + (m - at) * 0.12;
    beatAt(list, at, now);
    // (a quick song is danced at half its beat: nobody's arms go three times a second)
    if (now.per < 0.36) { now.beat /= 2; now.per *= 2; }
    return now;
}
/** A dancer's own place on the beat, `dt` s on. Two beats are one whole swing, so that's how far off he can be. */
export function groove(o, dt) {
    const b = beatNow(), per = b.per || PACE;
    if (o.g == null) { o.g = b.per ? b.beat : Math.random() * 8; return o.g; }
    let step = dt / per;
    if (b.per && dt > 0) { let off = (b.beat - (o.g + step)) % 2; if (off > 1) off -= 2; else if (off < -1) off += 2; step += Math.max(-0.6 * step, Math.min(0.6 * step, off)); }
    return o.g += step;
}
