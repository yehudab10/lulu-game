// features/athome/flypast.js — A HOUSE GOES PAST (chapter 5, 5.10, docs/next/home/downthehall.md): the little clock shop stands in the shade; she takes it by the chimney with two fingers and carries it into the light, and out there the real one goes past the window. GRAY, in the full room (fullroom.js), at the board (board.js), with the window that answers (answers.js).
// Outside there's never a hand, a finger or a shadow: a house goes for a walk, that's all. Nobody says what it means.
// NO GESTURE WHERE SOMEBODY STRETCHES ONE STRAIGHT ARM UP OR FORWARD (fullroom.js): they hold on to each other's sleeves, elbows bent; whoever hangs out of the window has their hands on the sill.
import * as THREE from "three";
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { R, BACK, SILL, WIN, G, HOW, stood, DOWN } from "./fullroom.js";
import "./fulllines.js";
const PI = Math.PI, V = THREE.Vector3, { sin, cos } = Math, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
const M = { awed: { wide: 0.85, browL: 0.9, browR: 0.9, open: 0.25 }, tight: { wide: 0.6, browL: 0.8, browR: 0.8, press: 0.55 }, sorry: { browL: 0.6, browR: 0.6, smile: 0.12, squint: 0.1, head: [0.02, 0, 0.06] }, cares: { press: 0.25, squint: 0.15 } };
/** what the picture's about: the shop's chimney is what she holds it by (in the shop's own measure: board.js) */
export const CHIMNEY = [0.030, 0.128, -0.018];
const _v = new V(), _w = new V();
/** one hand (or both) on the sleeve of whoever's beside them */
const clings = (l, r, s = 0) => (k, p) => ({ spine: [0.02, 0, 0.03 * s], chest: [0.02, 0, 0.02 * s], head: [-0.05, 0, 0.05 * s], L: l ? hand(k, 1, [0.31, 0.93, 0.13], [1, -0.7, -0.6], [0.75, 0.15, 0.55], [-0.2, -0.3, 0.9], { g: 0.75, th: 0.7 }) : HOW.hangs(k, p).L, R: r ? hand(k, -1, [0.31, 0.93, 0.13], [1, -0.7, -0.6], [0.75, 0.15, 0.55], [-0.2, -0.3, 0.9], { g: 0.75, th: 0.7 }) : HOW.hangs(k, p).R });
/** out of the window as far as it goes, both hands on the sill (in: how far back somebody stands who only cranes) */
const hangsout = (lean = 1, foot = 0) => (k, p) => ({ hips: [0, -0.02, 0.16 * lean], turn: [0.86 * lean, 0, 0], spine: [0.42 * lean, 0, 0], chest: [0.26 * lean, 0, 0], neck: [-0.30 * lean, 0, 0], head: [-0.42 * lean, 0, 0], ...(foot ? { [foot > 0 ? "fL" : "fR"]: [0.10 * foot, 0.30, -0.36, 0.1 * foot, 1.0] } : {}), L: hand(k, 1, [0.17, 0.52, 0.42], [1, 0.2, -0.7], [0, -0.35, 0.92], [0, -0.93, -0.35], { g: 0.3 }), R: hand(k, -1, [0.17, 0.52, 0.42], [1, 0.2, -0.7], [0, -0.35, 0.92], [0, -0.93, -0.35], { g: 0.3 }) }), cranes = hangsout(0.22);

