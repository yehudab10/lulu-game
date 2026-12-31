// features/athome/foundyours.js — "YOU FOUND YOURS!" (chapter 5, 5.8, docs/next/home/downthehall.md): the kitchen door bursts open and out they come, all of them, sideways because of the plates, and are simply glad. GRAY, in the full room (fullroom.js), whose chairs, plates and people these are.
//     adds(u): the pictures of it: alone (her face, before they burst in) · come (out of the kitchen; the lens is where her eyes are) · hers (she, from the front) · gus (he bends down to his own window; from her eyes) · beam (all of them, beaming at her)
//     await plays(S, { lamp }): from the silence after the plop up to the last pat on her arm. S: the Scene (walkin.js: say, wait, when) with S.u, S.F5 = found(S.u) and S.shows(picture); hears: "cheer" "burst" "lamp" "cup" "sit"
// Nobody's sly, nobody's sorry. The worst of it is how nice they are.
import * as THREE from "three";
import { hand, REST, SPOON, UNDER, SIDE, TOP } from "../fivemin/upstairs.js";
import * as talk from "../fivemin/talk.js";
import { Bag, lathe } from "../fivemin/guests.js";
import { SAY } from "../fivemin/lines.js";
import { couch as velvet, readyCouch } from "../apartments/velvet.js";
import { R, BACK, G, DOWN, sat, stood, needFullroom } from "./fullroom.js";
import * as X from "../fivemin/sound.js";
import "./fulllines.js";
X.LOOPS["murmur-twenty"] = 14; X.NEEDS.foundyours = ["murmur-twenty", "cheer-all", "door-open", "light-clunk", "chair-sits", "cup"];
const PI = Math.PI, V = THREE.Vector3, S0 = 0.46, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
const puzzled = { squint: 0.30, frown: 0.12, browL: 0.95, browR: -0.10, head: [0, 0.04, 0.10] }, beams = { smile: 0.9, squint: 0.2, browL: 0.6, browR: 0.6 }, laughs = { laugh: 0.8, smile: 0.6, squint: 0.4, browL: 0.6, browR: 0.6 }, moved = { wide: 0.35, browL: 0.7, browR: 0.7, press: 0.15 };
/** everybody, and the couch */
export const needFound = () => Promise.all([needFullroom(), readyCouch()]);
/** her face in 5.8, in this order: they burst in · somebody she doesn't know puts a cup into her hand · "That's ME" · and, for a second, "She does." · she's noticed it herself */
export const FACE = { startled: { wide: 1, browL: 1, browR: 1, oo: 0.55, open: 0.18, head: [-0.10, 0, 0], blinks: 1 }, dazed: { wide: 0.40, browL: 0.75, browR: 0.35, press: 0.25, head: [0, 0, 0.03] }, hurt: { sad: 0.95, frown: 0.55, wide: 0.20, heavy: 0.10, press: 0.15, head: [0.05, 0, -0.05] }, does: { smile: 0.70, sad: 0.60, squint: 0.12, heavy: 0.12, head: [0.05, 0, 0.09], still: 1 }, caught: { press: 0.95, sad: 0.70, wide: 0.45, frown: 0.20, head: [-0.02, 0, -0.02] } };
/** the small couch: her own green one, as large as it is in her hand at the end of 5.7 (smallstreet.js) and a little more, so that one sees what it is */
const SMALL = 4.2 / 76;

