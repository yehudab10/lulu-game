// 👥 PEOPLE AT THE LENS (ci/lookpass item 6): on foot outdoors, a passer-by who walks right past the camera filled the
// screen (City Hall's protesters' heads, a shopper brushing the lens). Anyone (not Lulu, not a friend's Lulu) whose feet
// are within LENS_FOLK.gone m of the free camera — and not standing right beside her — is left out of that frame's
// picture (its meshes' layers off — never `visible`, which a crowd's own pooling owns); back the frame they're clear. Never in a talk shot (core/talkcam.js frames the pair itself),
// never indoors (a room's own camera never calls this). No cost per frame past a distance check per live person.
import * as THREE from "three";
import { livePeople } from "./people.js";

/** gone: m (flat) from the lens inside which a person is left out · cover: …and anyone standing on the line from the lens to
 *  her (within this many m of it, in the lens's half of it) — someone covering her · near: m from her inside which they always stay ·
 *  prop: the same for a registered street prop (lensProp: the arcade cabinet, a notice board, a HELP WANTED board). */
export const LENS_FOLK = { gone: 2.0, near: 1.2, prop: 1.7, cover: 0.55 };
/** Street props that step out of the picture at the lens like a passer-by (never a shop's door or its sign — those
 *  aren't registered). Weakly held: a prop thrown away with its town is gone from here too. */
const PROPS = new Set();
export function lensProp(obj) { if (obj) PROPS.add(typeof WeakRef === "function" ? new WeakRef(obj) : { deref: () => obj }); }
/** Is p on the line from the lens c to her h (flat), in the lens's two thirds of it — standing between them? */
const covers = (c, h, p) => {
    const dx = h.x - c.x, dz = h.z - c.z, L2 = dx * dx + dz * dz; if (L2 < 1) return false;
    const k = ((p.x - c.x) * dx + (p.z - c.z) * dz) / L2; if (k < 0.05 || k > 0.67) return false;
    return Math.hypot(c.x + dx * k - p.x, c.z + dz * k - p.z) < LENS_FOLK.cover;
};
const inScene = o => { let p = o; while (p.parent) p = p.parent; return !!p.isScene; };
const out = (o) => o.traverse(m => { if (m.isMesh || m.isSkinnedMesh || m.isSprite) { HID.push([m, m.layers.mask]); m.layers.mask = 0; } });
const HID = [], _v = new THREE.Vector3();      // [mesh, its layers mask] pairs left out this frame
/** Put back last frame's, then (cam + her given) leave out this frame's. → how many are out.
 *  cast: a scripted shot's people ([{ x, z }]: camera.js › cinematic's opts.cast): they stay, and nobody stands in front of any of them. */
export function lensFolk(cam, her, cast = null) {
    for (const [m, mask] of HID) m.layers.mask = mask;
    HID.length = 0;
    if (!cam || !her) return 0;
    for (const p of livePeople()) {
        const o = p.obj;
        if (!o || !o.visible || !o.parent) continue;
        if (String(o.userData.personKey || "").startsWith("luluPerson")) continue;
        o.getWorldPosition(_v);
        if (Math.hypot(_v.x - her.x, _v.z - her.z) < LENS_FOLK.near) continue;
        if (cast && cast.some(q => Math.hypot(_v.x - q.x, _v.z - q.z) < 0.4)) continue;
        if (Math.hypot(_v.x - cam.x, _v.z - cam.z) > LENS_FOLK.gone && !covers(cam, her, _v) && !(cast && cast.some(q => covers(cam, q, _v)))) continue;
        out(o);
    }
    for (const r of PROPS) {
        const o = r.deref();
        if (!o) { PROPS.delete(r); continue; }
        if (!o.visible || !inScene(o)) continue;
        o.getWorldPosition(_v);
        if (Math.hypot(_v.x - her.x, _v.z - her.z) < LENS_FOLK.near) continue;
        if (Math.hypot(_v.x - cam.x, _v.z - cam.z) > LENS_FOLK.prop && !covers(cam, her, _v)) continue;
        out(o);
    }
    return HID.length;
}
/** Is this person out of the picture this frame? (whoever draws them some other way — features/artblock's bodies — leaves them out too) */
export const lensOut = o => { for (const [m] of HID) if (m.parent === o) return true; return false; };
/** Tests: how many of their meshes are out this frame · the registered props still in the scene. */
export const lensFolkOut = () => HID.length;
export const lensProps = () => [...PROPS].map(r => r.deref()).filter(o => o && o.visible && inScene(o));
