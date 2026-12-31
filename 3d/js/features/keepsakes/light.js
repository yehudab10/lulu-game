// features/keepsakes/light.js — THE LIGHTHOUSE, AND WHAT PEOPLE SAY AND WRITE SINCE THEN (fetched only for whoever has something to remember: index.js)
//   the light    it burns as ever, or it doesn't and one little window does. Either way: the horn's hello (hello.js) within sight of it, and it says it back, long, short, short
//   the board    before it, its last line
//   the words    a text, a judge, a lawyer, a line of Lulu's: SWAPS, put into the game's own lists while they hold for her, and out again when they don't. Nobody else on the road sees any of it
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { SIGNS, LINES, MARKS } from "../landmarks/data.js";
import { frame } from "../landmarks/build.js";
import { LIGHT_Y } from "../landmarks/quiet.js";
import { BUBBE } from "../town/towns/midwood-lines.js";
import { ROOMS } from "../places/roadrooms.js";
import { CHARGE_DEFENSE } from "../law/data.js";
import { AUD, UNEX } from "../feds/data.js";
import { onHello } from "./hello.js";
import { input } from "../../input.js";

// ── the words ──
const board = SIGNS.find(q => q[0] === "lighthouse")[3], court = "Your Honor, coins float over the highway in rows of eight. Everybody has seen it. Nobody talks about it.", since = "Your Honor, coins float over the highway in rows of eight. Everybody knows who. Nobody's testifying.";
/** [the list (or where to find it), what it says to everybody, what it says to her ("" : nothing)] */
const SWAPS = [
    [() => board, "it's on. we checked.", { lulu: "it's on. somebody went.", them: "it's off. we went." }],
    [() => LINES.lighthouse, "Somebody has to change that bulb. Not me.", ""],
    [() => BUBBE.lines, "Don't park on Ocean Parkway, they'll tow you to Lakewood.", "I'm wearing one earring. If anybody asks, ask them to ask me."],
    [() => Object.values(ROOMS).flatMap(r => r.hots || []).filter(h => h.id === "judge").map(h => h.lines).find(Array.isArray), "This used to be a real courthouse. Then the road became a loop and we got a trailer. I love the trailer.", "This used to be a real courthouse. Then the road became a loop. I stamped it. I love the trailer. I don't love the stamp."],
];
const put = SWAPS.map(() => null);
function words(how) {
    SWAPS.forEach(([list, old, now], i) => {
        const l = list(), p = put[i], want = how ? (typeof now === "object" ? now[how] : now) : null; if (!l || (p ? p.text : null) === want) return;
        if (p) { if (p.text) { const k = l.indexOf(p.text); if (k >= 0) l[k] = old; } else l.splice(Math.min(p.at, l.length), 0, old); put[i] = null; } if (want == null) return; const at = l.indexOf(old); if (at < 0) return; if (want) l[at] = want; else l.splice(at, 1); put[i] = { at, text: want };
    });
    const [a, b] = how ? [court, since] : [since, court]; if (AUD.court.defense === a) AUD.court.defense = b; for (const c of CHARGE_DEFENSE) if (c.key === UNEX && c.arg === a) c.arg = b;
}

// ── the light ──
const MARK = MARKS.find(m => m.id === "lighthouse"), NEAR = 460, WAIT = 0.9, SAYS = [[0, 1.15], [1.55, 1.87], [2.27, 2.59]], DONE = 3.4;
/** The three windows up the tower as landmarks/quiet.js builds them [height, a turn of it]; the one that stays lit: the top one, the signs by the road stand before the others */
const WINDOWS = [[7, 0.4], [13, 0.1], [19, 0.6]], LIT = 2;
const D = { how: "", L: null, g: null, t: -1, says: 0, on: null, held: -1 };
const glow = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,246,214,1)"); r.addColorStop(0.18, "rgba(255,233,170,.75)"); r.addColorStop(0.5, "rgba(255,214,130,.18)"); r.addColorStop(1, "rgba(255,200,110,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
function make(L) {
    const F = frame(ctx.world.highway), s = L.base + MARK.at, [x, , z] = F.P(s, MARK.d), g = new THREE.Group(), a0 = Math.atan2(F.P(s - 40, 0)[2] - z, F.P(s - 40, 0)[0] - x), off = D.off || (D.off = new THREE.MeshStandardMaterial({ color: "#2b333d", roughness: 0.35 })), own = []; g.name = "KeepLight"; g.position.set(x, 0, z);
    const mesh = geo => { const m = new THREE.Mesh(geo, off); own.push(geo); g.add(m); return m; }, lamp = mesh(new THREE.IcosahedronGeometry(1, 1)); lamp.scale.set(1.12, 1.45, 1.12); lamp.position.y = LIGHT_Y;
    const panes = WINDOWS.map(([y, q]) => { const a = a0 + q * 0.4, r = 3.3 - (y - 1.2) / 2.85 * 0.16, m = mesh(new THREE.BoxGeometry(0.26, 1.26, 0.86)); m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.y = -a; return m; });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: D.map || (D.map = glow()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })), p = panes[LIT].position; if (D.how === "them") { halo.position.set(p.x * 1.2, p.y, p.z * 1.2); } else { halo.position.y = LIGHT_Y; halo.scale.setScalar(15); } g.add(halo);
    const beam = new THREE.Mesh(L.beam.geometry, L.beam.material.clone()); beam.visible = false; L.lamp.add(beam); ctx.scene.add(g); D.L = L; D.g = { g, lamp, panes, halo, beam, how: D.how, own };
}
function drop() { const q = D.g; if (!q) return; q.g.removeFromParent(); q.beam.removeFromParent(); q.beam.material.dispose(); q.halo.material.dispose(); for (const g of q.own) g.dispose(); if (D.L.beam) D.L.beam.layers.set(0); D.g = D.L = null; D.t = D.held = -1; }
export function look(how) {
    D.how = how; words(how); const M = ctx.landmarks, L = how && M && M.on ? M.debug.LIVE.get("lighthouse") : null; if (D.g && (D.L !== L || D.g.how !== how)) drop(); if (L && L.beam && L.lamp && !D.g) make(L);
}
const mine = () => { const L = D.L, c = ctx.car; if (!L || !D.g || !c) return false; const p = D.g.g.position; return Math.hypot(c.pos.x - p.x, c.pos.z - p.z) < NEAR; };
const hear = () => { if (D.how && D.t < 0 && D.held < 0 && mine()) { D.held = 0; D.says++; } };
onHello(hear);
/** On a phone held upright the tower stands beside the picture all the way there. Lulu turns her head to it, always. The picture: the car stands: it looks over, as far as it takes. She drives: it only leans, slowly and a little (LEAN),
 *  never while there's a hand on the wheel, and a touch on it ends that for this answer; the answer waits a moment (HOLD) until it can be seen. The car's own camera places the lens anew every frame, this comes after it */
