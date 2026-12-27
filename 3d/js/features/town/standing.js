// features/town/standing.js — 🚏 the small standing things other features put up in a town (a café's chairs, the tram stop, a crossing's button post,
// a junction box, a fence round a lot): into the town's list of posts (walls.js › Posts), like the ones the town builds itself. By name, here in one
// place: a group turns up → its still pieces are cut a slice a frame; it's taken down (a lot that is built on, a town she leaves) → they go with it.
// New still scenery that should stop her: a name below, or `mesh.userData.standing = true`.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { postsSteps } from "./walls.js";

const ROOTS = /^(Jerusalem|TelAviv|IlShops|AlmostTower|ILHotel|ConeyIsland|ManhattanLots|owSpots|LowerLakewood|HochAir$|Works_|useit_|crimeMattresses)/;
const PIECES = /^(Jlm_solid|Tlv_boards|IlFalafel_Jlm_solid|Jlm_do_Jlm_solid|AdspendMordy_\w+|krechtzer_(wood|station)|lot|MhInside|TimesSq_(solid|painted)|GeltStatic|BunkerLot|BunkerScope|works_empty|HochAirBody|SpotProp_\w+|tamperProps|useit_\w+|crimeMattresses)$/;
const OWN = /^(YachtBerth|Coney_ship)/;          // (it comes and goes and has decks + rails of its own)
const EVERY = 1, SLICE = 5000;          // (s between looks · triangles a frame)
const _i = new THREE.Matrix4();
const have = new Map(), queue = [];          // (mesh → its posts · what is still to be cut)
let of = null, wait = 0, job = null;

const still = m => m.isMesh && !m.isSkinnedMesh && m.geometry && m.geometry.attributes.position && (m.userData.standing || [m, m.parent].some(o => o && PIECES.test(o.name || "")));
const there = m => { for (let o = m; o; o = o.parent) if (o === ctx.scene) return true; return false; };
function look(T) {
    for (const [m, l] of have) if (!there(m)) { for (const p of l) p.off = true; have.delete(m); }
    const take = o => { if (OWN.test(o.name || "") || o.children.some(c => c.name === "NpcSkin")) return;          // (…nor what somebody holds in his hand)
        if (still(o) && !have.has(o)) { have.set(o, []); queue.push(o); } for (const c of o.children) take(c); };
    for (const o of ctx.scene.children) if (ROOTS.test(o.name || "") || o.userData.standing) take(o);
    for (const o of T.root.children) if (PIECES.test(o.name || "") || o.userData.standing) take(o);
}
function* cut(T, m) {
    m.updateWorldMatrix(true, false);
    const o = [];
    if (m.isInstancedMesh) for (let i = 0; i < Math.min(m.count, 600); i++) { m.getMatrixAt(i, _i); yield* postsSteps(m.geometry, _i.premultiply(m.matrixWorld), o, SLICE); if (i % 20 === 19) yield; }
    else yield* postsSteps(m.geometry, m.matrixWorld, o, SLICE);
    const l = have.get(m); if (!l) return;
    const solid = (x, z) => ctx.foot.floorAt(x, z) > 0 || T.near(x, z).some(c => (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + 0.1) ** 2);          // (raised ground — the red steps — is walked on, not into · where an obstacle stands already, that one decides, switched off too: the pier's rail opens for the yacht's plank)
    for (const q of o) { const p = T.posts.add({ x: q[0], z: q[1], r: T.posts.r, top: q[2], off: false }, solid); if (p) l.push(p); }
}
hook("tick", dt => {
    const T = ctx.town && ctx.town.active ? ctx.town.built : null;
    if (T !== of) { of = T; have.clear(); queue.length = 0; job = null; wait = 0; }
    if (!T || !T.posts || !(ctx.foot && ctx.foot.floorAt)) return;
    if ((wait -= dt) <= 0) { wait = EVERY; look(T); }
    if (!job && queue.length) job = cut(T, queue.shift());
    if (job && job.next().done) job = null;
});
/** For tests: nothing left to cut. */
export const standing = { get idle() { return !!of && !job && !queue.length && have.size > 0; }, get n() { let n = 0; for (const l of have.values()) n += l.length; return n; } };
