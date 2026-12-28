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
/** something heavy on both forearms, before the breast: split wood, folded cloth. at: how high the arms are (of 1), out: how far ahead (metres of a grown man). const c = carry(kohen, things.make("logs", kohen)); … c.out() */
export function carry(a, thing, { at = .985, out = .325, lean = -.05 } = {}) {
    const k = a.k, P = v(); a.lean = lean; for (const [s, g] of [["L", 1], ["R", -1]]) a.arm(s, "own", { slow: .8, at: v(g * .165 * k, (at + (g > 0 ? .012 : 0)) * k, (out + .055) * k), grip: .55, thumb: .35, elbow: [g * .55, -1, -.35], q: a.handTurn(s, [-g * .22, .28, .93], [-g * .30, .93, -.22]) });
    const stop = every(a, () => { a.obj.updateMatrixWorld(); const h = (a.hand.L.y + a.hand.R.y) / 2; P.set((a.hand.L.x + a.hand.R.x) / 2, h + .022 * k, (a.hand.L.z + a.hand.R.z) / 2 - .10 * k); thing.position.copy(a.obj.localToWorld(P)); thing.quaternion.copy(a.obj.quaternion); }); if (a.obj.parent && !thing.parent) a.obj.parent.add(thing);
    return { thing, out() { stop(); thing.removeFromParent(); a.lean = 0; a.arm("both", "hang"); } };
}
/** torches thrown and caught again: each hand has half of them and throws them up inside, catches them outside. n = 4 or 8 (n - 2 in the air, one more for the blink in which a hand changes over). const j = juggle(old, things, { n: 8, fire }); … j.out(). fire: fire.js, its flames from first on; lamp: a light of the place (look.lamp) that goes along with them */
export function juggle(a, things, { n = 8, beat = .43, fire = null, first = 0, lamp = null, onCatch } = {}) {
    const k = a.k, per = n / 2, D = .80, G9 = 9.8, H = { L: v(), R: v() }, X = [], P = v(), O = v(), U_ = v(), q = new THREE.Quaternion(), ax = v(), F = v(); let t = 0; for (let i = 0; i < n; i++) { const m = things.make("torch", a); a.obj.parent.add(m); X.push({ m, g: i % 2 ? -1 : 1, s: i % 2 ? "R" : "L", at: Math.floor(i / 2) + (i % 2 ? .5 : 0), was: v(), vel: v(), up: false }); }
    const inn = g => [g * .155 * k, 1.17 * k, .345 * k], outw = g => [g * .335 * k, 1.09 * k, .315 * k], tf = (per - D) * beat, mix = (A, B, u) => A.map((x, i) => x + (B[i] - x) * u);
    /* a hand, u beats after a catch: down with it, across, up; then empty and out again to the next one */
    const hand = (g, u) => { const I = inn(g), C = outw(g); if (u < D) { const w = u / D, e = ease(w), p = mix(C, I, e); p[1] += -.62 * k * w * (1 - w) * (1 - .15 * w); return p; } const w = (u - D) / (1 - D), p = mix(I, C, ease(w)); p[1] += .16 * k * Math.sin(Math.PI * Math.min(1, w * 1.1)) * (1 - w); return p; };
    for (const [s, g] of [["L", 1], ["R", -1]]) a.arm(s, "own", { slow: .5, at: H[s], grip: .6, thumb: .5, elbow: [g * .75, -1, -.35], q: a.handTurn(s, [-g * .12, .22, .97], [-g, .16, .05]) });
    a.lookAt = () => a.obj.localToWorld(F.set(.10 * Math.sin(t * 2.1), (1.2 + tf * tf * 1.0) * k, .95 * k)); a.feel({ content: .5, almostLaughing: .35 });
    const step = dt => {
        t += dt; const T = t / beat; a.obj.updateMatrixWorld(); for (const [s, g, o] of [["L", 1, 0], ["R", -1, .5]]) { const u = ((T - o) % 1 + 1) % 1, p = hand(g, u); H[s].set(p[0] + g * .028 * k, p[1] - .012 * k, p[2] - .085 * k); a.arms[s].grip = u < D * .96 ? .88 : .30; a.arms[s].thumb = u < D * .96 ? .7 : .1; } a.heave = -.012 - .016 * Math.cos(T * TAU_); a.lean = -.03;
        for (let i = 0; i < n; i++) {
            const x = X[i], u = ((T - x.at) % per + per) % per, g = x.g; let spin = 0; if (u < D) { const p = hand(g, u); P.set(p[0], p[1] + .15 * k, p[2]); spin = -.20 + .34 * (u / D); if (x.up) { x.up = false; onCatch && onCatch(x.s, i); } } else { x.up = true; const w = (u - D) / (per - D), s = w * tf, I = inn(g), C = outw(g), p = mix(I, C, w); P.set(p[0], I[1] + .15 * k + ((C[1] - I[1]) / tf + G9 * tf / 2) * s - G9 * s * s / 2, p[2] + .10 * k * Math.sin(Math.PI * w)); spin = .14 - (Math.PI * 2 + .34) * w; }
            a.obj.localToWorld(O.copy(P)); a.obj.getWorldQuaternion(q); x.m.quaternion.setFromAxisAngle(ax.set(1, 0, g * .22).normalize(), spin).premultiply(q); U_.set(0, 1, 0).applyQuaternion(x.m.quaternion); x.m.position.copy(O).addScaledVector(U_, -.15 * k); x.m.scale.setScalar(k);
            if (fire) { O.copy(x.m.position).addScaledVector(U_, .37 * k); if (dt > 0) x.vel.copy(O).sub(x.was).divideScalar(dt); x.was.copy(O); fire.set(first + i, O, x.vel); } }
        if (lamp) { let y = 0, w = 0; for (const x of X) { const d = Math.exp(-Math.max(0, x.m.position.y - a.obj.position.y - 1.2 * k) * 1.3); y += x.m.position.y * d; w += d; } O.set(0, 0, .62 * k); a.obj.localToWorld(O); lamp.p.set(O.x, y / w + .42 * k, O.z); }
    }; step(0); const stop = every(a, step);
    return { torches: X.map(x => x.m), get high() { return 1.17 * k + G9 * tf * tf / 8; }, out() { stop(); a.heave = 0; X.forEach((x, i) => { x.m.removeFromParent(); fire && fire.out(first + i); }); a.arm("both", "hang"); a.lookAt = null; } };
}
/** one torch, held up; now and then he throws it, turns his face after it and has it again. s = which hand */
export function torchHand(a, things, { s = "R", fire = null, first = 0, every: often = 3.2, high = 1.1 } = {}) {
    const k = a.k, g = s === "L" ? 1 : -1, m = things.make("torch", a), at = v(), P = v(), O = v(), U_ = v(), was = v(), vel = v(), q = new THREE.Quaternion(), ax = v(1, 0, 0), tf = Math.sqrt(8 * high * k / 9.8); a.obj.parent.add(m); m.scale.setScalar(k); let t = a.s % often;
    a.arm(s, "own", { slow: .7, at, grip: .85, thumb: .7, elbow: [g * .8, -.9, -.2], q: a.handTurn(s, [-g * .12, .30, .95], [-g, .16, .05]) });
    const step = dt => { t += dt; const u = t % often, w = (u - .30) / tf, fly = w > 0 && w < 1, dip = u < .30 ? -.16 * Math.sin(u / .30 * Math.PI) : w >= 1 && u - .30 - tf < .30 ? -.12 * Math.sin((u - .30 - tf) / .30 * Math.PI) : 0, sw = .03 * Math.sin(t * 2.6); P.set(g * (.30 + sw) * k, (1.42 + dip) * k, .30 * k); at.set(P.x + g * .028 * k, P.y - .012 * k, P.z - .085 * k); a.arms[s].grip = fly ? .25 : .88; let y = P.y + .15 * k, sp = .10 * Math.sin(t * 2.6 + 1); if (fly) { const x = w * tf; y += 9.8 * tf / 2 * x - 4.9 * x * x; sp = -Math.PI * 2 * w; }
        a.obj.updateMatrixWorld(); a.obj.localToWorld(O.set(P.x, y, P.z)); a.obj.getWorldQuaternion(q); m.quaternion.setFromAxisAngle(ax, sp).premultiply(q); U_.set(0, 1, 0).applyQuaternion(m.quaternion); m.position.copy(O).addScaledVector(U_, -.15 * k); if (fire) { O.copy(m.position).addScaledVector(U_, .37 * k); if (dt > 0) vel.copy(O).sub(was).divideScalar(dt); was.copy(O); fire.set(first, O, vel); } }; step(0); const stop = every(a, step);
    return { torch: m, out() { stop(); m.removeFromParent(); fire && fire.out(first); a.arm(s, "hang"); } };
}
const TAU_ = Math.PI * 2;
const both = (a, x, y, z, f, p, o = {}) => { for (const [s, g] of [["L", 1], ["R", -1]]) a.arm(s, "own", { slow: .7, at: v(g * x * a.k, (y + (g > 0 ? .012 : 0)) * a.k, z * a.k), grip: .2, thumb: .2, elbow: [g * .8, -1, -.3], q: a.handTurn(s, [g * f[0], f[1], f[2]], [g * p[0], p[1], p[2]]), ...o }); };
/** leans on a rail: both hands on it. y = its top above their feet, z = how far ahead of them (metres). They look down over it (a.lookAt is yours). → { out } */
export function atRail(a, { y = 1.05, z = .36 } = {}) { const k = a.k; both(a, .20, Math.min(y / k + .035, 1.44), Math.max(.27, z / k - .055), [-.25, -.22, 1], [0, -1, -.1], { grip: .42, thumb: .3 }); a.lean = .12; return { out() { a.arm("both", "hang"); a.lean = 0; } }; }
/** claps, in time: tempo a minute, or c.hit() for each clap you count yourself (then tempo 0). c.on = false: she holds her hands together and listens. → { tempo, on, hit, out } */
export function clap(a, { tempo = 92, on = true, high = 1.16, onClap } = {}) {
    let t = a.s % 1, w = on ? 1 : 0, kick = 0, was = 0; both(a, .035, high, .30, [-.10, .75, .60], [-1, .05, 0]); const H = a.arms, c = { tempo, on, hit() { kick = 1; }, out() { stop(); a.arm("both", "hang"); } };
    const stop = every(a, dt => { t += dt * c.tempo / 60; kick = Math.max(0, kick - dt * 3.4); w += ((c.on ? 1 : 0) - w) * (1 - Math.exp(-dt * 4)); const f = t % 1, open = Math.max(c.tempo ? (f < .14 ? 0 : Math.sin((f - .14) / .86 * Math.PI) ** .8) : 0, kick > .02 && kick < .9 ? Math.sin(kick * Math.PI) : 0) * w; if (c.tempo && was > f && c.on) onClap && onClap(); was = f; const d = .030 + .085 * open + .012 * (1 - w); if (H.L.at) H.L.at.set((d + .006) * a.k, (high + .02 * open + .012) * a.k, .30 * a.k); if (H.R.at) H.R.at.set(-d * a.k, (high - .02 * open) * a.k, .305 * a.k); }); return c;
}
/** both arms up in the air, for joy; they move a little to the beat. (Held the way the sleeves have fallen for real: tops.py › "up". Anywhere between that and the next way they'd crumple) */
export function cheer(a, { tempo = 92 } = {}) {
    let t = a.s % 1; const S = a.sh.map(x => x * .01), l = a.rig.arm.L, u = [.17, .93, .315], f = [-.26, .85, .458], at = [0, 1, 2].map(i => S[i] + u[i] * l.l0 + f[i] * l.l1), k = a.k; for (const [s, g] of [["L", 1], ["R", -1]]) a.arm(s, "own", { slow: .8, at: v(g * at[0], at[1], at[2]), grip: .15, thumb: .15, elbow: [g, .15, -.25], q: a.handTurn(s, [-g * .10, .97, .20], [-g * .55, -.05, .80]) }); a.lean = -.05;
    const stop = every(a, dt => { t += dt * tempo / 60; const b = Math.sin(t * Math.PI); for (const [s, g] of [["L", 1], ["R", -1]]) if (a.arms[s].at) a.arms[s].at.set(g * at[0] + .018 * b * k, at[1] - .012 * k * (1 - Math.abs(b)), at[2] + .010 * b * g * k); a.heave = -.014 * (1 - Math.abs(b)); }); return { out() { stop(); a.lean = a.heave = 0; a.arm("both", "hang"); } };
}
