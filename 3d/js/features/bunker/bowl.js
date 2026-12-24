// features/bunker/bowl.js — 🎳 one lane, one ball, no machine. Two presses: the arrow swings (where), then stretches (how hard). The pins fall by the bowling
// alley's own rules (lanes/pins.js). Then somebody has to set them up again, and there's only her.
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { LANE as REAL, PINS, ALL, roll, encodeThrow, lineAt, countOf } from "../lanes/pins.js";
import { Bag, ease, clamp, TAU, PINK } from "./kit.js";
import { SV, pick, saveSoon, fill } from "./state.js";
import { L } from "./data.js";

export function setup(rt, A) {
    const Z = y => A.foul + y * (A.head - A.foul) / REAL.L, geo = rt.own(new THREE.LatheGeometry([[0.001, 0], [0.045, 0], [0.062, 0.1], [0.052, 0.19], [0.026, 0.25], [0.036, 0.31], [0.022, 0.35], [0.001, 0.355]].map(p => new THREE.Vector2(p[0] * 1.15, p[1] * 1.15)), 12)), col = new Float32Array(geo.attributes.position.count * 3); for (let i = 0; i < col.length / 3; i++) { const y = geo.attributes.position.getY(i), r = y > 0.255 && y < 0.32; col.set(r ? [0.8, 0.12, 0.1] : [0.97, 0.94, 0.88], i * 3); } geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = rt.own(new THREE.InstancedMesh(geo, rt.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })), 10)); m.name = "BunkerPins"; m.castShadow = true; m.userData.fadeOk = false; m.frustumCulled = false; rt.add(m); const P = PINS.map(p => ({ x: A.x - p.x, z: Z(REAL.L) + (p.y - REAL.L), y: 0.055, a: 0, up: true, h: null })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), ax = new THREE.Vector3(), V = new THREE.Vector3(), O = new THREE.Vector3(1, 1, 1);
    const draw = i => { const p = P[i], h = p.h, u = h ? ease(p.a) : 0; ax.set(h ? h.dy : 1, 0, h ? h.dx : 0).normalize(); V.set(p.x - (h ? h.dx * h.d * u : 0), p.y + (h ? Math.sin(u * Math.PI) * 0.28 + u * 0.03 : 0), p.z + (h ? h.dy * h.d * u : 0)); m.setMatrixAt(i, M.compose(V, Q.setFromAxisAngle(ax, u * 1.5), p.gone ? O.setScalar(0.0001) : O.setScalar(1))); m.instanceMatrix.needsUpdate = true; }; for (let i = 0; i < 10; i++) draw(i);
    const bb = new Bag(); bb.ball(0.125, PINK, 0, 0, 0, {}, 16); for (const a of [0, 0.5, 1.1]) bb.ball(0.02, "#5A1F3B", Math.sin(a) * 0.05, 0.112, Math.cos(a) * 0.05, {}, 6); const ball = bb.build("BunkerBall", { shadow: true }); ball.traverse(o => { if (o.isMesh) { rt.own(o.geometry); o.userData.fadeOk = false; } }); rt.add(ball); const home = () => { ball.position.set(A.x + 1.25, 0.64, A.foul - 0.35); ball.rotation.set(0, 0, 0); }; home();
    const ab = new Bag(); ab.box(0.07, 0.01, 1.2, "#FFFFFF", 0, 0, 0.6, { m: "glow" }); ab.cone(0.15, 0.3, "#FFFFFF", 0, 0, 1.32, { rx: Math.PI / 2, sz: 0.1 }, 3); const arrow = ab.build("BunkerArrow"); arrow.traverse(o => { if (o.isMesh) rt.own(o.geometry); }); arrow.visible = false; arrow.position.set(A.x, 0.075, A.foul + 0.15); rt.add(arrow);
    const S = rt.data.bowl = { standing: ALL, balls: 0, down: 0, state: "", t: 0, aim: 0, power: 0, r: null, force: null };
    const count = () => 10 - countOf(S.standing);
    function throwIt() {
        S.r = roll(S.standing, S.force || encodeThrow(0, S.aim * 0.034 * 0.92, 5.5 + S.power * 4.5, S.aim * -0.12)); S.state = "roll"; S.t = 0; arrow.visible = false; rt.lulu.act("place", 0.7); rumble(0.15, 0.3, 120); noise(0.9, 0.09, 240); for (const h of S.r.hits) P[h.i].h = h; S.fell = 0;
    }
    /** A frame: two balls, or one good one. */
    function play() {
        rt.lulu.obj.position.set(A.x - 0.3, 0, A.foul - 0.55); rt.lulu.obj.rotation.y = 0; S.balls = 0; S.state = "aim"; S.t = Math.random() * 3; rt.focusAt = null; const eye = new THREE.Vector3(), look = new THREE.Vector3(); let first = true;
        rt.camFn = (r, dt) => { const c = r.set.camera, tall = window.innerHeight > window.innerWidth, y = S.state === "roll" ? Math.min(REAL.L, S.r.D.v * Math.max(0, S.t - 0.35)) : S.state === "done" ? REAL.L : 0, u = clamp(y / REAL.L, 0, 1), k = first ? 1 : 1 - Math.exp(-dt * 4); eye.lerp(new THREE.Vector3(A.x + (tall ? 0.55 : 0.95) * (1 - u), (tall ? 2.25 : 2.1) - u * 0.85, A.foul - (tall ? 3.0 : 2.7) + u * (A.head - A.foul - 0.4)), k); look.lerp(new THREE.Vector3(A.x, 0.55 - u * 0.3, A.foul + 3.6 + u * 3.6), k); first = false; c.position.copy(eye); c.lookAt(look); const f = tall ? 62 : 50; if (Math.abs(c.fov - f) > 0.1) { c.fov = f; c.updateProjectionMatrix(); } return true; };
        return rt.runMode({
            tap: true, up: "WALK OFF", prompt: () => (S.state === "aim" ? "Aim" : S.state === "power" ? "Bowl!" : ""),
            update(r, dt, q) {
                S.t += dt; const L0 = r.lulu.obj.position; L0.set(A.x - 0.3, 0, A.foul - 0.55); r.lulu.obj.rotation.y = 0;
                if (q.back && S.state !== "roll") return true; const go = q.interact || q.confirm;
                if (S.state === "aim") { S.aim = Math.sin(S.t * 1.9); arrow.visible = true; arrow.rotation.y = -S.aim * 0.13; arrow.scale.set(1, 1, 1); ball.position.set(A.x + 0.2, 0.17, A.foul - 0.12); if (go && S.t > 0.1) { S.state = "power"; S.t = 0; tone(640, 0.06, "square", 0.05); } }
                else if (S.state === "power") { S.power = 0.5 - 0.5 * Math.cos(S.t * 3.4); arrow.scale.z = 0.5 + S.power * 1.5; if (go) { tone(420, 0.1, "square", 0.06, 240); throwIt(); } }
                else if (S.state === "roll") {
                    const R = S.r, tt = S.t - 0.35, g = R.gutter; if (tt >= 0) { const y = R.D.v * tt, stop = REAL.L + 1.1; let x; if (g >= 0 && y > g) { x = Math.sign(R.endX) * 0.68; if (!S.guttered) { S.guttered = true; tone(170, 0.5, "triangle", 0.08, 70); } } else x = lineAt(R.D, Math.min(y, REAL.L + 0.4)).x; const yy = Math.min(y, stop); ball.position.set(A.x - x, g >= 0 && y > g ? 0.1 : 0.18, Z(Math.min(yy, REAL.L)) + Math.max(0, yy - REAL.L)); ball.rotation.x += dt * R.D.v * 5; }
                    for (const h of R.hits) { const p = P[h.i]; if (tt < h.t) continue; if (p.a === 0) { S.fell++; tone(880 + Math.random() * 500, 0.06, "square", 0.05, 340); noise(0.06, 0.12, 2400); if (S.fell === 1) rumble(0.4, 0.5, 160); } p.a = Math.min(1, p.a + dt * 2.6); draw(h.i); }
                    if (tt > (REAL.L + 1) / R.D.v + 1.0) { S.balls++; S.guttered = false; S.standing &= ~R.down; const n = count(), strike = S.balls === 1 && !S.standing; if (n > SV.best) { SV.best = n; saveSoon(); } for (const h of R.hits) { P[h.i].gone = true; draw(h.i); } S.state = "said"; S.t = 0; if (strike) { rt.lulu.act("hop"); rt.burst({ x: A.x, y: 1.2, z: A.head - 0.6 }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.05, 0, i * 0.08)); } S.word = strike ? pick(L.strike) : R.gutter >= 0 ? pick(L.gutter) : fill(pick(L.some), { n }); S.over = !S.standing || S.balls > 1; emit("bunker:bowled", { n, strike }); S.beat = S.beat || n > 6; }
                }
                else if (S.state === "said") { if (S.t > 0.9 && S.word) { rt.bubble(S.word, rt.lulu.obj, 2.8); S.word = ""; } if (S.t > (S.over ? 1.2 : 1.7)) { if (S.over) { if (S.beat && rt.data.coax) rt.data.coax("bowl"); S.beat = false; return true; } S.state = "aim"; S.t = 0; } }
                return false;
            },
            stop(r) { r.camFn = null; arrow.visible = false; S.state = ""; home(); },
        });
    }
    /** She walks down there and stands them up, one by one. */
    async function reset() {
        rt.bubble(pick(L.pins), rt.lulu.obj, 2.8); rt.lock = true; const x = A.x + 1.05; try { await rt.walkTo(x, A.foul, 4); await rt.walkTo(x, A.head - 0.7, 6); await rt.walkTo(A.x + 0.4, A.head - 0.65, 2); if (rt.disposed) return; for (let i = 0; i < 10; i++) { const p = P[i]; if (i % 3 === 0) { rt.lulu.act("place"); rt.faceTo = { x: A.x, z: A.head + 0.3 }; } p.h = null; p.a = 0; p.gone = false; draw(i); tone(760 + i * 40, 0.05, "triangle", 0.07); await rt.wait(0.17); if (rt.disposed) return; } S.standing = ALL; S.balls = 0; rt.lulu.act("pat"); await rt.wait(0.5); await rt.walkTo(x, A.head - 0.7, 2); await rt.walkTo(x, A.foul - 0.3, 6); } finally { rt.lock = false; rt.faceTo = null; }
    }
    rt.hot({ id: "bk_bowl", x: A.x + 0.35, z: A.foul - 0.7, r: 1.3, label: () => (S.standing === ALL ? "🎳 Bowl" : "🎳 Set up the pins"), action: () => (S.standing === ALL ? play() : reset()) });
    return null;
}
