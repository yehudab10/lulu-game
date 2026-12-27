// features/space/site/livery.js: 🎨 whose ship it is that stands there. When Lulu owns the Long Schlep (ways/rich.js › hull) the big one has her paint, her name and her thing on its nose. Her own screen only: a friend sees SCHLEP-X's,
// unless the flight that's booked is somebody's own; then its number (0..119: which paint, nose, name) comes with it as flight.hull.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { HULLS, NAMES, NOSES } from "../ways/ways-data.js";
import { SHIP } from "../data.js";
import { RD } from "../orbit/ride.js";

const STAND = 35.9 - SHIP.capsuleY;                     // (where a thing stands on the nose, in the Kneidel's own metres: ways/richplay.js › TOP)
let noses = null, coming = null;
/** What hull() says, as one small number for a friend, and back (null = nothing of the kind). */
export function code(h) { if (!h || !h.paint) return null; const a = HULLS.findIndex(q => q.cream === h.paint.cream && q.trim === h.paint.tomato), b = NOSES.findIndex(q => q.id === h.nose), c = NAMES.indexOf(h.name); return a < 0 || b < 0 || c < 0 ? null : a + HULLS.length * (b + NOSES.length * c); }
export function decode(n) { if (!Number.isInteger(n) || n < 0 || n >= HULLS.length * NOSES.length * NAMES.length) return null; const h = HULLS[n % HULLS.length], m = Math.floor(n / HULLS.length), name = NAMES[Math.floor(m / NOSES.length)]; return { paint: { cream: h.cream, tomato: h.trim, teal: h.belt, name }, nose: NOSES[m % NOSES.length].id, name }; }
/** A friend is getting into their OWN rocket (after/friends.js › theirs: known before the second is) → theirs, or null. Not while she's in hers; beside them (way "friend") it's theirs too. */
export function visitor() { if (RD.on && RD.on.way !== "friend") return null; try { return decode(ctx.space.after.theirs()); } catch (e) { return null; } }
/** Who it belongs to at this moment of flight f → hull or null (the company's). */
export function whose(f) { if (f && f.crewed && f.id !== "ride") return decode(f.hull); const v = visitor(); if (v) return v; try { return (ctx.space.ways && ctx.space.ways.hull && ctx.space.ways.hull()) || null; } catch (e) { return null; } }
export const key = h => (h ? [h.paint.cream, h.paint.tomato, h.paint.teal, h.nose, h.name].join() : "");
/** The things for the nose are the ones on her little rocket (ways/richplay.js): fetched when somebody has one. → true when they're here (or won't come) */
export function ready(h) { if (!h || !h.nose || noses) return true; if (!coming) coming = import("../ways/richplay.js").then(m => { noses = m.NOSE || {}; }).catch(() => { noses = {}; }); return false; }
/** What the ship is made with (rocket.js › shipSteps). */
export function look(h) { const n = h && noses && noses[h.nose]; return h ? { paint: h.paint, top: n ? P => n(kit(P)) : null } : {}; }
/** Her little rocket's box of bricks (decor/props.js › Kit's words) put into the big one's bag: it's part of the same piece, no draw of its own. */
function kit(B) {
    const put = (g, color, x = 0, y = 0, z = 0, o = {}) => { const s = o.s ?? 1; B.add(g, color, { x, y: y + STAND, z, rx: o.rx, ry: o.ry, rz: o.rz, sx: o.sx ?? s, sy: o.sy ?? s, sz: o.sz ?? s, gloss: 0.8 }); return k; };
    const k = { box: (w, h, d, c, x, y, z, o) => put(new THREE.BoxGeometry(w, h, d), c, x, y, z, o), cyl: (a, b, h, c, x, y, z, o, n = 12) => put(new THREE.CylinderGeometry(a, b, h, n), c, x, y, z, o), ball: (r, c, x, y, z, o, n = 10) => put(new THREE.SphereGeometry(r, n, Math.max(4, Math.round(n * 0.7))), c, x, y, z, o), cone: (r, h, c, x, y, z, o, n = 10) => put(new THREE.ConeGeometry(r, h, n), c, x, y, z, o), torus: (R, r, c, x, y, z, o, arc = Math.PI * 2, n = 16) => put(new THREE.TorusGeometry(R, r, 6, n, arc), c, x, y, z, o) }; return k;
}
