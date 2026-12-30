// features/fivemin/coat.js — MIREL'S COAT, WITHOUT HER: belted into the passenger seat, as she left it, all through chapter 3 (the coat itself: coats.js).
//   seat({ squashed, coin, wet }) puts it there · set() changes it · unseat() takes it away
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as FOLK from "./people.js";
let on = null;
export const need = () => FOLK.ready("coatSeat", "coatHeld");
export function seat({ wet = false, ...o } = {}) { unseat(); const g = on = new THREE.Group(), c = g.coat = FOLK.coatSeat(o); c.position.set(0, -0.33, 0.02); if (wet) c.soaked(true); g.add(c); ctx.car.attach("passenger", g); return g; }
export const set = ({ wet, ...o }) => { if (!on) return; on.coat.set(o); if (wet !== undefined) on.coat.soaked(wet); };
export function unseat() { if (!on) return; if (ctx.car.attached && ctx.car.attached.passenger === on) ctx.car.attach("passenger", null); on.removeFromParent(); on = null; }
export const seated = () => on;
