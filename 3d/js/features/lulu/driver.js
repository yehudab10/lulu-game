// features/lulu/driver.js — THE NEW LULU AT THE WHEEL (?newlulu=1): the one who walks also drives, in what she has on. The car's model has a little baked Lulu in its seat (carved in four by
// features/banter/rig.js, which gives her all her life: bops, leans, looks, waves, hands on the wheel). The new one sits in the same node, so whoever hides the Driver hides her too; the little
// one's parts are only not drawn, and go on being moved: every frame her back, her head and both hands are read off them. 2 draws where there were 14.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { rigInfo } from "../banter/rig.js";
import { carHands } from "../play/poses.js";
import { freeSkeleton } from "./person.js";
const BAGS = new Set(["mj_tote", "lk_pocketbook"]);          // (what hangs from her hand lies on the other seat while that hand is on the wheel)
const LX = 0.38, NECK = new THREE.Vector3(LX, 1.375, -0.36), SH = { L: new THREE.Vector3(0.19, 0.32, 0.02), R: new THREE.Vector3(-0.19, 0.32, 0.02) }, HAND = { L: new THREE.Vector3(0.13, 0.13, 0.62), R: new THREE.Vector3(-0.13, 0.13, 0.62) };          // (from her hip: banter/rig.js' joints)
const ARM = { L: HAND.L.clone().sub(SH.L), R: HAND.R.clone().sub(SH.R) }, ORANGE = "#FF6D2E";
const D = { p: null, model: null, key: "", t: 0, low: 0, wait: 0, off: new THREE.Vector3() };
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), H = { L: { x: 0, y: 0, z: 0, w: 1, lean: 0, left: true }, R: { x: 0, y: 0, z: 0, w: 1, lean: 0, left: false } };
const style = () => { try { return shared.get().luluHairStyle || "sheitel"; } catch (e) { return "sheitel"; } };
/** a turn in the car's frame, on a bone, from where it is */
const turn = (b, q) => { if (b) b.quaternion.multiply(_r.copy(b.userData.restW).invert().multiply(q).multiply(b.userData.restW)); };
function hideOld(car) {
    car.driver.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) { o.visible = false; } });
    for (const h of car.hairs || []) h.traverse(o => { if (o.isMesh) o.layers.disableAll(); });          // (others switch a hairdo's node on and off: its layers are ours)
}
function leave() { if (D.p) { D.p.obj.removeFromParent(); if (D.p.doll) D.p.doll.free(); freeSkeleton(D.p.obj); } D.p = D.model = null; D.key = ""; }
function seat(car, st) {
    leave(); if (ctx.time < D.wait) return false; D.wait = ctx.time + 1; let p = null; try { p = spawnPerson(st === "sheitel" ? "luluPerson" : "luluPerson_" + st); } catch (e) { /* (that hairdo's model is still on its way: the little one drives, asked again in a second) */ } if (!p || !p.doll) return false;
    D.p = p; D.model = car.model; D.style = st; p.obj.name = "LuluDriver"; p.obj.position.set(0, 0, 0); p.obj.rotation.set(0, 0, 0); car.driver.add(p.obj); p.groundAt = null; hideOld(car);
    p.every = () => (car.driver.visible && !ctx.view ? 1 : 0);          // (she's always near enough to be posed; not drawn = not posed)
    for (let i = 0; i < 2; i++) p.update(0, { sit: true }); p.obj.updateMatrixWorld(true); _m.copy(p.obj.matrixWorld).invert(); D.off.copy(NECK).sub(_v.setFromMatrixPosition(p.bones.Neck ? p.bones.Neck.matrixWorld : p.bones.Head.matrixWorld).applyMatrix4(_m)); D.low = p.low || 0; return true;
}
/** what she has on, her hair's colour, the jumpsuit: twice a second */
function look(car, hands) {
    let hair = "", jail = false; for (const m of car.hairMats || []) hair = "#" + m.color.getHexString(); car.driver.traverse(o => { if (o.userData.lawShirt) jail = true; });
    const o = ctx.clothes ? ctx.clothes.current() : {}, k = JSON.stringify([o, hair, jail, hands && hands.id === "shades"]); if (k === D.key) return; D.key = k; const d = D.p.doll;
    if (hair) d.paint("Hair").color.set(hair); D.p.obj.userData.dress(jail ? {} : hands && hands.id === "shades" ? { ...o, acc: "mw_shades" } : BAGS.has(o.acc) ? { ...o, acc: null } : o); if (jail) { d.look.pal[2] = d.look.pal[3] = ORANGE; d.U.luPal.value[3].set(ORANGE); d.U.luPal.value[4].set(ORANGE); }
}
/** Every frame, right before she is drawn (index.js › handOffAll). */
export function driverTick(dt) {
    const car = ctx.car, R = rigInfo(); if (!car || !car.driver || car.driver.userData.taken || !R.ok || R.rigid || R.model !== car.model) return;          /* (taken: Story Mode has its own Lulu in that seat) */ if (D.model !== car.model) { if (!seat(car, style())) return; } if (ctx.view || !car.driver.visible) return;
    const hands = carHands(); if ((D.t -= dt) <= 0 || (hands && hands.id) !== D.pose) { D.t = 0.5; D.pose = hands && hands.id; const st = style(); if (st !== D.style && !seat(car, st)) return; hideOld(car); look(car, hands); }
    const p = D.p, A = R.mood; p.update(dt, { sit: true }); p.lastOpts = { talk: A.talk > 0, cheer: !!(A.gL && A.gL.kind === "woo") || !!(A.gR && A.gR.kind === "pump"), mood: ctx.state === "wrecked" ? "oops" : A.gL && A.gL.kind === "up" && A.gR ? "wow" : A.gL || hands ? "smile" : "" };
    p.obj.position.copy(D.off); p.obj.position.y += R.body.position.y - 0.92 + (p.low || 0) - D.low;          /* (her neck stays where the car wants it, seated already or still sitting down when it was measured) */ turn(p.bones.Spine, R.body.quaternion); turn(p.bones.Head, _q.copy(R.head.quaternion)); car.driver.updateWorldMatrix(true, true);
    for (const s of ["L", "R"]) {
        const at = hands && hands[s]; if (at) _v.copy(at); else _v.copy(ARM[s]).applyQuaternion(R["arm" + s].quaternion).add(SH[s]).applyQuaternion(R.body.quaternion).add(R.body.position);
        _v.applyMatrix4(car.driver.matrixWorld); const h = H[s]; h.x = _v.x; h.y = _v.y; h.z = _v.z; p.reachOut(h);
    }
    p.snap();
}
export const driverInfo = () => D;
