// features/rental/state.js — what is remembered of the rental: the car she has out (s = metres down the road, dir 1 = south), the pictures she took, the milk.
import { store } from "../../core/save.js";
export const S = store("rental", { n: 0, out: null, q: 0, qT: 0, wall: 0, best: 0, bench: 0, runs: 0 });
/** out: { s, dir, gas, hits, camel, cam, ins, dep, photos: [scratch numbers], crates, bags, cold (seconds on the road), mirror, at ("road" | "k101" | "lot") } */
export const X = { D: null, rt: null, fast: 1 };
