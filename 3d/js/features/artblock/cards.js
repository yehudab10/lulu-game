// features/artblock — the storefronts' own card mesh (features/storefronts: OPEN / CLOSED cards, paper, shutters in one mesh): on the block
// the cards stay as they are; the flat shutter + paper squares go (the new windows have their own). Its index is swapped, as in cut.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
const S = { mesh: null, was: null, now: null };
export function cardsFrame(on, inside) {
    const F = ctx.storefronts && ctx.storefronts.debug && ctx.storefronts.debug.F, m = F && F.group && F.group.children[0];
    if (m !== S.mesh) {
        S.mesh = m || null; S.was = S.now = null; if (!m) return;
        const drop = new Set(), P = m.geometry.attributes.position; for (const f of F.list) if (f.shut) for (const i of f.shut) if (inside(P.getX(i), P.getZ(i))) drop.add(i >> 2);
        const T = m.geometry.attributes.uv, papered = q => { const u = T.getX(q * 4); return u > 0.40 && u < 0.41; }; for (let q = 0; q < P.count / 4; q++) if (papered(q) && inside(P.getX(q * 4), P.getZ(q * 4))) drop.add(q);
        S.was = m.geometry.index; S.now = new THREE.BufferAttribute(S.was.array.constructor.from([...S.was.array].filter(v => !drop.has(v >> 2))), 1);
    }
    if (m && S.was) { const to = on ? S.now : S.was; if (m.geometry.index !== to) m.geometry.setIndex(to); }
}
export function cardsOff() { if (S.mesh && S.was && S.mesh.geometry) S.mesh.geometry.setIndex(S.was); S.mesh = S.was = S.now = null; }
export const closedNow = F => { const L = ctx.storefronts && ctx.storefronts.debug.F.list, f = L && L.find(q => q.i === F.f.i); return !!(f && (f.shutDown === undefined ? ctx.storefronts.stateOf(f) !== "open" : f.shutDown)); };      // (the card and the shutter turn together)
