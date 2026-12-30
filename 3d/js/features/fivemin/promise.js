// features/fivemin/promise.js — 6.2, "FIVE MINUTES" (chapter 6; played by rope.js on ropeset.js, opened by itself with try=five). The road out to the tower is still dry, on its bank of stones; Mirel stands in the headlights with one hand up,
// and beside them, in the water, a hundred cars go round and round. She asks for a promise: ✋ gives it. Whoever says nothing: after WORD.wait seconds she says "Five minutes" for both of them, and goes.
import { ctx } from "../../core/ctx.js";
import { facts } from "./state.js";
import { RING, round } from "./waterpath.js";
import { fade } from "./stage.js";
import * as A from "../../audio.js";
import * as KIT from "./drkit.js";
import * as talk from "./talk.js";
import { kit as K } from "./rope.js";
const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = cl(k); return k * k * (3 - 2 * k); };
/** up: how high the road lies over the water (m) · from: where her car comes from · mirel: where she stands · ring: the middle of it · v: how fast it goes round (rad/s) · wait: so long she waits for the promise */
export const WORD = { up: 0.34, from: 19, mirel: [0.12, -4.9], ring: [-95, -34], v: 0.026, turn: 0.52, wait: 20 };

export const SHOT = {
    coat: { rel: "car", t: [[1.05, 2.15, 5.4], [-0.05, 1.05, -8], 47], w: [[1.5, 1.75, 5.0], [-0.1, 1.25, -8], 34] },
    circle: { rel: "car", t: [[0.95, 1.66, -2.95], [-0.36, 1.38, -4.95], 50], w: [[0.95, 1.60, -2.95], [-0.72, 1.46, -4.95], 32], k: 0.7 },
    told: { rel: "car", t: [[-1.45, 1.78, 1.5], [0.02, 1.10, -4.9], 32], w: [[-1.75, 1.60, 1.3], [0.30, 1.22, -4.9], 26], k: 0.8 },
    lu: { rel: "car", t: [[0.62, 1.66, -2.95], [-0.36, 1.24, 0.1], 33], w: [[0.62, 1.60, -2.95], [-0.20, 1.26, 0.1], 25] },
    button: { rel: "car", t: [[1.0, 1.52, -2.5], [0.12, 1.14, -4.9], 33], w: [[1.0, 1.46, -2.5], [-0.12, 1.24, -4.9], 25], k: 0.7 },
    leaves: { rel: "car", t: [[1.7, 2.7, 1.4], [-0.1, 0.5, -16], 46], w: [[2.3, 2.1, 1.0], [-0.4, 1.3, -16], 34], drift: [0, 0.03, -0.06] },
};
export async function promise(N) {
    const { P } = N, W = N.who, M = W.mirel, m = M.f, D = N.drive = { v: 7.5, z: WORD.from }; N.phase = "five"; N.key = true; N.lt = true; P.level(-WORD.up); P.hump.way.visible = true; P.bus.visible = false; P.at(0, D.z); N.head = 2.1; let spin = -1.9;
    const face = () => K.headOf({ f: P.L }), tower = { x: 0, y: 22, z: -208 };
    N.each = dt => {
        const d = P.me.z; D.v = Math.min(D.v, Math.sqrt(Math.max(0, d) * 2 * 1.9)); if (d < 0.02) D.v = 0; P.at(0, Math.max(0, d - D.v * dt)); P.S.U.uMe.value.set(0, P.me.z, PI, 0); A.updateEngine(D.v, 0, 0, 0, false, true);
        N.head += WORD.v * dt; for (let i = 1; i < P.others.length; i++) { const q = round(N.head, i * RING.gap, P.others[i]); q.x += WORD.ring[0]; q.z += WORD.ring[1]; q.lamp = 1; q.brake = 0.35 + 0.35 * Math.max(0, Math.sin(N.t * 0.7 + i * 1.9)); }
        spin += WORD.turn * dt; N.beamAt = [Math.sin(spin) * 330, 17, -208 - Math.cos(spin) * 330, 13, 1]; N.lightAt = Math.max(5, P.me.z + 5); if (D.timer) D.timer(dt);
    };
    // one hand up, like a policeman. She doesn't step aside
    K.put(M, ...WORD.mirel, 0); m.pose("stop", 0); m.soaked(0.5); M.look = face(); K.cut("coat"); await K.when(() => P.me.z <= 0.05, 9); await K.wait(1.0);
    m.pose("stand", 0.6); M.look = { x: -60, y: 1.0, z: 4 }; M.turn = -1.0; K.cut("circle"); await K.wait(1.3); await K.says("goesround", M); await K.wait(0.25);
    K.cut("lu"); P.L.pose && (N.lookL = K.headOf(M)); await talk.say("thenstopit"); M.look = face(); M.turn = 0.08; K.cut("told"); await K.wait(0.35); await K.says("holdittoo", M); await K.wait(0.35);
    K.cut("lu"); await talk.say("howdoiget"); K.cut("told"); await K.says("sayhello6", M); await K.wait(0.4);
    // the coat, up to the top. Once more she turns round
    K.cut("button"); m.pose("button", 0.4); M.look = null; await K.wait(2.7); m.pose("stand", 0.5); M.look = tower; M.turn = 0.9; await K.wait(1.6); M.look = face(); M.turn = 0.10; await K.wait(0.8); await K.says("whatpromised", M);
    N.asks = 0; N.log.push("asks"); const gave = await K.when(() => N.gave, WORD.wait); N.asks = null; N.log.push(gave ? "gave" : "silent");
    if (gave) { K.cut("lu"); await talk.say("themagain"); K.cut("button"); await K.wait(0.25); await K.says("mgood6", M); await K.wait(0.5); K.cut("lu"); await talk.say("illbesix"); await K.wait(1.5); K.cut("button"); await K.wait(0.7); }
    await K.says("fiveminutes6", M); if (gave) { await K.wait(0.35); K.cut("lu"); await talk.say("okfive"); await K.wait(0.9); } else await K.wait(1.2);
    if (/with|back/.test(facts().came || "")) { K.cut("button"); await winds(N, M); }
    N.log.push("goes"); m.pose("stand", 0.4); M.look = null; void K.walkTo(M, [{ x: -0.5, z: -7.2, y: 0 }, { x: -1.0, z: -60, y: 0 }], 1.75); await K.wait(0.7); K.cut("leaves"); await K.wait(5.2); await fade(1, 1.0); done(N);
}
const done = N => { N.log.push("over"); N.over = true; if (N.empty) N.empty(); };
/** Getz's timer, out of the handbag: as far as it goes, and back in. (It rings when everything's long over) */
async function winds(N, M) {
    const g = KIT.timer(), t0 = N.t, f = M.f, secs = 3.0; g.scale.setScalar(1.35); N.P.scene.add(g); K.own(g); N.log.push("wound"); N.M.play("handbag", { vol: 0.5 }); let said = false;
    M.carry = () => { const t = N.t - t0, up = ease(t / 0.5) * (1 - ease((t - secs + 0.4) / 0.4)), s = Math.sin(M.h), c = Math.cos(M.h), y = 1.02 + N.P.deep * -1, at = (x, h, z) => ({ x: M.x + c * x + s * z, y: h, z: M.z - s * x + c * z }), u = cl((t - 0.6) / 1.6), tw = Math.sin(u * PI * 6) * 0.03, a = at(0.10, y, 0.30), b = at(-0.02 + tw, y + 0.05, 0.36); if (t > 0.6 && !said) { said = true; N.M.play("timer-wind", { vol: 0.6 }); } g.position.copy(at(0.05, y - 0.02, 0.33)); g.rotation.set(-0.5, M.h, 0); g.set(3600 * u * 0.999); g.visible = up > 0.5; f.hand = { ...a, w: up, left: true, g: 0.5 }; f.hand2 = { ...b, w: up, left: false, g: 0.6 }; };
    M.look = g.position; await K.wait(secs); M.carry = null; f.hand = f.hand2 = null; g.visible = false;
}
