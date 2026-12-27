// features/chess — ♟️ THE CHESS SET ON THE TABLE IS A GAME (ci/playable-in, the owner 2026-12-27: "make them playable"). It stands in every house whose family plays
// (homes/who.js, hobby "chess": 1 in 12). Real chess (rules.js) against whoever is home: they call their moves from across the room and she moves the pieces for
// them. The game stays on the table: she comes back a week later and it's still there. Where she sneaked in she may make ONE move and go; they answer, and wonder.
//
//   ctx.chess.board(rt) → the set (a Group: a board, 64 squares, 32 pieces: 9 draws)      ctx.chess.add(rt, P) → { label, open }
//        P: { id, set, x, z (where she stands), key (whose house: the game is kept by it), house { V } }
//   ctx.chess.play → play.js once it's fetched, beside a board (tests)
//
// Nothing pays. It's no work: Shabbos is fine (Yom Kippur isn't). Dina's mode: none. Save: store("chess") { g: { house: { p, by, d, s } }, w: { kind: [won, lost, drawn] } }.
// Friends see the board as it stands and one can take Black (d.x.cb). Event: chess:over { by, r: 1 | -1 | 0, n }. ARCHITECTURE › Chess; tests `chessrules`, `chess`.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";

export const S = store("chess", { g: {}, w: {} });
export const SQ = 0.05, UP = 0.021;
let M = null, coming = null;
const load = () => coming || (coming = import("./play.js").then(m => (ctx.chess.play = M = m), e => { coming = null; throw e; }));
/** The six shapes, × SQ: a turned foot and body (radius, height, from the ground up) and boxes for what a lathe can't do: the castle's battlements, the horse's
 *  head, the queen's points. (The king wears a ball: no cross on anybody's head in these houses.) */
const FOOT = [[0.37, 0], [0.37, 0.12], [0.24, 0.22]];
const SHAPE = [[...FOOT, [0.13, 0.5], [0.23, 0.56], [0.13, 0.62], [0.2, 0.74], [0.21, 0.86], [0.12, 0.98], [0, 1.02]], [...FOOT, [0.27, 0.4], [0.2, 0.52], [0, 0.52]], [...FOOT, [0.13, 0.8], [0.26, 0.88], [0.14, 0.96], [0.23, 1.14], [0.18, 1.38], [0.05, 1.54], [0.08, 1.6], [0, 1.68]],
    [...FOOT, [0.23, 0.82], [0.33, 0.9], [0.33, 1.02], [0.18, 1.02], [0, 0.98]], [...FOOT, [0.14, 1.08], [0.29, 1.16], [0.16, 1.24], [0.33, 1.62], [0.12, 1.6], [0.1, 1.74], [0, 1.78]], [...FOOT, [0.17, 1.12], [0.32, 1.2], [0.2, 1.28], [0.3, 1.66], [0.13, 1.78], [0.15, 1.92], [0.08, 2.04], [0, 2.06]]];