// ── out of the kitchen: who, in which order, and where they come to a stop: degrees round the table, meters out from its edge. The first go the farthest, so nobody has to get past anybody
const ORDER = {
    wide: [["connie", 24, 0.32], ["peg", -31, 0.34], ["gus", 66, 0.36], ["curls", 52, 0.34], ["neighbor", 58, 0.86], ["winston", 38, 0.36], ["tree1", 42, 0.86], ["wants", 10, 0.36], ["tree2", 27, 0.90], ["robe", -4, 0.34], ["mother", 12, 0.86], ["six", -17, 0.36], ["sofa", -2, 0.86], ["win1", -16, 0.88], ["arm", -47, 0.40], ["pot", -30, 0.92], ["win2", -62, 0.42]],
    tall: [["connie", -1, 0.32], ["peg", -44, 0.32], ["gus", 36, 0.34], ["curls", 24, 0.34], ["neighbor", 32, 0.84], ["winston", 12, 0.34], ["tree1", 19, 0.86], ["wants", -13, 0.34], ["tree2", 6, 0.86], ["robe", -24, 0.34], ["mother", -7, 0.84], ["six", -34, 0.36], ["sofa", -19, 0.86], ["win1", -31, 0.86], ["arm", -57, 0.36], ["pot", -43, 0.88], ["win2", -70, 0.40]],
};
const HOLDS = { connie: "dish", pot: "pot", mother: "baby", tree1: "argues", tree2: "hangs" };
const cake = k => ({ spine: [-0.03, 0, 0], L: SIDE(k, 1, 0.155, 0.99, 0.30), R: SIDE(k, -1, 0.155, 0.99, 0.30) });
/** the small couch between thumb and finger, held flat, its front to whoever looks at her */
const PINCH = k => hand(k, -1, [0.225, 1.035, 0.33], [1, -0.9, -0.3], [-0.75, 0.42, 0.35], [-0.35, -0.45, 0.80], { g: 0.62, ix: 0.40, th: 0.75 });
/** her, from the front. Left hand: the cup, right hand: the small couch between two fingers */
export const HERS = (k, p, P) => ({ live(S) { const c = ease(p.cup || 0), a = [0.215, 0.93, 0.25], b = [0.165, 0.945, 0.31]; S.L.h = a.map((x, i) => lerp(x, b[i], c) / k); S.R.h[1] += 0.004 * Math.sin(p.pt * 1.3); const d = ease(p.down || 0); if (d) { const to = [-0.10, 0.80, 0.30]; S.R.h = S.R.h.map((x, i) => lerp(x, to[i] / k, d)); S.chest[0] += 0.16 * d; } }, ...sat(k, p, S0), spine: [0.05, 0, 0], chest: [0.06, 0, 0], neck: [0, 0, 0], head: [-0.02, 0, 0.03],
    L: UNDER(k, 1, 0.215, 0.93, 0.25), R: PINCH(k) });
/** the light for that: the lamp's down, the kitchen door shut, and the table shines up at her */
export const alone = u => u.door(1).lamp(0.15).kitchen(1).glow([-0.15, TOP + 0.16, 0.95]);
/** she, before any of them come: on her feet, bent over the table a little, the couch in front of her */
const STANDS = k => ({ ...stood, spine: [0.13, 0, 0], chest: [0.10, 0, 0], neck: [0.05, 0, 0], head: [0.05, 0, 0.03], L: DOWN(k, 1), R: hand(k, -1, [0.17, 1.20, 0.38], [1, -0.9, -0.3], [-0.75, 0.42, 0.35], [-0.35, -0.45, 0.80], { g: 0.62, ix: 0.40, th: 0.75 }) });
/** bent down to his own window, his plate held well to the side */
const bends = k => ({ hips: [0, -0.05, -0.16], turn: [0.26, 0, 0], spine: [0.36, 0, 0], chest: [0.30, 0, 0], neck: [-0.18, 0, 0], head: [-0.42, 0, 0.12], L: REST(k, 1, 0.24, TOP + 0.035, 0.36), R: REST(k, -1, 0.20, TOP + 0.035, 0.38) });
/** somebody's palm at a point of the room, k of the way there from where the hand is anyway */
const _p = new V(), palm = (S, w, side, at, k) => { if (k <= 0) return; _p.copy(at); w.obj.worldToLocal(_p); const h = S[side].h; [_p.x, _p.y, _p.z].forEach((x, i) => { h[i] += (x - h[i]) * k; }); };

