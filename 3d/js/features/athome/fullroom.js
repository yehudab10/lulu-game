// features/athome/fullroom.js — THE FULL ROOM (chapter 5, docs/next/home/board.md 2 and 5): a round table three meters across, a window 2.4 wide behind it, a door that stands open, and twenty people. GRAY so far (step 1): who's where, and what the lens sees.
//     await needFullroom();  const u = fullroom({ wide, low })     u.obj, u.lights(set) · u.who[n] = { p, obj } · u.cams.supper / u.cams.window = { at, to, fov } · u.scene("supper" | "window") · u.update(dt) · u.dispose()
//     u.board: a group in the middle of the table top, y 0 = the wood; the board is 2 * GREEN across · u.view: a group in the middle of the window's sill, in the plane of the wall; what's outside is at z < 0, the opening is WIN × (TOPS - SILL). u.dummies(false): somebody else's things are in them now
// NO GESTURE WHERE THE CROWD STRETCHES ONE STRAIGHT ARM UP OR FORWARD, whatever is in the hand: shoe, fork, spoon, roll, or leaning on something. It can be read as a salute at a rally, and that must never happen, not for a second, not in a screenshot. Both arms up with bent elbows is fine. (homefull.js looks at every arm.)
// The four (peg, winston, connie, gus) never sit or stand beside one another. Nobody's at the head of anything. Nobody points at the board. The door is open in every picture there is.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { Bag, chair, lathe } from "../fivemin/guests.js";
import { needUpstairs, CAST_, TOP, SLIPPERS, hand, REST, SPOON, UNDER, SIDE, forkG, potG, PLATE, GLASS, baby } from "../fivemin/upstairs.js";
const V = THREE.Vector3, PI = Math.PI, D = PI / 180, { sin, cos } = Math;
export { TOP };
export const needFullroom = (...more) => needUpstairs("lulu", "six", "bathrobe", ...more);
/** the table's half width, the green's on it; how far back the wall is; the window: how wide, from where up to where; the room's height */
export const R = 1.5, GREEN = 1.16, BACK = -2.75, WIN = 2.4, SILL = 0.46, TOPS = 2.56, HIGH = 3.05, FRONT = 4.6;
/** where one stands round the table: degrees from the window clockwise, meters from the middle */
const G = (a, r) => [sin(a * D) * r, -cos(a * D) * r];

const CAST = { ...CAST_, six: () => PP.six(), robe: () => PP.bathrobe(), wants: () => PP.guest(11, { a: "#d8823a", hair: "#cfc8be", skin: "#f3dccb" }).wear({ pearls: false }), arm: () => PP.guest(4, { a: "#3f6f5f", d: "#d9604a", hair: "#8a7d72", skin: "#f3dccb" }).wear({ pearls: false }) };
const SLIP = { ...SLIPPERS, wants: "#7a6fb8", arm: "#e07a9a", peg: "#8cc0b0", winston: "#5f8f6a", connie: "#f29ab0", gus: "#5a86c0", six: "#d8a03a", robe: "#c23f2c" };
const glad = { smile: 0.8, squint: 0.15, browL: 0.5, browR: 0.5 }, laughs = { laugh: 0.8, smile: 0.6, squint: 0.4, browL: 0.6, browR: 0.6 }, agog = { open: 0.35, wide: 0.5, browL: 0.9, browR: 0.9 };

