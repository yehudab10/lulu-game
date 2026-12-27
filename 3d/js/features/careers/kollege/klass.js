// features/careers/kollege/klass.js — 🎓 ONE CLASS, played (roadmap 69): she takes her seat, the screen rolls down, the
// professor reads three slides off it (the room fidgets, whispers, one of them is asleep), then the ONE thing she does —
//   hand      hands go up round the room, he picks hers, she answers
//   board     he calls her up: she walks to the chalkboard and plots the points, the line goes up
//   practice  she and a classmate at the front table with the toy bin: offer what he likes, take his "no", bubbles AFTER
//   paddle    DO / DON'T paddles: the whole room holds one up (Ari holds up the wrong one)
// — and the grade. About a minute and a half. The room's own camera is replaced by this file's shots for as long as the
// class runs (a hud hook, like the clerk's window). Classes never pay: nothing here touches the wallet.
import * as THREE from "three";
import { ctx, hook, on } from "../../../core/ctx.js";
import { ui } from "../../../core/uisfx.js";
import { CLASSES, PROFS, WHISPERS, L } from "./data.js";
import { AT, SEAT_Y, GRAPH, CAST_LOOKS } from "./room.js";
CAST_LOOKS.prof = who => { const P = PROFS[who.split(":")[1]]; return P ? { key: MODEL[P.cast] || MODEL.man, colors: P.colors } : null; };

export const KL = { on: false, shot: null, cls: null, beat: "", force: {}, stats: { classes: 0, whispers: 0, slides: 0, bubbles: 0, paddles: 0 }, last: null };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const wait = (rt, s) => (KL.force.fast ? rt.wait(Math.min(s, 0.04)) : rt.wait(s * (KL.force.slow || 1)));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mates = rt => rt.people.filter(r => /^mate\d/.test(r.id));
const act = (rec, g) => { try { rec && rec.p && rec.p.act && rec.p.act(g); } catch (e) { /* */ } };
const luluAct = (rt, g) => { try { rt.lulu.act(g); } catch (e) { /* */ } };

// ── the shots (eye, look-at, lens) — sideways the dialogue box covers the bottom, so they look a little down ──
const up = () => innerHeight > innerWidth;
export const SHOTS = {
    // from the back corner over the class: heads, the screen, him at the lectern — her seat in the middle of it
    room: () => (up() ? [[-1.7, 3.0, -5.3], [0.2, 1.0, 4.6], 62] : [[-4.6, 2.7, -2.6], [0.6, 1.35, 5.6], 50]),
    // the screen, with him beside it reading it
    // (upright: straight down the aisle from the back, wide enough for the whole screen and him — the rows of heads below)
    screen: () => (up() ? [[0.25, 2.15, -3.0], [0.25, 0.75, 5.8], 74] : [[0.2, 1.9, 0.6], [0.9, 1.75, 5.8], 46]),
    // her, at her desk, from the front (the row behind her in the picture)
    her: () => (up() ? [[0.4, 1.75, 2.9], [-1.5, 1.2, 0.2], 46] : [[0.5, 1.5, 2.7], [-1.5, 0.85, 0.2], 40]),
    // (ci/polish4) his slide to HER: he steps down to the front of her row (AT.talk) — a medium two-shot of the two of them,
    // sideways from the side wall (each 40–50 % of the picture's height), upright over her shoulder (her a small near corner)
    talk: () => (up() ? [[-2.1, 2.1, -3.0], [-0.83, 0.98, 1.7], 30] : [[-4.8, 1.9, 2.7], [-0.17, 0.63, 1.3], 42]),
    // the whole class from the front (hands / paddles up)
    // (from the SIDE wall, a little ahead of the rows: every raised hand in profile, clear of its owner's face, the faces
    //  three-quarters to the lens — the wall on their RIGHT: the hand that goes up is the near one)
    faces: () => (up() ? [[-5.3, 2.3, 3.7], [0.5, 0.35, 0.4], 70] : [[-5.4, 1.85, 3.4], [0.7, 0.8, 0.5], 50]),
    // her at the chalkboard, from the side: her arm, the graph, him watching
    board: () => (up() ? [[0.05, 1.95, 0.9], [-0.05, 1.85, 5.86], 66] : [[2.1, 1.7, 1.9], [-0.15, 1.5, 5.86], 46]),
    // the skills corner: the dummy on his stool on the left, her beside him, the dial + his chart between them
    // (ci/polish4: closer — the three of them at the dummy: her, Mrs. Pollak, Mr. Felt, the dial between them)
    dummy: () => (up() ? [[-3.6, 2.0, 2.2], [-4.15, 1.05, 4.95], 62] : [[-3.0, 1.85, 2.9], [-4.2, 0.9, 5.0], 50]),
    // the dial, close: its face fills the middle of the picture while the needle climbs
    dial: () => (up() ? [[-4.1, 1.95, 4.35], [-4.1, 1.95, 5.6], 44] : [[-4.1, 2.0, 4.6], [-4.1, 1.9, 5.6], 40]),          // (sideways: from above the front row — his ankle and her hands are over the line box)
    // the front table from the side: the two of them, the toy bin between
    table: () => (up() ? [[1.3, 1.85, 4.1], [-1.9, 1.3, 4.15], 58] : [[1.0, 1.55, 4.1], [-1.9, 0.95, 4.15], 44]),
};
// ── 🎥 THE CLASS CAMERA (ci/polish4): ONE framing for every beat. A shot names its SUBJECTS (her, him, the screen, the
// graph, the dummy + the dial, the table…); whoever is speaking the line on screen is added to them; the eye is the
// preset above or one of a ring of eyes round it (turned up to ±0.7 rad about the subjects, 1–1.3× as far, a little
// wider), the one that keeps every subject inside the FREE picture (under the top chips, above the dialogue box) with
// nobody at the lens or across a face — and, at the board, her body off the graph. The look is the subjects' middle,
// tilted so their span sits in the free picture. A classmate who still ends up at the lens fades (rt.lensAt).
const _eye = new THREE.Vector3(), _look = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3(), _b3 = new THREE.Box3();
const _cam = new THREE.PerspectiveCamera(50, 1, 0.05, 80), _dir = new THREE.Vector3();
let _has = false;
export const FRAME = { turns: [0, 0.52, -0.52, 1.05, -1.05, 1.57, -1.57, 2.09, -2.09, 2.62, -2.62, 3.14], far: [1, 0.8, 0.62], wider: [0, 10, 20], re: 0.6, at: 1.9, atWide: 1.2, near: 2.0, across: 0.36,
    on: new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("classcam") !== "0" };
