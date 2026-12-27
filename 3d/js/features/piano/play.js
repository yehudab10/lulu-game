// features/piano/play.js — 🎹 SHE PLAYS IT. Fetched when she comes near a piano (index.js). One room mode: she sits down, the lens comes round to her
// side with the room behind her, the keyboard slides up (keys.js) and every key sounds at once.
//   free     whatever she likes. The room has an opinion (room.js)
//   a tune   ◀ ▶ turns the sheet: the first note lights up, and it begins when SHE plays it. A new tune waits for her at every note; once she has
//            got through it, it goes on without her, and that is what the stars are for
//   two      a friend sits down beside her: one has the melody, the other the left hand (net.js)
//   📱 fingers on the keys · ⌨️ A … ' are the white keys, the row above the black ones, ← → the sheet, ↑ ↓ the octave
//   🎮 d-pad ← ↓ ↑ → + □ ✕ △ = C D E F + G A B, R1 / R2 the next octave, L1 / L2 a black key, the left stick turns the sheet · ○ gets up
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { input, glyph, rumble } from "../../input.js";
import { duckMusic } from "../../audio.js";
import { tone } from "../interiors/fx.js";
import { TUNES } from "./tunes.js";
import { Run, Ear, HI, LOW, KEYS, STRUM, starsOf, isBlack as black0 } from "./rules.js";
import * as Y from "./synth.js";
import * as K from "./keys.js";
import * as N from "./net.js";
import { Listeners } from "./room.js";

const MUSIC = 0.32;          // (the room's own music back up to this)
const CODES = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16 };
const KEYNAMES = ["A", "W", "S", "E", "D", "F", "T", "G", "Y", "H", "U", "J", "K", "O", "L", "P", ";"], NOTES = ["C", "", "D", "", "E", "F", "", "G", "", "A", "", "B", "C", "", "D", "", "E"];
const PAD = { 14: 0, 13: 2, 12: 4, 15: 5, 2: 7, 0: 9, 3: 11 }, PADNAMES = { ps: ["□", "✕", "△"], nintendo: ["Y", "B", "X"], xbox: ["X", "A", "Y"] };
// 🎸 eight chords: A S D F J K L ; · the d-pad, □ ✕ △ and R1
const GCODES = { KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyJ: 4, KeyK: 5, KeyL: 6, Semicolon: 7 }, GPAD = { 14: 0, 13: 1, 12: 2, 15: 3, 2: 4, 0: 5, 3: 6, 5: 7 };
const COL = ["#FF7EB6", "#B388FF"], FRIEND = "#4FC3F7";
export const PLAY = { now: null };

/** Her hands: they reach the keys and each press goes down with one of them. */
function hands(rt, gtr) {
    const h = { l: 0, r: 0 }; const fn = gtr ? (k, t, g) => { g.armR = -0.72 + Math.max(h.l, h.r) * 0.34; g.armRz = 0.62; g.armL = -1.05; g.armLz = 0.42 + Math.sin(t * 0.9) * 0.05; g.sway = Math.sin(t * 1.6) * 0.06; g.turn = Math.sin(t * 0.8) * 0.08; } : (k, t, g) => { g.armL = -1.12 + h.l * 0.16; g.armR = -1.12 + h.r * 0.16; g.armLz = -0.1; g.armRz = 0.1; g.lean = 0.1 + Math.sin(t * 1.7) * 0.03; g.sway = Math.sin(t * 1.1) * 0.05; };
    h.on = () => { rt.lulu.action = { name: "keys", fn, t: 0.5, dur: 1e9 }; }; h.on(); return h;
}
/** The lens: from her side, a little behind, where there's the most room. → a yaw to stand at (from her) + how far */
function shot(rt, seat, front) {
    const tgt = { x: seat.x, y: 1.15, z: seat.z }; let best = null;
    for (const [a, w] of [[1.05, 0.35], [-1.05, 0.35], [1.45, 0.3], [-1.45, 0.3], [0.7, 0.1], [-0.7, 0.1], [0, 0]]) {
        const y = seat.ry + (front ? a * 0.6 : Math.PI + a), dx = Math.sin(y) * 0.94, dz = Math.cos(y) * 0.94, d = Math.min(3.6, rt.camClip(tgt, dx, 0.34, dz, 3.9).d), s = d + w; if (!best || s > best.s + 0.05) best = { y, d, s };
    }
    return best;
}