function layout(u) {
    const w = u.wide, L = u.L, lens = w ? { at: [-0.15, 1.52, 2.50], to: [-0.75, 1.04, -1.7], fov: 45 } : { at: [0.30, 1.62, 2.75], to: [-0.98, 1.06, -1.9], fov: 60 }, come = {}, eye = new V(...lens.at);
    for (const [n, a, d] of ORDER[w ? "wide" : "tall"]) { const [x, z] = G(a, R + d); come[n] = { xz: [x, z], ry: Math.atan2(lens.at[0] - x, lens.at[2] - z), how: n === "peg" ? cake : HOLDS[n] || "plate", ...(HOLDS[n] || n === "peg" ? {} : { plate: "L" }), mood: n === "connie" || n === "curls" || n === "tree1" ? laughs : beams }; }
    come.stoveman = L.supper.people.stoveman; u.adds("come", { cam: lens, lulu: null, people: come, lay: "empty" });
    // she, seen across the board, squeezed in
    const at = [-0.92, 1.64], from = w ? { at: [0.30, 1.42, -0.55], to: [-0.93, 1.255, 1.62], fov: 25 } : { at: [0.80, 1.42, -0.72], to: [-0.87, 1.06, 1.62], fov: 39 }, ry = Math.atan2(from.at[0] - at[0], from.at[2] - at[1]), N = (x, z, how, more = {}) => ({ xz: [x, z], ry: more.ry ?? Math.atan2(at[0] * 0.6 - x, at[1] * 0.4 - z), how, ...more });
    const D = { w: null };
    u.adds("hers", { cam: from, lay: L.supper, lulu: { xz: at, ry: ry - 0.12, sits: S0, how: HERS, mood: moved, look: from.at }, people: {
        arm: N(-1.36, 1.46, k => ({ L: UNDER(k, 1, 0.15, 0.93, 0.26), R: REST(k, -1, 0.03, 0.72, 0.17) }), { h: S0, ry: 1.75, mood: beams, live: (S, q, p) => { const l = u.who.lulu; if (!l) return; const W = l.p.B; if (D.has === "lulu") { const r = REST(q.obj.scale.y, 1), k = 1 - ease(D.give); for (const m of ["h", "e", "f", "p"]) S.L[m] = S.L[m].map((x, i) => lerp(x, r[m][i], k)); } if (D.give > 0) palm(S, q, "L", D.cupAt, ease(D.give)); if (D.pat > 0) { W.foreL.getWorldPosition(D.v); D.v.y += 0.05 + 0.030 * Math.abs(Math.sin(D.t * 6.0)); D.v.x -= 0.03; palm(S, q, "L", D.v, ease(D.pat)); } } }),
        peg: N(-0.67, 2.08, "hangs", { ry: 2.75, mood: "warm" }), six: N(0.02, 1.70, k => ({ L: REST(k, 1), R: SPOON(k, -1, 0.16, 0.93, 0.30) }), { ry: -2.95, h: S0, mood: beams, live: (S, q) => { if (D.butter > 0) { S.spine[0] += 0.22 * D.butter; S.chest[0] += 0.14 * D.butter; S.head[0] -= 0.25 * D.butter; palm(S, q, "L", D.butterAt, ease(D.butter)); } } }),
        curls: N(-1.52, 2.35, "plate", { plate: "L", fork: "R", ry: 2.2, mood: laughs }), wants: N(-0.10, 2.55, "plate", { plate: "L", fork: "R", ry: 2.9, mood: beams }), tree2: N(-1.10, 2.85, "argues", { ry: 2.3, mood: laughs }), win2: N(-2.05, 1.55, "plate", { plate: "L", fork: "R", ry: 1.7, mood: beams }), sofa: N(-2.05, 2.75, "plate", { plate: "L", ry: 2.1, mood: beams }) } });
    // she by herself, when it begins: her face over the small couch, and the kitchen door bursts open beside her
    // (she stands where the scene before this one has left her, smallstreet.js › TABLE.her, the couch still in her hand. The lens is farther round than there, or it'd be the same picture once more, nearer)
    { const [x, z, a] = w ? [-1.36, 1.23, Math.PI - 1.05] : [-0.70, 1.35, 1.75], q = w ? { a: a + 0.30, d: 2.30, y: 1.42, to: 1.32, fov: 26, dz: 0 } : { a: a + 0.22, d: 2.25, y: 1.50, to: 1.20, fov: 42, dz: 0.09 }; u.adds("alone", { cam: { at: [x + q.d * Math.sin(q.a), q.y, z + q.d * Math.cos(q.a)], to: [x, q.to, z + q.dz], fov: q.fov }, lay: "empty", lulu: { xz: [x, z], ry: a, how: STANDS, look: [0, 1.3, 0] }, people: {} }); }
    // Gus, from her eyes
    const [gx, gz] = G(w ? 62 : 50, R + 0.17); const back = L.supper.people;
    u.adds("gus", { cam: w ? { at: [-0.80, 1.40, 1.75], to: [0.52, 1.10, -0.55], fov: 38 } : { at: [-0.86, 1.42, 1.95], to: [0.42, 1.03, -0.65], fov: 56 }, lay: L.supper, lulu: null, people: { ...Object.fromEntries(["robe", "mother", "win1", "win2", "neighbor", "tree1", "pot", "wants", "kid0", "kid1"].map(n => [n, back[n]])),
        gus: { xz: [gx, gz], ry: Math.atan2(L.house[0] - gx, L.house[1] + 0.35 - gz), how: bends, mood: puzzled, sees: [L.house[0] + 0.165, TOP + 0.253, L.house[1] + 0.02] }, connie: { at: [w ? 22 : 20, 0.22], how: "dish", mood: laughs }, curls: { at: [w ? 82 : 36, 0.24], how: "plate", plate: "L", fork: "R", h: S0, mood: laughs }, winston: { at: [w ? -14 : -12, 0.22], how: "leaf", h: S0 } } });
    delete u.L.gus.people.wants; if (!w) delete u.L.gus.people.robe;
    u.adds("beam", { cam: w ? { at: [0.12, 1.45, 2.55], to: [0.16, 1.10, -0.6], fov: 42 } : { at: [0.20, 1.52, 2.45], to: [-0.13, 1.12, -1.0], fov: 56 }, lay: L.supper, lulu: null, people: back });
    return { eye, D };
}
/** what goes from hand to hand: a cake, a cup, a couch as long as a finger, the butter */
function things(own) {
    const g = new THREE.Group(), one = (n, f) => { const b = new Bag(); f(b); const m = b.done(n); own.push(m.geometry); m.castShadow = false; m.visible = false; if (n === "Cup") m.scale.setScalar(1.15); g.add(m); g[n] = m; };
    one("Cake", b => { b.cyl(0.17, 0.12, 0.012, "#f3efe4", 0, 0.006, 0, 0, 0, 0, 24).cyl(0.13, 0.13, 0.10, "#d98f8f", 0, 0.062, 0, 0, 0, 0, 22); });
    one("Cup", b => { lathe(b, [[0.001, 0], [0.026, 0.002], [0.036, 0.030], [0.040, 0.066], [0.036, 0.064], [0.030, 0.052], [0.001, 0.050]], "#e9e4d8", 0, 0, 0, 14); b.cyl(0.031, 0.031, 0.004, "#6b3f2a", 0, 0.054, 0, 0, 0, 0, 12); lathe(b, [[0.001, -0.004], [0.040, -0.003], [0.068, 0.006], [0.066, 0.008], [0.036, 0.001], [0.001, 0.001]], "#f3efe4", 0, 0, 0, 16); b.box(0.008, 0.034, 0.010, "#e9e4d8", 0.054, 0.034, 0).box(0.018, 0.008, 0.010, "#e9e4d8", 0.046, 0.050, 0).box(0.018, 0.008, 0.010, "#e9e4d8", 0.046, 0.018, 0); });
    { const c = velvet(), h = new THREE.Group(); c.obj.scale.setScalar(SMALL); c.obj.position.set(1.50 * SMALL, -0.40 * SMALL, 0); c.mesh.castShadow = false; h.name = "Couch"; h.visible = false; h.add(c.obj); own.push(c); g.add(h); g.Couch = h; }          // (its 0 is where her fingers hold it, at its end)
    one("Butter", b => b.box(0.15, 0.010, 0.10, "#f3efe4", 0, 0.005, 0).box(0.095, 0.034, 0.045, "#f0d67a", 0, 0.027, 0)); return g;
}
export function found(u) {
    const trash = [], T = things(trash), { eye, D } = layout(u), w = u.who, v = new V(), v2 = new V(); u.obj.add(T); D.v = new V(); D.cupAt = new V(); D.butterAt = new V(); D.t = 0; D.give = D.pat = D.butter = 0; D.has = "arm";
    const [d0, d1] = u.L.kitchen, dx = (d0 + d1) / 2, IN = [dx - 1.25, BACK - 0.72], OUT = [dx + 0.05, BACK + 0.42], BUTTER = [-0.42, TOP, 1.18], HOME = [-0.08, TOP, 1.22];
    const lane = (a, r) => { const p = [], A = -43; if (a > A) { for (let q = A; q < a - 6; q += 11) p.push(G(q, 2.22)); if (r < 2.1) p.push(G(a, 2.22)); } p.push(G(a, r)); return p; };
    const F = { eye, T, D,
        /** before anybody comes: they're all in there, behind the wall, and only their voices are here */
        waits() { u.scene("come"); u.glow(null).door(1).lamp(0.15).kitchen(1); for (const n in u.L.come.people) if (n !== "stoveman") { w[n].obj.position.set(...[IN[0], 0, IN[1]]); w[n].x = IN[0]; w[n].z = IN[1]; w[n].obj.visible = false; w[n].hid = true; } F.t = -1; return F; },
        /** the door bursts open: from here on they come by themselves */
        comes() { F.t = 0; u.gaze(eye, 0); ORDER[u.wide ? "wide" : "tall"].forEach(([n, a, d], i) => { w[n].starts = 0.15 + i * 0.40 + (i > 1 ? 0.25 : 0); u.goes(n, [[dx - 0.02, BACK - 0.55], OUT, ...lane(a, R + d)], { v: 1.42, wait: w[n].starts, from: [IN[0], IN[1] - 0.1 * (i % 2)] }); }); return F; },
        /** two of them ought to be in bed: out of the hall on tiptoe, as far as the door frame, and then as if they were part of it */
        kids() { ["kid0", "kid1"].forEach((n, i) => { const P = u.L.supper.people[n]; u.goes(n, [[u.L.door[1] - 0.35, BACK - 0.45], P.xz], { v: 0.62, wait: 1.5 + i * 0.7, from: [u.L.door[1] + 0.25, BACK - 0.62 - 0.12 * i] }); }); return F; },
        /** what she looks at: a point, "couch", or null: across the table */
        looks(at) { D.sees = at; return F; },
        /** her face, and how red her ears are getting (FACE) */
        feels(n, hot) { F.is = n; D.face = FACE[n]; if (hot !== undefined) D.hot = hot; return F; },
        /** somebody was looked at: they're happy to explain it, and so are the two beside them, all at once. (Until the time's up; nobody's words can be made out) */
        tells(n) { const o = w[n], q = Object.keys(w).filter(m => m !== n && m !== "lulu" && w[m].obj.visible && !/^kid|mother|stoveman/.test(m)).sort((a, b) => Math.hypot(w[a].x - o.x, w[a].z - o.z) - Math.hypot(w[b].x - o.x, w[b].z - o.z)).slice(0, 2); D.told = 2.6; u.says([n, ...q]); return [n, ...q]; },
        get last() { return Math.max(...ORDER[u.wide ? "wide" : "tall"].map(([n]) => (w[n].way ? 1 : 0))) === 0; },
        update(dt) {
            D.t += dt; const now = u.now; if (D.told > 0 && (D.told -= dt) <= 0) u.says(undefined); if (F.t >= 0) { const e = F.t; F.t += dt; if (now === "come") { const k = cl(F.t / 0.20); u.door(1 - k + 0.10 * Math.sin(cl((F.t - 0.20) / 0.35) * PI)); if (F.t > 0.75) u.lamp(lerp(0.15, 1, ease((F.t - 0.75) / 0.30))); if (e < 0.75 && F.t >= 0.75 && F.on) F.on("lamp"); } }
            if (now === "come") for (const n in u.L.come.people) if (w[n].hid && F.t >= w[n].starts) { w[n].hid = false; w[n].obj.visible = true; }
            T.Cake.visible = now === "come" && w.peg.obj.visible; if (T.Cake.visible) { const W = w.peg.p.world(), k = w.peg.obj.scale.y; v.copy(W.propL.p).add(W.propR.p).multiplyScalar(0.5); v.y -= 0.02 / k; T.Cake.position.copy(w.peg.obj.localToWorld(v)); u.obj.worldToLocal(T.Cake.position); }
            const h = now === "hers" && w.lulu, q = (h || now === "alone" || now === "puts" && !(w.lulu.p.down >= 1)) && w.lulu, c = h || now === "puts" && w.lulu; T.Cup.visible = !!c; T.Butter.visible = !!h; T.Couch.visible = !!q; if (!q) return void (c && this.cup(dt)); const f = D.face || FACE.dazed; if (w.lulu.p.face_.name !== f) w.lulu.p.feel(f); D.red = (D.red || 0) + ((D.hot ? 1 : 0) - (D.red || 0)) * (1 - Math.exp(-dt * 1.6)); w.lulu.p.faceMesh.material.userData.flush.value = D.red;
            const l = w.lulu, H = l.p.world(), O = l.obj, put = (m, n, q, dy) => { v.copy(q); w[n].obj.localToWorld(v); u.obj.worldToLocal(v); v.y += dy; m.position.copy(v); };
            put(T.Couch, "lulu", H.propR.p, 0); T.Couch.rotation.set(0.46, O.rotation.y + 0.10, 0.10, "YXZ"); l.p.tuck("R"); if (w.lulu.p.look) l.p.look(D.sees === "couch" ? v.copy(T.Couch.position).add(v2.set(0, 0.16, -0.10)).clone() : D.sees || v2.set(...u.cams.hers.at).clone()); if (!h) return void (c && this.cup(dt)); v2.set(0.215 / O.scale.y, 0.93 / O.scale.y, 0.30 / O.scale.y); O.localToWorld(v2); D.cupAt.copy(v2); D.cupAt.x -= 0.03;
            this.cup(dt);
            // the butter: there, under the hand, and back
            const b = D.reach === undefined ? -1 : (D.reach += dt), go = ease(b / 0.75), bk = ease((b - 1.05) / 0.95); D.butter = b < 0 ? 0 : go * (1 - ease((b - 2.1) / 0.5)); v.set(lerp(BUTTER[0], HOME[0], b < 1.05 ? 0 : bk), TOP, lerp(BUTTER[2], HOME[2], b < 1.05 ? 0 : bk)); T.Butter.position.copy(v); D.butterAt.copy(v); D.butterAt.y += 0.075; D.butterAt.z += 0.02;
        },
        /** the cup: in the hand it's put into, or on its way there. (She still has it when she sets the couch down) */
        cup(dt) {
            const l = w.lulu, H = l.p.world(), O = l.obj, put = (m, n, q, dy) => { v.copy(q); w[n].obj.localToWorld(v); u.obj.worldToLocal(v); v.y += dy; m.position.copy(v); };
            D.over = D.has === "arm" ? 0 : cl((D.over || 0) + dt / 0.35); put(T.Cup, "arm", w.arm.p.world().propL.p, 0.012); v2.copy(T.Cup.position); put(T.Cup, "lulu", H.propL.p, 0.012); T.Cup.position.lerpVectors(v2, v, ease(D.over)); T.Cup.rotation.y = O.rotation.y - 0.9; l.p.cup = D.has === "lulu" ? cl((l.p.cup || 0) + dt / 0.6) : 0;
        },
        dispose() { T.removeFromParent(); trash.forEach(x => x.dispose()); } };
    return F;
}
/** what one hears: twenty people talking at once, first behind the door, then all round her. Whoever has a line goes first, and after "Do you like it there?" there's next to nothing */
export function ears(S) {
    void X.load("foundyours"); const M = X.mouth(); let v = 0; return { M, on(w) { if (w === "cheer") M.play("cheer-all", { vol: 0.55, hz: 620, pan: -0.4 }); if (w === "burst") { M.play("door-open", { vol: 0.8, pan: -0.4 }); M.play("cheer-all", { vol: 0.55, pan: -0.25, late: 0.12 }); } if (w === "lamp") M.play("light-clunk", { vol: 0.4 }); if (w === "sit") for (let i = 0; i < 7; i++) M.play("chair-sits", { vol: 0.16 + 0.05 * (i % 3), pan: -0.6 + i * 0.2, late: 0.8 + i * 0.32 }); if (w === "cup") M.play("cup", { vol: 0.4, pan: 0.2 }); },
        update(dt) { const F = S.F5, open = F.t >= 0 || S.u.now !== "come", to = (open ? 0.85 : 0.45) * (F.D.still ? 0.10 : talk.speaking() ? 0.42 : 1); v += (to - v) * (1 - Math.exp(-dt * (F.D.still ? 5 : 3))); M.to("murmur-twenty", v, { tc: 0.12, hz: open ? 9000 : 480 }); M.tick(); }, get level() { return v; }, stop() { M.stop(0.6); X.free("foundyours"); } };
}
/** 5.8 as it's played */
export async function plays(S, { lamp = true, hears = () => {} } = {}) {
    const u = () => S.u, D = () => S.F5.D, over = (k, s) => { const q = D(), a = q[k], t0 = S.t; return S.when(() => { D()[k] = lerp(a, 1, cl((S.t - t0) / s)); return S.t - t0 >= s; }); }, say = async id => { u().says(SAY[id][0]); await S.say(id); u().says(null); }, off = (k, s) => { const t0 = S.t; return S.when(() => { D()[k] = 1 - cl((S.t - t0) / s); return S.t - t0 >= s; }); };
    S.shows("alone"); u().says(null); S.F5.feels("dazed").looks("couch"); await S.wait(0.8); hears("cheer"); await S.wait(0.7); hears("burst"); S.F5.looks(new V(-2.6, 1.5, -0.6)).feels("startled"); await S.wait(0.9);
    S.shows("come"); S.F5.waits(); S.F5.on = hears; S.F5.comes(); S.F5.feels("startled").looks(null); await S.wait(2.0); await say("thereyouare5"); await say(lamp ? "foundyours" : "foundyours2"); await S.when(() => S.F5.t > 8.4, 6);
    // they sit down where there's room
    S.shows("supper"); u().gaze(null, 0); u().says(undefined); hears("sit"); u().sitting.filter(n => n !== "lulu").forEach((n, i) => u().sits(n, 0.15 + (i * 5 % 9) * 0.27)); S.F5.kids(); S.asks5 = true; { const t0 = S.t; await S.when(() => S.t - t0 > 5.4 && !(D().told > 0) || S.t - t0 > 16); } S.asks5 = false; D().told = 0;
    // a cup is put into her hand
    D().give = 0; D().has = "arm"; S.shows("hers"); u().says(null); S.F5.feels("startled"); await S.wait(0.7); S.F5.feels("dazed"); await over("give", 0.8); hears("cup"); D().has = "lulu"; await S.wait(0.25); void off("give", 0.7); await S.wait(0.6); D().reach = 0; await S.wait(2.0);
    S.shows("gus"); await S.wait(0.9); await say("bytheboiler"); await say("youliked"); await S.wait(0.5);
    S.shows("hers"); D().has = "lulu"; D().over = u().who.lulu.p.cup = 1; S.F5.looks("couch").feels("hurt", true); await S.wait(1.1); S.F5.looks(null); await say("youmovedme"); S.F5.looks(new V(-0.05, 1.22, 1.45)); await say("onaspoon"); S.F5.looks("couch"); D().still = true; await S.wait(0.9);
    // THAT'S THE WORST OF IT. SHE DOES. (One second, and no word, no sound, no note says so)
    S.F5.feels("does"); await S.wait(1.25); S.F5.feels("caught"); await S.wait(0.55); S.F5.looks(null).feels("hurt"); await say("andplatz"); await S.wait(0.3); D().still = false;
    S.shows("beam"); u().gaze(new V(...u().cams.beam.at), 0.8); await say("alwayslookingup"); await say("andyoudid"); await S.wait(2.0);
    u().gaze(null, 0); S.shows("hers"); D().has = "lulu"; D().over = u().who.lulu.p.cup = 1; S.F5.feels("caught"); await S.wait(0.6); await over("pat", 0.5); await S.wait(1.6); await off("pat", 0.5); u().says(undefined); await S.wait(1.2);
}