/** A person's head (top of the figure − 0.12) and middle. */
// (in the ROOM's own metres — the hall is hosted inside the town, its set stands somewhere else in the world: a box from
//  setFromObject is in world metres, so it comes back through the figure's parent)
function headOf(obj, out) {
    _b3.setFromObject(obj);
    if (_b3.isEmpty()) return out.copy(obj.position).setY(obj.position.y + 1.5);
    out.set((_b3.min.x + _b3.max.x) / 2, _b3.max.y - 0.12, (_b3.min.z + _b3.max.z) / 2);
    return obj.parent ? obj.parent.worldToLocal(out) : out;
}
function localBox(obj) {
    const b = new THREE.Box3().setFromObject(obj);
    if (obj.parent && !b.isEmpty()) { obj.parent.worldToLocal(b.min); obj.parent.worldToLocal(b.max); const a = b.min.clone(); b.min.min(b.max); b.max.max(a); }
    return b;
}
/** The points a shot has to hold (world): her, him, the screen's corners, the graph, … + the speaker's head. */
function subjects(rt, name) {
    const P = [], H = o => { if (o) { const h = headOf(o, new THREE.Vector3()); h.head = true; P.push(h); } }, me = rt.lulu.obj, prof = rt.byId.prof && rt.byId.prof.p.obj;
    const body = o => { if (!o) return; const h = headOf(o, new THREE.Vector3()); h.head = true; P.push(h, new THREE.Vector3(h.x, Math.max(o.position.y + 0.55, h.y - 0.95), h.z)); };
    const B = AT.board, sc = (fx, fy) => P.push(new THREE.Vector3(B.x + fx * B.w / 2, B.y + fy * B.h / 2, B.z - 0.05));
    switch (name) {
        case "screen": H(prof); sc(-0.8, 0.75); sc(0.8, 0.75); sc(-0.8, -0.6); sc(0.8, -0.6); break;
        case "her": body(me); break;
        case "faces": H(me); for (const r of mates(rt)) H(r.p.obj); break;
        case "board": body(me); H(prof); sc(-0.22, 0.55); sc(0.26, 0.55); sc(-0.22, -0.45); sc(0.26, -0.45); break;
        case "dummy": body(me); H(rt.data.dummy || null); P.push(new THREE.Vector3(AT.dial.x, 1.45, AT.dial.z)); for (const dx of [-0.32, 0.32]) P.push(new THREE.Vector3(AT.dial.x + dx, 2.05, AT.dial.z - 0.05)); break;      // (the chart + the dial over it, whole)
        case "dial": { const D = AT.dial; for (const [dx, dy] of [[-0.38, 0.38], [0.38, 0.38], [-0.38, -0.38], [0.38, -0.38]]) P.push(new THREE.Vector3(D.x + dx, 2.05 + dy, D.z - 0.05)); break; }
        case "table": { body(me); const m = rt.byId.mate0; body(m && m.p.obj); for (const q of (rt.data.bubbles || []).slice(0, 4)) if (q.visible) P.push(q.position.clone()); break; }
        default: H(me); H(prof); sc(-0.6, 0.2); sc(0.6, 0.2);
    }
    // (someone still walking over isn't framed for: the shot would widen across the room and stay wide)
    const still = rec => rec && !rec.post ? rec.p.obj : null;
    const spk = KL.speaker === "prof" ? still(rt.byId.prof) : KL.speaker === "mate" ? still(rt.byId.mate0) : KL.speaker === "lulu" ? me : null;
    if (spk && name !== "dial") H(spk);          // (a close-up of a THING holds the thing: whoever's talking is heard)
    // (the PEOPLE in the shot: none of them at the lens, each turned toward it — the speaker most of all)
    const who = new Set(name === "dial" ? [] : [me]); if (name !== "dial" && prof && still(rt.byId.prof) && (name === "screen" || name === "board" || name === "room" || spk === prof)) who.add(prof);
    const m0 = rt.byId.mate0; if (m0 && (name === "table" || spk === m0.p.obj)) who.add(m0.p.obj);
    P.who = [...who]; P.spk = spk;
    return P;
}
/** The free picture (view y): under the chips, above the open dialogue box. */
function free() {
    const Hh = innerHeight || 600, top = 1 - 2 * (70 / Hh);
    const box = typeof document !== "undefined" && document.querySelector("#dialog.open .box");
    let bot = -0.92;
    if (box) { const r = box.getBoundingClientRect(); if (r.height > 0) bot = Math.min(top - 0.5, 1 - 2 * (r.top - 8) / Hh); }
    return { top, bot };
}
/** Aim _cam from `eye` at the subjects: their middle across, their span centred in the free picture. */
function aim(eye, pts, fa) {
    _c.set(0, 0, 0); for (const q of pts) _c.add(q); _c.divideScalar(pts.length || 1);
    _cam.position.copy(eye); _cam.lookAt(_c); _cam.updateMatrixWorld(true);
    for (let k = 0; k < 3; k++) {
        let y0 = 9, y1 = -9, x0 = 9, x1 = -9;
        for (const q of pts) { _v.copy(q).project(_cam); if (_v.z > 1) continue; y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); }
        if (y0 > y1) return;
        const dy = (y0 + y1) / 2 - (fa.top + fa.bot) / 2, dx = (x0 + x1) / 2;
        const vf = THREE.MathUtils.degToRad(_cam.fov) / 2, hf = Math.atan(Math.tan(vf) * _cam.aspect);
        _cam.rotateX(Math.atan(dy * Math.tan(vf))); _cam.rotateOnWorldAxis(THREE.Object3D.DEFAULT_UP, -Math.atan(dx * Math.tan(hf))); _cam.updateMatrixWorld(true);
    }
}
/** How bad a framing in _cam is: subjects out of the free picture, people at the lens / across a face, her over the graph. */
const BP = {}, CLOSE = new Set(["her", "table", "dummy", "board"]);
/** The class's own shots — the ones framed by subjects (FRAME). */
// (the opening "room" and his slide to her, "talk", keep their presets: placed by hand, both checked in pictures)
/** Where he stands for his slide to her: the front of her row, in the aisle. */
const TALK_AT = { x: 0, z: 3.0 };
export const SOLVED = new Set(["screen", "her", "faces", "board", "dummy", "dial", "table"]);
function badness(rt, name, pts, fa, M, meBox) {
    let bad = 0; const mark = k => { BP[k] = +(bad).toFixed(2); };
    for (const q of pts) { _v.copy(q).project(_cam); if (_v.z > 1) { bad += 6; continue; } bad += 4 * (Math.max(0, Math.abs(_v.x) - (q.head ? 0.8 : 0.9)) + Math.max(0, _v.y - (fa.top - 0.04)) + Math.max(0, (fa.bot + 0.04) - _v.y)); }
    mark("frame");
    const E = _cam.position;
    _cam.getWorldDirection(_dir);
    const ahead = (x, z) => (x - E.x) * _dir.x + (z - E.z) * _dir.z > 0.2;          // (behind the lens: not in the picture at all)
    for (const o of pts.who || []) {
        const dx = E.x - o.position.x, dz = E.z - o.position.z, d = Math.hypot(dx, dz);
        if (!ahead(o.position.x, o.position.z)) continue;
        if (d < FRAME.near) bad += 6 * (FRAME.near - d);
        // (turned away: the back of a head; a seated figure's heading is the bench's)
        const fwd = Math.sin(o.rotation.y) * dx / (d || 1) + Math.cos(o.rotation.y) * dz / (d || 1);
        if (fwd < -0.15 && name !== "screen" && name !== "board") bad += o === pts.spk ? 1.6 : 0.6;     // (at the screen / the board he's turned to it: that's the picture)
    }
    mark("who");
    let dMin = 99; for (const q of pts) dMin = Math.min(dMin, Math.hypot(q.x - E.x, q.z - E.z));
    for (const m of M) {
        const d = Math.hypot(m.x - E.x, m.z - E.z);
        if (!ahead(m.x, m.z)) continue;
        if (d < (CLOSE.has(name) ? FRAME.at : FRAME.atWide)) { bad += 2.5; continue; }
        if (name === "faces") continue;          // (the class IS the picture: heads behind heads are the room)
        // (a big shape in the foreground: in the picture and much nearer than what it's of — the classmate at her desk's end)
        // (shots of one or two people only: in front of a lecture the audience's heads ARE the picture)
        if (CLOSE.has(name) && d < dMin * 1.1) {
            _v.copy(m).project(_cam);
            const inP = _v.z < 1 && _v.y > fa.bot - 0.4 && _v.y < 1.2;
            if (inP && d < dMin * 0.9 && Math.abs(_v.x) < 1.4) bad += 1.2;                     // (nearer than them, in the picture)
            else if (inP && Math.abs(_v.x) > 0.72 && Math.abs(_v.x) < 1.35) bad += 1.0;       // (as near, CUT by the frame's edge: half a person)
        }
        _v.copy(m);
        for (const q of pts) { if (!q.head) continue; const sx = q.x - E.x, sz = q.z - E.z, S2 = sx * sx + sz * sz || 1, t = ((_v.x - E.x) * sx + (_v.z - E.z) * sz) / S2;
            if (t > 0.05 && t < 0.92 && Math.hypot(E.x + sx * t - _v.x, E.z + sz * t - _v.z) < FRAME.across && E.y + (q.y - E.y) * t < _v.y + 0.15) { bad += 1.2; break; } }
    }
    mark("mates");
    if (name === "screen" || name === "board") {          // (a slide / the board is read square-on: no more than ~20° off)
        _cam.getWorldDirection(_v); const off = Math.acos(Math.max(-1, Math.min(1, _v.z / (Math.hypot(_v.x, _v.z) || 1))));
        bad += 3 * Math.max(0, off - 0.35);
    }
    if (name === "board") {          // (her body over the graph: sample the graph, count what her outline hides)
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        for (let i = 0; i < 8; i++) { _v.set(i & 1 ? meBox.max.x : meBox.min.x, i & 2 ? meBox.max.y : meBox.min.y, i & 4 ? meBox.max.z : meBox.min.z).project(_cam); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); }
        const B = AT.board;
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { _v.set(B.x - 0.75 + i * 0.42, 1.35 + j * 0.6, B.z - 0.05).project(_cam); if (_v.x > x0 && _v.x < x1 && _v.y > y0 && _v.y < y1) bad += 0.35; }
    }
    return bad;
}
/** Choose the eye for the shot now (the preset first; the ring round it). */
function solve(rt, sh) {
    const [e0, a0, f0] = (SHOTS[sh.name] || SHOTS.room)();
    const pts = subjects(rt, sh.name), fa = free();
    const M = mates(rt).map(r => headOf(r.p.obj, new THREE.Vector3())), meBox = localBox(rt.lulu.obj);
    _cam.aspect = (innerWidth || 1) / (innerHeight || 1);
    let best = null;
    _c.set(0, 0, 0); for (const q of pts) _c.add(q); _c.divideScalar(pts.length || 1);
    const C0 = _c.clone();
    // (far enough back to hold them all across the lens: the preset for her desk stood between her and him)
    let spread = 0; for (const q of pts) spread = Math.max(spread, Math.hypot(q.x - _c.x, q.z - _c.z));
    const hf0 = Math.atan(Math.tan(THREE.MathUtils.degToRad(f0) / 2) * _cam.aspect);
    const ox = e0[0] - _c.x, oz = e0[2] - _c.z, Rp = Math.hypot(ox, oz), R0 = Math.min(Rp + 4, Math.max(Rp, spread / Math.tan(hf0 * 0.8) + 0.4)), y0 = Math.atan2(ox, oz);
    // (today's preset first: always allowed, the one to beat)
    { const eye = new THREE.Vector3(e0[0], e0[1], e0[2]); _cam.fov = f0; _cam.updateProjectionMatrix(); aim(eye, pts, fa);
      best = { sc: badness(rt, sh.name, pts, fa, M, meBox), eye, q: _cam.quaternion.clone(), fov: f0, look: C0.clone() };
      if (KL.debug) KL.presetParts = Object.assign({ sc: +best.sc.toFixed(2) }, BP, { fa: [+fa.top.toFixed(2), +fa.bot.toFixed(2)], pts: pts.map(q => q.toArray().map(v => +v.toFixed(1))) }); }
    for (const [ti, tn] of FRAME.turns.entries()) for (const [fi, fr] of FRAME.far.entries()) for (const [wi, wd] of FRAME.wider.entries()) {
        if (best.sc < 0.05) break;
        const yy = y0 + tn, R = R0 * fr;
        const eye = new THREE.Vector3(C0.x + Math.sin(yy) * R, e0[1], C0.z + Math.cos(yy) * R);
        // (inside the room — its walls, under the ceiling; the back is the open cut-away, a step past it at most)
        if (eye.x < -5.75 || eye.x > 5.75 || eye.z > 5.65 || eye.z < -6.4 || eye.y > 3.45) continue;
        _cam.fov = f0 + wd; _cam.updateProjectionMatrix();
        aim(eye, pts, fa);
        const sc = badness(rt, sh.name, pts, fa, M, meBox) + Math.abs(tn) * 0.08 + fi * 0.08 + wi * 0.1;
        if (!best || sc < best.sc) best = { sc, eye, q: _cam.quaternion.clone(), fov: _cam.fov, look: _c.clone() };
        if (best.sc < 0.05) break;
    }
    // (the same shot, re-checked while people move: the eye it has stays unless another is clearly better)
    const prev = sh.sol && sh.solKey === sh.name + "|" + (KL.speaker || "") && sh.asp === Math.round((innerWidth / innerHeight) * 20) ? sh.sol : null;
    if (prev && prev !== best) {
        _cam.fov = prev.fov; _cam.updateProjectionMatrix(); aim(prev.eye, pts, fa);
        const ps = badness(rt, sh.name, pts, fa, M, meBox);
        if (ps < best.sc + 0.4) best = { sc: ps, eye: prev.eye, q: _cam.quaternion.clone(), fov: prev.fov, look: _c.clone() };
    }
    sh.sol = best; sh.solT = 0; sh.pts = pts.slice(0, 4); sh.solKey = sh.name + "|" + (KL.speaker || "");
    if (KL.debug) { _cam.fov = best.fov; _cam.updateProjectionMatrix(); _cam.position.copy(best.eye); _cam.quaternion.copy(best.q); _cam.updateMatrixWorld(true); badness(rt, sh.name, pts, fa, M, meBox); }
    if (sh.dbg !== undefined || KL.debug) KL.lastSolve = { parts: Object.assign({}, BP), n: M.length, name: sh.name, speaker: KL.speaker || "", sc: +best.sc.toFixed(2), eye: best.eye.toArray().map(v => +v.toFixed(2)), fov: Math.round(best.fov) };
    return best;
}
hook("hud", dt => {
    const sh = KL.shot;
    if (!sh || sh.rt.disposed || ctx.state !== "interior") { _has = false; return; }
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (!cam) return;
    // (?classcam=0: the fixed presets — before pictures; and every shot that isn't the class's own — session.js /
    //  bcbawork.js add theirs to SHOTS (the Lab, the phone, the parents' meeting): those keep their presets exactly)
    if (!FRAME.on || !SOLVED.has(sh.name)) {
        const [e, a, f] = (SHOTS[sh.name] || SHOTS.room)();
        _eye.set(e[0], e[1], e[2]);
        if (!_has || sh.cut) { sh.pos.copy(_eye); _look.set(a[0], a[1], a[2]); sh.cut = false; _has = true; }
        sh.pos.lerp(_eye, Math.min(1, dt * 3.2)); _look.lerp(_v.set(a[0], a[1], a[2]), Math.min(1, dt * 4));
        cam.position.copy(sh.pos); cam.lookAt(_look);
        if (cam.isPerspectiveCamera && Math.abs(cam.fov - f) > 0.3) { cam.fov += (f - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); }
        // (his slide to her: a classmate in the front row between the lens and the two of them fades, as in the class's own shots)
        if (sh.name === "talk") try { const r = sh.rt, P = r.byId.prof && r.byId.prof.p.obj, to = [headOf(r.lulu.obj, new THREE.Vector3())]; if (P) to.push(headOf(P, new THREE.Vector3()));
            r.lensAt = { f: ctx.frames, eye: cam.position.clone(), to, keep: P ? [P] : [], r: 2.8 }; r.fadePeople(dt); } catch (e) { /* */ }
        // (every other picture is set by hand: whoever the walking camera had made see-through is solid again — the boy on the trampoline stayed a ghost)
        else try { sh.rt.fadePeople(dt, true); } catch (e) { /* */ }
        return;
    }
    // re-solve on a new shot / a new speaker / a turned phone, and every FRAME.re s while people move
    const key = sh.name + "|" + (KL.speaker || ""), asp = Math.round((innerWidth / innerHeight) * 20);
    sh.solT = (sh.solT || 0) + dt;
    if (!sh.sol || sh.solKey !== key || sh.asp !== asp || sh.solT > FRAME.re) { solve(sh.rt, sh); sh.asp = asp; }
    const S = sh.sol;
    _cam.aspect = cam.aspect;
    if (!_has || sh.cut) { sh.pos.copy(S.eye); sh.q = S.q.clone(); sh.cut = false; _has = true; }
    // (a move of more than a couple of metres CUTS — a glide through the rows swung the picture past heads)
    if (sh.pos.distanceTo(S.eye) > 2.2) { sh.pos.copy(S.eye); sh.q.copy(S.q); }
    sh.pos.lerp(S.eye, Math.min(1, dt * 3.2)); sh.q.slerp(S.q, Math.min(1, dt * 4));
    cam.position.copy(sh.pos); cam.quaternion.copy(sh.q);
    if (cam.isPerspectiveCamera && Math.abs(cam.fov - S.fov) > 0.3) { cam.fov += (S.fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); }
    // (whoever still stands at the lens / across them fades — the room engine's people fade, from this eye)
    // (never the ones the shot is OF: him, the classmate at the table)
    try { const r = sh.rt, keep = [r.byId.prof, sh.name === "table" || KL.speaker === "mate" ? r.byId.mate0 : null].filter(Boolean).map(x => x.p.obj);
        r.lensAt = { f: ctx.frames, eye: cam.position.clone(), to: sh.pts || [], keep, r: FRAME.at };
        r.fadePeople(dt); } catch (e) { /* */ }       // (the room's own camera doesn't run under a staged shot: its fade is called from here)
});
export const shot = (rt, name, cut = true) => { if (!("staged" in rt)) Object.defineProperty(rt, "staged", { get: () => !!KL.shot && KL.shot.rt === rt, configurable: true }); if (!KL.shot) KL.shot = { rt, name, cut: true, pos: new THREE.Vector3() }; else { KL.shot.name = name; KL.shot.cut = cut; } };
on("interior:leave", () => { KL.shot = null; KL.on = false; });