export async function sit(rt, P, S) {
    if (PLAY.now || rt.mode || rt.disposed) return;
    const o = rt.lulu.obj, from = { x: o.position.x, z: o.position.z }, kind = P.kind || "piano";
    const gtr = kind === "guitar", TL = gtr ? TUNES.filter(T => T.chords) : TUNES, CD = gtr ? GCODES : CODES, idOf = T => (gtr ? "g:" : "") + T.id, isBlack = k => !gtr && black0(k);
    if (gtr && !N.alone() && N.others().some(q => q.id === P.id)) return rt.bubble("Taken. She's good, too.", o, 2);
    if (P.before && await P.before(rt) === false) return;
    if (rt.disposed || rt.mode) return;
    Y.ready(kind);
    const G = PLAY.now = { rt, P, S, i: -1, oct: 0, run: null, press: new Map(), held: new Map(), sparks: [], ear: new Ear(), mash: false, q: 0.6, side: 0, mate: null, t: 0, hits: 0, count: 0, ended: null, start: 0, lastMiss: 0 };
    const listen = G.listen = new Listeners(rt, P), H = hands(rt, gtr), cols = rt.cols.filter(c => c.on && (P.cols || []).includes(c.id)), cam = shot(rt, P.seat, gtr), v = { chords: STRUM, shake: 0, base: HI, press: G.press, due: -1, fall: [], labels: [], sparks: G.sparks, t: 0, lane: false };
    const rx = -Math.cos(P.seat.ry), rz = Math.sin(P.seat.ry);          // (her right hand's side: where the high notes are)
    let glide = 0, tuneOf = null, stepOut = { play: [], pad: [], miss: 0, end: false }, flipT = 0;
    const base = () => gtr ? 0 : (G.side && G.run ? LOW : HI) + (G.run ? 0 : (G.oct - G.side) * 12);

    // ── the sheet ──
    const tune = () => (G.i < 0 ? null : TL[G.i]);
    const known = T => !!(S.known && S.known[idOf(T)]);
    const line = () => {
        const T = tune(), R = G.run, touch = input.device === "touch", up = touch ? "" : ` · ${glyph("back")} ${gtr ? "put it down" : "get up"}`;
        if (G.mate && T && !R.going) return G.start ? "Together: ready…" : `You have the ${G.side ? "left hand" : "melody"}`;
        if (!T) return touch ? "Play anything. ▶ has tunes" : input.device === "gamepad" ? `${glyph("move")} tunes${up}` : `← → tunes${up}`;
        if (G.ended) return G.ended.text;
        if (!R.going) return (T.by ? T.by + ". " : "") + (known(T) ? "In time now. Begin!" : "It waits for you. Begin!");
        return R.wait ? "Take your time" : ["Oy", "Hm", "Nice", "Lovely", "Beautiful"][Math.min(4, (R.now * 5) | 0)];
    };
    const sheet = how => { const T = tune(); K.sheet(T ? T.name : P.name || "The piano", line(), T ? (G.ended ? G.ended.st : (S.best && S.best[idOf(T)]) | 0) : null, how); };
    const set = (i, how = "turn") => {
        G.i = i; G.ended = null; G.start = 0; G.count = 0; const T = tune(); G.run = T ? new Run(T.id, { part: gtr ? "strum" : G.mate && G.side ? "low" : "hi", wait: !known(T) && !G.mate }) : null; tuneOf = T ? T.id : "";
        if (N.N.me) { N.N.me.tune = tuneOf; N.N.me.start = 0; N.N.me.hit = N.N.me.due = 0; } sheet(how); K.mark();
    };
    const flip = d => { Y.quiet(); set(((G.i + 1 + d + TL.length + 1) % (TL.length + 1)) - 1); tone(1800, 0.03, "triangle", 0.03); };

    // ── a key ──
    const spark = (k, c) => { G.sparks.push({ k, t: 0, c }); if (G.sparks.length > 10) G.sparks.shift(); };
    const down = (k, loose = false, id = "f" + k) => {
        if (PLAY.now !== G) return; const b = base(); let m = b + k, R = G.run, res = null;
        if (R && !G.ended) {
            const N0 = R.due;
            // (two at one piano: the first right note says when both begin)
            if (G.mate && !R.going) { if (N0 && R.same(m, N0.n, loose)) { if (!G.start) { G.start = N.clock() + 2400; if (N.N.me) N.N.me.start = G.start; } m = loose ? N0.n : m; } }
            else { res = R.press(m, loose); if (loose && res.ok && res.note) m = res.note.n; }
        }
        if (gtr) { for (const q of G.held.values()) Y.off(q.h, 0.05); v.shake = 0.5; } const h = gtr ? Y.strum(m, { vol: 0.6 }) : Y.on(m, { vol: 0.52, kind }), hand = k < 8 ? "l" : "r"; if (G.held.has(id)) Y.off(G.held.get(id).h); G.held.set(id, { h, k: m - b }); H[hand] = 1; N.played(gtr ? LOW + m : m); listen.note(); G.pressN = (G.pressN | 0) + 1;
        const c = res && res.wrong ? "#FF8A65" : res && res.ok && res.worth >= 0.75 ? "#7CDB8A" : COL[isBlack(m) ? 1 : 0]; G.press.set(m - b, c); K.mark();
        if (res && res.ok && res.note) { spark(m - b, res.worth === 1 ? "#FFE14F" : "#FFFFFF"); if (input.device === "gamepad") rumble(0, 0.18, 40); if (N.N.me) N.N.me.hit = R.hits; }
        if (!R) { G.ear.hear(gtr ? 60 : m, G.t); const j = gtr ? (G.ear.L.length > 20 ? "mash" : G.ear.L.length > 3 ? "nice" : "ok") : G.ear.judge(G.t); G.mash = j === "mash"; G.q += ((j === "nice" ? 0.95 : j === "mash" ? 0.1 : 0.6) - G.q) * 0.25; }
        if (Math.random() < 0.5) rt.particles.burst({ x: P.seat.x + Math.sin(P.seat.ry) * 0.5, y: 1.3, z: P.seat.z + Math.cos(P.seat.ry) * 0.5 }, COL, 1, 0.5, 0.05, 1.1, 0.9, 0.1);
    };
    const up = (k, id = "f" + k) => { const x = G.held.get(id); if (!x) return; G.held.delete(id); Y.off(x.h, gtr ? 0.6 : 0.16); if (![...G.held.values()].some(q => q.k === x.k)) G.press.delete(x.k); K.mark(); };
    G.down = down; G.up = up; G.set = set; G.flip = flip;

    // ── the computer's keyboard (its letters are the piano's now: nothing else of the game hears them) ──
    const mine = e => !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) && !e.ctrlKey && !e.metaKey && !e.altKey && (/^Key[A-Z]$/.test(e.code) || e.code in CODES || /^Arrow/.test(e.code) || e.code === "Quote" || e.code === "Space");
    const kd = e => {
        if (!mine(e)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
        if (input.device !== "keyboard") { input.device = "keyboard"; if (input.onDeviceChange) input.onDeviceChange("keyboard"); }
        const k = CD[e.code]; if (k != null) return down(k, false, e.code);
        if (e.code === "ArrowLeft") flip(-1); else if (e.code === "ArrowRight") flip(1); else if (!gtr && !G.run && e.code === "ArrowUp") octave(1); else if (!gtr && !G.run && e.code === "ArrowDown") octave(-1);
    };
    const ku = e => { if (CD[e.code] == null || !G.held.has(e.code)) return; e.stopImmediatePropagation(); up(CD[e.code], e.code); };
    const octave = d => { G.oct = Math.max(-1, Math.min(1, G.oct + d)); tone(G.oct > 0 ? 1200 : 500, 0.03, "triangle", 0.03); K.mark(); };
    // ── a controller: read here, all its buttons at once (chords) ──
    const pads = () => { try { return navigator.getGamepads()[Math.max(0, input.padIndex)] || null; } catch (e) { return null; } };
    let was = []; const now0 = pads(); if (now0) was = now0.buttons.map(b => b.pressed);
    const padStep = dt => {
        const p = pads(); if (!p) return; const on = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5)), hi = on(5) || on(7), sharp = on(4) || on(6);
        for (const i of Object.keys(gtr ? GPAD : PAD)) { const d = on(i), id = "p" + i; if (d && !was[i]) { const k = gtr ? GPAD[i] : PAD[i] + (sharp ? 1 : 0) + (hi ? 12 : 0); down(k, !!G.run, id); } else if (!d && was[i] && G.held.has(id)) up(0, id); was[i] = d; }
        const ax = p.axes[0] || 0, ay = p.axes[1] || 0; flipT -= dt;
        if (Math.abs(ax) < 0.4 && Math.abs(ay) < 0.4) flipT = 0; else if (flipT <= 0) { if (Math.abs(ax) > 0.7) { flip(Math.sign(ax)); flipT = 0.45; } else if (Math.abs(ay) > 0.7 && !G.run && !gtr) { octave(-Math.sign(ay)); flipT = 0.45; } }
    };
    const labels = () => {
        const dv = input.device, k = dv + input.padKind + !!G.run; if (labels.k === k) return; labels.k = k; const L = v.labels; L.length = KEYS;
        if (gtr) { const n = PADNAMES[input.padKind] || PADNAMES.xbox; for (let i = 0; i < 8; i++) L[i] = dv === "keyboard" ? "ASDFJKL;"[i] : dv === "gamepad" ? ["◀", "▼", "▲", "▶", ...n, "R1"][i] : ""; K.mark(); sheet(); return; }
        if (dv === "gamepad") { const n = PADNAMES[input.padKind] || PADNAMES.xbox; for (let i = 0; i < KEYS; i++) L[i] = ""; L[0] = L[12] = "◀"; L[2] = L[14] = "▼"; L[4] = L[16] = "▲"; L[5] = "▶"; L[7] = n[0]; L[9] = n[1]; L[11] = n[2]; }
        else for (let i = 0; i < KEYS; i++) L[i] = dv === "keyboard" ? KEYNAMES[i] : NOTES[i];
        K.mark(); sheet();
    };

    const finish = () => {
        const R = G.run, T = tune(); let q = R.quality; if (G.mate && G.mate.due > 4) q = (q + G.mate.hit / G.mate.due) / 2;
        let st = starsOf(q), text = "", best = (S.best && S.best[idOf(T)]) | 0;
        if (R.wait) { st = Math.min(1, st); S.known = S.known || {}; S.known[idOf(T)] = 1; text = "You know it now!"; } else { if (st) { S.known = S.known || {}; S.known[idOf(T)] = 1; } text = G.mate ? "Together!" : st > best ? "Your best yet!" : st === 3 ? "Beautiful" : st === 2 ? "Lovely" : st ? "You got through it" : "Again, slower?"; if (!st && !G.mate && R.quality < 0.25) delete S.known[idOf(T)]; }
        S.best = S.best || {}; if (st > best) S.best[idOf(T)] = st; S.n = (S.n | 0) + 1; if (G.mate) S.duets = (S.duets | 0) + 1;
        G.ended = { st, text, t: 0 }; sheet("won"); const heard = listen.end(S, T.id, st); saveSoon();
        if (st) [0, 4, 7, 12].forEach((k, i) => tone(1046 * Math.pow(2, k / 12), 0.16, "triangle", 0.03, 0, 0.35 + i * 0.07));
        emit("piano:played", { tune: T.id, stars: st, two: !!G.mate, heard, on: kind }); G.start = 0; if (N.N.me) N.N.me.start = 0; if (P.after) P.after(rt, st, false);
    };

    // 🎸 in her arms while she plays, back where it stood after
    let home = null; const carry = on => { const m = P.obj; if (on) { home = { p: m.parent, x: m.position.clone(), r: m.rotation.clone() }; o.add(m); m.position.set(-0.05, 0.86, 0.24); m.rotation.set(0.12, 0, -1.12, "XYZ"); } else if (home) { home.p.add(m); m.position.copy(home.x); m.rotation.copy(home.r); home = null; } };
    await rt.runMode({
        up: gtr ? "PUT IT DOWN" : "GET UP", finger: true,
        start() {
            for (const c of cols) c.on = false; rt.vel.set(0, 0, 0); rt.luluPose = P.stand ? {} : { sit: true }; rt.faceTo = null; duckMusic(0.02);
            K.show({ down: k => down(k), up: k => up(k), flip }, gtr); if (gtr && P.obj) carry(true); N.sit(P.id, 0); window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true); set(-1, "");
            const C = (rt.fadePeople(0, true), new THREE.Vector3()), Lk = new THREE.Vector3();
            rt.camFn = (r, dt, snap) => {
                const c = r.set.camera, tall = innerHeight > innerWidth, d = cam.d * (tall ? 1 : 0.8), a = snap ? 1 : 1 - Math.exp(-dt * 3.4), off = K.solidNow() / innerHeight;
                C.set(P.seat.x + Math.sin(cam.y) * d * 0.94, 1.15 + d * 0.34, P.seat.z + Math.cos(cam.y) * d * 0.94);
                // (the keyboard covers the bottom of the picture: she sits in the middle of what is left)
                const vh = 2 * Math.tan(c.fov * Math.PI / 360) * d; Lk.set(P.seat.x + Math.sin(P.seat.ry) * 0.25, 0.98 - vh * off * 0.42, P.seat.z + Math.cos(P.seat.ry) * 0.25);
                c.position.lerp(C, a); r.camLook.lerp(Lk, a); c.lookAt(r.camLook); return true;
            };
            // (what stands in the way fades, the instrument and its bench never do: in a house they are baked into one mesh with every small thing in it)
            const at = [new THREE.Vector3(P.seat.x, 0.3, P.seat.z), new THREE.Vector3(P.seat.x + Math.sin(P.seat.ry) * 0.72, 0.6, P.seat.z + Math.cos(P.seat.ry) * 0.72)], own = new WeakMap(), B = new THREE.Box3();
            rt.camFn.fades = true; rt.camFn.keep = m => { let k = own.get(m); if (k == null) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); B.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); B.expandByScalar(0.1); k = at.some(p => B.containsPoint(p)); own.set(m, k); } return k; };
        },
        update(r, dt, Pr) {
            if (r.disposed || ctx.dialogOpen || Pr.back || (P.house && P.house.V.catching)) return true;
            G.t += dt; labels(); padStep(dt);
            // somebody beside her?
            v.shake = Math.max(0, v.shake - dt); const O = N.alone() || gtr ? [] : N.others().filter(q => q.id === P.id), M = O[0] || null, me = N.N.me;
            if (!!M !== !!G.mate) { G.mate = M; if (M) { G.side = M.side ? 0 : (ctx.party.uid > M.uid || M.tune !== "" ? 1 : 0); if (me) me.side = G.side; tone(880, 0.1, "sine", 0.04); } else { G.side = 0; if (me) me.side = 0; } if (!(G.run && G.run.going)) set(G.i, ""); K.mark(); }
            G.mate = M;
            if (M && M.side === G.side) { if (ctx.party.uid > M.uid) { G.side = 1 - G.side; if (me) me.side = G.side; if (!(G.run && G.run.going)) set(G.i, ""); } }
            if (M && !(G.run && G.run.going)) {
                // (one turns the page for both; the one who began says when)
                if (M.tune !== tuneOf && M.tune !== G.mateTune) set(TL.findIndex(T => T.id === M.tune)); G.mateTune = M.tune;
                if (M.start > N.clock() - 1500 && M.tune === tuneOf && (!G.start || M.start < G.start)) { G.start = M.start; if (me) me.start = M.start; sheet(); }
                if (G.run && G.start) { const left = (G.start - N.clock()) / 1000, n = Math.ceil(left / 0.6); if (n !== G.count && n > 0 && n <= 4) { tone(n === 1 ? 1320 : 990, 0.05, "square", 0.04); } G.count = n; if (left <= 0) { G.run = new Run(tuneOf, { part: G.side ? "low" : "hi", auto: true }); K.mark(); sheet(); } }
            } else if (!M) G.mateTune = undefined;
            // her place on the bench
            glide = Math.min(1, glide + dt * 3.4); const e = 1 - Math.pow(1 - glide, 3), sd = G.mate ? (G.side ? -0.4 : 0.4) : 0; G.sd = (G.sd || 0) + (sd - (G.sd || 0)) * Math.min(1, dt * 6);
            const sx = P.seat.x + rx * G.sd, sz = P.seat.z + rz * G.sd, ob = r.lulu.obj; ob.position.x = from.x + (sx - from.x) * e; ob.position.z = from.z + (sz - from.z) * e; r.vel.set(0, 0, 0);
            let dy = P.seat.ry - ob.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); ob.rotation.y += dy * Math.min(1, dt * 9);
            H.l *= Math.exp(-dt * 11); H.r *= Math.exp(-dt * 11); if (r.lulu.acting !== "keys") H.on();
            // the tune
            const R = G.run; v.fall.length = 0; v.due = -1; v.base = base(); v.lane = !!R && !G.ended;
            if (R && !G.ended) {
                const dtR = R.auto && G.mate ? Math.max(0, Math.min(0.2, (N.clock() - G.start) / 1000 - R.t * R.S.spb)) : dt;
                R.step(dtR, stepOut); if (stepOut.miss) K.mark();
                const hole = G.mate ? G.mate.due - G.mate.hit > G.lastMiss : false; if (G.mate) G.lastMiss = G.mate.due - G.mate.hit;
                if (!hole) for (const n of stepOut.play) { Y.on(n.n, { vol: gtr ? 0.34 : G.side ? 0.4 : 0.26, kind, len: Math.max(0.2, n.d * R.S.spb * 0.9) }); if (G.mate) { const k = n.n - v.base; if (k >= 0 && k < KEYS) spark(k, FRIEND); } }
                for (const n of stepOut.pad) Y.on(n.n, { vol: 0.09, kind, len: n.d * R.S.spb });
                if (me) me.due = R.i;
                const LEAD = K.leadNow(), N0 = R.due; if (N0 && (!R.going || R.held || (N0.t - R.t) * R.S.spb < 0.12)) v.due = N0.n - v.base;
                for (let i = R.i; i < R.mine.length; i++) { const n = R.mine[i], y0 = (n.t - R.t) * R.S.spb / LEAD; if (y0 > 1) break; v.fall.push({ k: n.n - v.base, y0: Math.max(-0.12, y0), y1: Math.min(1, y0 + n.d * R.S.spb * 0.86 / LEAD), own: true }); }
                sheet(); if (stepOut.end) finish();
            } else if (G.ended && (G.ended.t += dt) > 4.5) set(G.i, "");
            for (let i = G.sparks.length - 1; i >= 0; i--) if ((G.sparks[i].t += dt) > 0.45) { G.sparks.splice(i, 1); K.mark(); }
            K.draw(v);
            const T = tune(), playing = R ? R.going && !G.ended : G.ear.L.length > 2 && G.t - G.ear.L[G.ear.L.length - 1][1] < 2.5;
            listen.tick(dt, R ? R.now : G.q, T ? T.feel : "listen", playing, !R && G.mash);
            N.publish(); return false;
        },
        stop(r) { over(r); },
    });
    function over(r) {
        if (G.off) return; G.off = true; PLAY.now = null; K.hide(); Y.quiet(); N.sit(null); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true); duckMusic(MUSIC); listen.gone(); carry(false);
        if (r.disposed) return; r.camFn = null; r.lulu.action = null; r.luluPose = {}; const ob = r.lulu.obj; ob.position.x = from.x; ob.position.z = from.z; for (const c of cols) c.on = true; if (P.after) P.after(r, G.ended ? G.ended.st : -1, true); saveSoon();
    }
    rt.onGone(() => over(rt)); over(rt);
}
/** Friends' music in this room, wherever she stands (index.js, ten times a second). */
export function hearFriends(rt, list) {
    const G = PLAY.now, L = rt.lulu.obj.position, at = id => list.find(p => p.id === id);
    N.hear(q => { const p = at(q.id), d = p ? Math.hypot(p.seat.x - L.x, p.seat.z - L.z) : 6; return 0.46 * Math.max(0.25, 1 - d / 16); }, q => { const p = at(q.id); return (p && p.kind) || "piano"; }, G && G.mate && G.run && G.run.going ? G.mate.uid : null);
    if (!G) N.publish();
}
export { TUNES, N as net, K as keys, Y as synth };
