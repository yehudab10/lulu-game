// features/story/sea/front.js — HOW IT COMES: the sums of the opening (rise.js), once for those who stand in it and once for the shaders. The sea opens far out, where the first ones are, and that comes toward us, past one head after another, slower the nearer. Behind it, in the same move, the water that has gone from the way stands up on both sides of it, and goes on.
// T = the clock of the scene. At T = -8 it begins, OUT metres away; at T = 6 it is with the family (s = 0); on the beach a little later. Nobody sets it off.
//   lane(T, s)   how high the water still stands on the way        ground: bottom(s), way.js
//   crest(T, s)  how high the water beside it stands (metres above the bottom of the sea)
//   grown(T, s)  0 the flat sea … 1 the walls of the scene `walls`
import { DEEP, SH } from "./way.js";
export const START = -8, HERE = 6, OUT = 90, /* seconds: until it has run off; until the first wall stands */ SINK = 6.5, GROW = 17, TALL_ = 24;
const c01 = x => Math.max(0, Math.min(1, x)), ease = x => (x = c01(x), x * x * (3 - 2 * x)), f = x => Number(x).toFixed(4);
/** when it gets there */
export const comes = s => s > 0 ? HERE - (HERE - START) * Math.min(1, s / OUT) ** .75 : HERE - s / 4.5;
/** where it is */
export const frontAt = T => T >= HERE ? -(T - HERE) * 4.5 : T <= START ? OUT : OUT * ((HERE - T) / (HERE - START)) ** (1 / .75);
export const lane = (T, s = 0) => { const a = T - comes(s); return DEEP + .34 * Math.exp(-(((a + .5) / .7) ** 2)) * c01((T - START) / 3) + (-.16 - DEEP) * ease(a / SINK); };
export const grown = (T, s) => ease((T - comes(s)) / GROW) ** .9 * ease((s + SH - 1) / 8);
export const crest = (T, s) => DEEP + (TALL_ - DEEP) * grown(T, s);
/** the same for the shaders; uRise.x = T */
export const FRONT = `uniform vec3 uRise; const float SEA_ = ${f(DEEP)};
float comes(float s) { return s > 0. ? ${f(HERE)} - ${f(HERE - START)} * pow(min(1., s / ${f(OUT)}), .75) : ${f(HERE)} - s / 4.5; }
float laneY(float s) { float a = uRise.x - comes(s), k = (a + .5) / .7; return ${f(DEEP)} + .34 * exp(-k * k) * clamp((uRise.x - ${f(START)}) / 3., 0., 1.) - ${f(DEEP + .16)} * smoothstep(0., ${f(SINK)}, a); }
float grownAt(float s) { return pow(smoothstep(0., ${f(GROW)}, uRise.x - comes(s)), .9) * smoothstep(${f(1 - SH)}, ${f(9 - SH)}, s); }
float bottomAt(float s) { float x = -s / ${f(SH)}; return s >= 0. ? 0. : x < 1. ? ${f(DEEP)} * x * x * (1.6 - .6 * x) : ${f(DEEP)} + .55 * (1. - exp((s + ${f(SH)}) * .2864)); }
`;