// ── small props ──
function paddle(color) {
    const g = new THREE.Group(); g.name = "Paddle";
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), new THREE.MeshStandardMaterial({ color: "#C9A86A", roughness: 0.7 }));
    stick.position.set(0, -0.55, 0.05);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.014, 18), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
    disc.rotation.x = Math.PI / 2; disc.position.set(0, -0.76, 0.05); disc.name = "disc";
    g.add(stick, disc);
    return g;
}
function wand() {
    const g = new THREE.Group(); g.name = "BubbleWand";
    const m = new THREE.MeshStandardMaterial({ color: "#F28482", roughness: 0.5 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), m); stick.position.set(0, -0.54, 0.05);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 16), m); ring.position.set(0, -0.69, 0.05);
    g.add(stick, ring);
    return g;
}
/** A classmate's hand goes UP (the figure's own "wave" pose: these skinned figures are drawn from the pose their update
 *  was given — a limb turned afterwards, in a post step, never reaches the picture). */
export function raise(rec, on2) {
    if (rec.post) return;                                    // (walking somewhere: leave him)
    rec.pose = on2 ? { sit: true, wave: true } : { sit: true };
}
const hold = (person, obj) => { const a = person.limbs && person.limbs.Arm_R; if (a) a.add(obj); return obj; };
/** Soap bubbles drifting up from a point (their own little meshes: they wobble and pop). */
export function bubbles(rt, x, y, z, n = 14) {
    const list = [], shine = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.9 });
    for (let i = 0; i < n; i++) {
        // a thin clear skin in a soap colour, a bright rim (its back faces, a little bigger) and a glint
        // (ci/polish4: bigger, a deeper soap tint and a bright rim that reads against a light window — they were pale dots)
        const r = 0.065 + Math.random() * 0.06, hue = [0.52, 0.58, 0.83, 0.92, 0.45][i % 5];
        const skin = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(hue, 0.85, 0.68), transparent: true, opacity: 0.32, depthWrite: false });
        const rim = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(hue, 0.95, 0.55), transparent: true, opacity: 0.85, side: THREE.BackSide, depthWrite: false });
        const m = new THREE.Group();
        m.add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), skin), new THREE.Mesh(new THREE.SphereGeometry(r * 1.09, 14, 10), rim));
        const gl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 6, 5), shine); gl.position.set(-r * 0.45, r * 0.5, -r * 0.55); m.add(gl);
        m.position.set(x + (Math.random() - 0.5) * 0.12, y, z + (Math.random() - 0.5) * 0.12);
        m.userData = { t: -i * 0.1, vx: (Math.random() - 0.5) * 0.3, vz: 0.3 + Math.random() * 0.45, ph: Math.random() * 6 };
        m.visible = false; rt.add(m); list.push(m);
    }
    KL.stats.bubbles += n;
    (rt.data.bubbles || (rt.data.bubbles = [])).push(...list);
}
/** The pump bulb: a black rubber pear, a brass valve, a stub of hose (it hangs from her hand). */
function pumpBulb() {
    const g = new THREE.Group(); g.name = "PumpBulb";
    const rub = new THREE.MeshStandardMaterial({ color: "#23202B", roughness: 0.55 });
    const pear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), rub); pear.scale.set(1, 1.35, 1); g.add(pear);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.05, 10), rub); neck.position.y = 0.085; g.add(neck);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), new THREE.MeshStandardMaterial({ color: "#C9A227", roughness: 0.35, metalness: 0.6 })); valve.position.y = -0.075; g.add(valve);
    g.userData.pear = pear; g.userData.top = neck;
    return g;
}
const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _hm = new THREE.Vector3();
const HOSE = { r: 0.011, seg: 16, color: "#2E2F38" };
/** A hose between two room points (a soft sag in the middle) — rebuilt in place. */
function hose(rt, key, a, b, sag) {
    const d = rt.data;
    _hm.addVectors(a, b).multiplyScalar(0.5); _hm.y -= sag;
    const curve = new THREE.CatmullRomCurve3([a.clone(), _hm.clone(), b.clone()]);
    const geo = new THREE.TubeGeometry(curve, HOSE.seg, HOSE.r, 6, false);
    let m = d[key];
    if (!m) { m = new THREE.Mesh(geo, rt.own(new THREE.MeshStandardMaterial({ color: HOSE.color, roughness: 0.6 }))); m.name = key; m.castShadow = false; rt.add(m); d[key] = m; }
    else { m.geometry.dispose(); m.geometry = geo; }
    m.visible = true;
    return m;
}
/** World → the room's own metres (the hall may be hosted elsewhere in the world). */
const roomPt = (rt, o, out) => { o.getWorldPosition(out); return rt.data.dummy && rt.data.dummy.parent ? rt.data.dummy.parent.worldToLocal(out) : out; };
function tickHoses(rt, dt) {
    const d = rt.data, cuff = d.cuff;
    if (!cuff) return;
    if (!cuff.visible) { if (d.hoseDial) d.hoseDial.visible = false; if (d.hoseBulb) d.hoseBulb.visible = false; return; }
    // the cuff → the dial's stand (its gauge hose), rebuilt only when the cuff has moved
    roomPt(rt, cuff, _h1);
    const k = _h1.x.toFixed(2) + _h1.y.toFixed(2) + _h1.z.toFixed(2);
    if (d.hoseKey !== k) { d.hoseKey = k; hose(rt, "hoseDial", _h1, _h2.set(AT.dial.x, 1.62, AT.dial.z - 0.03), 0.35); }
    // the cuff → the bulb in her hand, following her hand; the bulb squeezes while she pumps
    const B = d.bulb;
    if (B && B.parent) {
        d.hoseT = (d.hoseT || 0) + dt;
        if (d.hoseT > 0.05) { d.hoseT = 0; roomPt(rt, B.userData.top, _h2); hose(rt, "hoseBulb", _h1, _h2, 0.18); }
        const sq = d.pumping ? 1 - 0.22 * Math.max(0, Math.sin(rt.t * 11)) : 1;
        B.userData.pear.scale.set(1 / Math.sqrt(sq) , 1.35 * sq, 1 / Math.sqrt(sq));
    } else if (d.hoseBulb) d.hoseBulb.visible = false;
}
export function tickRoom(rt, dt) {
    try { tickHoses(rt, dt); } catch (e) { /* */ }
    // the big dial's needle eases to where it's been sent (the nursing class: kind "dummy")
    const d = rt.data;
    if (d.dial && (Math.abs((d.dialTo || 0) - (d.dialV || 0)) > 0.003 || d.dialDirty)) { d.dialV = (d.dialV || 0) + ((d.dialTo || 0) - (d.dialV || 0)) * Math.min(1, dt * 3.5); d.dialDirty = false; try { d.dial.redraw(); } catch (e) { /* */ } }
    const B = rt.data.bubbles;
    if (!B || !B.length) return;
    for (let i = B.length - 1; i >= 0; i--) {
        const m = B[i], u = m.userData; u.t += dt;
        if (u.t < 0) continue;
        m.visible = true;
        m.position.x += (u.vx + Math.sin(u.t * 3 + u.ph) * 0.12) * dt; m.position.z += u.vz * dt * 0.6; m.position.y += (0.45 - u.t * 0.08) * dt;
        const s = 1 + Math.sin(u.t * 9 + u.ph) * 0.06; m.scale.set(s, 2 - s, s);
        if (u.t > 3.2) { m.removeFromParent(); B.splice(i, 1); }
    }
}