// ── how somebody holds themselves. k: how tall they are; o: their line in the table below
const stood = { fL: [0.070, 0, 0.02, 0.2, 0], fR: [-0.070, 0, -0.01, -0.2, 0] };
const sat = (k, p, h) => ({ sit: true, hips: [0, (h + 0.085) / k - p.at0.hips.y, 0], fL: [0.085, 0, 0.34, 0.14, 0], fR: [-0.085, 0, 0.31, -0.14, 0] });
/** a plate in one hand before one's chest, a fork in the other · an arm that hangs */
const PL = (k, g, up = 0) => UNDER(k, g, 0.12, 0.90 + up, 0.29), FK = (k, g, up = 0) => SPOON(k, g, 0.18, 0.99 + up, 0.29), DOWN = (k, g) => hand(k, g, [0.20, 0.80, 0.08], [1, -0.1, -0.7], [-0.1, -0.95, 0.2], [-0.8, 0, -0.4], { g: 0.3 });
const HOW = {
    eats: k => ({ head: [0.04, 0, 0.03], L: REST(k, 1), R: SPOON(k, -1, 0.17, 0.95, 0.31) }),
    plate: (k, p, o) => ({ L: PL(k, 1, o.up), R: FK(k, -1, o.up) }),
    cuts: k => ({ spine: [0.12, 0, 0], chest: [0.12, 0, 0], head: [0.02, 0, 0], L: UNDER(k, 1, 0.20, 0.90, 0.23), R: hand(k, -1, [0.07, 0.95, 0.26], [1, -0.4, -0.5], [-0.3, -0.5, 0.8], [-0.7, -0.4, -0.3], { g: 0.85, th: 0.7 }) }),
    leaf: k => ({ spine: [0.14, 0, 0], chest: [0.14, 0, 0], head: [-0.16, 0, 0.05], L: REST(k, 1, 0.18), R: hand(k, -1, [0.12, 0.94, 0.36], [1, -0.4, -0.4], [-0.25, -0.45, 0.85], [-0.7, -0.35, -0.3], { g: 0.72, ix: 0.5, th: 0.8 }) }),
    dish: k => ({ chest: [0.06, 0, 0], L: SIDE(k, 1, 0.19, 0.95, 0.33), R: SIDE(k, -1, 0.19, 0.95, 0.33) }),
    pot: k => ({ spine: [-0.03, 0, 0], L: SIDE(k, 1, 0.175, 1.00, 0.28), R: SIDE(k, -1, 0.175, 1.00, 0.28) }),
    baby: k => ({ spine: [-0.02, 0, 0], head: [0.02, -0.06, -0.10], L: hand(k, 1, [0.06, 0.915, 0.215], [1, -0.7, 0], [-0.80, 0.45, 0.1], [0, 0.1, -1], { g: 0.3 }), R: hand(k, -1, [0.10, 0.86, 0.22], [1, -0.6, -0.2], [-0.85, 0.2, 0.3], [0, 0.6, -0.7], { g: 0.3 }) }),
    argues: k => ({ turn: [0, 0.06, 0.03], L: hand(k, 1, [0.20, 1.00, 0.24], [1, -0.7, -0.4], [-0.10, 0.75, 0.5], [-0.75, -0.2, 0.6], { g: 0.4, ix: 0.3 }), R: REST(k, -1, 0.15) }),
    stirs: k => ({ spine: [0.08, 0, 0], head: [0.10, 0, 0], R: hand(k, -1, [0.16, 1.12, 0.36], [1, -0.4, -0.3], [-0.5, -0.1, 0.85], [-0.3, -0.9, 0], { g: 0.85, th: 0.8 }), L: DOWN(k, 1) }),
    peeks: (k, p, o) => ({ spine: [0.02, 0, 0.05 * (o.g || 1)], L: DOWN(k, 1), R: DOWN(k, -1) }),
    hangs: k => ({ L: DOWN(k, 1), R: DOWN(k, -1) }),
    heart: k => ({ L: hand(k, 1, [0.03, 1.02, 0.20], [1, -0.7, 0], [-0.9, 0.3, 0.2], [0, 0.1, -1], { g: 0.15 }), R: DOWN(k, -1) }),
    phone: k => ({ L: DOWN(k, 1), R: hand(k, -1, [0.165, 1.30, 0.06], [1, -0.7, 0.1], [0.05, 0.9, 0.3], [-0.95, 0, 0], { g: 0.8, th: 0.7 }) }),
};

