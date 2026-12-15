// 👥 PEOPLE AT THE LENS (ci/lookpass item 6): on foot outdoors, a passer-by who walks right past the camera filled the
// screen (City Hall's protesters' heads, a shopper brushing the lens). Anyone (not Lulu, not a friend's Lulu) whose feet
// are within LENS_FOLK.gone m of the free camera — and not standing right beside her — is left out of that frame's
// picture (its meshes' layers off — never `visible`, which a crowd's own pooling owns); back the frame they're clear. Never in a talk shot (core/talkcam.js frames the pair itself),
// never indoors (a room's own camera never calls this). No cost per frame past a distance check per live person.
import * as THREE from "three";
import { livePeople } from "./people.js";

/** gone: m (flat) from the lens inside which a person is left out · near: m from her inside which they always stay. */
export const LENS_FOLK = { gone: 1.3, near: 1.2 };
const HID = [], _v = new THREE.Vector3();      // [mesh, its layers mask] pairs left out this frame
/** Put back last frame's, then (cam + her given) leave out this frame's. → how many are out. */
export function lensFolk(cam, her) {
    for (const [m, mask] of HID) m.layers.mask = mask;
    HID.length = 0;
    if (!cam || !her) return 0;
    for (const p of livePeople()) {
        const o = p.obj;
        if (!o || !o.visible || !o.parent) continue;
        if (String(o.userData.personKey || "").startsWith("luluPerson")) continue;
        o.getWorldPosition(_v);
        if (Math.hypot(_v.x - cam.x, _v.z - cam.z) > LENS_FOLK.gone) continue;
        if (Math.hypot(_v.x - her.x, _v.z - her.z) < LENS_FOLK.near) continue;
        o.traverse(m => { if (m.isMesh || m.isSkinnedMesh) { HID.push([m, m.layers.mask]); m.layers.mask = 0; } });
    }
    return HID.length;
}
/** Tests: how many of their meshes are out this frame. */
export const lensFolkOut = () => HID.length;
