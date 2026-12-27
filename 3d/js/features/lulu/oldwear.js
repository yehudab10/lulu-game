// features/lulu/oldwear.js — THE NEW CUTS ON THE LULU BEFORE THE NEW ONE (ci/outfits). She has the same skeleton (the new one's was made from hers), so trousers, a short sleeve, a kilt with its leggings… are the very same
// shapes (doll.js), hung on her bones in one mesh of their own: her head, her hair and her hands stay hers, her old blouse, skirt, legs and shoes aren't drawn under them. Only while she wears something with a `cut`
// (clothes/newcuts.js): with today's clothes nothing here runs, nothing is loaded. The stiff five-limb Lulu (?look=0, the cinema) has no bones to hang it on: she wears the colors.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Doll, loadShapes, has } from "./doll.js";
import { lookOf, HAIRS } from "./wardrobe.js";
import { getPicture, pictureNow, hairOf } from "./newlulu.js";
import { clothOf } from "./cloth.js";
import { pieceById } from "../clothes/data.js";
const JOINTS = ["Hips", "Spine", "Chest", "Neck", "Head", "UpperArmL", "ForeArmL", "UpperArmR", "ForeArmR", "ThighL", "ShinL", "FootL", "ThighR", "ShinR", "FootR", "SkF1", "SkF2", "SkB1", "SkB2", "HangL", "HangR"], EXTRA = JOINTS.slice(15), UNDER = /^(Top|Bottom|Tights|Shoes)$/, SHIFTED = new WeakMap();
export const hasCut = o => Object.keys(o || {}).some(k => { const p = pieceById(o[k]); return !!(p && p.cut); });
/** her head is a little smaller and lower than the new one's: what sits on it comes along */
function headed(geo) {
    let g = SHIFTED.get(geo); if (g) return g; const P = geo.attributes.position, J = geo.attributes.skinIndex, W = geo.attributes.skinWeight, a = P.array.slice(); let any = false;
    for (let i = 0; i < P.count; i++) { let h = 0; for (let e = 0; e < 4; e++) if (J.getComponent(i, e) === 4) h += W.getComponent(i, e); if (h > 0.5) { any = true; a[i * 3] /= 1.05; a[i * 3 + 1] = 1.562 + (a[i * 3 + 1] - 1.594) / 1.1; a[i * 3 + 2] /= 1.08; } }
    if (any) { g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setIndex(geo.index); g.boundingSphere = geo.boundingSphere; geo.addEventListener("dispose", () => g.dispose()); } else g = geo;
    SHIFTED.set(geo, g); return g;
}
function show(obj, bare) { obj.traverse(m => { if (m.isMesh && !m.userData.cuts && (m.userData.outfit || UNDER.test((m.userData.clBase || m.material).name || ""))) m.visible = bare; }); }
function make(obj) {
    let skin = null; const B = {}; obj.traverse(o => { if (o.isSkinnedMesh && !skin && o.name !== "LookShadow") skin = o; if (o.isBone) B[o.name] = o; }); if (!skin || !B.Hips || !B.ThighL) return null;
    for (const n of EXTRA) if (!B[n]) { const b = new THREE.Object3D(); b.name = n; B.Hips.add(b); b.updateMatrixWorld(true); B[n] = b; }
    const S = skin.skeleton, inv = n => S.boneInverses[S.bones.indexOf(B[EXTRA.includes(n) ? "Hips" : n])].clone(), sk = new THREE.Skeleton(JOINTS.map(n => B[n]), JOINTS.map(inv)), m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
    m.name = "NewCuts"; m.userData.cuts = true; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.bind(sk, new THREE.Matrix4()); (skin.parent || obj).add(m);
    const low = !!(ctx.gfx && ctx.gfx.tier === "low"), d = new Doll(m, pictureNow(), low); d.level = low ? 2 : 1; d.face(-1, -1); d.own(headed); obj.userData.cutCloth = clothOf(obj, sk); return { m, d };
}
/** Put them on (or off, when nothing she wears has a cut). Until the shapes are here she keeps the colors she has. */
export function wearCuts(obj, o) {
    if (obj.userData.doll) return; const U = obj.userData, want = (U.cutWant = (U.cutWant | 0) + 1);
    if (!hasCut(o)) { if (U.cuts) { U.cuts.m.visible = false; show(obj, true); U.cutCloth = null; } return; }
    const hair = hairOf(U.personKey || ""), l = lookOf(o, { hair }), parts = l.parts.filter(([s]) => s !== "head" && s !== HAIRS[hair] && !/^(jw|job):/.test(s)), names = parts.map(p => p[0]), level = ctx.gfx && ctx.gfx.tier === "low" ? 2 : 1;
    const go = () => {
        if (U.cutWant !== want) return; if (!U.cuts) U.cuts = make(obj); const C = U.cuts; if (!C) return; U.cutCloth = U.cutCloth || clothOf(obj, C.m.skeleton);
        U.hem = l.hem; U.trousers = l.trousers; U.knee = l.hem > 0.4 ? l.knee : 0; U.carries = l.carries; C.d.wear({ ...l, parts }); C.m.visible = true; show(obj, false);
    };
    if (pictureNow() && names.every(s => has(s, level))) go(); else Promise.all([getPicture(), loadShapes(names, level)]).then(go).catch(e => console.warn("[lulu] new cuts", e));
}