// ── who's where. at: [degrees, meters out from the table's edge] or xz: [x, z]; ry: turned by so much (at) or to there (xz); h: sits that high; how: see above; plate, fork: which hand
const T3 = (a, d, how, more = {}) => ({ at: [a, d], how, ...more }), P3 = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), S = 0.46, BOTH = { plate: "L", fork: "R" };
const WIDE = {
    half: [-4.3, 5.1], win: 0, kitchen: [-3.15, -2.05], door: [3.05, 4.15], leaf: 0.55, lamp: [-0.05, 2.02, -0.25], house: [-0.14, -0.12],
    supper: { cam: { at: [0.14, 1.46, 3.22], to: [0.20, 1.03, 0], fov: 47 }, lulu: [-0.98, 1.66, 0.25], people: {
        six: T3(-74, 0.20, "eats", { h: S, fork: "R" }), peg: T3(-55, 0.16, "cuts", { mood: "warm", plate: "L" }), pot: P3(-1.24, -1.72, 0.62, "pot"), wants: T3(-14, 0.22, "plate", { h: S, ...BOTH }), robe: T3(3, 0.20, "eats", { h: S, fork: "R", mood: "warm" }), mother: P3(0.60, -2.18, -0.25, "baby", { mood: "content" }), winston: T3(26, 0.22, "leaf", { h: S }), tree2: T3(44, 0.22, "argues", { h: S, mood: laughs }), connie: T3(63, 0.18, "dish", { mood: "roar" }), curls: T3(82, 0.24, "plate", { h: S, ...BOTH, mood: laughs }), gus: T3(101, 0.28, "plate", { h: S, ...BOTH, mood: "content", ry: 0.35 }),
        win1: P3(-0.80, -2.38, PI - 0.3, "plate", BOTH), win2: P3(-0.30, -2.40, PI + 0.35, "plate", BOTH), tree1: P3(1.52, -2.32, -0.35, "argues", { mood: agog }), sofa: P3(2.42, -2.25, -0.75, "plate", { plate: "L" }), neighbor: P3(2.86, -2.05, -0.60, "plate", { ...BOTH, mood: laughs }), stoveman: P3(-2.62, -3.55, PI + 0.1, "stirs"), kid0: P3(3.50, -2.52, -0.45, "peeks", { mood: agog, g: -1 }), kid1: P3(3.92, -2.60, -0.60, "peeks", { mood: "content" }), arm: P3(-1.92, 0.55, 1.35, "plate", { ...BOTH, h: S }) } },
    window: { cam: { at: [-0.35, 2.02, 3.10], to: [0.22, 1.16, -1.0], fov: 47 }, lulu: [-1.15, 1.34, 1.05], people: {
        six: P3(-1.36, -2.32, PI - 0.95, "plate", { plate: "L" }), wants: P3(-0.98, -2.40, PI - 0.3, "hangs"), robe: P3(-1.02, -1.95, PI - 0.2, "plate", { plate: "L" }), peg: P3(-0.55, -2.36, PI - 0.25, "hangs"), kid0: P3(-0.20, -2.42, PI, "hangs"), kid1: P3(0.12, -2.38, PI - 0.4, "hangs"), win1: P3(-1.48, -1.82, PI - 1.05, "plate", { plate: "L" }), mother: P3(1.02, -2.34, PI + 0.9, "baby"), tree1: P3(1.36, -2.30, PI + 1.0, "hangs"), tree2: P3(1.22, -1.85, PI + 0.9, "hangs"), neighbor: P3(1.62, -1.95, PI + 1.0, "plate", { plate: "L" }), gus: P3(1.72, -1.30, PI + 1.2, "plate", { ...BOTH, mood: "amused" }), pot: P3(2.40, -1.72, -1.6, "pot"), winston: P3(1.98, -2.32, -1.15, "heart", { mood: "brood" }), win2: P3(2.55, -2.10, -1.3, "plate", { plate: "L" }), curls: P3(2.45, -1.15, -1.75, "plate", { plate: "L", mood: glad }), stoveman: P3(2.95, -1.70, -1.4, "heart"), connie: P3(-1.98, -2.36, 1.0, "phone"), arm: P3(-3.05, -2.30, 1.5, "plate", { plate: "L", up: 0.08 }), sofa: P3(-2.62, -2.05, 1.7, "hangs") } },
};
const TALL = {
    half: [-2.9, 3.0], win: -0.42, kitchen: [-2.86, -2.20], door: [1.42, 2.32], leaf: 1.0, lamp: [-0.05, 2.20, -0.25], house: [-0.18, -0.12],
    supper: { cam: { at: [0.22, 1.60, 3.20], to: [0.38, 1.06, -0.6], fov: 60 }, lulu: [-0.32, 1.62, 0.25], people: {
        peg: T3(-29, 0.16, "cuts", { mood: "warm", plate: "L" }), robe: T3(-15, 0.20, "eats", { h: S, fork: "R", mood: "warm" }), winston: T3(-2, 0.22, "leaf", { h: S }), wants: T3(11, 0.22, "plate", { h: S, ...BOTH }), connie: T3(24, 0.20, "dish", { mood: "roar" }), curls: T3(36, 0.20, "plate", { h: S, ...BOTH, mood: laughs }), gus: T3(62, 0.20, "plate", { h: S, ...BOTH, mood: "content" }), six: T3(-46, 0.20, "eats", { h: S, fork: "R" }), arm: T3(-64, 0.24, "plate", { h: S, ...BOTH }), tree2: T3(82, 0.22, "argues", { h: S, mood: laughs }), sofa: T3(101, 0.26, "plate", { h: S, plate: "L" }),
        pot: P3(-0.52, -2.18, 0.35, "pot"), win1: P3(-1.10, -2.36, PI - 0.9, "plate", BOTH), win2: P3(0.02, -2.42, PI + 0.55, "plate", BOTH), mother: P3(0.40, -2.24, -0.10, "baby", { mood: "content" }), neighbor: P3(1.14, -2.34, -0.35, "plate", { ...BOTH, mood: laughs }), tree1: P3(2.30, -1.70, -0.9, "argues", { mood: agog }), kid0: P3(1.60, -2.30, -0.30, "peeks", { mood: agog, g: -1 }), kid1: P3(2.02, -2.62, -0.45, "peeks", { mood: "content" }), stoveman: P3(-2.5, -3.5, PI, "stirs") } },
    window: { cam: { at: [0.62, 2.05, 3.20], to: [-0.25, 1.17, -1.0], fov: 60 }, lulu: [-0.04, 1.62, 1.05], people: {
        connie: P3(-1.72, -2.10, 0.95, "phone"), wants: P3(-1.42, -2.44, PI - 0.9, "hangs"), six: P3(-1.12, -2.42, PI - 0.75, "plate", { plate: "L" }), robe: P3(-1.20, -1.94, PI - 0.55, "plate", { plate: "L" }), peg: P3(-0.82, -2.30, PI - 0.55, "hangs"), kid0: P3(-0.52, -2.45, PI, "hangs"), kid1: P3(-0.20, -2.40, PI - 0.4, "hangs"),
        tree1: P3(0.22, -2.45, PI + 0.9, "hangs"), gus: P3(0.26, -2.00, PI + 1.25, "plate", { ...BOTH, mood: "amused" }), mother: P3(0.57, -2.36, PI + 1.2, "baby"), winston: P3(0.70, -2.02, -1.10, "heart", { mood: "brood" }), curls: P3(0.92, -1.62, -1.55, "plate", { plate: "L", mood: glad }), tree2: P3(1.10, -2.42, PI + 1.2, "hangs"), neighbor: P3(1.40, -2.10, PI + 1.2, "plate", { plate: "L" }), pot: P3(1.70, -1.60, -1.6, "pot"), win2: P3(2.05, -2.05, -1.3, "plate", { plate: "L" }), stoveman: P3(2.35, -1.45, -1.4, "heart"), win1: P3(-2.05, -1.62, 1.75, "plate", { plate: "L" }), arm: P3(-2.35, -2.05, 1.4, "plate", { plate: "L", up: 0.08 }), sofa: P3(-2.35, -1.35, 1.9, "hangs") } },
};

