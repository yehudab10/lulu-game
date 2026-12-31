// features/athome/hillroom.js — WHO'S IN THE ROOM IN 6.4, in the full room's own measures (fullroom.js), and the phone book
//     layout64(u)     the pictures: phone64 (by the telephone: she leafs; behind her Peg hangs up) · hill64 (the table and the window, nobody in front of it) · view64 (nobody at all: we're out there) · crowd64 (from the window: Connie, and everybody three deep) · leave64 (the door: somebody takes the kids by the hand, somebody folds the foil over his dish)
//     phoneBook(u)    P.shut, P.open: the same book · P.leafs(k): one page on its way over, 0 … 1 · P.dispose()        foilOver(u, name)   F.folds(k)
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { BACK, HOW, stood } from "./fullroom.js";
/** a row of street lamps on the board, along the sidewalk behind the bow, and the ones that belong to it outside: there since 6.3, and in 6.4 one can run along them */
export const LAMPS64 = [-0.40, -0.285, -0.17, -0.055, 0.06, 0.205].map(x => [x, 0.215]), POSTS = [-8.2, -2.6, 0, 5.2];
const V = THREE.Vector3, PI = Math.PI, _v = new V(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = k => (k = cl(k), k * k * (3 - 2 * k)), N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more });
export function layout64(u) {
    const w = u.wide, L = u.L, cam = L.window.cam, more = o => ({ glass: true, lay: "empty", cam, ...o }), at = PI, glad = { smile: 0.6, browL: 0.5, browR: 0.5, wide: 0.2 };
    u.adds("hill64", more({ lulu: null, people: w ? { kid1: N(L.win + 1.42, -2.25, PI + 0.8, "hangs") } : { kid1: N(L.win + 1.36, -2.30, PI + 0.9, "hangs") } })); u.adds("view64", more({ lulu: null, people: {} }));
    // D.held: where the receiver is while Peg has it; D.grabs 0 … 1: her hand's there; D.shut 0 … 1: the book's closed, and she looks how thick it is
    const D = u.call63 = { takes: 0, has: 0, clamps: 0, at: null, alone: true, held: new V(), grabs: 0, leaf: 0, shut: 0 }, ph = D.phone = [L.kitchen[1] + (w ? 0.34 : 0.27), 1.44, BACK + 0.05];
    D.peg = [ph[0] - (w ? 0.40 : 0.35), BACK + 0.36]; D.from = [(L.kitchen[0] + L.kitchen[1]) / 2, BACK - 0.70];
    u.adds("phone64", more({ people: { peg: { ...N(...D.peg, 1.15, "hangs"), how: (k, p) => ({ ...stood, ...HOW.hangs(k, p), live(S) { const g = soft(D.grabs); if (g > 0) { _v.copy(D.held); p.obj.worldToLocal(_v); const f = [0.45, 0.35, 0.80], h = [_v.x - f[0] * 0.09 / k, _v.y - f[1] * 0.09 / k, _v.z - f[2] * 0.09 / k]; S.R = { ...S.R, h: S.R.h.map((x, i) => x + (h[i] - x) * g), e: [-1, -0.8, -0.1], f, p: [0.6, 0.1, -0.6], g: 0.3 + 0.5 * g, th: 0.6 }; S.head[0] += 0.10 * g; } } }), sees: [ph[0], 1.1, BACK + 0.1] } },
        lulu: { xz: [ph[0] + (w ? 1.12 : 0.47), BACK + 1.02], ry: w ? -0.30 : -0.12, mood: { smirk: 0.1, wide: 0.45, press: 0.2, browL: -0.35, browR: -0.35 }, look: [ph[0] + 0.7, 0.75, BACK + 2.0], how: (k, p) => ({ ...HOW.hangs(k, p), ...stood, spine: [0.05, 0, 0], chest: [0.08, 0, 0], neck: [0.05, 0, 0], head: [0.16, 0, 0], L: hand(k, 1, [0.10, 0.985, 0.30], [1, -0.7, -0.3], [-0.55, 0.05, 0.82], [0, 1, 0], { g: 0.15 }), R: hand(k, -1, [0.14, 1.06, 0.30], [1, -0.7, -0.3], [-0.35, -0.10, 0.90], [0.1, -0.95, 0.1], { g: 0.3, ix: 0.15 }), live(S) { const c = soft(D.shut), s = Math.sin(D.leaf * PI); if (S.R && S.R.h) { S.R.h[0] += (0.16 * s * (1 - c)) / k; S.R.h[1] += (0.05 * s * (1 - c) + 0.02 * c) / k; } S.head[0] += -0.05 * c; S.head[2] += 0.10 * c; S.chest[0] -= 0.03 * c; } }) } }));
    // three deep, their chins on each other's shoulders
    const rows = w ? { connie: N(-0.60, 2.28, at - 0.12, "heart"), winston: N(0.66, 2.36, at, "heart"), peg: N(1.22, 2.52, at + 0.1, "heart"), curls: N(-1.18, 2.62, at - 0.2, "heart"), neighbor: N(-0.18, 2.80, at, "heart"), robe: N(0.34, 2.82, at, "hangs"), gus: N(1.62, 2.86, at + 0.2, "hangs"), wants: N(-1.62, 2.98, at - 0.3, "hangs"), six: N(0.86, 3.10, at, "hangs"), win1: N(-0.74, 3.12, at, "hangs"), win2: N(0.10, 3.28, at, "heart"), sofa: N(1.28, 3.36, at, "hangs"), kid0: N(-0.42, 1.92, at - 0.25, "hangs"), kid1: N(0.98, 1.86, at + 0.3, "hangs") }
        : { connie: N(-0.46, 2.30, at - 0.08, "heart"), winston: N(0.50, 2.40, at, "heart"), neighbor: N(-0.12, 2.82, at, "heart"), peg: N(-0.72, 2.86, at, "heart"), gus: N(0.80, 2.92, at + 0.1, "hangs"), robe: N(0.30, 2.96, at, "hangs"), curls: N(-0.42, 3.34, at, "heart"), win1: N(0.56, 3.40, at, "hangs"), sofa: N(0.06, 3.46, at, "hangs"), kid0: N(0.40, 1.90, at + 0.2, "hangs") };
    for (const n in rows) rows[n].mood = glad;
    u.adds("crowd64", more({ lulu: { xz: [0.02, 1.78], ry: PI, mood: { smile: 0.8, glad: 0.4, wide: 0.45, browL: -0.2, browR: -0.2 }, look: [L.win, 1.42, -2.4], how: k => ({ ...stood, spine: [0.12, 0, 0], chest: [0.10, 0, 0], head: [0.04, 0, 0], L: REST(k, 1, 0.26, TOP + 0.030, 0.33), R: REST(k, -1, 0.14, TOP + 0.030, 0.36) }) }, people: rows }));
    // the first ones go: he has a kid by each hand; the other one's folding
    const [a, b] = L.door, m = (a + b) / 2, side = (k, g) => hand(k, g, [0.30, 0.70, 0.06], [1, -0.4, -0.5], [0.20, -0.92, 0.1], [-0.5, 0, -0.6], { g: 0.6 }), x0 = w ? m - 0.55 : m - 0.42; D.out = [[m, -2.30], [m, -3.75]]; D.dad = x0;
    const kid = g => (k, p) => ({ ...stood, ...HOW.hangs(k, p), [g > 0 ? "L" : "R"]: hand(k, g, [0.20, 0.72, 0.03], [1, 0.2, -0.4], [0.35, 0.90, 0], [-0.4, 0, -0.8], { g: 0.6 }) }), sulk = { sees: [0, 0.9, 0.3], mood: { sad: 0.45, browL: 0.4, browR: 0.4 } };
    u.adds("leave64", more({ lulu: null, people: { neighbor: N(x0, -1.05, at - 0.1, k => ({ ...stood, L: side(k, 1), R: side(k, -1) })), kid0: N(x0 - 0.42, -1.00, at + 0.05, kid(-1), sulk), kid1: N(x0 + 0.42, -1.00, at - 0.1, kid(1), sulk), win1: N(x0 - (w ? 1.12 : 0.80), w ? -1.42 : -1.95, w ? 0.5 : 0.45, "dish", { mood: { smile: 0.4 }, sees: [x0 - 0.9, 0.95, -0.9] }) } })); return u;
}
/** the lens by the telephone, and the one by the door, go by where those are */
export const shots64 = u => { const [x, , z] = u.call63.phone, [a, b] = u.L.door, m = (a + b) / 2, d = u.call63.dad; return {
    phone: { up: [x + 0.22, 1.52, z + 3.45, x + 0.20, 1.06, z + 0.5, 52], wide: [x + 0.52, 1.44, z + 2.75, x + 0.52, 1.17, z + 0.7, 38] },
    tuck: { up: [0.30, 1.84, 2.16, 0.18, 0.86, 0.62, 58], wide: [0.50, 1.62, 2.10, 0.26, 0.84, 0.72, 46] },
    crowd: { up: [0.10, 1.80, -0.62, 0.02, 1.26, 2.30, 46], wide: [0.24, 1.62, -0.30, 0.06, 1.18, 2.30, 44] },
    leave: { up: [d - 0.20, 1.66, 1.75, m - 0.66, 1.12, -2.0, 54], wide: [d - 0.30, 1.52, 1.75, m - 0.50, 1.16, -2.0, 38] },
}; };
// ── A PHONE BOOK, THE YELLOW ONE, as thick as they were
const YELLOW = "#e9b93c", PAGES = "#f1e7cd", W = 0.215, D_ = 0.275, H_ = 0.062;
export function phoneBook() {
    const mine = [], shut = new THREE.Group(), open = new THREE.Group(), put = (b, n, to) => { const m = b.done(n); mine.push(m.geometry); m.castShadow = true; to.add(m); return m; };
    { const b = new Bag(); b.box(W, 0.0035, D_, YELLOW, 0, H_, 0).box(W, 0.0035, D_, YELLOW, 0, 0.002, 0).box(0.004, H_, D_, YELLOW, -W / 2, H_ / 2, 0).box(W - 0.010, H_ - 0.004, D_ - 0.010, PAGES, 0.001, H_ / 2, 0); for (let i = 1; i < 9; i++) b.box(W - 0.0085, 0.0008, D_ - 0.0085, "#d8caa4", 0.001, H_ * i / 9, 0); b.box(0.135, 0.001, 0.060, "#fff8e2", 0.005, H_ + 0.0025, -0.055).box(0.150, 0.001, 0.007, "#3a332a", 0.005, H_ + 0.0025, -0.105).box(0.10, 0.0012, 0.010, "#3a332a", 0.005, H_ + 0.0030, -0.062).box(0.07, 0.0012, 0.007, "#3a332a", 0.005, H_ + 0.0030, -0.042);
        // (a receiver on its cover)
        b.rod([-0.040, H_ + 0.003, 0.055], [0.050, H_ + 0.003, 0.055], 0.0065, "#3a332a", 6).ball(0.016, 0.004, 0.016, "#3a332a", -0.042, H_ + 0.003, 0.066, 8).ball(0.016, 0.004, 0.016, "#3a332a", 0.052, H_ + 0.003, 0.066, 8); put(b, "PhoneBook", shut); }
    { const b = new Bag(), t = H_ / 2; for (const g of [-1, 1]) { const a = g * 0.14; b.box(W, t, D_ - 0.010, PAGES, g * (W / 2 - 0.002), t / 2 + 0.012, 0, 0, 0, -a * 0.5).box(W + 0.006, 0.0035, D_, YELLOW, g * W / 2, 0.006, 0, 0, 0, -a * 0.5); for (let c = 0; c < 3; c++) for (let i = 0; i < 13; i++) b.box(0.046 - 0.012 * ((i * 7 + c) % 3) / 2, 0.0008, 0.0045, "#8f8570", g * (0.040 + c * 0.062), t + 0.0135 + (0.040 + c * 0.062 - W / 2) * -0.07, -0.115 + i * 0.019, 0, 0, -a * 0.5); } put(b, "PhoneBookOpen", open); }
    const leaf = put(new Bag().box(W - 0.012, 0.0012, D_ - 0.016, "#fbf3dc", (W - 0.012) / 2, 0, 0), "Page", open); leaf.position.y = H_ / 2 + 0.013;
    return { shut, open, leafs(k) { leaf.visible = k > 0.01 && k < 0.99; leaf.rotation.z = 0.08 + (PI - 0.16) * soft(k); return this; }, dispose() { shut.removeFromParent(); open.removeFromParent(); mine.forEach(q => q.dispose()); } };
}
/** his dish (it was Connie's), and the foil that he folds back over it */
export function foilOver(u, name) {
    const has = u.who.connie.has, dish = new THREE.Mesh(has.geometry, has.material), to = u.who[name], k = to.obj.scale.y, g = new THREE.BufferGeometry(), P = [], C = [], NX = 10, NZ = 7, ix = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const r = Math.sin(i * 7.3 + j * 3.1) * 0.5 + Math.sin(i * 2.7 - j * 5.9) * 0.5; P.push((i / NX - 0.5) * 0.37, 0.006 * r, -j / NZ * 0.25); const c = 0.72 + 0.26 * r; C.push(c, c, c * 1.03); } for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; ix.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.42, side: THREE.DoubleSide, emissive: "#8a8f98", emissiveIntensity: 0.25 }), M = new THREE.Mesh(g, m); M.name = "Foil"; M.scale.setScalar(1 / k); to.obj.add(M);
    const F = { folds(x) { const e = soft(x); M.position.set(0, 0.986 / k, 0.545 / k); M.rotation.x = 1.9 * (1 - e); return F; }, on(yes) { M.visible = yes; if (yes) { dish.position.set(0, 0.94 / k, 0.42 / k); dish.scale.setScalar(1 / k); to.obj.add(dish); } else dish.removeFromParent(); return F; }, dispose() { F.on(false); M.removeFromParent(); g.dispose(); m.dispose(); } }; return F.folds(0).on(false);
}
