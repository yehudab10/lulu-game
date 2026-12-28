// WHAT PEOPLE DO WITH EACH OTHER, small acts made of the moves in moves.js. Each gives back a promise or a way to stop; none of them talks.
//   await away(oro, 1.4);  faceInHands(oro, luna);  const h = hand(oro, "L", luna);  … h.out();  await pullUp(oro, vellida);  const s = spin(oro, spindle);  … s.out();
import * as THREE from "three";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** something of its own every frame, beside whatever else that person's onUpdate does */
function every(a, fn) { const was = a.onUpdate, f = dt => { if (was) was.call(a, dt); if (!f.off) fn(dt); }; a.onUpdate = f; return () => { f.off = true; if (a.onUpdate === f) a.onUpdate = was; }; }
const wait = (a, s, fn) => new Promise(r => { let t = 0; const stop = every(a, dt => { t += dt; if (fn) fn(Math.min(1, t / s), dt); if (t >= s) { stop(); r(); } }); });
/** looks away before the answer: to the side and down, the eyes first; then back to whoever it was */
export async function away(a, secs = 1.2, { side = 0, down = .5 } = {}) { const g = side || (Math.sin(a.t * 7.3) > 0 ? 1 : -1); a.aside = { x: g * .62, y: -down, w: 0, to: 1 }; await wait(a, secs); if (a.aside) a.aside.to = 0; }
/** where the cheek of somebody is; g: +1 her left one */
const cheek = (who, g, out, back = 0) => { const H = who.rig.B.head, k = who.k; return H.localToWorld(out.set(g * (.074 + back) * k, .028 * k, (.045 - back * .4) * k)); };
/** takes somebody's face in both hands (they stand close, face to face; the taller one kneels or bends by herself) */
export function faceInHands(a, who, { grip = .10 } = {}) {
    const P = v(), d = v(), one = s => { const g = s === "L" ? -1 : 1;                                     // face to face, my left hand is at their right cheek
        a.arm(s, "reach", { slow: 1.0, grip, thumb: .1, elbow: [s === "L" ? .8 : -.8, -.9, -.1], q: a.handTurn(s, [s === "L" ? .10 : -.10, .82, .56], [s === "L" ? -1 : 1, .10, .12]), to: () => { cheek(who, g, P, .018); a.obj.getWorldPosition(d); d.y = P.y; d.sub(P).normalize(); return P.addScaledVector(d, .062 * a.k).add(_y.set(0, -.066 * a.k, 0)); } }); };
    one("L"); one("R"); a.lookAt = who; who.lookAt = a; return { out() { a.arm("both", "hang"); } };
}
const _y = v();
/** hand in hand: side by side, standing or walking. The child's arm goes up as far as it has to; both follow the point between them */
export function hand(a, s, who) {
    const o = s === "L" ? "R" : "L", M = v(), A = v(), B = v(), at = () => { a.rig.B["arm" + s].getWorldPosition(A); who.rig.B["arm" + o].getWorldPosition(B); M.addVectors(A, B).multiplyScalar(.5); const low = Math.min(A.y - .50 * a.k, B.y + .02 * who.k), hi = B.y - .50 * who.k; M.y = Math.max(low - .06, hi); return M; }, sg = s === "L" ? 1 : -1;
    a.arm(s, "reach", { slow: .7, grip: .62, thumb: .55, elbow: [.4 * sg, -.3, -1], to: () => at().clone().add(_y.set(0, .075 * a.k, 0)), q: a.handTurn(s, [.25 * sg, -1, .12], [0, 0, -1]) }); who.arm(o, "reach", { slow: .7, grip: .55, thumb: .4, elbow: [-.4 * sg, -.2, -1], to: () => at().clone().add(_y.set(-Math.cos(who.obj.rotation.y) * sg * .012, -.070 * who.k, Math.sin(who.obj.rotation.y) * sg * .012)), q: who.handTurn(o, [.2 * sg, 1, .15], [0, 0, 1]) });
    return { out() { a.arm(s, "hang"); who.arm(o, "hang"); } };
}
/** pulls somebody up who sits: takes both hands, leans back, it doesn't work the first time */
export async function pullUp(a, who, { tries = 2 } = {}) {
    const mid = (g, out) => { a.obj.getWorldPosition(out); const w = who.obj.getWorldPosition(_y); out.lerp(w, .5); const dx = w.x - a.obj.position.x, dz = w.z - a.obj.position.z, d = Math.hypot(dx, dz) || 1; out.x += dz / d * g * .10; out.z -= dx / d * g * .10; out.y = who.palmH ?? .82; return out; }, P = v();
    who.palmH = .82; for (const [s, g] of [["L", 1], ["R", -1]]) { a.arm(s, "reach", { slow: .8, grip: .6, thumb: .5, to: () => mid(g, P), elbow: [g * .8, -.6, -.3] }); const o = s === "L" ? "R" : "L"; who.arm(o, "reach", { slow: .8, grip: .6, thumb: .5, to: () => { mid(g, P); return P.add(_y.set(0, -.03, 0)); }, elbow: [-g * .8, -.6, -.3] }); }
    a.lookAt = who; who.lookAt = a; a.lean = .22; await wait(a, .9);
    for (let i = 0; i < tries; i++) { const last = i === tries - 1; await wait(a, last ? 1.5 : .8, f => { const p = last ? ease(f) : Math.sin(f * Math.PI) * .45; a.lean = .22 - .46 * p; who.lean = .34 * Math.sin(Math.min(1, f * (last ? .8 : 1)) * Math.PI) + (last ? .10 * f : 0); who.palmH = .82 + (last ? .16 : .05) * p; if (last && f > .28 && who.sitting) who.sitting = 0; else if (!last) who.heave = p * .05; }); if (!last) { a.lean = .16; who.heave = 0; await wait(a, .5); } }
    a.lean = .04; who.lean = .06; await wait(a, .7); a.arm("both", "hang"); who.arm("both", "hang"); a.lean = who.lean = 0;
}
/** spins wool: one hand up with the thread, the other gives the spindle a twist and lets it hang and turn. things: the spindle (look.things().make("spindle", her)) */
export function spin(a, spindle, scene = a.obj.parent) {
    const k = a.k, up = v(.10 * k, 1.20 * k, .30 * k), dn = v(-.05 * k, .94 * k, .31 * k); let t = 0, w = 0, ang = 0, drop = .10; a.arm("L", "own", { at: up.clone(), grip: .52, thumb: .72, slow: .8, elbow: [1, -.7, -.2] }).arm("R", "own", { at: dn.clone(), grip: .45, thumb: .7, slow: .8, elbow: [-1, -.6, -.2] });
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3)), line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#8f7f66" })), A = v(), B = v(); line.frustumCulled = false; line.userData.noShadow = true; scene.add(line, spindle);
    const stop = every(a, dt => { t += dt; const c = t % 5.2, tw = c < .55 ? Math.sin(c / .55 * Math.PI) : 0; if (c < .55) w += dt * 34; w *= 1 - dt * .28; ang += w * dt; drop = .10 + .24 * ease((c - .3) / 3.6) * (1 - ease((c - 4.4) / .75)); const L = a.arms.L.at, R = a.arms.R.at; if (!L || !R) return; L.set(up.x + .02 * k * Math.sin(t * .9), up.y + .05 * k * ease((c - .3) / 3.6) * (1 - ease((c - 4.4) / .7)), up.z); const near = 1 - ease((c - .55) / .5) + ease((c - 4.5) / .6);
        R.set(dn.x - .05 * k * (1 - near), dn.y + .02 * k * tw - .02 * k * (1 - near), dn.z - .02 * k * (1 - near)); a.arms.R.grip = .30 + .25 * near + .15 * tw; a.arms.R.thumb = .35 + .4 * near; a.palm("L", A); const sway = (1 - near) * .010 * Math.sin(t * 2.3); B.copy(A).add(_y.set(sway, -drop - .12, sway * .6)); spindle.position.copy(B); spindle.rotation.set(sway * 2, ang, 0); const p = g.attributes.position; p.setXYZ(0, A.x, A.y, A.z); p.setXYZ(1, B.x, B.y + .11, B.z); p.needsUpdate = true; });
    return { get speed() { return w; }, out() { stop(); line.removeFromParent(); g.dispose(); line.material.dispose(); spindle.removeFromParent(); a.arm("both", "hang"); } };
}
/** a baby in both arms, its head in the bend of one of them (s). Rocks a little by itself. const c = cradle(atara, baby); … c.out() leaves it where it is */
export function cradle(a, baby, s = "L", { rock = 1 } = {}) {
    const g = s === "L" ? 1 : -1, o = s === "L" ? "R" : "L", k = a.k, q1 = new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), -g * Math.PI / 2 * .90), q2 = new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), -1.05), q = q2.multiply(q1), P = v(); let t = 0;
    a.arm(s, "own", { slow: .8, at: v(-.05 * g, .955, .30), grip: .28, thumb: .2, elbow: [g * .9, -.8, -.1], q: a.handTurn(s, [-g, .02, .10], [0, .85, -.50]) }).arm(o, "own", { slow: .8, at: v(-.10 * g, 1.035, .375), grip: .22, thumb: .15, elbow: [-g * .8, -.6, -.1], q: a.handTurn(o, [g * .9, .10, -.10], [0, -.25, -1]) });
    const stop = every(a, dt => { t += dt; const w = rock * Math.sin(t * 1.5); a.obj.updateMatrixWorld(); P.set(g * (-.335 + .010 * w) * k, (1.045 + .006 * Math.sin(t * 3)) * k, .225 * k); a.obj.localToWorld(P); baby.obj.position.copy(P); baby.obj.quaternion.copy(a.obj.quaternion).multiply(q); });
    return { out() { stop(); a.arm("both", "hang"); } };
}
/** a one-year-old on somebody's arm (s): he sits on the forearm against the chest and looks where they look, or at what he likes. const c = onArm(father, yose1); … c.out() leaves him where he is */
export function onArm(a, baby, s = "L") {
    const g = s === "L" ? 1 : -1, k = a.k, P = v(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(.04, -g * .55, -g * .06)); let t = 0; baby.little("held"); baby.led = true;
    a.arm(s, "own", { slow: .8, at: v(g * .02 * k, 1.00 * k, .40 * k), grip: .30, thumb: .15, elbow: [g * .9, -1, -.1], q: a.handTurn(s, [-g, .12, -.10], [0, .25, -1]) });
    const stop = every(a, dt => { t += dt; a.obj.updateMatrixWorld(); P.set(g * (.150 + .004 * Math.sin(t * 1.1)) * k, (.975 + .004 * Math.sin(t * 1.55)) * k, .195 * k); a.obj.localToWorld(P); baby.obj.position.copy(P); baby.obj.quaternion.copy(a.obj.quaternion).multiply(q); });
    return { out() { stop(); a.arm(s, "hang"); } };
}
/** she takes hold of the neck of her dress with both hands and tears it, a hand's breadth (person.js › tear). It has three times: the hands go up (.9 s), they hold on (hold), the cloth gives (.7 s). await rend(mama, { onRip: () => sound }).done; the tear stays, the hands go down by themselves */
export function rend(a, { hold = .7, long = .085, side = 0, onRip } = {}) {
    const k = a.k, p = a.p.tear(0, { long, side }), n = p.neckAt || { y: 1.32 * k, z: 0 }, H = {}; let t = 0, ripped = false, end; const done = new Promise(r => { end = r; }), z = a.p.meta.J.neck[2] * .01 + .135 * k;
    for (const [s, g] of [["L", 1], ["R", -1]]) { H[s] = v(side + g * .046 * k, n.y - .115 * k, z); a.arm(s, "own", { slow: .85, at: H[s], grip: .92, thumb: .85, elbow: [g * .9, -1, .15], q: a.handTurn(s, [-g * .45, .85, -.15], [-g * .25, -.15, -1]) }); }
    const stop = every(a, dt => { t += dt; const u = Math.min(1, Math.max(0, (t - .9 - hold) / .7)), e = u * u * (3 - 2 * u); if (u > 0 && !ripped) { ripped = true; onRip && onRip(); } a.p.tear(e, { long, side });
        for (const [s, g] of [["L", 1], ["R", -1]]) H[s].set(side + g * (.046 + .050 * e) * k, n.y - (.115 + .022 * e) * k, z + .012 * e * k); for (const s of ["L", "R"]) a.arms[s].at && a.arms[s].at.copy(H[s]);
        if (t > .9 + hold + 1.5) { stop(); a.arm("both", "hang"); end(); } });
    return { done };
}
/** up a ladder (or down: speed < 0) with one hand, the other arm round a jug on the shoulder. base: where the ladder's foot stands (between its rails), yaw: the way he looks when he climbs, lean: how far the ladder leans (radians from upright), rung: metres from rung to rung, wide: between the rails.
 *  const c = climb(elazar, { base: [0, 0, 0], yaw: 0, jug: things.make("oiljug", elazar), to: 14 }); c.onStep = rung => sound; await c.done; … c.speed = 0 stops him where he is; c.out() gives him his legs back */
