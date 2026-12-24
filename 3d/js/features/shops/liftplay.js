// features/shops/liftplay.js — 🤏 A POCKET INSIDE A SHOP, PLAYED (ci/seenplay): she's at the counter, the thing in front of her, and
// he's looking. He turns away every little while: ✋ then = it's in her pocket; ✋ while he looks = he saw. The first time he turns is
// the shaky one, after that he's half forgotten her (LIFT.play.turn: × the shop's own odds, so waiting is worth something). LEAVE IT = she
// thought better of it. Filmed from his side of the counter (interiors/film.js). lift.js owns the odds, the debt, the cop.
import * as THREE from "three";
import { rumble } from "../../input.js";
import { film } from "../interiors/film.js";
import { tone } from "../interiors/fx.js";
import { LIFT } from "./data.js";

const PL = LIFT.play, any = a => a[Math.floor(Math.random() * a.length)];
// (the pizza shop and the bakery are one room: over his shoulder, her face behind the goods)
const SHOTS = { counter: { pos: [-3.35, 1.95, -3.2], look: [-0.75, 1.1, -1.75], fov: 46, up: { pos: [-3.6, 2.0, -3.25], look: [-1.05, 0.95, -1.85], fov: 54 } } };
const shotFor = rt => (/^shops(Pizza|Bakery)$/.test(rt.def.id || "") ? SHOTS.counter : null);

/** k: the keeper's record in the room. → { how: "took" | "left", turns, saw (her hand went out while he looked), F (off() it) } */
export async function waitTurn(rt, k, slot = null) {
    const F = film(rt), s = shotFor(rt), L = rt.lulu, K = k && k.p.obj, was = k && { face: k.faceLulu, post: k.post, ry: k.home.ry };
    let look = true, st = 0, next = PL.first, turns = 0, how = "left", saw = false, away = 0;
    if (s) F.to(s, { k: 5 });
    // (she steps up to the thing itself)
    if (s && slot && slot.holder) { const v = slot.holder.getWorldPosition(new THREE.Vector3()); await rt.walkTo(v.x, v.z + 0.7, 1.6); if (rt.disposed) return { how: "left", turns, saw, F, restore() { F.off(); } }; rt.faceTo = { x: v.x, z: v.z }; }
    const face = (ry, dt) => { let d = ry - K.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); K.rotation.y += d * Math.min(1, dt * 9); };
    if (k) { k.faceLulu = false; k.post = (p, dt, T, r) => { const o = L.obj.position; if (look) face(Math.atan2(o.x - K.position.x, o.z - K.position.z), dt); else face(away, dt); if (was.post) was.post(p, dt, T, r); }; }
    await rt.runMode({
        tap: true, up: PL.leave, prompt: () => (look ? PL.wait : PL.now),
        update(r, dt, I) {
            st += dt;
            if (st > next) {
                look = !look; st = 0;
                if (look) next = PL.look[0] + Math.random() * (PL.look[1] - PL.look[0]);
                else { turns++; next = PL.away; if (K) { const o = L.obj.position; away = Math.atan2(o.x - K.position.x, o.z - K.position.z) + Math.PI * (Math.random() < 0.5 ? 0.62 : -0.62); if (k.p.act) k.p.act(any(["stir", "wipe", "sniff"]), PL.away); r.bubble(any(PL.busy), K, 1.2); } tone(700, 0.06, "sine", 0.04); }
            }
            if (!L.acting) L.act(look ? "innocent" : "lean", 1.2);
            if (I.back) return true;
            if (I.interact || I.confirm) { how = "took"; saw = look; return true; }
            return false;
        },
    });
    rt.faceTo = null;
    if (k) { k.faceLulu = was.face; k.post = was.post; }
    if (how === "took") { L.act("reach", 0.5); rumble(0.15, 0.2, 60, true); }
    return { how, turns, saw, F, restore() { F.off(); if (K && !rt.disposed) K.rotation.y = was.ry; } };
}
/** × the shop's odds, by how many times she let him turn away. */
export const turnMult = turns => PL.turn[Math.min(PL.turn.length, Math.max(1, turns)) - 1];
/** Out of the door on her own feet. */
export async function dash(rt, F) {
    const d = rt.spots.door || { x: 3.2, z: 3 }, L = rt.lulu.obj.position;
    if (shotFor(rt)) F.to({ pos: [0.2, 2.0, -1.2], look: () => [L.x, 1.0, L.z], fov: 48, up: { pos: [-0.6, 2.2, -1.4], fov: 60 } }, { k: 4 });
    rt.faceTo = null; await rt.walkTo(d.x, d.z - 0.6, 1.4);
}
