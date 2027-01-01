// features/athome/nightclothes.js — WHAT THEY WEAR AT NINE HOURS PAST SEVEN (chapter 7: 7.1, 7.2, 7.3): the full room's people, come over as they were: nightgowns, pajamas, bathrobes, Connie in curlers.
//     fullroom({ cast: NIGHT }), then nightly(u.who, own)      own(x): what's thrown away with the room
// No stripes (acting.js: on an old man in pajamas they look like a camp uniform), nothing white with a border, no nightcap with a point. Dots, checks, small flowers.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
export const needNight = () => PP.ready("neighbor");
/** i: whose build and way of walking (street.js › STREET) · on: what they wear */
const gown = (i, on, style) => () => { const p = PP.neighbor(i), all = Object.fromEntries(["robe", "coat", "gown", "shirt", "pajama", "scarf", "shower", "curls", "bald", "short", "beard", "specs", "paper"].map(k => [k, on.includes(k)])), wear = p.wear.bind(p); wear(all); p.def = { ...p.def, style: { ...p.def.style, ...style } }; p.soaked(false); p.wear = w => (Object.keys(w).some(k => !(k in all)) ? p : wear(w)); return p; };
export const NIGHT = {
    curls: gown(2, ["robe", "gown", "curls"], { a: "#3f7f8c", b: "#f0d9a0", c: "#c8743c", print: 2, d: "#8a5f9a", hair: "#2a1d18", skin: "#a08a7a" }),
    tree1: gown(0, ["robe", "gown", "scarf"], { a: "#8a5f9a", b: "#d9c4e8", c: "#7a4f9a", print: 0, d: "#c98aa6", hair: "#b9b0a6" }),
    sofa: gown(4, ["coat", "gown", "shower"], { a: "#b8604a", b: "#e8a988", c: "#a8483a", print: 2, d: "#7fbfc4", hair: "#a59a90", skin: "#f3dccb" }),
    arm: gown(2, ["robe", "gown", "specs", "scarf"], { a: "#3f6f5f", b: "#e6d8a4", c: "#8f4f78", print: 2, d: "#8f4f78", hair: "#8a7d72", skin: "#f3dccb" }),
    wants: gown(0, ["robe", "gown", "curls"], { a: "#5f8f5a", b: "#f4d7a8", c: "#6f9a4a", print: 0, d: "#d98a6a", hair: "#cfc8be", skin: "#f3dccb" }),
    neighbor: gown(5, ["pajama", "robe", "short"], { a: "#3f5f86", b: "#7fb0a8", c: "#e8d9a4", print: 1, d: "#6a4a34", hair: "#5a3a22" }),
};
const _c = new THREE.Color(), _d = new THREE.Color();
/** the cloth of one of the four, from their waist down, in another color. (Their colors are in the figure itself: this one gets a copy) */
function dyes(p, own, to, high, kinds) { _d.set(to); p.obj.traverse(o => { if (!o.isSkinnedMesh || !o.geometry.attributes.stuff || !o.geometry.attributes.color) return; const g = o.geometry, S = g.attributes.stuff, P = g.attributes.position, C = g.attributes.color; let c = null; for (let i = 0; i < S.count; i++) { if (!kinds.includes(Math.round(S.getY(i))) || P.getY(i) > high || P.getY(i) < 0.07) continue; if (!c) c = C.clone(); const l = 0.82 + 0.18 * Math.min(1, Math.max(C.getX(i), C.getY(i), C.getZ(i)) * 4); c.setXYZ(i, _d.r * l, _d.g * l, _d.b * l); } if (!c) return; const n = o.geometry = g.clone(); n.setAttribute("color", c); own(n); if (p.own === g) p.own = n;          /* (wear() writes into p.own: otherwise what comes off stays on: Winston's hat, 7.2) */ }); }
/** seven curlers in Connie's hair: where the hair ends in that direction. [round, up] in degrees, [turned] */
const ROLLS = [[0, 38, 0], [0, 66, 0], [0, 96, 0], [0, 128, 0], [58, 42, 1.0], [-58, 42, -1.0], [78, 14, 1.35], [-78, 14, -1.35]], HUES = ["#f08fae", "#7fcfc8", "#f4c25a"];
function curlers(p, own) {
    const h = p.at0.head, c = p.info.headc || [0, 0.18, 0], hair = []; p.obj.traverse(o => { if (!o.isSkinnedMesh || !o.geometry.attributes.stuff) return; const S = o.geometry.attributes.stuff, P = o.geometry.attributes.position; for (let i = 0; i < S.count; i++) if (Math.round(S.getY(i)) === 1 && P.getY(i) > h.y + 0.04) hair.push([P.getX(i) - h.x, P.getY(i) - h.y, P.getZ(i) - h.z]); }); if (!hair.length) return; const b = new Bag(), top = Math.max(...hair.map(q => q[1])), mid = [0, top - 0.22, 0]; void c;
    ROLLS.forEach(([a, u, r], i) => { const A = a * Math.PI / 180, U = u * Math.PI / 180, d = [Math.sin(A) * Math.cos(U), Math.sin(U), Math.cos(A) * Math.cos(U)]; let m = 0; for (const q of hair) { const v = [q[0] - mid[0], q[1] - mid[1], q[2] - mid[2]], on = v[0] * d[0] + v[1] * d[1] + v[2] * d[2], off = Math.hypot(...v.map((x, j) => x - d[j] * on)); if (off < 0.06) m = Math.max(m, on); } const at = d.map((x, j) => mid[j] + x * (m + 0.005)), ax = [Math.cos(r), 0, -Math.sin(r)], e = g => at.map((x, j) => x + ax[j] * 0.062 * g); b.rod(e(-1), e(1), 0.034, HUES[i % 3], 12); for (const g of [-1, 1]) b.rod(e(g), e(g * 1.12), 0.038, "#f3ead8", 12); });
    const m = b.done("Curlers"); own(m.geometry); m.castShadow = false; p.B.head.add(m);
}
export function nightly(who, own) {
    if (who.connie) { dyes(who.connie.p, own, "#e59a9a", 0.84, [16, 0, 13, 2, 4]); curlers(who.connie.p, own); }
    if (who.gus) dyes(who.gus.p, own, "#7f9fbf", 0.74, [0, 2, 4, 6, 13, 16]); if (who.winston) dyes(who.winston.p, own, "#8a7fae", 0.93, [0, 2, 13, 16]);
}
