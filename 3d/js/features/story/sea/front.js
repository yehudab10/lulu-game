// features/story/sea/front.js — HOW IT COMES: the sums of the opening (rise.js), once for those who stand in it and once for the shaders. The sea opens far out, where the first ones are, and that comes toward us, past one head after another, slower the nearer. Behind it, in the same move, the water that has gone from the way stands up on both sides of it, and goes on.
// T = the clock of the scene. At T = -8 it begins, OUT metres away; at T = 6 it is with the family (s = 0); on the beach a little later. Nobody sets it off.
// IT DIVIDES; it is no wave that rolls at them. First the water sinks along one line in the middle of the way, and draws back from it to the left and to the right (a crack that is a point toward us and wide far out); and only where it has gone does it stand up on both sides, drawn back, without a lip. The lip rolls over when it stands (rolls).
//   lane(T, s, u) how high the water still stands on the way       ground: bottom(s), way.js
//   crest(T, s)  how high the water beside it stands (metres above the bottom of the sea)
//   grown(T, s)  0 the flat sea … 1 the walls of the scene `walls`
import { DEEP, SH } from "./way.js";
export const START = -8, HERE = 6, OUT = 70, /* seconds after it has got there: the line has sunk to the ground; it is as wide as the way; the sides begin to stand up; the first wall stands */ SINK = 4, WIDE = 5.5, WAIT = 3.2, GROW = 18, TALL_ = 24;
const c01 = x => Math.max(0, Math.min(1, x)), ease = x => (x = c01(x), x * x * (3 - 2 * x)), f = x => Number(x).toFixed(4);
/** when it gets there */
export const comes = s => s > OUT ? START + (s - OUT) / 14 : s > 0 ? HERE - (HERE - START) * Math.min(1, s / OUT) ** .75 : HERE - s / 4.5;
/** where it is */
export const frontAt = T => T >= HERE ? -(T - HERE) * 4.5 : T <= START ? OUT : OUT * ((HERE - T) / (HERE - START)) ** (1 / .75);
/** half as wide as the crack is (metres) */
const open = a => 6.4 * ease(a / WIDE);
export const lane = (T, s = 0, u = 0) => { const a = T - comes(s), b = open(a), k = 1 - ease((Math.abs(u) - b + .9) / 1.5); return DEEP - (DEEP + .16) * ease(a / SINK) * k; };
export const grown = (T, s) => ease((T - comes(s) - WAIT) / (GROW - WAIT)) ** .9 * ease((s + SH - 1) / 8);
export const crest = (T, s) => DEEP + (TALL_ - DEEP) * grown(T, s);
/** the same for the shaders; uRise.x = T */
export const FRONT = `uniform vec3 uRise; const float SEA_ = ${f(DEEP)};
float comes(float s) { return s > ${f(OUT)} ? ${f(START)} + (s - ${f(OUT)}) / 14. : s > 0. ? ${f(HERE)} - ${f(HERE - START)} * pow(min(1., s / ${f(OUT)}), .75) : ${f(HERE)} - s / 4.5; }
float ageAt(float s) { return uRise.x - comes(s); }
float openAt(float s) { return 6.4 * smoothstep(0., ${f(WIDE)}, ageAt(s)); }
float laneY(float s, float u) { return SEA_ - ${f(DEEP + .16)} * smoothstep(0., ${f(SINK)}, ageAt(s)) * (1. - smoothstep(-.9, .6, abs(u) - openAt(s))); }
/* the water that has just been moved aside lies a little higher there, for a while */
float rimAt(float s, float u) { float a = ageAt(s), x = (abs(u) - openAt(s) - .9) / .8; return .26 * exp(-x * x) * smoothstep(.2, 2., a) * smoothstep(7.5, 4.5, a); }
float grownAt(float s) { return pow(smoothstep(${f(WAIT)}, ${f(GROW)}, ageAt(s)), .9) * smoothstep(${f(1 - SH)}, ${f(9 - SH)}, s); }
/* 0 its crest is only a rounded edge that leans back … 1 it rolls over */
float rollAt(float s) { return smoothstep(.42, .95, grownAt(s)); }
float backAt(float s) { float up = ${f(TALL_ - DEEP)} * grownAt(s); return .55 * up * (1. - rollAt(s)); }
float bottomAt(float s) { float x = -s / ${f(SH)}; return s >= 0. ? 0. : x < 1. ? ${f(DEEP)} * x * x * (1.6 - .6 * x) : ${f(DEEP)} + .55 * (1. - exp((s + ${f(SH)}) * .2864)); }
`;
