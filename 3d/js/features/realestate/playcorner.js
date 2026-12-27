// features/realestate/playcorner.js — 🎹 SOMETHING TO PLAY, in a home of her own (ci/playable-in): one corner of the living room, against the bedroom's wall. She buys it
// in the same catalogue as the bed and the lamp (decor/data.js › PLAY); what stands there is the real thing: features/piano, chess, railway. Friends who visit can play it.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Kit } from "../decor/props.js";
import { PIECES, drawer } from "../homes/dress.js";

/** opt → how deep it stands from the wall, its box (wide × deep), how far in front of its middle she stands */
const SIZE = { keys: { d: 0.3, w: 1.3, dd: 0.5, f: 0.72 }, piano: { d: 0.36, w: 1.5, dd: 0.62, f: 0.8 }, chess: { d: 0.48, w: 0.7, dd: 0.7, f: 0.8 }, train: { d: 0.5, w: 1.55, dd: 0.92, f: 0.85 } }, RY = -Math.PI / 2, TABLE = 0.62;
const place = V => ({ x: V.lx + 3.03, z: -1.15 });
/** One of them around the origin, its front to +z (the catalogue's picture, too). → { g, set } */
function make(rt, opt) {
    const g = new THREE.Group(), kit = f => { const k = new Kit(); f(k); const m = k.build("OwnPlay_" + opt, { shadow: true }); g.add(m); }; let set = null; g.name = "OwnPlay";
    if (opt === "keys" || opt === "piano") kit(k => PIECES[opt === "keys" ? "keyboard" : "piano"].draw(drawer(k, 0, 0, 0)));
    else if (opt === "chess") { kit(k => { k.cyl(0.38, 0.38, 0.04, "#8D6E63", 0, TABLE - 0.02, 0, {}, 24); k.cyl(0.045, 0.06, TABLE - 0.04, "#6D4C41", 0, (TABLE - 0.04) / 2, 0); k.cyl(0.24, 0.27, 0.04, "#6D4C41", 0, 0.02, 0, {}, 18); }); set = ctx.chess.board(rt); set.position.y = TABLE; set.userData.show(ctx.chess.START); }
    else if (opt === "train") set = ctx.railway.board(rt);
    return SIZE[opt] ? { g, set } : null;
}
/** For the catalogue's little pictures. */
export function picture(opt) { if (!SIZE[opt]) return null; const M = make({ own: x => x, add() { } }, opt); if (M.set) M.g.add(M.set); return M.g; }
/** What stands in the corner now (a preview, too). */
export function showPlay(rt, opt) {
    const V = rt.data.V, C = V.play || (V.play = { made: {}, opt: null, X: {} }); if (!SIZE[opt]) opt = null; if (C.opt === opt) return; C.opt = opt; const at = place(V);
    if (opt && !C.made[opt]) { const M = C.made[opt] = make(rt, opt), z = SIZE[opt], x = at.x - z.d; M.x = x; M.z = at.z; M.g.position.set(x, 0, at.z); M.g.rotation.y = RY; rt.add(M.g); M.g.traverse(m => { if (m.geometry) rt.own(m.geometry); }); if (M.set) { M.set.position.x = x; M.set.position.z = at.z; M.set.rotation.y = RY; } }
    for (const k in C.made) { C.made[k].g.visible = k === opt; if (C.made[k].set) C.made[k].set.visible = k === opt; }
    let c = rt.cols.find(c => c.id === "own_play"); if (!c) rt.cols.push(c = { id: "own_play", x0: 0, x1: 0, z0: 0, z1: 0, on: false }); c.on = !!opt; if (opt) { const z = SIZE[opt], M = C.made[opt]; Object.assign(c, { x0: M.x - z.dd / 2, x1: V.lx + 3.05, z0: M.z - z.w / 2, z1: M.z + z.w / 2 }); }
}
/** Its ✋: made the first time she could play it. key: whose home (the chess game waits there). */
function game(rt, key) {
    const C = rt.data.V.play, o = C && C.opt; if (!o) return null; if (o in C.X) return C.X[o]; const M = C.made[o], z = SIZE[o], sx = M.x - z.f, id = "own_" + o;
    return (C.X[o] = o === "chess" ? ctx.chess.add(rt, { id, set: M.set, x: sx, z: M.z, key: "own:" + key, phone: true }) : o === "train" ? ctx.railway.add(rt, { id, set: M.set, x: sx, z: M.z })
        : ctx.piano.add(rt, { id, kind: o === "keys" ? "keys" : "piano", name: o === "keys" ? "Her keyboard" : "Her piano", stand: o === "keys", seat: { x: M.x - (o === "keys" ? 0.6 : 0.66), z: M.z, ry: RY + Math.PI }, cols: ["own_play"] }));
}
/** The room is up: opt = what stands there · change(rt, spot): the picker (null: a friend's home, or a party). */
export function playCorner(rt, { key, change }) {
    const V = rt.data.V, at = place(V), on = () => !!(V.play && V.play.opt); if (!ctx.piano || !ctx.chess || !ctx.railway) return;
    rt.hot({ id: "own_play", x: at.x - 1.35, z: at.z, r: 0.85, enabled: on, label: () => { const X = game(rt, key); return X ? X.label() : ""; }, action: () => { const X = game(rt, key); if (X) return X.open(); } });
    if (!change) return; const look = [at.x - 0.4, 0.6, at.z], go = r => change(r, { x: at.x - 1.35, z: at.z, r: 1, look });
    rt.hot({ id: "slot:play", x: at.x - 1.1, z: at.z, r: 0.95, enabled: () => !on(), label: "🎹 Put something here to play", action: go });
    rt.hot({ id: "slot:play2", x: at.x - 1.45, z: at.z - 1.0, r: 0.5, enabled: on, label: "🎹 Something else to play: decorate", action: go });
}