/** gray: floor, walls with a window and two doors in them, what's behind the doors, the table, a lamp */
function room(L, own) {
    const g = new THREE.Group(), b = new Bag(), [x0, x1] = L.half, [k0, k1] = L.kitchen, [d0, d1] = L.door, W0 = L.win - WIN / 2, W1 = L.win + WIN / 2, X = L.win, DH = 2.14, wall = "#dcd4c4", trim = "#efe9dc", floor = "#a9988a"; g.name = "FullRoomGray";
    b.box(x1 - x0, 0.04, FRONT - BACK, floor, (x0 + x1) / 2, -0.02, (FRONT + BACK) / 2).box(x1 - x0, 0.04, FRONT - BACK, "#e9e4d8", (x0 + x1) / 2, HIGH + 0.02, (FRONT + BACK) / 2); for (const [x, s] of [[x0, -1], [x1, 1]]) b.box(0.06, HIGH, FRONT - BACK, "#d3cabb", x + s * 0.03, HIGH / 2, (FRONT + BACK) / 2);
    const bit = (a, c, y0, y1) => { if (c - a > 0.01) b.box(c - a, y1 - y0, 0.08, wall, (a + c) / 2, (y0 + y1) / 2, BACK - 0.04); }; bit(x0, k0, 0, HIGH); bit(k0, k1, DH, HIGH); bit(k1, W0, 0, HIGH); bit(W0, W1, 0, SILL); bit(W0, W1, TOPS, HIGH); bit(W1, d0, 0, HIGH); bit(d0, d1, DH, HIGH); bit(d1, x1, 0, HIGH);
    for (const s of [-1, 1]) b.box(0.09, TOPS - SILL + 0.16, 0.12, trim, X + s * (WIN / 2 + 0.03), (SILL + TOPS) / 2, BACK + 0.03).box(0.24, TOPS - SILL + 0.10, 0.10, "#c9a79a", X + s * (WIN / 2 + 0.17), (SILL + TOPS) / 2 + 0.05, BACK + 0.12); b.box(WIN + 0.2, 0.10, 0.12, trim, X, TOPS + 0.03, BACK + 0.03).box(WIN + 0.3, 0.05, 0.22, trim, X, SILL - 0.02, BACK + 0.10); for (const x of [-0.62, 0.62]) b.box(0.045, TOPS - SILL, 0.05, trim, X + x, (SILL + TOPS) / 2, BACK);
    for (const [a, c] of [L.kitchen, L.door]) { for (const x of [a, c]) b.box(0.09, DH + 0.05, 0.14, trim, x, DH / 2, BACK); b.box(c - a + 0.18, 0.09, 0.14, trim, (a + c) / 2, DH + 0.04, BACK); }
    // the kitchen · the hall, warm, with coats: one sees out of it from everywhere, the door's open all the way
    b.box(k1 - k0 + 1.6, 3, 0.05, "#e3e9df", (k0 + k1) / 2, 1.5, BACK - 1.5).box(k1 - k0 + 1.6, 0.02, 1.5, floor, (k0 + k1) / 2, 0, BACK - 0.75).box(k1 - k0 + 1.4, 0.90, 0.55, "#b9b2a6", (k0 + k1) / 2, 0.45, BACK - 1.2); potG(b, "#8c8680", (k0 + k1) / 2 - 0.1, BACK - 1.15, 0.90, 1.15);
    b.box(d1 - d0 + 2.4, 3, 0.05, "#f2d3a4", (d0 + d1) / 2 + 0.4, 1.5, BACK - 1.45).box(d1 - d0 + 2.4, 0.02, 1.5, "#b98f66", (d0 + d1) / 2 + 0.4, 0, BACK - 0.75); for (let i = 0; i < 4; i++) b.cyl(0.05, 0.14, 0.80, ["#7f94a4", "#c0a067", "#94606a", "#7a977f"][i], (d0 + d1) / 2 - 0.15 + i * 0.27, 1.15, BACK - 1.33, 0, 0, 0, 9);
    { const w = d1 - d0 - 0.02, a = L.leaf; b.box(0.04, DH - 0.02, w, "#7f9c90", d1 + 0.05 + sin(a) * w / 2, DH / 2, BACK + 0.06 + cos(a) * w / 2, 0, a, 0); }
    // the table: the wood stays gray, the green in the middle isn't ours
    b.cyl(R, R - 0.02, 0.055, "#b8a48c", 0, TOP - 0.0285, 0, 0, 0, 0, 64).cyl(R - 0.10, R - 0.10, 0.06, "#9c8970", 0, TOP - 0.08, 0, 0, 0, 0, 40); for (const a of [45, 135, 225, 315]) { const [x, z] = G(a, 1.05); b.cyl(0.055, 0.045, TOP - 0.10, "#9c8970", x, (TOP - 0.10) / 2, z, 0, 0, 0, 12); }
    const m = b.done("RoomGray"); own(m.geometry); m.castShadow = false; g.add(m);
    { const q = new Bag(), [x, y, z] = L.lamp; lathe(q, [[0.07, 0.27], [0.12, 0.255], [0.24, 0.16], [0.335, 0.02], [0.345, -0.05], [0.335, 0.005], [0.23, 0.15], [0.11, 0.24]], "#e7b877", x, y, z, 26); q.rod([x, y + 0.26, z], [x, HIGH, z], 0.007, "#6a6058"); const l = q.done("Lamp"); own(l.geometry); l.material = own(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: "#a8672a", emissiveIntensity: 0.5 })); l.castShadow = false; g.add(l); }
    return g;
}
/** as big as what'll stand there, and nothing else: the board with its house (it gets 25 draws) */
function grayBoard(L, own) { const b = new Bag(), [x, z] = L.house; b.cyl(GREEN, GREEN, 0.012, "#a9bd92", 0, 0.006, 0, 0, 0, 0, 56).box(2 * GREEN - 0.05, 0.004, 0.14, "#8f8a88", 0, 0.013, 0.22).box(0.15, 0.004, 2 * GREEN - 0.05, "#8f8a88", -0.46, 0.0135, 0).box(0.33, 0.35, 0.165, "#b98a78", x, 0.187, z).box(0.36, 0.05, 0.19, "#8a6a5e", x, 0.385, z); for (const [a, r, h] of [[70, 0.65, 0.12], [-80, 0.65, 0.12], [150, 0.7, 0.10], [215, 0.75, 0.10], [40, 0.95, 0.09], [110, 0.95, 0.10], [-40, 0.95, 0.10]]) { const [c, v] = G(a, r); b.box(0.11, h, 0.09, "#cfc4b4", c, 0.012 + h / 2, v); } const m = b.done("BoardGray"); own(m.geometry); return m; }
/** the street far down, and in the middle something as big as what walks there */
function grayView(own) { const b = new Bag(); b.box(26, 12, 0.02, "#8e90b8", 0, 3.4, -16).box(26, 0.02, 14, "#7f7c8c", 0, -1.7, -8.5).box(26, 0.02, 3.6, "#5f6072", 0, -1.68, -9.0); for (let i = 0; i < 5; i++) b.box(3.4, 5.2 + (i * 7 % 3) * 0.7, 2, ["#a58478", "#b9a088", "#97746c", "#b3917c", "#a07c70"][i], -7.2 + i * 3.6, 1.0, -14.6); b.box(0.10, 2.6, 0.10, "#b9c0c8", 0.1, -0.2, -6.0).box(0.66, 0.78, 0.06, "#5f86b0", 0.1, 1.2, -6.0).box(1.6, 0.5, 0.3, "#b48a60", 0.35, -0.35, -5.9); const m = b.done("ViewGray"); own(m.geometry); m.castShadow = m.receiveShadow = false; return m; }
const plateful = b => { lathe(b, PLATE, "#e8e2d4", 0, 0, 0, 14); return b.ball(0.044, 0.018, 0.030, "#c9824a", -0.022, 0.026, 0.010, 6).ball(0.030, 0.020, 0.028, "#ecca7c", 0.034, 0.026, 0.020, 6).ball(0.026, 0.012, 0.022, "#6fae4c", 0.018, 0.024, -0.036, 5); };

