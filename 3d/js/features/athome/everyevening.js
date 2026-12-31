// features/athome/everyevening.js — "EVERY EVENING." (chapter 5, 5.11, docs/next/home/downthehall.md): one lamp a little to the left, and down at the front door it's dark, and somebody is ringing. On the board, on the step, stands a pot as big as a pea. It doesn't come up. GRAY, in the full room (fullroom.js), at the board (board.js) and its window (answers.js)
//     layout11(S, D)   pictures: "corner" the lamp by the door, her finger, Connie with her head to one side · "leans" straight down out of the window: dark at the door, a small woman with a pot · "duster" Gus dusts, and there it stands · "still" her face; one after another they look over at her · "points" her finger at the pot
//     new Duster()     what Gus has in his hand: .g, .holds(hand, toward)
// Nobody's guilty here. They mean the dusting. Nothing sad in a face, no one shakes a head, no note of music.
import * as THREE from "three";
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { Bag } from "../fivemin/guests.js";
import { BACK, SILL, HOW, stood } from "./fullroom.js";
const PI = Math.PI, V = THREE.Vector3, { sin } = Math, _v = new V(), _w = new V();
const M = { calm: {}, asks: { smile: 0.25, browL: 0.45, browR: 0.20, head: [0, 0, 0.20] }, kind: { smile: 0.18, browL: 0.25, browR: 0.25 }, looks: { squint: 0.15, browL: 0.35, browR: 0.10 } };
/** a feather duster: a turned handle, and a bush of feathers, soft and a little dusty itself */
export class Duster {
    constructor() { const b = new Bag(); b.rod([0, 0, 0], [0, 0, 0.17], 0.0075, "#8a4f2c", 10).ball(0.012, 0.012, 0.012, "#8a4f2c", 0, 0, -0.004, 10).cyl(0.012, 0.014, 0.03, "#c9a24a", 0, 0, 0.18, PI / 2, 0, 0, 10); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.012 + 0.030 * Math.sqrt(i / 26), z = 0.20 + 0.10 * (1 - i / 34); b.rod([Math.cos(a) * 0.008, sin(a) * 0.008, 0.185], [Math.cos(a) * r, sin(a) * r, z], 0.0085, i % 3 ? "#d9b27c" : "#b98a55", 6); } this.g = b.done("Duster"); }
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
    // ── Gus has got out his duster
    const gx = -1.60, gz = w ? 0.42 : 0.26; D.gus11 = [gx, gz];
    u.adds("duster", { glass: true, cam: w ? { at: [px + 0.30, TOP + 0.105, pz + 0.12], to: [px - 0.62, TOP + 0.20, pz + 0.10], fov: 46 } : { at: [px + 0.42, TOP + 0.125, pz + 0.13], to: [px - 0.62, TOP + 0.21, pz + 0.045], fov: 62 }, lulu: null, people: {
        gus: N(gx, gz, Math.atan2(px - gx, pz - gz), k => ({ hips: [0, -0.03, 0.10], turn: [0.62, 0, 0], spine: [0.34, 0, 0], chest: [0.22, 0, 0], neck: [-0.26, 0, 0], head: [-0.42, 0, 0.04], L: REST(k, 1, 0.24, TOP + 0.035, 0.46), R: hand(k, -1, [w ? 0.34 : 0.17, w ? 0.84 : 0.80, 0.66], [1, 0.3, -0.5], [-0.05, -0.25, 0.97], [0.2, -0.9, -0.2], { g: 0.9, th: 0.7 }) }), { mood: M.looks }), pot: N(gx - 0.52, gz + (w ? -0.62 : 0.42), PI / 2, "hangs"), ...(w ? { stoveman: N(gx - 0.50, gz + 0.60, PI / 2 + 0.5, "hangs") } : {}) } });
    // ── her face. From here on nobody says anything
    const lx = w ? 0.02 : -0.06, lz = 1.62, side = (n, x, z, ry, how = "hangs") => ({ [n]: N(x, z, ry, how, { mood: M.kind }) });
    u.adds("still", { glass: true, cam: w ? { at: [px + 0.20, 1.24, 0.10], to: [lx, 1.23, lz], fov: 44 } : { at: [px + 0.16, 1.24, 0.06], to: [lx, 1.17, lz], fov: 60 }, lulu: { xz: [lx, lz], ry: PI, how: k => ({ ...stood, spine: [0.04, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [0.10, 0, 0], L: HOW.hangs(k, u.who.lulu.p).L, R: HOW.hangs(k, u.who.lulu.p).R }), mood: { wide: 0.35, press: 0.30, still: 1 }, look: [px, TOP, pz] }, people: {
        ...side("peg", lx + 0.62, 1.86, PI + 0.32), ...side("sofa", lx - 0.60, 1.92, PI - 0.30), ...(w ? { ...side("robe", lx + 1.12, 1.62, PI + 0.55), ...side("tree1", lx - 1.10, 1.66, PI - 0.5), ...side("curls", lx + 0.26, 2.42, PI + 0.1), ...side("stoveman", lx - 0.30, 2.50, PI - 0.1), ...side("kid0", lx - 0.34, 1.52, PI - 0.2) } : { ...side("robe", lx + 0.24, 2.36, PI + 0.1), ...side("kid0", lx - 0.33, 1.54, PI - 0.2) }) } });
    // ── the pot doesn't come up
    u.adds("points", { glass: true, cam: w ? { at: [px - 0.02, TOP + 0.20, pz + 0.46], to: [px + 0.02, TOP + 0.055, pz], fov: 34 } : { at: [px - 0.01, TOP + 0.24, pz + 0.46], to: [px + 0.02, TOP + 0.075, pz], fov: 46 }, lulu: null, people: {} });
}