/** A person of the room walks to a point (his `post` moves him). */
function walk(rt, rec, x, z, speed = 1.5, face = null) {
    return new Promise(res => {
        let t = 0; const was = rec.pose;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 8 || rt.disposed) { rec.pose = {}; rec.post = null; if (face) p.face(face.x, face.z, 1, 99); res(was); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v; q.y = 0;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
/** Lulu walks somewhere in the class (the engine's own cutscene walk), then stands exactly there. */
async function goTo(rt, x, z, ry) {
    const me = rt.lulu.obj;
    if (!KL.force.fast) await rt.walkTo(x, z, 4);
    me.position.set(x, 0, z); if (ry != null) me.rotation.y = ry;
}
// (her row's bench + desk stop being walls to her while she sits in it: the room's collision would shove her off the seat)
const sit = (rt, on2) => { const me = rt.lulu.obj; if (on2) rt.faceTo = null; for (const c of rt.cols) if (c.id === "seat1-1" || c.id === "desk1-1") c.on = !on2; if (on2) { me.position.set(AT.seat.x, 0.07, AT.seat.z - 0.06); me.rotation.y = 0; rt.luluPose = { sit: true }; } else { me.position.y = 0; rt.luluPose = null; } };

/** Run class `id` in the Kollege's room. → { right, cls } (the caller records it). */
export async function runClass(rt, id) {
    const C = CLASSES[id], P = PROFS[C.prof];
    if (!C || KL.on) return null;
    KL.on = true; KL.cls = id; KL.beat = "seat"; rt.lock = true;
    const d = rt.data, me = rt.lulu;
    let prof = null, right = 0;
    const ms = mates(rt);
    const PO = () => ({ person: prof, emoji: "🎓", color: "#7A1F2B" }), ME = { person: me, emoji: "💁‍♀️", color: "#E91E63" };
    // (who's speaking: the class camera keeps them in the picture — FRAME)
    const say = (who, text, o, auto) => { KL.speaker = who === "LULU" ? "lulu" : who === "MENDY" ? "mate" : "prof"; return rt.say(who, text, Object.assign({ auto: KL.force.fast ? 0.01 : auto || 0 }, o)); };
    let fidget = null;
    try {
        // her seat; the bell; he comes in from the side door and the screen rolls down on the cover slide
        await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2);
        sit(rt, true);
        shot(rt, "room");
        d.slide = { cover: true, code: C.code, title: C.name, by: P.full }; d.screen.redraw(); d.screenTo = 1;
        try { ui("bell"); } catch (e) { /* */ }
        prof = rt.person("prof", MODEL[P.cast] || MODEL.man, { x: 5.4, z: 4.9, ry: -Math.PI / 2 }, { name: P.name, colors: P.colors, faceLulu: false, collide: false });
        prof.castId = "prof:" + C.prof;
        await walk(rt, prof, AT.prof.x, AT.prof.z, 1.5, { x: AT.prof.x, z: 0 });
        KL.beat = "open";
        // (the room's life while he talks: someone whispers, someone yawns, the one at the back nods off)
        const sleeper = ms[ms.length - 1];
        if (sleeper) sleeper.pose = { sit: true };
        fidget = setInterval(() => {
            if (rt.disposed || !KL.on) return;
            const r = pick(ms.filter(x => x !== sleeper && !x.post && !x.busy));
            if (!r) return;
            const k = Math.random();
            if (k < 0.4) { act(r, pick(["yawn", "look", "sigh", "shrug"])); }
            else if (k < 0.75 && !ctx.dialogOpen) { try { rt.bubble(pick(WHISPERS), r.p.obj, 2.2); KL.stats.whispers++; } catch (e) { /* */ } act(r, "gab"); }
            else act(r, "nod");
        }, 2300);
        act(prof, "gab");
        await say(P.name, C.open, PO());
        if (rt.disposed) return null;
        // THE SLIDES: he turns to the screen and reads it. All of it.
        for (const [i, s] of C.slides.entries()) {
            KL.beat = "slide" + (i + 1);
            d.slide = Object.assign({ n: i + 2, of: C.slides.length }, s); d.screen.redraw(); KL.stats.slides++;
            try { ui("tick"); } catch (e) { /* */ }
            shot(rt, i === 1 ? "talk" : "screen");
            // (on her slide he turns to HER — the shot holds them both, his face to the lens; the others, to the screen)
            if (i === 1) { await walk(rt, prof, TALK_AT.x, TALK_AT.z, 1.5, { x: AT.seat.x, z: AT.seat.z }); if (rt.disposed) return null; }
            try { if (i === 1) prof.p.face(AT.seat.x, AT.seat.z, 1, 99); else prof.p.face(AT.board.x + 1.2, AT.board.z, 1, 99); } catch (e) { /* */ }
            act(prof, "point");
            if (i === 1) { luluAct(rt, "write"); }
            await say(P.name, s.say || `${s.title}.`, PO());
            if (rt.disposed) return null;
            if (i === 1) { await walk(rt, prof, AT.prof.x, AT.prof.z, 1.5, { x: AT.board.x + 1.2, z: AT.board.z }); if (rt.disposed) return null; }
        }
        try { prof.p.face(AT.prof.x, 0, 1, 99); } catch (e) { /* */ }
        // HER PART
        KL.beat = "do";
        shot(rt, C.kind === "practice" ? "room" : "faces");
        act(prof, "point");
        await say(P.name, C.ask, PO());
        if (rt.disposed) return null;
        const answer = async (r, k) => {
            const f = KL.force.picks ? KL.force.picks[k] : null;
            const order = r.opts.map((_, i) => i);
            if (f == null) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
            KL.speaker = C.kind === "practice" ? "lulu" : "prof";
            const i = f != null ? order.findIndex(x => !!r.opts[x][1] === (f === "right")) : await rt.choose(C.kind === "practice" ? "LULU" : P.name, r.ask, order.map(x => r.opts[x][0]), C.kind === "practice" ? ME : PO());
            return r.opts[order[Math.max(0, i)]] || r.opts[0];
        };
        if (C.kind === "hand") {
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "hand" + (k + 1);
                shot(rt, "faces");
                const upNow = ms.filter((_, i) => (i + k) % 2 === 0);          // (half the room knows; a different half each time)
                for (const x of upNow) raise(x, true);
                await wait(rt, 0.7);                           // (hands go UP before his question is: a figure's pose doesn't change under a line)
                const o = await answer(r, k);
                if (rt.disposed) return null;
                rt.luluPose = { sit: true, wave: true }; shot(rt, "her");
                await wait(rt, 0.7);
                act(prof, "point");
                for (const x of upNow) raise(x, false);
                await say("LULU", o[0].replace(/^\S+\s/, ""), ME);
                rt.luluPose = { sit: true };
                if (o[1]) { right++; act(pick(ms), "clap"); try { ui("reward"); } catch (e) { /* */ } } else { try { ui("nope"); } catch (e) { /* */ } }
                shot(rt, "screen"); act(prof, o[1] ? "nod" : "facepalm");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (rt.disposed) return null;
            }
        } else if (C.kind === "board") {
            // up she goes: the screen rolls away, the chalkboard has the axes on it
            d.graph = { title: C.board.title, days: C.board.days, max: C.board.max, dots: [] }; d.board.redraw(); d.screenTo = 0;
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            shot(rt, "board");
            // (she stands at the dot she's about to plot: a step along the board each time, her arm to it)
            const dotX = k => AT.board.x + (0.5 - (GRAPH.x0 + (GRAPH.x1 - GRAPH.x0) * (k + 0.5) / C.board.days.length)) * AT.board.w;
            await goTo(rt, dotX(0) - 0.5, AT.boardStand.z, 0.5);
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "plot" + (k + 1);
                if (k) { rt.faceTo = null; await goTo(rt, dotX(k) - 0.5, AT.boardStand.z, 0.5); }
                rt.faceTo = { x: dotX(k) + 0.2, z: AT.board.z + 0.5 };               // (three-quarters to the board, toward the dot)
                const o = await answer(r, k);
                if (rt.disposed) return null;
                luluAct(rt, "reach"); try { ui("pick"); } catch (e) { /* */ }
                await wait(rt, 0.35);
                if (o[1]) { d.graph.dots[k] = { v: C.board.data[k], ok: true }; right++; }
                else d.graph.dots[k] = { miss: o[2] };
                d.board.redraw();
                await wait(rt, 0.5);
                act(prof, o[1] ? "nod" : "facepalm"); if (o[1]) act(pick(ms), "clap");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (rt.disposed) return null;
                if (!o[1]) { act(prof, "point"); d.graph.dots[k].v = C.board.data[k]; d.graph.dots[k].ok = false; d.board.redraw(); await wait(rt, 0.4); }
            }
            KL.beat = "plotted";
            await wait(rt, 0.6);
            rt.faceTo = null;
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
        } else if (C.kind === "practice") {
            const mate = rt.byId.mate0, T = AT.table, home = mate ? { x: mate.p.obj.position.x, z: mate.p.obj.position.z, y: mate.p.obj.position.y } : null;
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            d.screenTo = 0;
            if (mate) { mate.busy = true; mate.pose = {}; mate.p.obj.position.set(0.55, 0, AT.rows[0]); walk(rt, mate, AT.tableMate.x, AT.tableMate.z, 1.5, { x: T.x, z: 0 }); }
            await goTo(rt, AT.tableHer.x, AT.tableHer.z, 0);
            rt.faceTo = { x: AT.tableMate.x, z: AT.tableMate.z };
            shot(rt, "table");
            let tool = null;
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "practice" + (k + 1);
                if (k === 2 && mate) act(mate, "place");
                const o = await answer(r, k);
                if (rt.disposed) return null;
                if (tool) { tool.removeFromParent(); tool = null; }
                if (o[2] === "bubbles") { tool = hold(me, wand()); luluAct(rt, "give"); await wait(rt, 0.45); bubbles(rt, T.x + 0.1, 1.45, AT.tableHer.z + 0.45); try { ui("reward"); } catch (e) { /* */ } if (mate) mate.pose = { cheer: true }; }
                else if (o[2] === "ok") { luluAct(rt, "nod"); await wait(rt, 0.4); if (mate) { mate.pose = { cheer: true }; mate.bounce = 1.6; } }
                else { luluAct(rt, o[2] === "write" ? "write" : o[2] === "talk" ? "gab" : "give"); await wait(rt, 0.4); if (mate) act(mate, o[2] === "push" || o[2] === "write" ? "no" : "shrug"); try { ui("nope"); } catch (e) { /* */ } }
                if (o[1]) right++;
                await wait(rt, 0.9);
                await say(o[1] ? "MENDY" : "MENDY", o[1] ? r.yes : r.no, { person: mate || prof, emoji: "🙂", color: "#3F7CAC" });
                if (mate) mate.pose = {};
                if (rt.disposed) return null;
            }
            if (tool) tool.removeFromParent();
            KL.beat = "practiced"; rt.faceTo = null;
            if (mate && home) { walk(rt, mate, 0.55, AT.rows[0], 1.6).then(() => { mate.p.obj.position.set(home.x, home.y, home.z); mate.p.obj.rotation.y = 0; mate.pose = { sit: true }; mate.busy = false; }); }
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
        } else if (C.kind === "dummy") {
            // 🩺 THE SKILLS CORNER: she goes up to the practice dummy — the cuff, the dial, his chart (her hands, three times)
            const DU = C.dummy, cuff = d.cuff;
            const putCuff = where => { const c = (d.cuffAt || {})[where] || (d.cuffAt || {}).arm; if (!c || !cuff) return; cuff.position.set(c.p[0], c.p[1], c.p[2]); cuff.quaternion.copy(c.q); cuff.scale.setScalar(c.s); cuff.visible = true; };
            sit(rt, false); me.obj.position.set(AT.aisle.x, 0, AT.aisle.z);
            d.screenTo = 0; d.chartRows = []; d.chart.redraw(); d.dialRead = ""; d.dialTo = 0; if (cuff) cuff.visible = false;
            await goTo(rt, AT.aisle.x, 3.4, null); await goTo(rt, AT.dummyHer.x, 3.5, null); await goTo(rt, AT.dummyHer.x, AT.dummyHer.z, null);
            rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 };                // (three-quarters to the lens, the dummy at her side)
            // (ci/polish4: she comes over and stands with them — at the lectern she was a speck across the room)
            if (prof) walk(rt, prof, AT.pollak.x, AT.pollak.z, 1.6, { x: AT.dummy.x, z: AT.dummy.z });
            shot(rt, "dummy");
            // HER HANDS (each held while Mrs. Pollak answers, so it reads; friends see them too — room.js › shareBits):
            //   the cuff: both hands out to wrap it (crouched for his ankle, arms up for the "hat") · the dial: she squeezes the
            //   bulb while the needle climbs · the chart: she steps to the stand, pen out, and the line appears
            const rest = () => { rt.luluPose = null; me.obj.scale.y = 1; };
            const toHim = { x: AT.dummy.x + 0.15, z: AT.dummy.z - 0.35 };
            let bulb = null, pen = null;
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "dummy" + (k + 1);
                const o = await answer(r, k);
                if (rt.disposed) return null;
                try { ui("pick"); } catch (e) { /* */ }
                if (k === 0) {
                    rt.faceTo = toHim;
                    await wait(rt, 0.35);
                    rt.luluPose = o[2] === "head" ? { cheer: true } : { stop: true }; if (o[2] === "ankle") me.obj.scale.y = 0.74;
                    await wait(rt, 0.5);
                    putCuff(o[2]);
                }
                if (k === 1) {
                    rt.faceTo = o[1] ? { x: AT.dial.x, z: AT.dial.z } : { x: 0, z: 0 };          // (a wrong pick: she pumps, looking somewhere else)
                    // (the bulb: a pear of black rubber with its valve, in her hand — it squeezes while she pumps; a hose to the cuff)
                    bulb = hold(me, pumpBulb()); bulb.position.set(0, -0.5, 0.06); d.bulb = bulb; d.pumping = true;
                    rt.luluPose = { clap: true };
                    d.dialTo = 0.62; await wait(rt, 0.5); if (o[1]) shot(rt, "dial");             // (watching the dial: the dial, close)
                    await wait(rt, 0.6); d.dialTo = o[1] ? DU.v : 0; d.pumping = false; await wait(rt, 1.0);
                    if (o[1]) { d.dialRead = DU.read; d.dialDirty = true; await wait(rt, 0.4); }
                }
                if (k === 2) {
                    if (bulb) { bulb.removeFromParent(); bulb = null; d.bulb = null; }
                    rest(); rt.faceTo = null;
                    if (o[1]) {
                        await goTo(rt, AT.chartHer.x, AT.chartHer.z, null);
                        rt.faceTo = { x: AT.dial.x - 0.1, z: AT.dial.z + 0.05 };
                        pen = hold(me, new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), new THREE.MeshStandardMaterial({ color: "#1F4E8C", roughness: 0.5 }))); pen.position.set(0, -0.56, 0.05);
                        await wait(rt, 0.35);
                        rt.luluPose = { point: true };
                        await wait(rt, 0.55);
                        d.chartRows = [DU.row]; d.chart.redraw();
                    } else { luluAct(rt, "shrug"); await wait(rt, 0.5); }
                }
                if (o[1]) { right++; act(pick(ms), "clap"); try { ui("reward"); } catch (e) { /* */ } } else { try { ui("nope"); } catch (e) { /* */ } }
                await wait(rt, 0.5);
                act(prof, o[1] ? "nod" : "facepalm");
                await say(P.name, o[1] ? r.yes : r.no, PO());
                if (k === 1) shot(rt, "dummy");          // (the dial close-up holds until she's read the number out)
                if (rt.disposed) return null;
                // (a wrong cuff comes off and goes where it belongs: she's shown once)
                if (k === 0) { rest(); if (!o[1]) { putCuff("arm"); await wait(rt, 0.4); } rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 }; }
                if (k === 1) { rest(); if (bulb) { bulb.removeFromParent(); bulb = null; d.bulb = null; } rt.faceTo = { x: AT.dummy.x + 0.5, z: AT.dummy.z - 1.2 }; }
                if (k === 2) { rest(); if (pen) { pen.removeFromParent(); pen = null; } if (!o[1]) { d.chartRows = [DU.row]; d.chart.redraw(); await wait(rt, 0.4); } }
            }
            rest();
            KL.beat = "dummied";
            await wait(rt, 0.6);
            rt.faceTo = null;
            if (prof) walk(rt, prof, AT.prof.x, AT.prof.z, 1.6, { x: AT.prof.x, z: 0 });
            d.bulb = null; d.pumping = false;
            await goTo(rt, AT.dummyHer.x, 3.5, null); await goTo(rt, AT.aisle.x, 3.4, null);
            await goTo(rt, AT.aisle.x, AT.aisle.z, -Math.PI / 2); sit(rt, true); shot(rt, "room");
            if (cuff) cuff.visible = false; d.dialTo = 0; d.dialRead = ""; d.dialDirty = true;
        } else if (C.kind === "paddle") {
            const P2 = new Map();
            for (const x of ms) P2.set(x, hold(x.p, paddle("#9AA0AA")));
            const mine = hold(me, paddle("#9AA0AA"));
            for (const [k, r] of C.rounds.entries()) {
                KL.beat = "paddle" + (k + 1);
                shot(rt, "faces");
                const o = await answer(r, k);
                if (rt.disposed) return null;
                const rightIsDo = !/DON'T/.test(r.opts.find(x => x[1])[0]);
                const col = isDo => (isDo ? "#2E9E4F" : "#D62828");
                const herDo = !/DON'T/.test(o[0]);
                mine.getObjectByName("disc").material.color.set(col(herDo)); rt.luluPose = { sit: true, wave: true };
                ms.forEach((x, i) => { const wrong = i === 6; P2.get(x).getObjectByName("disc").material.color.set(col(wrong ? !rightIsDo : rightIsDo)); raise(x, true); });
                KL.stats.paddles++;
                try { ui(o[1] ? "reward" : "nope"); } catch (e) { /* */ }
                await wait(rt, 1.3);
                if (o[1]) right++;
                act(prof, o[1] ? "nod" : "no");
                await say(P.name, (o[1] ? r.yes : r.no) + (k === 0 ? " Ari. The OTHER paddle." : ""), PO());
                rt.luluPose = { sit: true }; for (const x of ms) raise(x, false);
                if (rt.disposed) return null;
            }
            mine.removeFromParent(); for (const p of P2.values()) p.removeFromParent();
        }
        // the grade; the bell
        KL.beat = "grade";
        const grade = right >= 3 ? "A" : right >= 2 ? "B" : "F";
        d.slide = { cover: true, code: grade === "F" ? "SEE ME" : `GRADE: ${grade}`, title: C.name, by: grade === "F" ? "tomorrow, same seat" : `${right} of 3 · ${P.name}` }; d.screen.redraw(); d.screenTo = 1;
        shot(rt, "screen");
        act(prof, grade === "F" ? "sigh" : "clap");
        await say(P.name, C.close[grade], PO());
        if (rt.disposed) return null;
        try { ui("bell"); } catch (e) { /* */ }
        shot(rt, "room");
        await say(P.name, L.dismissed, PO(), 1.6);
        KL.stats.classes++; KL.last = { cls: id, right, grade };
        return { cls: id, right };
    } catch (e) { console.error("[kollege] class", e); return null; }
    finally {
        if (fidget) clearInterval(fidget);
        KL.on = false; KL.beat = ""; KL.cls = null;
        if (!rt.disposed) {
            d.screenTo = 0; d.graph = null; try { d.board.redraw(); } catch (e) { /* */ }
            for (const x of ms) { x.pose = { sit: true }; x.busy = false; }
            rt.faceTo = null; rt.lulu.obj.scale.y = 1;
            sit(rt, false); rt.lulu.obj.position.set(AT.aisle.x, 0, AT.aisle.z); rt.lulu.obj.rotation.y = Math.PI;
            // he packs up and goes out the way he came
            if (prof) walk(rt, prof, 5.4, 4.9, 1.6).then(() => { try { prof.p.obj.removeFromParent(); const i = rt.people.indexOf(prof); if (i >= 0) rt.people.splice(i, 1); if (rt.byId.prof === prof) delete rt.byId.prof; } catch (e) { /* */ } });
            rt.lock = false;
        }
        KL.shot = null; KL.speaker = null;
        if (!rt.disposed) rt.lensAt = null;
    }
}
/** Mendy miming a trampoline (practice, round 2): a bounce the room's tick applies. */
export function tickMates(rt, dt) {
    for (const r of rt.people) if (r.bounce > 0) { r.bounce = Math.max(0, r.bounce - dt); r.p.obj.position.y = Math.abs(Math.sin(r.bounce * 9)) * 0.16 * Math.min(1, r.bounce * 2); }
}
