// features/athome/everyevening.js — "EVERY EVENING." (chapter 5, 5.11, docs/next/home/downthehall.md): one lamp a little to the left, and down at the front door it's dark, and somebody is ringing. On the board, on the step, stands a pot as big as a pea. It doesn't come up. In the full room (fullroom.js), at the board (board.js) and its window (answers.js); then down, and out by the front door (doorstep.js)
//     const P = everyevening(S, state)     S: the Scene with S.u, S.B, S.A (Answers), S.shows(picture); state: P.D of the one before, when the phone has been turned      P.update(dt) · P.said(what) · P.dispose()
//     await everyplays(S, { hears, down })       from "A little left." to black. hears: "tick" "thump" "bell" "hush" "nail" "goes" "opens" "glass" "pot" "again" (the lamp) "black" · down: the way out (doorstep.js)
//     layout11(S, D)   pictures: "corner" the lamp by the door, her finger, Connie with her head to one side · "leans" straight down out of the window · "duster" the pot, and behind it Gus, who dusts · "mother11" the pot from its other side, and behind it Peg · "still" her face; one after another they look over at her · "points" her finger at the pot
//     new Duster()     what Gus has in his hand: .g, .holds(hand, toward)
// FROM "We've tried." ON NOBODY SAYS ANYTHING, for fifty seconds: no line, no fork, no cup, no note of music (homeevery.js listens). Every try at the pot is the same: it's just as firm the tenth time as the first.
// Nobody's guilty here. They mean the dusting. Nothing sad in a face, no one shakes a head. Up here one hears the bell, very small, and nobody in the room turns round for it.
import * as THREE from "three";
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { Bag } from "../fivemin/guests.js";
import { BACK, SILL, HOW, stood } from "./fullroom.js";
import { SAY } from "../fivemin/lines.js";
import * as X_ from "../fivemin/sound.js";
import { LATE } from "./answers.js";
import { Hand } from "./hand.js";
import { works } from "../fivemin/lap.js";
import "./fulllines.js";
X_.NEEDS.every = ["timer-ring", "stop-tick", "stop-thump", "wool-brush", "lamp-off", "lamp-on", "motor", "shutter-pull", "lobby-step", "glass-door", "leaves", "lobby-air"];
const PI = Math.PI, V = THREE.Vector3, { sin } = Math, _v = new V(), _w = new V(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), D3 = (x, y, z) => new V(x, y, z).normalize();
const M = { calm: {}, asks: { smile: 0.25, browL: 0.45, browR: 0.20, head: [0, 0, 0.20] }, kind: { smile: 0.18, browL: 0.25, browR: 0.25 }, looks: { squint: 0.15, browL: 0.35, browR: 0.10 } };
/** a feather duster: a turned handle, and a bush of feathers, soft and a little dusty itself */
export class Duster {
    constructor() { const b = new Bag(); b.rod([0, 0, 0], [0, 0, 0.36], 0.0075, "#8a4f2c", 10).ball(0.012, 0.012, 0.012, "#8a4f2c", 0, 0, -0.004, 10).cyl(0.012, 0.014, 0.03, "#c9a24a", 0, 0, 0.37, PI / 2, 0, 0, 10); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.012 + 0.030 * Math.sqrt(i / 26), z = 0.39 + 0.10 * (1 - i / 34); b.rod([Math.cos(a) * 0.008, sin(a) * 0.008, 0.375], [Math.cos(a) * r, sin(a) * r, z], 0.0085, i % 3 ? "#d9b27c" : "#b98a55", 6); } this.g = b.done("Duster"); }
    /** in this hand (a bone), its feathers toward a point */
    holds(bone, to) { bone.getWorldPosition(_v); this.g.position.copy(_v); this.g.lookAt(_w.copy(to)); this.g.translateZ(-0.05); }
    dispose() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose && o.material.dispose(); } }); }
}
export function layout11(S, D) {
    const u = S.u, w = u.wide, L = u.L, X = L.win, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), lamp = D.lamp11 = S.B.at("lamp", new V()), pot = D.pot = S.B.at("pot", new V()); lamp.y += TOP; pot.y += TOP; const px = pot.x, pz = pot.z, down = S.A.V.down;
    // ── Connie has her head to one side. The lamp by the door, the width of a finger
    u.adds("corner", { glass: true, cam: w ? { at: [px + 0.26, TOP + 0.30, pz + 0.66], to: [px + 0.12, TOP + 0.235, pz - 0.6], fov: 48 } : { at: [px + 0.16, TOP + 0.34, pz + 0.80], to: [px + 0.09, TOP + 0.22, pz - 0.6], fov: 62 }, lulu: null, people: {
        connie: N(px + 0.46, -1.72, -0.28, k => ({ hips: [0, -0.02, -0.02], turn: [0.16, 0, 0], spine: [0.16, 0, 0], chest: [0.10, 0, 0], neck: [-0.05, 0, 0.05], head: [-0.05, 0, 0.12], L: REST(k, 1, 0.20, TOP + 0.03, 0.34), R: REST(k, -1, 0.20, TOP + 0.03, 0.34) }), { mood: M.asks }), sofa: N(px + 0.98, -1.86, -0.5, "hangs"), ...(w ? { robe: N(px - 0.62, -2.05, 0.3, "hangs"), tree1: N(px + 1.42, -1.72, -0.7, "hangs"), kid0: N(px + 0.80, -1.62, -0.5, "hangs") } : {}) } });
    // ── out of the window, straight down
    u.adds("leans", { glass: true, cam: { at: [X + down.at[0], SILL + down.at[1], BACK + down.at[2]], to: [X + down.to[0], SILL + down.to[1], BACK + down.to[2]], fov: down.fov }, lulu: null, people: {} });
    // ── the pot, first of all. And behind it Gus, who has got out his duster
    const gx = -1.50, gz = w ? 0.24 : 0.06; D.gus11 = [gx, gz];
    u.adds("duster", { glass: true, cam: w ? { at: [px + 0.082, TOP + 0.042, pz + 0.026], to: [px - 0.62, TOP + 0.036, pz + 0.045], fov: 50 } : { at: [px + 0.092, TOP + 0.045, pz + 0.018], to: [px - 0.62, TOP + 0.030, pz - 0.008], fov: 62 }, lulu: null, people: {
        gus: N(gx, gz, Math.atan2(px - gx, pz - gz), k => ({ hips: [0, -0.03, 0.10], turn: [0.62, 0, 0], spine: [0.34, 0, 0], chest: [0.22, 0, 0], neck: [-0.26, 0, 0], head: [-0.42, 0, 0.04], L: REST(k, 1, 0.24, TOP + 0.035, 0.46), R: hand(k, -1, [w ? 0.20 : 0.10, 0.90, 0.76], [1, 0.3, -0.5], [-0.05, -0.25, 0.97], [0.2, -0.9, -0.2], { g: 0.9, th: 0.7 }) }), { mood: M.looks, live: S_ => { const q = D.sweep || 0; S_.R.h[0] += 0.035 * sin(q * 5.2); S_.R.h[1] += 0.012 * Math.abs(sin(q * 5.2)); } }), ...(w ? { stoveman: N(gx - 0.50, gz + 0.66, PI / 2 + 0.5, "hangs"), pot: N(gx - 0.60, gz - 0.66, PI / 2, "hangs") } : {}) } });
    // ── the same pot from its other side, and behind it Peg. (She and Gus are never beside one another)
    const ex = 1.62, ez = w ? 0.26 : 0.16;
    u.adds("mother11", { glass: true, cam: w ? { at: [px - 0.078, TOP + 0.040, pz + 0.026], to: [px + 0.72, TOP + 0.030, pz + 0.040], fov: 50 } : { at: [px - 0.084, TOP + 0.042, pz + 0.014], to: [px + 0.72, TOP + 0.020, pz - 0.006], fov: 62 }, lulu: null, people: {
        peg: N(ex, ez, Math.atan2(px - ex, pz - ez), k => ({ hips: [0, -0.02, 0.04], turn: [0.24, 0, 0], spine: [0.20, 0, 0], chest: [0.12, 0, 0], neck: [-0.10, 0, 0], head: [-0.14, 0, 0.07], L: REST(k, 1, 0.20, TOP + 0.03, 0.36), R: REST(k, -1, 0.20, TOP + 0.03, 0.36) }), { mood: M.kind }), ...(w ? { curls: N(ex + 0.52, ez + 0.62, -PI / 2 - 0.5, "hangs"), tree2: N(ex + 0.62, ez - 0.68, -PI / 2, "hangs") } : {}) } });
    // ── her face. From here on nobody says anything
    const lx = w ? 0.02 : -0.06, lz = 1.62, side = (n, x, z, ry, how = "hangs") => ({ [n]: N(x, z, ry, how, { mood: M.kind }) });
    u.adds("still", { glass: true, cam: w ? { at: [px + 0.20, 1.24, 0.10], to: [lx, 1.23, lz], fov: 44 } : { at: [px + 0.16, 1.24, 0.06], to: [lx, 1.17, lz], fov: 60 }, lulu: { xz: [lx, lz], ry: PI, how: k => ({ ...stood, spine: [0.04, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [0.10, 0, 0], L: HOW.hangs(k, u.who.lulu.p).L, R: HOW.hangs(k, u.who.lulu.p).R }), mood: { wide: 0.35, press: 0.30, still: 1 }, look: [px, TOP, pz] }, people: {
        ...side("peg", lx + 0.62, 1.86, PI + 0.32), ...side("sofa", lx - 0.60, 1.92, PI - 0.30), ...(w ? { ...side("robe", lx + 1.12, 1.62, PI + 0.55), ...side("tree1", lx - 1.10, 1.66, PI - 0.5), ...side("curls", lx + 0.26, 2.42, PI + 0.1), ...side("stoveman", lx - 0.30, 2.50, PI - 0.1), ...side("kid0", lx - 0.34, 1.52, PI - 0.2) } : { ...side("robe", lx + 0.24, 2.36, PI + 0.1), ...side("kid0", lx - 0.33, 1.54, PI - 0.2) }) } });
    // ── the pot doesn't come up. (Door, awning and pot are free; the hand comes from above, on the right)
    u.adds("points", { glass: true, cam: w ? { at: [px - 0.035, TOP + 0.105, pz + 0.235], to: [px + 0.020, TOP + 0.034, pz], fov: 34 } : { at: [px - 0.030, TOP + 0.120, pz + 0.250], to: [px + 0.016, TOP + 0.040, pz], fov: 44 }, lulu: null, people: {} });
}
/** THE SECONDS. push: nobody has touched the lamp, and her sleeve catches it · lit: so long the lamp still flickers, and one sees who's ringing · dark: and then so long it's dark down there · holds: the pot, after "We've tried." · still: her face; from … to: the first and the last of them who looks over at her · pot: nobody touches it: the lens stays on it for so long, and she goes by herself · again: so long after the last try she gives up · enough: after so many tries nobody's asked again; her finger stays there for `stays` seconds, and she goes */
export const SECS11 = { push: 9, lit: 1.3, dark: 2.9, holds: 1.8, still: 11, from: 1.0, to: 9.4, pot: 10, again: 3.4, enough: 4, stays: 2 };
/** whom each picture is about (fivemin/guard.js) */
export const ABOUT11 = { corner: ["connie"], leans: [], duster: ["gus"], mother11: ["peg"], still: ["lulu"], points: [] };
/** her hand at the lamp, and at the pot (straight and bent, so that her fingertip stays on the cloth and doesn't slip): where the fingers point, the palm, the forearm (from up on the right), the thumb's side */
const LAMP_ = [D3(-0.50, -0.62, -0.60), D3(0.30, -0.75, 0.55), D3(0.80, 0.34, 0.50), D3(0.80, 0.02, 0.60)], POT_ = [D3(-0.48, -0.60, -0.64), D3(0.30, -0.78, 0.50), D3(0.52, 0.58, 0.63), D3(0.72, 0.12, 0.68)];
export function everyevening(S, state = null) {
    const D = state || { hand: 0, sleeve: 0, bend: 0, near: 0, tries: 0 }, u = S.u, V_ = S.A.V; layout11(S, D); const H = new Hand({ size: 0.86, sleeve: 1.2, thin: 0.72 }), du = new Duster(); u.obj.add(H.g, du.g); H.g.visible = du.g.visible = false; const tip = new V(), glow = new THREE.PointLight("#ffab52", 2.6, 5.5, 1.3); glow.position.set(0.1, 1.75, 0.9); u.obj.add(glow);
    // late: outside it's nearly night, and in here it's warmer for it
    V_.hour(LATE); V_.comes(null); V_.leans(false); { const r = S.room; r.hemi.color.set("#ffe0b2"); r.sun.color.set("#ffc88c"); r.hemi.groundColor.set("#8f5f45"); } if (D.pushed) S.B.stroll(1);
    const P = { D, H, said(w) { D[w] ??= S.t; if (w === "thump") { S.shake = 0.018; S.A.V.strolls(SECS11.lit, true); } if (S.hears11) S.hears11(w); },
        leans(on) { V_.leans(on); V_.caller(on ? "door" : null); if (on && D.thump !== undefined) V_.strolls(SECS11.lit, true, S.t - D.thump); },
        update(dt) {
            const n = u.now; if (D.dusts) D.sweep = (D.sweep || 0) + dt; du.g.visible = n === "duster"; if (du.g.visible) { u.obj.updateMatrixWorld(true); _w.set(D.pot.x - 0.205, D.pot.y + (u.wide ? 0.062 : 0.050), D.pot.z + (u.wide ? 0.125 : 0.045) + 0.022 * sin((D.sweep || 0) * 5.2)); du.holds(u.who.gus.p.B.handR, _w); }
            const on = n === "corner" ? D.hand > 0.01 : n === "points" && D.near > 0.01; H.g.visible = on; if (!on) return;
            if (n === "corner") { const o = 1 - ease(D.hand), g = ease(D.go || 0), s = D.sleeve; H.grip = { g: 0.88, ix: 0.05, th: 0.75 }; tip.copy(D.lamp11); tip.x += 0.014 - 0.039 * g + 0.30 * o - 0.16 * s; tip.y += 0.012 + 0.26 * o - 0.030 * s; tip.z += 0.014 + 0.34 * o - 0.02 * s; tip.addScaledVector(LAMP_[0], 0.02); H.put(tip, ...LAMP_, dt); }
            else { const o = 1 - ease(D.near), b = ease(D.bend); H.grip = { g: 0.90, ix: 0.05 + 0.10 * b, th: 0.78 }; tip.copy(D.pot); tip.x += 0.0044 + 0.0053 * b + 0.10 * o; tip.y += -0.0143 + 0.0169 * b + 0.12 * o; tip.z += 0.0328 - 0.0022 * b + 0.10 * o; tip.addScaledVector(POT_[0], 0.026 * b); H.put(tip, ...POT_, dt); }
        },
        dispose() { H.free(); du.dispose(); glow.removeFromParent(); glow.dispose(); } };
    return P;
}
/** what one hears. No murmur, no ticking; and from "hush" on only what she does herself: a nail, an elevator, steps on stone, a door, leaves */
export function ears11() {
    void X_.load("every"); const E = X_.mouth(); let hum = 0, leaf = 0, air = 0, feet = 0, bells = 0; return { M: E, on(w) {
        if (w === "tick") E.play("stop-tick", { take: 2, vol: 0.8 }); if (w === "thump") E.play("stop-thump", { vol: 0.55, hz: 2400 }); if (w === "dark") E.play("lamp-off", { vol: 0.35, hz: 2600 }); if (w === "bell") E.play("timer-ring", { vol: bells++ ? 0.10 : 0.13, rate: 1.18, hz: 2300, secs: 0.55 }); if (w === "dust") E.play("wool-brush", { vol: 0.35, rate: 1.2 }); if (w === "nail") E.play("stop-tick", { take: 1, vol: 0.55, rate: 1.9 });
        if (w === "goes") { hum = 1; E.play("shutter-pull", { take: 2, vol: 0.45, rate: 0.7, hz: 2200 }); } if (w === "opens") { hum = 0; E.play("shutter-pull", { take: 1, vol: 0.5, rate: 0.7, hz: 2400 }); } if (w === "walks") { feet = 1; air = 1; } if (w === "glass") { feet = air = 0; leaf = 1; E.play("glass-door", { take: 1, vol: 0.8 }); } if (w === "again") E.play("lamp-on", { vol: 0.30, hz: 3000 }); if (w === "black") leaf = 0; },
        update(dt) { E.to("motor", hum * 0.5, { tc: hum ? 0.5 : 0.25, hz: 1500 }); E.to("leaves", leaf * 0.35, { tc: 0.8 }); E.to("lobby-air", air * 0.4, { tc: 0.3 }); if (feet && (feet -= dt / 0.52) <= 0) { feet = 1; E.play("lobby-step", { vol: 0.5 }); } E.tick(); }, stop() { E.stop(0.6); X_.free("every"); } };
}
/** 5.11 as it's played */
export async function everyplays(S, { hears = () => {}, down = null } = {}) {
    const P = () => S.P11, D = S.P11.D, u = () => S.u, names = () => Object.keys(S.u.who).filter(n => n !== "lulu"), feel = m => names().forEach(n => { if (S.u.who[n].obj.visible) S.u.who[n].p.feel(m); }), show = n => { S.beat = n; S.shows(n); P().leans(n === "leans"); u().says(null); }, say = async id => { u().says(SAY[id][0]); await S.say(id); u().says(null); }, over = (s, f) => { const t0 = S.t; return S.when(() => { const k = cl((S.t - t0) / s); f(k); return k >= 1; }); }, eyes = to => u().gaze(to, 0); S.hears11 = hears;
    // a little left
    show("corner"); eyes(D.lamp11.clone()); feel(M.kind); u().who.connie.p.feel(M.asks); await S.wait(1.0); await say("alittleleft"); await S.wait(0.4); D.used = await S.hand(() => D.lamp11, SECS11.push);
    if (D.used) await over(0.55, k => { D.hand = k; }); else { await over(0.8, k => { D.hand = k; }); void over(0.7, k => { D.sleeve = ease(k); }); await S.wait(0.35); }          // (nobody touches it: she only reaches past it, and her sleeve catches it)
    D.pushed = true; S.A.lamp(SECS11.lit, true); await over(0.35, k => { D.go = D.used ? k : 0; }); await S.wait(0.06);
    // straight down: somebody with a pot, in the lamp's last light. She's ringing
    show("leans"); await S.wait(0.55); hears("bell"); await S.when(() => D.thump !== undefined && S.t - D.thump > SECS11.lit + 0.12, 4); hears("dark"); await S.wait(1.25); hears("bell"); await S.wait(SECS11.dark - 1.25);
    // the pot
    const gus = () => { show("duster"); eyes(D.pot.clone()); feel(M.looks); }, peg = () => { show("mother11"); eyes(D.pot.clone()); feel(M.kind); }; gus(); D.dusts = true; hears("dust"); await S.wait(1.5); D.dusts = false; await say("whoseisthat"); await S.wait(0.25); peg(); await S.wait(0.35); await say("themother"); await S.wait(0.45); gus(); await S.wait(0.3); await say("cantyoumove"); await S.wait(0.2); peg(); await S.wait(0.3); await say("wevetried");
    // ── and from here on nobody says anything ──
    hears("hush"); D.hush = S.t; await S.wait(SECS11.holds);
    show("still"); eyes(D.pot.clone()); feel(M.kind); D.over = []; { const t0 = S.t; await S.when(() => { const t = S.t - t0, l = names().filter(n => S.u.who[n].obj.visible).sort((a, b) => NEAR.indexOf(a) - NEAR.indexOf(b)); l.forEach((n, i) => { if (!D.over.includes(n) && t >= SECS11.from + (SECS11.to - SECS11.from) * i / Math.max(1, l.length - 1)) { D.over.push(n); looksOver(S.u, n); } }); return t > SECS11.still; }); }
    // point at it, as at everything
    show("points"); const pot = () => _v.copy(D.pot).setY(D.pot.y + 0.012);
    while (D.tries < SECS11.enough && await S.hand(pot, D.tries ? SECS11.again : SECS11.pot)) { works(D.tries + 1); if (!D.tries++) await over(0.5, k => { D.near = k; }); await over(0.10, k => { D.bend = 0.4 * k; }); hears("nail"); await over(0.22, k => { D.bend = 0.4 + 0.6 * k; }); await S.wait(0.14); await over(0.24, k => { D.bend = 1 - k; }); } if (D.tries >= SECS11.enough) await S.wait(SECS11.stays);
    if (D.near) { await S.wait(0.3); await over(0.6, k => { D.near = 1 - k; }); await S.wait(0.5); }
    // she goes
    S.beat = "down"; if (down) await down(hears); hears("black"); D.done = true;
}
/** who looks over at her first, and who last: the child's the last */
const NEAR = ["peg", "stoveman", "tree1", "sofa", "curls", "robe", "kid0"];
/** one of them turns their eyes from the pot to her; the others don't */
export function looksOver(u, n) { const w = u.who[n]; w.to = u.obj.worldToLocal(u.who.lulu.p.B.head.getWorldPosition(new V())); w.wait = 0; }
