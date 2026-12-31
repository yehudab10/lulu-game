// features/athome/imaspot.js — IMA'S POT FROM THE HOOK ON (chapter 1, 1.8 to 1.12): on the boxes by the door, a drawing rolled up in its handle, in the evening in Lulu's lap; and the ladle, which still comes along when she runs downstairs. The same pot as in 1.3 and 1.4.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { pot } from "./lobbythings.js";
export { pot };
/** where it stands on the boxes (from their middle, in their own meters), and which way its handle with the drawing looks */
export const POT = [0.02, 0.925, 0.02];
/** ON HER ARM (6.1): it sits on her left palm, against her ribs: where its bottom is, in her own meters, and that arm: from below, so that nothing goes through its rim */
export const TUCK = [0.268, 0.915, 0.238], ROUND = { h: [0.300, 0.884, 0.262], e: [0.75, -0.45, -0.75], f: [-0.10, 0.08, 0.99], p: [0, 1, -0.08], g: 0.42, ix: 0.36, th: 0.3 };
/** the soup in it, for when its lid is off: a disk inside the rim */
const built = (k, name, own) => { const o = k.build(name, { shadow: true }); o.traverse(q => { if (q.geometry) own(q.geometry); }); return o; };
/** Open: barley soup, and no lid */
export function open(own) { const k = new Kit(); k.cyl(0.135, 0.125, 0.17, "#7B8A93", 0, 0.085, 0, {}, 24); k.torus(0.135, 0.009, "#5E6B73", 0, 0.17, 0, { rx: Math.PI / 2 }, Math.PI * 2, 24); for (const s of [-1, 1]) k.torus(0.035, 0.009, "#3A3F44", s * 0.145, 0.13, 0, { rx: Math.PI / 2 }, Math.PI * 2, 12); k.cyl(0.122, 0.122, 0.004, "#D9B36C", 0, 0.1705, 0, {}, 20); for (let i = 0; i < 9; i++) k.ball(0.009, i % 3 ? "#F0DDB0" : "#E2853A", Math.cos(i * 2.4) * 0.035 * Math.sqrt(i), 0.172, Math.sin(i * 2.4) * 0.035 * Math.sqrt(i), { sy: 0.5 }, 6); return built(k, "PotOpen", own); }
/** on its bowl, the handle straight up */
export function ladle(own) { const q = new Kit(), m = { m: "shiny" }; q.cyl(0.006, 0.006, 0.26, "#C9CED2", 0, 0.13, 0, m, 8); q.ball(0.036, "#C9CED2", 0, 0, 0.0, { ...m, sy: 0.6 }, 12); return built(q, "Ladle", own); }
/** her drawing, rolled up, a ribbon round it: it stands in the pot's handle, leaning a little */
export function rolled(own) { const k = new Kit(); k.cyl(0.021, 0.021, 0.50, "#BFE4F6", 0, 0.25, 0, {}, 12); k.cyl(0.016, 0.016, 0.504, "#8FC3DF", 0, 0.25, 0, {}, 10); k.torus(0.0225, 0.005, "#D81B60", 0, 0.33, 0, { rx: Math.PI / 2 }, Math.PI * 2, 14); for (const s of [-1, 1]) k.box(0.035, 0.012, 0.006, "#D81B60", s * 0.022, 0.335, 0.024, { rz: s * 0.5 }); return built(k, "Rolled", own); }
void THREE;