/** lulu in the lists: [x, z, how far she's turned to the right] · stand: somebody else in Lulu's place (for a test without a screen) */
export function fullroom({ wide = true, lulu = true, stand = null } = {}) {
    const L = wide ? WIDE : TALL, mine = [], own = x => { mine.push(x); return x; }, obj = new THREE.Group(), who = {}; obj.name = "FullRoom"; obj.add(room(L, own));
    const board = new THREE.Group(), view = new THREE.Group(), dummies = [grayBoard(L, own), grayView(own)]; board.position.set(0, TOP, 0); view.position.set(L.win, SILL, BACK); board.add(dummies[0]); view.add(dummies[1]); obj.add(board, view);
    for (const n of Object.keys(L.supper.people)) { const p = CAST[n](); if (p.wear) p.wear(n === "six" || n === "robe" ? { kippah: false } : {}); if (p.soaked) p.soaked(false); obj.add(p.obj); who[n] = { name: n, p, obj: p.obj, now: null }; } baby(who.mother, { push: (...l) => l.forEach(own) });
    if (lulu) { const p = stand ? stand() : CAST_.lulu(); if (!stand) p.wear({ bag: false, shades: false }); obj.add(p.obj); who.lulu = { name: "lulu", p, obj: p.obj }; }
    // what there's many of: one draw each
    const names = Object.keys(who), folk = names.filter(n => n !== "lulu"), bag = (n, f) => { const b = new Bag(); f(b); return b.done(n); }, many = (name, m, n, hue) => { const I = new THREE.InstancedMesh(own(m.geometry), m.material, n); I.name = name; I.frustumCulled = false; I.castShadow = I.receiveShadow = name === "Chairs"; own(I); obj.add(I); if (hue) for (let i = 0; i < n; i++) I.setColorAt(i, new THREE.Color(hue(i))); return I; };
    const CH = many("Chairs", chair(0), 16, () => "#ffffff"), SL = many("Slippers", bag("Slippers", b => b.ball(0.057, 0.036, 0.082, "#ffffff", 0, 0.012, 0.020, 7).ball(0.059, 0.018, 0.106, "#fff6e4", 0, -0.012, 0.002, 7)), folk.length * 2, i => SLIP[folk[i >> 1]]), PLA = many("Plates", bag("Plates", plateful), 24), FO = many("Forks", bag("Forks", forkG), 24);
    const M = new THREE.Matrix4(), inv = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new V(), v2 = new V(), size = new V(), one = new V(1, 1, 1), up = new V(0, 1, 0), off = new THREE.Matrix4().makeTranslation(0, -0.040, 0.035);
    { const pot = bag("Pot", b => { potG(b, "#c98a5a", 0, 0); lathe(b, [[0.146, 0.156], [0.10, 0.180], [0.02, 0.190], [0.001, 0.190]], "#c98a5a"); }), dish = bag("Dish", b => b.box(0.34, 0.055, 0.22, "#8aa0b0", 0, 0, 0).box(0.31, 0.02, 0.19, "#c98a5a", 0, 0.03, 0)); for (const [m, w, at] of [[pot, "pot", [0, 0.90, 0.33]], [dish, "connie", [0, 0.94, 0.42]]]) { const k = who[w].obj.scale.y; own(m.geometry); m.position.set(...at).divideScalar(k); m.scale.setScalar(1 / k); who[w].obj.add(m); who[w].has = m; } }
    let laid = null, now = "";
    /** plates and glasses where somebody sits, and a cake */
    const lay = sc => { if (laid) { obj.remove(laid); laid.geometry.dispose(); } const b = new Bag(); for (const n in sc.people) { const P = sc.people[n]; if (!P.at || P.plate || n === "winston" || n === "connie") continue; const [x, z] = G(P.at[0], R - 0.17); lathe(b, PLATE, "#e8e2d4", x, TOP, z, 14); b.ball(0.044, 0.018, 0.030, "#d99a4e", x, TOP + 0.026, z, 6); } for (let i = 0; i < 9; i++) { const [x, z] = G(-100 + i * 31, R - 0.13 - (i % 2) * 0.09); lathe(b, GLASS, ["#e7a94e", "#d9d2c4", "#8cc0b0"][i % 3], x, TOP, z, 9); }
        b.cyl(0.17, 0.12, 0.012, "#f3efe4", 0.10, TOP + 0.006, R - 0.20, 0, 0, 0, 24).cyl(0.13, 0.13, 0.10, "#d98f8f", 0.10, TOP + 0.062, R - 0.20, 0, 0, 0, 22); laid = b.done("Laid"); laid.castShadow = false; obj.add(laid); };
    const place = (w, P, s) => { const p = w.p, k = p.obj.scale.y, [x, z] = P.at ? G(P.at[0], R + P.at[1]) : P.xz, ry = P.at ? -P.at[0] * D + (P.ry || 0) : P.ry; w.now = P; p.def = { ...p.def, poses: { ...p.def.poses, [s]: { spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], ...(P.h ? sat(k, p, P.h) : stood), ...HOW[P.how](k, p, P) } } }; p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; p.pose(s, 0); p.feel(P.mood || (s === "window" ? agog : glad)); if (w.has) w.has.visible = P.how === "pot" || P.how === "dish"; return [x, z, ry]; };
    const u = { obj, who, L, wide, board, view, sitting: [], get now() { return now; }, cams: { supper: L.supper.cam, window: L.window.cam }, dummies(on) { dummies.forEach(m => { m.visible = on; }); return u; },
        scene(s) {
            const sc = L[s], hue = new THREE.Color(); let i = 0; now = s; u.sitting = []; const sets = (x, z, ry, c) => { CH.setMatrixAt(i, M.compose(v.set(x, 0, z), q.setFromAxisAngle(up, ry), one)); CH.setColorAt(i++, hue.set(c).multiplyScalar(1.6)); };
            for (const n of folk) { const P = sc.people[n], at = place(who[n], P, s); if (P.h) { u.sitting.push(n); sets(...at, ["#d8c8b4", "#b8c4c0", "#d0b49c"][i % 3]); } } { const [x, z, y] = sc.lulu, w = who.lulu; if (w) { w.obj.position.set(x, 0, z); w.obj.rotation.y = PI - y; } } sets(0.66, 1.98, PI - 0.35, "#d9b08a"); CH.count = i; CH.instanceMatrix.needsUpdate = CH.instanceColor.needsUpdate = true; lay(sc); return u; },
        lights(set) { set.sun.intensity = 0.9; set.sun.color.set("#ffe2bd"); set.sun.position.set(1.4, 4.4, 4.2); set.hemi.color.set("#fff0d8"); set.hemi.groundColor.set("#93705a"); set.hemi.intensity = 1.05; const [x, y, z] = L.lamp, a = own(new THREE.PointLight("#ffcf8a", 7, 8, 1.4)), c = own(new THREE.PointLight("#ffd9a0", 3.5, 4.5, 1.4)); a.position.set(x, y - 0.1, z); c.position.set((L.door[0] + L.door[1]) / 2, 2.2, BACK - 0.45); obj.add(a, c); return u; },
        update(dt) {
            for (const n of names) who[n].p.update(dt, {}); obj.updateMatrixWorld(true); inv.copy(obj.matrixWorld).invert(); let a = 0, f = 0;
            folk.forEach((n, i) => { const w = who[n], o = w.obj, k = o.scale.y, P = w.now, H = w.p.world(); size.setScalar(1 / k); [w.p.B.footL, w.p.B.footR].forEach((b, j) => SL.setMatrixAt(i * 2 + j, M.multiplyMatrices(inv, b.matrixWorld).multiply(off)));
                if (P.plate) { v.copy(H["prop" + P.plate].p); v.y += 0.012 / k; v.z += 0.02 / k; PLA.setMatrixAt(a++, M.compose(v, q.identity(), size).premultiply(o.matrix)); }
                if (P.fork) { v.copy(H["prop" + P.fork].p); v2.set(0, v.y + 0.02 / k, v.z + 0.30 / k); q.setFromRotationMatrix(M.lookAt(v2, v, up)); FO.setMatrixAt(f++, M.compose(v, q, size).premultiply(o.matrix)); } });
            PLA.count = a; FO.count = f; for (const I of [SL, PLA, FO]) I.instanceMatrix.needsUpdate = true; return u; },
        dispose() { obj.removeFromParent(); for (const n of names) who[n].p.obj.removeFromParent(); if (laid) laid.geometry.dispose(); mine.forEach(o => o.dispose && o.dispose()); } };
    return u.scene("supper");
}
