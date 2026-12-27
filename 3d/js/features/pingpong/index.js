// features/pingpong — 🏓 TABLE TENNIS (ci/playable-in, the owner 2026-12-27: "make them playable"). One engine for every table indoors: Kumquat's atrium, the
// federal camp's yard, the sem's dorm. A room says where a table stands and who hangs around it; this file builds the table (three meshes) and its ✋; the game
// (play.js: her hands, the ball, the other player, friends) is fetched when she comes near.
//
//   ctx.pingpong.add(rt, { id, x, z, ry, foe (people.js), color, rest() }) → the table     ry: which way side 1 is seen from side 0's end (she plays from the near end)
//   ctx.pingpong.play → play.js once it's there (tests) · publicWire() / wireOk(): what strangers in a public room see of a game (d.tt, on her EVERYONE update)
//
// First to 7, by two. Nothing is bet and nothing pays: who you've beaten, your longest rally. Save: store("pingpong") { vs: { foe: [won, lost] }, rally, n, pals }.
// Shabbos / Yom Tov: the paddles are put away. Dina's mode: none. Event: pingpong:over { foe | pal, won, score, rally }. ARCHITECTURE › Table tennis; tests `pingpong*`.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { restWord } from "../seasons/restword.js";
import { PEOPLE } from "./people.js";
import { T } from "./rules.js";

export const S = store("pingpong", { vs: {}, rally: 0, n: 0, pals: 0 });
export const TOP = 0.76;
let M = null, coming = null;
const load = () => coming || (coming = import("./play.js").then(m => (ctx.pingpong.play = M = m), e => { coming = null; throw e; }));

/** Boxes in one colour as one mesh. L: [[w, h, d, x, y, z, rx?], …] */
export function boxes(rt, color, L, opts = {}) {
    const P = [], N = [], I = [], U = [], m4 = new THREE.Matrix4(), e = new THREE.Euler();
    for (const [w, h, d, x, y, z, rx = 0] of L) { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(m4.makeRotationFromEuler(e.set(rx, 0, 0)).setPosition(x, y, z)); const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(i + b); g.dispose(); }
    const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, opts)))); m.receiveShadow = true; return m;
}
function build(rt, D) {
    const g = new THREE.Group(), W = T.W * 2, L = T.L * 2; g.name = "PingPong"; g.position.set(D.x, 0, D.z); g.rotation.y = D.ry || 0;
    const top = boxes(rt, D.color || "#1565C0", [[W, 0.035, L, 0, TOP - 0.0175, 0]]); top.castShadow = true;
    const y = TOP + 0.002, white = boxes(rt, "#FAFAFA", [[0.02, 0.004, L, -T.W + 0.01, y, 0], [0.02, 0.004, L, T.W - 0.01, y, 0], [W, 0.004, 0.02, 0, y, -T.L + 0.01], [W, 0.004, 0.02, 0, y, T.L - 0.01], [0.008, 0.004, L, 0, y, 0], [W + 0.2, 0.018, 0.012, 0, TOP + T.net, 0]]);
    const legs = boxes(rt, "#37474F", [[0.05, TOP - 0.03, 0.05, -0.5, (TOP - 0.03) / 2, 0.85], [0.05, TOP - 0.03, 0.05, 0.5, (TOP - 0.03) / 2, 0.85], [0.05, TOP - 0.03, 0.05, -0.5, (TOP - 0.03) / 2, -0.85], [0.05, TOP - 0.03, 0.05, 0.5, (TOP - 0.03) / 2, -0.85], [1.0, 0.04, 0.04, 0, 0.25, 0.85], [1.0, 0.04, 0.04, 0, 0.25, -0.85], [W - 0.04, 0.05, 0.03, 0, TOP - 0.06, T.L - 0.03], [W - 0.04, 0.05, 0.03, 0, TOP - 0.06, -T.L + 0.03], [0.02, T.net + 0.02, 0.02, -T.W - 0.1, TOP + T.net / 2, 0], [0.02, T.net + 0.02, 0.02, T.W + 0.1, TOP + T.net / 2, 0]]);
    const net = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W + 0.2, T.net)), rt.own(new THREE.MeshStandardMaterial({ color: "#ECEFF1", transparent: true, opacity: 0.35, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false }))); net.position.set(0, TOP + T.net / 2, 0);
    g.add(top, white, legs, net); rt.add(g); g.updateMatrixWorld(true);
    const c = Math.abs(Math.cos(D.ry || 0)), s = Math.abs(Math.sin(D.ry || 0)), hx = T.W * c + T.L * s, hz = T.W * s + T.L * c; rt.cols.push({ id: "pp_" + D.id, x0: D.x - hx, x1: D.x + hx, z0: D.z - hz, z1: D.z + hz, on: true });
    return g;
}
function add(rt, D) {
    if (!rt || (ctx.G && ctx.G.mode === "dina")) return null;
    const g = build(rt, D), F = PEOPLE[D.foe], cos = Math.cos(D.ry || 0), sin = Math.sin(D.ry || 0);
    const B = { rt, D, g, F, foe: D.foe, w: (x, z) => ({ x: D.x + x * cos + z * sin, z: D.z - x * sin + z * cos }), ry: D.ry || 0, busy: null, game: null, npc: null }, home = B.w(-0.55, -(T.L + 0.6));
    if (F) { B.npc = rt.person("pp_" + D.id, F.key, { x: home.x, z: home.z, ry: B.ry }, { colors: F.colors, name: F.name, faceLulu: false }); B.home = home; }
    const near = () => Math.hypot(rt.lulu.obj.position.x - D.x, rt.lulu.obj.position.z - D.z);
    // (somebody else's game is there to watch from anywhere in the room; hers begins with the ✋)
    rt.timers.push({ min: 0, max: 0, t: 0.5, gate: false, mine: true, fn: () => { if (B.game) B.game.frame(); else if ((B.n = (B.n | 0) + 1) % 20 === 0 && (near() < 4.5 || M || (ctx.party && ctx.party.active) || (ctx.mp && ctx.mp.roomPeers && ctx.mp.roomPeers().some(p => p.tt)))) load().then(m => { if (!rt.disposed && !B.game) B.game = new m.Table(rt, B, S); }, () => 0); } });
    const spot = B.w(0.1, T.L + 0.62);
    B.hot = rt.hot({ id: "pp_" + D.id, x: spot.x, z: spot.z, r: 1.3, label: () => (B.game ? B.game.label() : "🏓 Play table tennis"), enabled: () => !B.busy, action: async r => {
        if (D.rest ? D.rest() : holyNow()) return r.bubble(restWord("It's Shabbos. The paddles are put away."), r.lulu.obj, 3);
        const m = await load(); if (r.disposed) return; if (!B.game) B.game = new m.Table(rt, B, S); return B.game.play();
    } });
    (rt.data.tables || (rt.data.tables = [])).push(B); return B;
}
/** What strangers in a public room get of her game: a field on the update she already sends (golden rule 11: they watch, never join). */
const publicWire = () => (M && !(ctx.party && ctx.party.active) ? M.wireNow() : null);
const wireOk = w => (Array.isArray(w) && w.length === 8 && typeof w[0] === "string" && /^[a-z0-9]{1,12}$/.test(w[0]) && [1, 2, 3, 5, 6, 7].every(i => Number.isInteger(w[i]) && Math.abs(w[i]) < 1e6) && (w[4] === 0 || (Array.isArray(w[4]) && w[4].length === 9 && w[4].every(v => Number.isInteger(v) && Math.abs(v) < 5000))) ? w : null);
ctx.pingpong = { add, S, load, play: null, publicWire, wireOk };
