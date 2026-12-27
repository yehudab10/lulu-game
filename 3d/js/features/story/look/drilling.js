// THE HANDS THAT DRILL (script/1-egypt.md, 3 "Dust"): his hold the stone, hers have the cap and the bow. The chapter's close-up.
//   const d = await makeDrilling(L, { him, her, at: [x, z], facing });   every frame: d.show(D, dt)   D = the state of features/story/drill.js: s (bow 0…1), w, turn, deep, jerk, off, slipped
//   d.through() the hole is through: the stone with its hole, stick and bow gone · d.out() everybody has their hands back   (him, her: look.person("grandpahand" | "atarahand", { close: true }))
import * as THREE from "three";
import { loadStone } from "./stone.js";
import { loadGround } from "./ground.js";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), UP = v(0, 1, 0);
export const HIS = .40, HERS = .52, TOP = .0215, LONG = .268, SCALE = 1.25, YAW = -.60;          // m: how far he and she sit from it; the stone is 4¼ cm across
export async function makeDrilling(L, { him, her, at = [-1.42, 2.1], facing = Math.PI / 2, ground = true } = {}) {
    const [T, peb, holed, g] = await Promise.all([L.things(), loadStone(L.base + "things/pebble", { soft: L.T.soft, scale: SCALE, top: .02 }), loadStone(L.base + "things/new", { soft: L.T.soft, scale: SCALE, top: .02 }), ground ? loadGround(L, L.base + "ground/earth", { at: [at[0], .034, at[1]], turn: facing, size: { low: 1 / 3, medium: 2 / 3 }[L.tier] || 1 }) : null]);
    const y0 = ground ? .035 : .03, O = v(at[0], y0, at[1]), dir = v(Math.sin(facing), 0, Math.cos(facing)), side = v(Math.cos(facing), 0, -Math.sin(facing)), S = L.scene, st = new THREE.Group(); st.position.copy(O); S.add(st); for (const s of [peb, holed]) { s.mesh.position.y = .0106 * 1; st.add(s.mesh); } holed.mesh.visible = false;
    const mk = n => { const m = T.make(n, him); S.add(m); return m; }, rod = mk("drillstick"), cap = mk("capstone"), bow = mk("bow"), c1 = mk("cord"), c2 = mk("cord"), coil = mk("coil"), hole = mk("hole");
    him.place(O.x - dir.x * HIS, O.z - dir.z * HIS, facing); her.place(O.x + dir.x * HERS, O.z + dir.z * HERS, facing + Math.PI); him.sitOn(.055); him.apart = .75; him.footL = .12; him.footR = .08; her.kneel = 1; her.heave = -.24; him.lean = .42; her.lean = .52; him.rig.first = her.rig.first = true;
    /* the palm goes to a point: what's missing is added, frame by frame */
    const want = {}, aim = (a, s, k) => { const id = k; want[id] = { p: v(), off: v(), now: v() }; return () => { const w = want[id]; a.palm(s, w.now); w.off.addScaledVector(w.now.sub(w.p), -.35); if (w.off.length() > .12) w.off.setLength(.12); return w.now.copy(w.p).add(w.off); }; }; const last = {};
    const A = aim(him, "L", "hl"), B = aim(him, "R", "hr"), C = aim(her, "L", "cap"), E = aim(her, "R", "bow");
    him.arm("L", "reach", { slow: .1, to: A, grip: .30, thumb: .55, elbow: [1, -.2, -.2], q: him.handTurn("L", [-.42, -.30, .86], [-.80, -.30, -.42]) }).arm("R", "reach", { slow: .1, to: B, grip: .30, thumb: .55, elbow: [-1, -.2, -.2], q: him.handTurn("R", [.42, -.30, .86], [.80, -.30, -.42]) });
    her.arm("L", "reach", { slow: .1, to: C, grip: .20, thumb: .30, elbow: [1, .1, -.1], q: her.handTurn("L", [-.35, -.12, .93], [.05, -1, -.05]) }).arm("R", "reach", { slow: .1, to: E, grip: .86, thumb: 1.55, elbow: [-1, .15, -.6], q: her.handTurn("R", [0, -1, 0], [Math.cos(YAW), .02, -Math.sin(YAW)]) });
    let t = 0, off = 0, free = 0, done = false; const gp = v(Math.cos(YAW), 0, -Math.sin(YAW)).applyAxisAngle(UP, facing + Math.PI), bp = v(); const p = v(), q = v(), a = v(), bd = v(), bs = v(), span = (m, from, to) => { m.position.copy(from); q.subVectors(to, from); const l = q.length(); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, q.normalize()); };
    const hold = [.018, 0, .018], d = { hold, him, her, stone: st, rod, bow, O, at: O,
        show(D, dt = 1 / 60) {
            t += dt; const j = D.jerk > 0 ? Math.sin(D.jerk * 26) * D.jerk : 0; off += ((D.off ? .0042 : 0) - off) * Math.min(1, dt * (D.jerk > 0 ? 20 : 3)); const buzz = (D.w || 0) * .0005 * Math.sin(t * 70), top = O.y + TOP * 1.0, tip = top - .017 * clamp(D.deep), hx = off;
            p.copy(O).addScaledVector(side, hx + buzz + j * .012); rod.position.set(p.x, tip, p.z); rod.rotation.set(j * .10, D.turn || 0, j * .16); cap.position.set(p.x, tip + LONG - .009, p.z); cap.rotation.set(0, .4, j * .1);
            const cy = tip + .15, s = clamp(D.s), gz = HERS - .385 + .29 * s;                 // (in her own words: how far in front of her the grip is)
            bd.copy(dir).multiplyScalar(Math.cos(YAW)).addScaledVector(side, -Math.sin(YAW)); bs.copy(side).multiplyScalar(Math.cos(YAW)).addScaledVector(dir, Math.sin(YAW)); a.copy(p).addScaledVector(bd, HERS - gz).addScaledVector(bs, .0076 + j * .02); a.y = cy + .003 * Math.sin(s * 3); bow.position.copy(a); bow.rotation.set(0, facing + Math.PI + YAW, 0);          // (the bow goes past her knee, not through it)
            coil.position.set(p.x, cy, p.z); coil.rotation.y = (D.turn || 0); const e1 = v(0, 0, .064).applyQuaternion(bow.quaternion).add(a), e2 = v(0, 0, .418).applyQuaternion(bow.quaternion).add(a), near = v(p.x, cy - .003, p.z).addScaledVector(bs, .0076), far = v(p.x, cy + .003, p.z).addScaledVector(bs, .0076); span(c1, e1, near); span(c2, far, e2);
            hole.position.set(O.x + side.x * hx, top - .0006, O.z + side.z * hx); hole.scale.setScalar(.35 + .75 * clamp(D.deep * 2.2)); hole.visible = !done && D.deep > .002; if (g) g.dust.value = clamp(D.deep);
            st.rotation.set(j * .06, .10 * Math.sin((D.turn || 0) * .02), j * .08); if (g) g.dark.value.set(O.x, O.y, O.z, 0);
            free += ((done ? 1 : 0) - free) * Math.min(1, dt * 3); want.hl.p.copy(O).addScaledVector(side, .046 + .11 * free).addScaledVector(dir, -.012); want.hl.p.y = O.y + .026 + .10 * free; want.hr.p.copy(O).addScaledVector(side, -.046 - .11 * free).addScaledVector(dir, -.012); want.hr.p.y = O.y + .026 + .10 * free - (j > 0 ? j * .01 : 0); want.cap.p.copy(cap.position); want.cap.p.y += .034 + .016; want.cap.p.addScaledVector(dir, .012); want.bow.p.copy(bp.set(0, hold[0], hold[1]).applyQuaternion(bow.quaternion)).add(a).addScaledVector(gp, -hold[2]).addScaledVector(dir, .24 * free); want.bow.p.y += .05 * free; want.cap.p.addScaledVector(dir, .16 * free); her.arms.R.grip = .86 - .55 * free; her.arms.R.thumb = 1.55 - 1.2 * free;          // (it's through: her hands go back to her, open)
        },
        through() { done = true; peb.mesh.visible = false; holed.mesh.visible = true; for (const m of [rod, cap, bow, c1, c2, coil, hole]) m.visible = false; },
        out() { for (const m of [rod, cap, bow, c1, c2, coil, hole]) m.removeFromParent(); him.arm("both", "hang"); her.arm("both", "hang"); him.lean = her.lean = 0; her.heave = 0; her.kneel = 0; him.sitting = 0; },
        dispose() { d.out(); peb.dispose(); holed.dispose(); g && g.dispose(); st.removeFromParent(); } };
    d.show({ s: .5, w: 0, turn: 0, deep: 0, jerk: 0, off: 0 }, 0); return d;
}