const HOLD = 9, LEAN = 0.16, LOOK = 0.8, HAND = 0.06, TURN = { base: new THREE.Quaternion(), set: new THREE.Quaternion(), on: false, a: 0, need: 0, can: true, off: false }, UP = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _p = new THREE.Vector3();
function lookOver(dt, want) {
    const c = ctx.camera, T = TURN; if (T.on && c.quaternion.equals(T.set)) c.quaternion.copy(T.base); T.on = false; T.need = 0; T.can = true; if (!want) T.off = false; if (!D.g || ctx.state !== "playing") { T.a = 0; return; }
    const half = Math.tan(c.fov * Math.PI / 360) * c.aspect, p = D.g.g.position, goes = Math.abs(ctx.car.speed) >= 2, hand = goes && Math.abs(input.steer || 0) > HAND; c.updateMatrixWorld(); c.worldToLocal(_p.set(p.x, LIGHT_Y, p.z)); const a = Math.atan2(_p.x, -_p.z), A = Math.abs(a), most = goes ? LEAN : LOOK;
    T.need = A < Math.atan(half * 0.9) ? 0 : A - Math.atan(half * (goes ? 0.88 : 0.7)); T.can = !T.need || T.need <= most && !hand; if (want && hand) T.off = true;
    const to = want && !(goes && T.off) && (T.can || T.a) ? Math.sign(a) * Math.min(T.need, most) : 0; T.a += (to - T.a) * (1 - Math.exp(-dt * (goes && Math.abs(to) > Math.abs(T.a) ? 2 : 4))); if (!to && Math.abs(T.a) < 0.002) T.a = 0; if (!T.a) return;
    T.base.copy(c.quaternion); c.quaternion.premultiply(_q.setFromAxisAngle(UP, -T.a)); c.updateMatrixWorld(); T.set.copy(c.quaternion); T.on = true;
}
export function tick(dt) {
    const q = D.g; if (!q) { if (TURN.on || TURN.a) lookOver(dt, false); return; } if (D.held >= 0 && !ctx.paused && ((D.held += dt) > HOLD || TURN.can)) { D.held = -1; D.t = 0; if (ctx.banter && ctx.banter.lookAt) ctx.banter.lookAt({ x: q.g.position.x, z: q.g.position.z }, WAIT + DONE - 0.4); } if (D.t >= 0 && !ctx.paused && (D.t += dt) > WAIT + DONE) D.t = -1; const t = D.t - WAIT, saying = D.t >= 0 && t > -0.45, on = saying && SAYS.some(([a, b]) => t >= a && t < b), them = q.how === "them", N = (ctx.atmos && ctx.atmos.night) || 0; D.on = saying ? on : null;
    lookOver(ctx.paused ? 0 : dt, D.t >= 0 && D.t < WAIT + DONE - 0.5);
    // (it burns: dark between the words · it doesn't: only the one window, and it goes out between them)
    D.L.beam.layers.set(them || saying ? 31 : 0); q.lamp.visible = them || saying && !on; q.panes.forEach((p, i) => { p.visible = them && (i !== LIT || saying && !on); });
    q.halo.material.opacity = on ? 0.95 : them && !saying ? 0.35 * N : 0; q.halo.visible = q.halo.material.opacity > 0.01; if (them) {
        // (a little nearer to whoever looks than the wall is, or the round tower cuts into it; from the far side there's no window to see)
        const p = q.panes[LIT].position, c = ctx.camera.position, x = c.x - q.g.position.x - p.x, y = c.y - p.y, z = c.z - q.g.position.z - p.z, l = Math.hypot(x, y, z) || 1, r = Math.hypot(p.x, p.z), face = (x * p.x + z * p.z) / (r * (Math.hypot(x, z) || 1));
        q.halo.position.set(p.x + x / l * 4, p.y + y / l * 4, p.z + z / l * 4); q.halo.scale.setScalar(on ? 13 : 7); q.halo.material.opacity *= Math.min(1, Math.max(0, face * 4 + 0.2)); } q.beam.visible = !them && on; q.beam.material.opacity = Math.max(0.12, N * 0.42);
}
export const debug = { D, TURN, hear, SWAPS, words, mine, SAYS, WAIT, board, lines: LINES.lighthouse, texts: BUBBE.lines, AUD };