export function climb(a, { base = [0, 0, 0], yaw = 0, lean = .24, rung = .30, wide = .44, from = 0, to = 12, speed = 1.05, carry = "L", jug = null } = {}) {
    const k = a.k, B = v(...base), g = carry === "L" ? 1 : -1, free = g > 0 ? "R" : "L", d = .335 * k, up = v(Math.sin(yaw) * Math.sin(lean), Math.cos(lean), Math.cos(yaw) * Math.sin(lean)), back = v(-Math.sin(yaw) * Math.cos(lean), Math.sin(lean), -Math.cos(yaw) * Math.cos(lean)), J = a.p.meta.J, sx = J.arm[0] * .01, sy = J.arm[1] * .01, G = v(), W = v(); let q = from, end, h = 0, last = Math.floor(from), over = false;
    const done = new Promise(r => { end = r; }), frac = x => x - Math.floor(x), body = x => { const f = frac(x); return Math.floor(x) + (f < .55 ? .22 * ease(f / .55) : .22 + .78 * ease((f - .55) / .45)); }; a.obj.rotation.order = "YXZ"; a.led = true; a.target = null; a.lean = .06;
    /* a foot stands on every second rung; while the other leg pushes it goes two up, round the rung between */
    const foot = (x, off) => { const u = (x - off) / 2, c = Math.floor(u), f = u - c, w = f < .30 ? ease(f / .30) : 1; return { at: 2 * c + off + 2 * w, air: f < .30 ? Math.sin(f / .30 * Math.PI) : 0 }; };
    a.footing = S => {
        const b = body(q); for (const [s, sg, off] of [["L", 1, 0], ["R", -1, 1]]) { const f = foot(Math.max(0, q), off), y = Math.max(f.at, 0) * rung - b * rung, on = f.at > .02 ? 1 : 0; S.foot[s].set(sg * (.078 + .012 * f.air) * k, y - .030 * on + .03 * f.air, on * (d - .040 * k) - .075 * f.air * k); S.footR[s].set(-lean * .7 + .30 * f.air + (y < .1 ? .16 * (1 - y / .1) : 0), sg * .16, 0); S.knee[s].set(sg * -.06, .10, 1); }
        S.thick = 1.05; return .62; };
    a.arm(carry, "own", { slow: .8, at: v(g * (sx + .150 * k), sy + .235 * k, .105 * k), grip: .42, thumb: .3, elbow: [g * .9, -.35, .75], q: a.handTurn(carry, [-g * .30, .80, .25], [-g * .92, -.25, -.25]) });
    a.arm(free, "own", { slow: .4, at: G, grip: .86, thumb: .8, elbow: [-g * .85, -.8, -.25], q: a.handTurn(free, [g * .42, .42, .80], [g * .85, -.12, .35]) });
    if (jug) { const c = a.rig.B.chest, o = c.userData.at; c.add(jug); jug.position.set(g * (sx + .070 * k) - o.x, sy + .245 * k - o.y, -.015 * k - o.z); jug.rotation.set(-.06, g * .5, g * .10); }
    const place = () => { a.obj.position.copy(B).addScaledVector(up, body(q) * rung + .012).addScaledVector(back, d); a.obj.rotation.set(lean, yaw, 0);
        /* the free hand slides from hold to hold on the rail: it lets go only while both feet stand */ const u = q / 2 + .02, c = Math.floor(u * 2), f = u * 2 - c, w = f < .80 ? 0 : ease((f - .80) / .20), hold = (c + w) * rung + 1.16 * k + .10; G.set(-g * (wide / 2 + .030), Math.max(.85 * k, hold - body(q) * rung), d - .085 - .045 * Math.sin(w * Math.PI)); a.wtT = Math.floor(q) % 2 ? -1 : 1; a.wtNext = 9; };
    const c = { speed, done, jug, get at() { return q; }, set at(x) { q = x; last = Math.floor(x); place(); }, onStep: null, out() { stop(); a.footing = null; a.rig.S.thick = 0; a.led = false; a.lean = 0; a.obj.rotation.order = "XYZ"; a.obj.rotation.set(0, yaw, 0); a.arm("both", "hang"); if (jug) jug.removeFromParent(); } };
    const stop = every(a, dt => { h += dt; const f = frac(q), sp = c.speed * (.72 + .5 * Math.sin(f * Math.PI)); if (sp) { q += sp * dt; if (Math.floor(q) !== last) { last = Math.floor(q); c.onStep && c.onStep(last); } if (!over && (c.speed > 0 ? q >= to : q <= from)) { q = c.speed > 0 ? to : from; c.speed = 0; over = true; end(); } } place(); }); place(); a.rig.first = true; return c;
}