const ring = (n, r, y, w, h) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return [w, h, w, Math.sin(a) * r, y, Math.cos(a) * r, 0, a]; });
const EXTRA = [[], [[0.24, 0.62, 0.34, 0, 0.78, 0.06, 0.28, 0], [0.22, 0.26, 0.52, 0, 1.06, -0.14, 0.3, 0], [0.08, 0.2, 0.1, -0.07, 1.27, 0.1, 0, 0], [0.08, 0.2, 0.1, 0.07, 1.27, 0.1, 0, 0], [0.07, 0.62, 0.12, 0, 0.86, 0.26, 0.28, 0]], [], ring(4, 0.24, 1.12, 0.17, 0.2), ring(6, 0.28, 1.68, 0.1, 0.18), []];
/** Lathe + boxes as one geometry. */
function shape(q, X) {
    const parts = [new THREE.LatheGeometry(q.map(([a, b]) => new THREE.Vector2(a, b)), 12), ...X.map(([w, h, d, x, y, z, rx, ry]) => new THREE.BoxGeometry(w, h, d).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)).setPosition(x, y, z)))], P = [], N = [], I = [];
    for (const g of parts) { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + b); g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g.scale(SQ, SQ * 0.95, SQ);
}
function board(rt) {
    const g = new THREE.Group(), own = rt.own.bind(rt), std = o => own(new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.5 }, o))), m4 = new THREE.Matrix4(), C = new THREE.Color(); g.name = "Chess";
    const base = new THREE.Mesh(own(new THREE.BoxGeometry(SQ * 8.7, 0.018, SQ * 8.7)), std({ color: "#4E342E" })); base.position.y = 0.009; base.castShadow = base.receiveShadow = true; g.add(base);
    const cells = new THREE.InstancedMesh(own(new THREE.BoxGeometry(SQ * 0.98, 0.004, SQ * 0.98)), std({}), 64); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { cells.setMatrixAt(r * 8 + f, m4.makeTranslation((f - 3.5) * SQ, 0.0195, (3.5 - r) * SQ)); cells.setColorAt(r * 8 + f, C.set((f + r) % 2 ? "#F3E3C3" : "#8D5A3B")); } cells.receiveShadow = true; g.add(cells);
    const kinds = SHAPE.map((q, i) => { const geo = shape(q, EXTRA[i]); if (i === 1) geo.rotateY(-0.95);          // (a horse is told by its side)
        const m = new THREE.InstancedMesh(own(geo), std({ roughness: 0.4 }), i ? 18 : 16); m.frustumCulled = false; m.castShadow = true; m.count = 0; for (let k = 0; k < m.instanceMatrix.count; k++) m.setColorAt(k, C.set("#ffffff")); g.add(m); return m; });
    // (the start, or whatever was left on it, from the 64 letters: play.js draws it from then on)
    g.userData.kinds = kinds; g.userData.show = s => { const n = kinds.map(() => 0), L = "pnbrqk"; for (let i = 0; i < 64; i++) { const c = s[i], k = L.indexOf(c.toLowerCase()); if (k < 0) continue; const w = c !== c.toLowerCase(), m = kinds[k], j = n[k]++; if (j >= m.instanceMatrix.count) continue; m.setMatrixAt(j, (w ? m4.identity() : m4.makeRotationY(Math.PI)).setPosition(((i & 7) - 3.5) * SQ, UP, (3.5 - (i >> 3)) * SQ)); m.setColorAt(j, C.set(w ? "#FFF6E0" : "#5A3F4C")); } kinds.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); };
    rt.add(g); return g;
}
const START = "RNBQKBNRPPPPPPPP" + ".".repeat(32) + "pppppppprnbqkbnr";
function add(rt, P) {
    if (!rt || !P || !P.set || (ctx.G && ctx.G.mode === "dina")) return null; const g = S.g[P.key]; P.set.userData.show(g ? g.p : START);
    // (White is on her side of the table)
    P.set.rotation.y = Math.round(Math.atan2(P.x - P.set.position.x, P.z - P.set.position.z) / (Math.PI / 2)) * Math.PI / 2;
    const L = rt.data.chess || (rt.data.chess = []); L.push(P); if (L.length === 1) rt.timers.push({ min: 0.2, max: 0.2, t: 0.6, gate: false, mine: true, fn: () => { if (!(ctx.party && ctx.party.active)) return; if (M) M.watch(rt, L); else load().catch(() => 0); } });
    if (g && P.house && P.house.V.mode === "guest") load().then(m => m.recall(rt, P, S)).catch(() => 0);
    return { label: () => { load().catch(() => 0); return M ? M.label(rt, P, S) : "♟️ Play chess"; }, open: () => ctx.seasons && ctx.seasons.is("yomKippur") ? rt.bubble("Not today.", rt.lulu.obj, 2) : load().then(m => m.sit(rt, P, S), e => console.warn("[chess]", e)) };
}
ctx.chess = { board, add, S, load, play: null, START };
