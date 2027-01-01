// features/athome/flypast.js — A HOUSE GOES PAST (chapter 5, 5.10, docs/next/home/downthehall.md): the little clock shop stands in the shade; she takes it by the chimney with two fingers and carries it into the light, and out there the real one goes past the window. GRAY, in the full room (fullroom.js), at the board (board.js), with the window that answers (answers.js: the ONE clock for the half second between the finger and the street).
//     const P = flypast(S, state)     S: the Scene (walkin.js) with S.u, S.B, S.A (Answers), S.F5, S.P5 (putback.js), S.shows(picture); state: P.D of the one before, when the phone has been turned      P.update(dt) · P.said(what): the window's clock · P.down(e) P.move(e) P.up(e): a finger on the picture · P.dispose()
//     await goespast(S, { hears })    from "He never gets any sun there." to the kid's finger with icing on it. hears: "lift" "comes" "opens" "set" "thump" "tick0" … "tick3" "rise"
// She carries it about as long as she likes: finger, stick, keys. Nobody does anything: Lulu lifts it as one lifts a lid to see what's cooking, takes it past the window and sets it down.
// THE KID (7.3 lives on it): the thump makes a lamp on the board tip, and a finger holds it for a moment, and outside, far down, one stops tipping. No cut for it, no sound, no point of light, nobody looks, nobody says a word: it's only there.
// Outside there's never a hand, a finger or a shadow: a house goes for a walk, that's all. Nobody says what it means.
// NO GESTURE WHERE SOMEBODY STRETCHES ONE STRAIGHT ARM UP OR FORWARD (fullroom.js): they hold on to each other's sleeves, elbows bent; whoever hangs out of the window has their hands on the sill.
import * as THREE from "three";
import { hand, REST, TOP } from "../fivemin/upstairs.js";
import { SAY } from "../fivemin/lines.js";
import { input } from "../../input.js";
import { works, hammering } from "../fivemin/lap.js";
import * as X_ from "../fivemin/sound.js";
import { BACK, HOW, stood } from "./fullroom.js";
import { Hand } from "./hand.js";
import "./fulllines.js";
X_.NEEDS.flypast = ["timer-tick", "house-lift", "house-down", "stop-tick", "stop-thump", "window-hum", "window-up", "clocks-300", "slippers-window", "cup"];
const PI = Math.PI, V = THREE.Vector3, { sin, cos } = Math, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
const M = { awed: { wide: 0.85, browL: 0.9, browR: 0.9, open: 0.25 }, tight: { wide: 0.6, browL: 0.8, browR: 0.8, press: 0.55 }, sorry: { browL: 0.6, browR: 0.6, smile: 0.12, squint: 0.1, head: [0.02, 0, 0.06] }, cares: { press: 0.25, squint: 0.15 } };
/** what the picture's about: the shop's chimney is what she holds it by (in the shop's own measure: board.js) */
export const CHIMNEY = [0.030, 0.128, -0.018];
const _v = new V(), _w = new V();
/** THE SECONDS. long: nobody has touched it, and Lulu does it · seen: it has been in the window for so long, and we go near · near: the small man in his kitchen, at least · idle: her hand rests so long, and she sets it down; most: or after so long, whatever she does · hang: all of them out of the window (one second longer than feels right) */
export const SECS10 = { long: 9, seen: 1.1, near: 4.6, idle: 7, most: 32, hang: 8.0 };
/** how far it goes on the board, from where it stood (outside: 9 times as far, answers.js), and how high; mid: where it's in the middle of the window · PARK: where she sets it down (and always to the right of the bus stop and its bench) */
const GO = { x0: -0.15, x1: 0.47, y0: 0.06, y1: 0.31, mid: 0.211, high: 0.205 }; export const PARK = { x0: -0.22, x1: 0.46, z: 0.78 };
/** one hand (or both) on the sleeve of whoever's beside them */
const clings = (l, r, s = 0, D = {}) => (k, p) => ({ live(S) { const c = ease(D.cling ?? 1); if (c < 1) for (const [g, on] of [["L", l], ["R", r]]) if (on) { const o = HOW.hangs(k, p)[g].h; S[g].h = S[g].h.map((x, i) => lerp(o[i], x, c)); } }, spine: [0.02, 0, 0.03 * s], chest: [0.02, 0, 0.02 * s], head: [-0.05, 0, 0.05 * s], L: l ? hand(k, 1, [0.31, 0.93, 0.13], [1, -0.7, -0.6], [0.75, 0.15, 0.55], [-0.2, -0.3, 0.9], { g: 0.75, th: 0.7 }) : HOW.hangs(k, p).L, R: r ? hand(k, -1, [0.31, 0.93, 0.13], [1, -0.7, -0.6], [0.75, 0.15, 0.55], [-0.2, -0.3, 0.9], { g: 0.75, th: 0.7 }) : HOW.hangs(k, p).R });
/** out of the window as far as it goes, both hands on the sill (in: how far back somebody stands who only cranes) */
const hangsout = (lean = 1, foot = 0) => (k, p) => ({ hips: [0, -0.02, 0.16 * lean], turn: [0.86 * lean, 0, 0], spine: [0.42 * lean, 0, 0], chest: [0.26 * lean, 0, 0], neck: [-0.30 * lean, 0, 0], head: [-0.42 * lean, 0, 0], ...(foot ? { [foot > 0 ? "fL" : "fR"]: [0.10 * foot, 0.30, -0.36, 0.1 * foot, 1.0] } : {}), L: hand(k, 1, [0.17, 0.52, 0.42], [1, 0.2, -0.7], [0, -0.35, 0.92], [0, -0.93, -0.35], { g: 0.3 }), R: hand(k, -1, [0.17, 0.52, 0.42], [1, 0.2, -0.7], [0, -0.35, 0.92], [0, -0.93, -0.35], { g: 0.3 }) }), cranes = hangsout(0.22);