export function layout10(S, D) {
    const u = S.u, w = u.wide, L = u.L, X = L.win, win = L.window.people, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), s = S.B.at("shop", new V()); s.y += TOP; D.home = s.clone(); D.shop ||= { x: 0, y: 0, z: 0 };
    // ── it stands in the shade of the big house. Winston bends down to it
    u.adds("sun", { glass: true, cam: w ? { at: [s.x + 0.36, TOP + 0.36, s.z + 0.62], to: [s.x + 0.10, TOP + 0.33, s.z - 0.9], fov: 46 } : { at: [s.x + 0.30, TOP + 0.44, s.z + 0.72], to: [s.x - 0.10, TOP + 0.28, s.z - 0.9], fov: 58 }, lulu: null, people: { winston: { at: [w ? 10 : 4, 0.12], how: k => ({ hips: [0, -0.04, -0.06], turn: [0.30, 0, 0], spine: [0.30, 0, 0], chest: [0.20, 0, 0], neck: [-0.10, 0, 0], head: [-0.10, 0, 0.05], L: REST(k, 1, 0.24, TOP + 0.035, 0.30), R: REST(k, -1, 0.24, TOP + 0.035, 0.30) }), mood: M.sorry }, wants: win.wants, peg: win.peg, kid0: win.kid0, mother: win.mother, tree1: win.tree1, tree2: win.tree2 } });
    // ── her two fingers, the board, and the window: in ONE picture, for as long as she carries it
    const at = (n, x, z, l, r, ry = 0) => N(X + x, z, ry, clings(l, r, x < 0 ? 1 : -1), { mood: M.tight, sees: null });
    const flank = w ? { six: at("", -1.52, -2.20, 1, 0, 0.55), peg: at("", -1.18, -2.36, 0, 1, 0.40), robe: at("", -1.86, -1.98, 1, 0, 0.7), connie: at("", -2.26, -2.30, 0, 1, 0.8), stoveman: at("", -2.62, -2.02, 1, 0, 0.9), tree1: at("", 1.20, -2.36, 1, 0, -0.4), tree2: at("", 1.56, -2.22, 0, 1, -0.5), winston: at("", 1.96, -2.38, 1, 0, -0.7), curls: at("", 2.24, -1.96, 0, 1, -0.8), neighbor: at("", 2.62, -2.30, 1, 0, -0.9), gus: at("", 2.96, -1.90, 0, 1, -1.0), kid0: N(X - 0.92, -2.42, PI, "hangs") }
        : { peg: at("", -0.86, -2.36, 0, 1, 0.4), six: at("", -1.18, -2.20, 1, 0, 0.5), robe: at("", -1.50, -2.40, 0, 1, 0.6), connie: at("", -1.62, -1.94, 1, 0, 0.8), tree1: at("", 0.88, -2.36, 1, 0, -0.4), tree2: at("", 1.20, -2.18, 0, 1, -0.5), winston: at("", 1.56, -2.40, 1, 0, -0.6), curls: at("", 1.70, -1.90, 0, 1, -0.8), kid0: N(X - 0.56, -2.44, PI, "hangs") };
    u.adds("carry", { glass: true, cam: w ? { at: [0.16, 1.50, 0.94], to: [0.12, 1.14, -2.0], fov: 47 } : { at: [0.24, 1.54, 0.96], to: [-0.06, 1.20, -2.0], fov: 60 }, lulu: null, people: flank });
    // ── he's eating
    u.adds("eats10", { glass: true, cam: w ? { at: [X + 0.10, 1.50, -1.30], to: [X - 0.10, 1.50, -5.2], fov: 40 } : { at: [X, 1.40, -1.62], to: [X, 1.30, -5.2], fov: 58 }, lulu: null, people: {} });
    // ── there's a gap where it was, and the row moves up
    u.adds("gap", { glass: true, cam: w ? { at: [s.x + 0.10, TOP + 0.26, s.z + 0.62], to: [s.x + 0.13, TOP + 0.05, s.z], fov: 34 } : { at: [s.x + 0.12, TOP + 0.32, s.z + 0.66], to: [s.x + 0.11, TOP + 0.06, s.z], fov: 42 }, lulu: null, people: {} });
    // ── they're all hanging out of the window. (And at the edge, behind them, somebody small is on a chair)
    const out = { peg: N(X - 0.90, -2.40, PI, hangsout(1)), robe: N(X - 0.46, -2.42, PI - 0.1, hangsout(0.92, 1)), connie: N(X + 0.02, -2.40, PI, hangsout(1)), tree1: N(X + 0.44, -2.42, PI + 0.1, hangsout(0.95)), winston: N(X + 0.90, -2.40, PI, hangsout(0.9, -1)), six: N(X - 1.16, -1.92, PI - 0.35, cranes), gus: N(X + 1.24, -1.96, PI + 0.4, cranes), mother: N(X + 1.62, -2.10, PI + 0.7, "baby"), kid0: N(X - 0.22, -2.36, PI, "hangs") };
    const lamp = D.lamp = new V(-0.655, TOP + 0.09, -0.50), a = Math.atan2(lamp.x, lamp.z), kr = 1.46; D.kid = [sin(a) * kr, cos(a) * kr, a + PI];
    out.kid1 = { xz: [D.kid[0], D.kid[1]], y: 0.46, ry: D.kid[2], how: k => ({ ...stood, hips: [0, -0.02, 0.10], turn: [0.70, 0, 0], spine: [0.42, 0, 0], chest: [0.28, 0, 0], neck: [-0.20, 0, 0], head: [-0.62, 0, 0], L: REST(k, 1, 0.18, TOP - 0.42, 0.34), R: hand(k, -1, [0.05, 0.62, 0.52], [1, 0.4, -0.5], [0, -0.1, 0.98], [0, -0.98, -0.1], { g: 0.85, ix: 0.04, th: 0.7 }) }), mood: M.cares };
    u.adds("hang", { glass: true, cam: w ? { at: [0.72, 1.72, 2.20], to: [-0.10, 1.02, -2.0], fov: 44 } : { at: [0.24, 1.86, 2.60], to: [-0.50, 1.06, -2.0], fov: 56 }, lulu: null, people: out, chairs: [[D.kid[0], D.kid[1], D.kid[2], "#d0b49c"]] });
}
/** her hand with the sleeve (hand.js), two fingers round the chimney; the arm comes from over the player's shoulder and leaves the picture */
const F_ = new V(-0.12, -0.90, -0.42).normalize(), P_ = new V(-0.55, 0.38, -0.74).normalize(), A_ = new V(0.30, 0.52, 0.80).normalize(), U_ = new V(0.10, 0.30, 0.95).normalize();
export const holds = (H, tip, dt = 1 / 30) => { H.grip = { g: 0.74, ix: 0.36, th: 0.38 }; H.put(tip, F_, P_, A_, U_, dt); };
void lerp; void R; void G; void SILL; void WIN; void cos; void _v; void _w; void ease; void DOWN;