/** the lens goes to where she sets it down */
const aims = (u, x) => { const c = u.cams.down10; c.at[0] = x * 0.75 + (u.wide ? 0.20 : 0.16); c.to[0] = x; };
/** and the one at the kitchen window goes where the shop hangs just then (he sits under the caption, not behind it, and never at the edge) */
const level = (u, [x, y]) => { const c = u.cams.eats10, w = u.wide; x += u.L.win; c.at[0] = x - (w ? 0.15 : 0.07); c.to[0] = x + (w ? 0.01 : 0.19); c.at[1] = (w ? 1.40 : 1.30) + y; c.to[1] = (w ? 1.76 : 1.44) + y; };
export function layout10(S, D) {
    const u = S.u, w = u.wide, L = u.L, X = L.win, win = L.window.people, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), s = S.B.at("shop", new V()); s.y += TOP; D.home = s.clone();
    // ── it stands in the shade of the big house. Winston bends down to it
    u.adds("sun", { glass: true, cam: w ? { at: [s.x + 0.36, TOP + 0.36, s.z + 0.62], to: [s.x + 0.10, TOP + 0.33, s.z - 0.9], fov: 46 } : { at: [s.x + 0.30, TOP + 0.44, s.z + 0.72], to: [s.x - 0.10, TOP + 0.28, s.z - 0.9], fov: 58 }, lulu: null, people: { winston: { at: [w ? 10 : 4, 0.12], how: k => ({ hips: [0, -0.04, -0.06], turn: [0.30, 0, 0], spine: [0.30, 0, 0], chest: [0.20, 0, 0], neck: [-0.10, 0, 0], head: [-0.10, 0, 0.05], L: REST(k, 1, 0.24, TOP + 0.035, 0.30), R: REST(k, -1, 0.24, TOP + 0.035, 0.30) }), mood: M.sorry }, wants: win.wants, peg: win.peg, kid0: win.kid0, mother: win.mother, tree1: win.tree1, tree2: win.tree2 } });
    // ── her two fingers, the board, and the window: in ONE picture, for as long as she carries it
    const at = (n, x, z, l, r, ry = 0) => N(X + x, z, ry, clings(l, r, x < 0 ? 1 : -1, D), { mood: M.tight, sees: null });
    const flank = w ? { six: at("", -1.52, -2.20, 1, 0, 0.55), peg: at("", -1.18, -2.36, 0, 1, 0.40), robe: at("", -1.86, -1.98, 1, 0, 0.7), connie: at("", -2.26, -2.30, 0, 1, 0.8), stoveman: at("", -2.62, -2.02, 1, 0, 0.9), tree1: at("", 1.20, -2.36, 1, 0, -0.4), tree2: at("", 1.56, -2.22, 0, 1, -0.5), winston: at("", 1.96, -2.38, 1, 0, -0.7), curls: at("", 2.24, -1.96, 0, 1, -0.8), neighbor: at("", 2.62, -2.30, 1, 0, -0.9), gus: at("", 2.96, -1.90, 0, 1, -1.0), kid0: N(X - 0.92, -2.42, PI, "hangs") }
        : { peg: at("", -0.86, -2.36, 0, 1, 0.4), six: at("", -1.18, -2.20, 1, 0, 0.5), robe: at("", -1.50, -2.40, 0, 1, 0.6), connie: at("", -1.62, -1.94, 1, 0, 0.8), tree1: at("", 0.88, -2.36, 1, 0, -0.4), tree2: at("", 1.20, -2.18, 0, 1, -0.5), winston: at("", 1.56, -2.40, 1, 0, -0.6), curls: at("", 1.70, -1.90, 0, 1, -0.8), kid0: N(X - 0.56, -2.44, PI, "hangs") };
    u.adds("carry", { glass: true, cam: w ? { at: [0.16, 1.50, 0.98], to: [0.12, 1.02, -2.0], fov: 50 } : { at: [0.24, 1.54, 0.96], to: [-0.06, 1.20, -2.0], fov: 60 }, lulu: null, people: flank });
    // ── he's eating
    u.adds("eats10", { glass: true, cam: w ? { at: [X + 0.12, 1.62, -2.60], to: [X + 0.28, 1.82, -5.2], fov: 32 } : { at: [X + 0.20, 1.62, -2.60], to: [X + 0.46, 1.76, -5.2], fov: 45 }, lulu: null, people: {} }); if (D.eaty !== undefined) level(u, D.eaty);
    // ── down on the bit of park, in front
    u.adds("down10", { glass: true, cam: w ? { at: [0.20, 1.46, 1.70], to: [0, 0.80, 0.42], fov: 40 } : { at: [0.16, 1.52, 1.74], to: [0, 0.84, 0.44], fov: 56 }, lulu: null, people: flank }); if (D.at !== undefined) aims(u, D.at);
    // ── there's a gap where it was, and the row moves up
    u.adds("gap", { glass: true, cam: w ? { at: [s.x + 0.10, TOP + 0.26, s.z + 0.62], to: [s.x + 0.13, TOP + 0.05, s.z], fov: 34 } : { at: [s.x + 0.05, TOP + 0.34, s.z + 0.74], to: [s.x + 0.05, TOP + 0.06, s.z], fov: 46 }, lulu: null, people: {} });
    // ── they're all hanging out of the window, Lulu among them: half from the side, her left one, the spoon in her hair. (And at the edge, behind them, somebody small is on a chair)
    const out = { peg: N(X - 0.90, -2.40, PI, hangsout(1)), robe: N(X - 0.46, -2.42, PI - 0.1, hangsout(0.92, 1)), connie: N(X + 0.02, -2.40, PI, hangsout(1)), winston: N(X + 0.90, -2.40, PI, hangsout(0.9, -1)), six: N(X - 1.16, -1.92, PI - 0.35, cranes), tree2: N(X + 1.24, -1.96, PI + 0.4, cranes), mother: N(X + 1.62, -2.10, PI + 0.7, "baby"), kid0: N(X - 0.22, -2.36, PI, "hangs") };
    const lamp = D.lamp = new V(-0.655, TOP + 0.09, -0.50), kx = -1.29, kz = -0.58; D.kid = [kx, kz, Math.atan2(lamp.x - kx, lamp.z - kz)];
    out.kid1 = { xz: [D.kid[0], D.kid[1]], y: 0.46, ry: D.kid[2], keeps: lamp.toArray(), how: k => ({ ...stood, hips: [0, -0.03, 0.17], turn: [0.80, 0, 0], spine: [0.26, 0, 0], chest: [0.16, 0, 0], neck: [-0.24, 0, 0], head: [-0.70, 0, 0], fL: [0.07, 0.02, -0.06, 0.05, 0.5], fR: [-0.07, 0.10, -0.16, -0.05, 0.9], L: hand(k, 1, [0.17, TOP - 0.46 + 0.035, 0.56], [1, 0.4, -0.5], [0, -0.1, 0.98], [0, -0.98, -0.1], { g: 0.2 }), R: hand(k, -1, [0.05, 0.44, 0.60], [1, 0.4, -0.5], [0, -0.1, 0.98], [0, -0.98, -0.1], { g: 0.85, ix: 0.04, th: 0.7 }) }), mood: M.cares, live: q => { const a = ease(D.kidh || 0), m = ease(D.kidm || 0); if (a > 0) { _w.copy(lamp); _w.y += 0.004; tipTo(q, u.who.kid1, _w, a); } if (m > 0) { q.R.h = q.R.h.map((x, i) => lerp(x, [0.045, 0.66, 0.72][i], m)); q.head[0] += 0.22 * m; } } };
    u.adds("hang", { glass: true, cam: w ? { at: [0.50, 2.00, 2.20], to: [-0.10, 1.00, -2.0], fov: 44 } : { at: [0.30, 2.30, 2.40], to: [-0.52, 0.98, -2.0], fov: 56 }, lulu: { xz: [X + 0.42, -2.14], ry: PI + 1.15, how: (k, p) => ({ ...stood, spine: [0.10, 0, 0], chest: [0.08, 0, 0], head: [-0.02, 0, 0], L: HOW.hangs(k, p).L, R: HOW.hangs(k, p).R }), mood: M.awed, look: [X - 3.2, 1.20, -2.9] }, people: out, chairs: [[D.kid[0], D.kid[1], D.kid[2], "#d0b49c"]] });
}
/** this one's right fingertip at a point of the room, k of the way there */
const tipTo = (S, w, at, k) => { _v.copy(at); w.obj.worldToLocal(_v); const H = S.R, f = H.f, s = w.obj.scale.y; [_v.x, _v.y, _v.z].forEach((x, i) => { H.h[i] += (x - f[i] * 0.135 / s - H.h[i]) * k; }); };
/** her hand with the sleeve (hand.js), two fingers round the chimney; the arm comes from over the player's shoulder and leaves the picture */
const F_ = new V(-0.72, -0.64, -0.26).normalize(), P_ = new V(0.50, -0.74, 0.44).normalize(), A_ = new V(0.86, 0.34, 0.38).normalize(), U_ = new V(0.80, 0.02, 0.60).normalize();
export const holds = (H, tip, dt = 1 / 30) => { H.grip = { g: 0.74, ix: 0.36, th: 0.38 }; H.put(tip.clone().addScaledVector(F_, 0.045), F_, P_, A_, U_, dt); };
/** whom each picture is about (fivemin/guard.js) */
export const ABOUT10 = { sun: ["winston"], carry: [], eats10: [], down10: [], gap: [], hang: [] };
export function flypast(S, state = null) {
    const D = state || { pos: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0 }, idle: 0, hand: 0, cling: 0, row: 0 }, u = S.u, X = u.L.win, tip = new V(), at = new V(); layout10(S, D); const H = new Hand({ size: 0.86, sleeve: 1.2, thin: 0.72 }); u.obj.add(H.g); H.g.visible = false;
    // THE LIGHT IN OUR WINDOW: from the street lamp, always a little; the house comes between, and it's gone; and then the house's own, warm and near, goes over the wall and the faces from one side to the other
    const L = new THREE.PointLight("#ffd9a0", 1.0, 8, 1.2); L.position.set(X, 1.45, BACK + 0.35); u.obj.add(L); const cold = new THREE.Color("#c9b9d8"), warm = new THREE.Color("#ffb450");
    const clamp = q => ({ x: cl(q.x, GO.x0, GO.x1), y: cl(q.y, GO.y0, GO.y1) }), per = () => 2 * Math.tan(S.set.camera.fov * PI / 360) * 1.15 / innerHeight, seen = () => { P.spot(at); at.y += D.home.y + 0.06; at.project(S.set.camera); return [(at.x + 1) / 2 * innerWidth, (1 - at.y) / 2 * innerHeight]; };
    const P = { D, H, light: L, tip,
        /** where it is in the board's own measure */
        spot(o = {}) { o.x = D.home.x + D.pos.x; o.y = D.pos.y; o.z = D.home.z + D.pos.z; return o; },
        said(w) { if (w === "thump") { D.thump = 0; S.shake = 0.035; if (S.hears10) S.hears10("thump"); } else if (w === "eating") D.eating = true; },
        // a finger on the picture: it goes where the finger goes; a tap somewhere: it comes there; let go, and she sets it down
        down(e) { const sign = !!(S.asks && e.target.closest && e.target.closest(".prompt")); /* (a finger on the ✋ itself always counts, however far above the shop it hangs, and however long somebody has been tapping there) */ if (!sign && hammering(true)) return; const q = S.asks, [x, y] = seen(), far = Math.hypot(x - e.clientX, y - e.clientY); if (D.mine) { D.f = { id: e.pointerId, x: e.clientX, y: e.clientY, p: { ...D.to }, far: 0, sign }; if (far > 90 && !sign) { D.f.p.x += (e.clientX - x) * per(); D.f.p.y -= (e.clientY - y) * per(); D.to = clamp(D.f.p); D.f.p = { ...D.to }; } D.idle = 0; } else if (q && !D.takes && (sign || far < Math.max(80, innerWidth * 0.24))) { q.hit = true; D.f = { id: e.pointerId, x: e.clientX, y: e.clientY, p: { x: 0, y: 0.11 }, far: 0 }; } },
        move(e) { const f = D.f; if (!f || f.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.far = Math.max(f.far, Math.hypot(dx, dy)); if (D.mine) { D.to = clamp({ x: f.p.x + dx * per(), y: f.p.y - dy * per() }); D.idle = 0; } },
        up(e) { const f = D.f; if (!f || f.id !== e.pointerId) return; D.f = null; const [x, y] = seen(); if (D.free && S.asks && (f.sign || f.far > 24 || Math.hypot(x - e.clientX, y - e.clientY) < 60)) S.asks.hit = true; },
        update(dt) {
            const n = u.now, on = n === "carry" || n === "down10"; if (D.thump !== undefined) D.thump += dt;
            if (D.mine) { const x = Math.abs(input.moveX || 0) > 0.2 ? input.moveX : 0, y = Math.abs(input.moveY || 0) > 0.2 ? input.moveY : 0; if (x || y) { D.to = clamp({ x: D.to.x + x * 0.30 * dt, y: D.to.y - y * 0.24 * dt }); D.idle = 0; } else D.idle += dt; works(D.to.x + D.to.y, 0.02);
                const t = D.slow ? { x: Math.min(GO.mid + 0.03, Math.max(GO.mid - 0.03, D.to.x)), y: D.eats } : D.to, d = Math.hypot(t.x - D.pos.x, t.y - D.pos.y), s = Math.min(1 - Math.exp(-dt * 11), (D.slow ? 0.035 : 1.1) * dt / Math.max(1e-6, d)); D.pos.x += (t.x - D.pos.x) * s; D.pos.y += (t.y - D.pos.y) * s; D.pos.z = 0.12 * ease(D.pos.y / 0.12); }
            if (D.takes && !D.set) S.A.carries(P.spot({}));
            const h = D.hand; H.g.visible = on && h > 0.01; if (H.g.visible) { P.spot(at); tip.set(at.x + CHIMNEY[0], at.y + CHIMNEY[1] + D.home.y, at.z + CHIMNEY[2]); const o = 1 - ease(h); tip.x += 0.34 * o; tip.y += 0.34 * o; tip.z += 0.55 * o; holds(H, tip, dt); }
            // what goes over the room
            let near = 0, dark = 0, lx = 0; if (S.A.V.flying) { S.A.V.at("shop", at); lx = at.x; const d = Math.abs(lx); near = 1 - ease((d - 0.65) / 0.85); dark = 1; } D.near = near; dark = D.dark = (D.dark || 0) + (dark - (D.dark || 0)) * (1 - Math.exp(-dt * 7)); L.color.copy(cold).lerp(warm, Math.min(1, near * 3)); L.intensity = 1.1 * (1 - dark) + 15 * near; L.position.x = X + (near > 0 ? 0.75 * lx : 0); L.position.y = 1.45 + 0.2 * near;
            u.lamp(1 - 0.62 * dark * (1 - near) - 0.45 * near);
        },
        dispose() { L.removeFromParent(); L.dispose(); H.free(); } };
    return P;
}
/** what one hears. No murmur (it stopped in 5.9): the ticking of what she holds, and what goes past rings */
export function ears10(S) {
    void X_.load("flypast"); const E = X_.mouth(); let tick = 0, ring = null, hum = 0; return { M: E, on(w) {
        if (w === "lift") E.play("house-lift", { vol: 0.35, rate: 1.5 }); if (w === "comes") ring = E.play("clocks-300", { vol: 0.40, hz: 5200 }); if (w === "opens") E.play("window-up", { vol: 0.8 }); if (w === "set") E.play("stop-tick", { take: 2 }); if (w === "rise") E.play("slippers-window"); if (/^tick/.test(w)) E.play("stop-tick", { take: 1 + w[4] % 3, vol: 0.8 });
        if (w === "thump") { if (ring) ring.end(0.25); ring = null; E.play("stop-thump", { vol: 1.2 }); E.play("house-down", { vol: 0.8, late: 0.04 }); E.play("cup", { vol: 0.4, rate: 1.2, late: 0.10 }); E.play("cup", { vol: 0.3, rate: 1.35, late: 0.21 }); hum = 1.8; } },
        update(dt) { const D = S.P10.D; tick += ((D.takes && !D.set ? 0.5 : S.u.now === "sun" ? 0.12 : 0) - tick) * (1 - Math.exp(-dt * 6)); E.to("timer-tick", tick, { tc: 0.1 }); hum = Math.max(0, hum - dt); E.to("window-hum", hum > 0 ? 0.7 * Math.min(1, hum) : 0, { tc: 0.08 }); E.tick(); }, stop() { E.stop(0.6); X_.free("flypast"); } };
}
/** 5.10 as it's played */
export async function goespast(S, { hears = () => {} } = {}) {
    const u = () => S.u, D = S.P10.D, names = () => Object.keys(S.u.who).filter(n => n !== "lulu"), all = m => names().forEach(n => S.u.who[n].p.feel(m)), show = n => { S.beat = n; S.shows(n); u().says(null); }, say = async id => { u().says(SAY[id][0]); await S.say(id); u().says(null); }, over = (s, f) => { const t0 = S.t; return S.when(() => { const k = cl((S.t - t0) / s); f(k); return k >= 1; }); }, win = () => new V(S.u.L.win, 1.35, -5.4), chimney = () => { const q = S.P10.spot({}); return new V(q.x + CHIMNEY[0], D.home.y + q.y + CHIMNEY[1] - 0.03, q.z); }; S.hears10 = hears; if (S.P5) S.P5.D.dialing = false;
    // in the shade
    show("sun"); u().gaze(D.home.clone(), 0); await S.wait(1.1); await say("nosunthere"); await S.wait(0.8);
    // two fingers
    show("carry"); all(M.cares); u().gaze(D.home.clone(), 0); await S.wait(0.5); await over(0.7, k => { D.hand = k; }); S.used10 = await S.hand(chimney, SECS10.long); hears("lift"); D.takes = true; S.A.takes(); void over(0.7, k => { D.cling = k; }); all(M.tight); await over(0.55, k => { D.pos.y = 0.11 * ease(k); D.pos.z = 0.12 * ease(D.pos.y / 0.12); }); D.to = { x: D.pos.x, y: D.pos.y }; D.idle = S.used10 ? 0 : 3; D.mine = true;
    // …and there it comes
    void S.when(() => S.A.V.flying && D.near > 0.02, 30).then(() => { if (D.set) return; hears("comes"); u().gaze(win(), 0.5); all(M.awed); });
    { let seen = 0, t = S.t; const t0 = S.t; await S.when(() => { const now = S.t; seen = D.near > 0.9 ? seen + (now - t) : 0; t = now; if (D.idle > 4 || now - t0 > 14) { D.to = { x: lerp(D.to.x, GO.mid, 0.05), y: lerp(D.to.y, GO.high, 0.05) }; } return seen > SECS10.seen; }, 30); }
    // the small man. He's the calm one. (What she holds goes on moving, but slowly)
    D.eats = Math.max(D.pos.y, 0.10); D.slow = true; await S.wait(0.35); { const v = new V(); S.A.V.at("shop", v); D.eaty = [v.x, v.y]; level(u(), D.eaty); } show("eats10"); { const t1 = S.t; await S.wait(0.7); S.A.disturbed(); void S.wait(0.55).then(() => hears("opens")); await S.when(() => D.eating, 2.5); await say("imeating5"); await S.when(() => S.t - t1 > SECS10.near); }
    D.to = { x: D.pos.x, y: D.pos.y }; D.slow = false; D.idle = 0; if (D.f) D.f = null; show("carry"); u().gaze(win(), 0); all(M.awed); D.free = true; { const t2 = S.t, q = S.asks = { where: chimney, hit: false }; await S.when(() => q.hit || D.idle > SECS10.idle || S.t - t2 > SECS10.most); S.set10 = q.hit; if (S.asks === q) S.asks = null; } D.free = D.mine = false; D.f = null;
    // set down, where there's light. A thump, large, and every window on the avenue hums
    { const x = cl(D.home.x + D.pos.x, Math.max(PARK.x0, S.x0 + 0.37), PARK.x1) - D.home.x, z = PARK.z - D.home.z; D.at = D.home.x + x; aims(u(), D.at); show("down10"); u().gaze(D.home.clone(), 0); D.pos.x = x; await over(0.85, k => { const e = ease(k); D.pos.y = 0.24 * (1 - e * e); D.pos.z = lerp(z - 0.20, z, ease(k * 1.4)); }); D.set = true; hears("set"); S.A.puts(S.P10.spot({})); await S.wait(0.25); await over(0.45, k => { D.hand = 1 - k; }); await S.when(() => D.thump !== undefined, 2); await S.wait(1.0); }
    // the gap; the houses look at each other; and the whole block moves up
    show("gap"); await S.wait(0.8); if (S.B.looks) { await over(0.35, k => { S.B.looks(ease(k)); }); await S.wait(0.75); await over(0.25, k => { S.B.looks(1 - ease(k)); }); } else await S.wait(0.4); { let n = 0; await over(2.3, k => { D.row = k; S.B.row(k); while (n < 4 && k >= (n + 0.75) / 4) hears("tick" + n++); }); } await S.wait(0.7);
    // all of them out of the window
    show("hang"); hears("rise"); u().gaze(new V(u().L.win + 0.3, 0.2, -8), 0, { hers: false }); u().hersOn = null; if (u().who.lulu.p.tuck) u().who.lulu.p.tuck("L"); all(M.awed); void (async () => {
        const tips = k => { if (S.B.tips) S.B.tips(k); void S.wait(0.5).then(() => S.A.V.tips && S.A.V.tips(k)); }; await over(1.3, k => { tips(ease(k) * (0.75 + 0.25 * sin(k * 14))); }); await over(0.45, k => { D.kidh = k; }); await S.wait(1.5); await over(0.5, k => { D.kidh = 1 - k; tips(1 - 0.9 * ease(k)); }); await S.wait(0.5); await over(0.5, k => { D.kidm = k; }); })();
    await S.wait(SECS10.hang); D.done = true;
}
