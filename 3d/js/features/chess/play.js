// features/chess/play.js — ♟️ A GAME AT THE BOARD. The lens is her eyes over it; everything is on the board itself: tap a piece, its squares light up, tap one.
//   📱 tap · tap (or drag it there)   ⌨️ / 🎮 the arrows / the stick move the mark, Space / ✕ picks up and puts down · ○ / Esc leaves it: the game waits
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { input, glyph } from "../../input.js";
import { bindPointer, Nav } from "../arcade/controls.js";
import { tone } from "../interiors/fx.js";
import { friends } from "../together/where.js";
import { myRoom } from "../together/rooms.js";
import { holyNow } from "../storefronts/hours.js";
import * as C from "./rules.js";
import { SQ, UP } from "./index.js";
import { LEVEL, NAMES, CALL, TOOK, SAY } from "./lines.js";

css("chess", `
#chTop { position: fixed; left: 50%; top: calc(8px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); z-index: 42; pointer-events: none; font-family: var(--font); background: #FFF8EE; color: #2B1B2E; border-radius: 14px; padding: 6px 16px 7px; text-align: center; box-shadow: 0 3px 0 rgba(43,27,46,.35); width: max-content; max-width: calc(100vw - 460px); }
#chTop b { display: block; font-size: 16px; font-weight: 800; line-height: 1.2; } #chTop small { display: block; font-size: 14px; font-weight: 700; opacity: .82; line-height: 1.25; } #chTop.say { animation: chSay .3s ease-out; } @keyframes chSay { from { transform: translateX(-50%) scale(.94); } to { transform: translateX(-50%) scale(1); } }
@media (max-aspect-ratio: 1/1) { #chTop { top: calc(64px + env(safe-area-inset-top, 0px)); max-width: calc(100vw - 170px); } }
body.ch-play #tripLabel, body.ch-play #roomSign { visibility: hidden !important; } body.ch-play .int-meter { visibility: hidden; }
body.ch-play #stickZone, body.ch-play #footPad, body.ch-play #touch .pedals, body.ch-play .prompt, body.ch-play #prompt, body.ch-play #padHint, body.ch-play #touchExtra > button:not(#tx_intUp) { display: none !important; }
body.ch-play #touchExtra { bottom: auto !important; top: calc(64px + env(safe-area-inset-top, 0px)) !important; right: calc(10px + env(safe-area-inset-right, 0px)) !important; }
`);
export const PLAY = { now: null };
const pick = a => a[Math.floor(Math.random() * a.length)], day = () => Math.floor(Date.now() / 864e5), uid = () => (ctx.party && ctx.party.active ? ctx.party.uid : "");
const nameOf = u => { try { return ctx.party.displayName(u) || "a friend"; } catch (e) { return "a friend"; } };
/** Whoever is home and would sit down to it: the best player first. */
const RANK = ["zeidy", "bubbe", "dad", "mom", "girl", "boy", "lady", "plumber"];
function foe(P) { const V = P.house && P.house.V; if (!V) return null; return V.res.filter(r => !r.K.animal && r.kind !== "baby" && !r.sleep).sort((a, b) => (RANK.indexOf(a.kind) + 9) % 9 - (RANK.indexOf(b.kind) + 9) % 9)[0] || null; }
/** In her own home nobody else is there: Abba plays, by phone (P.phone; not on Shabbos / Yom Tov). */
const byPhone = P => !!P.phone && !holyNow();
const sneaking = P => !!(P.house && P.house.V.mode !== "guest");
/** Friends at this board: [{ uid, w (her colour), pos }] */
function others(id) {
    const R = myRoom(), Pt = ctx.party, out = []; if (!R || !Pt || !Pt.peer) return out;
    for (const u of friends()) { const p = Pt.peer(u), x = p && p.x; if (!x || !Pt.fresh(p, 8000) || !Array.isArray(x.in) || x.in[0] !== R.id || String(x.in[1] || "") !== R.inst || !Array.isArray(x.cb) || x.cb[0] !== id || typeof x.cb[2] !== "string" || x.cb[2].length > 80) continue; out.push({ uid: u, w: x.cb[1] < 0 ? -1 : 1, pos: x.cb[2] }); }
    return out;
}
let sent = ""; const publish = w => { const Pt = ctx.party; if (!Pt || !Pt.active || !Pt.setX) { sent = ""; return; } const k = w ? JSON.stringify(w) : ""; if (k === sent) return; sent = k; try { Pt.setX("cb", w); } catch (e) { /* not connected */ } };
const nOf = s => { const m = /\/([0-9a-z]+)$/.exec(s); return m ? parseInt(m[1], 36) : 0; };

export function label(rt, P, S) {
    const O = others(P.id); if (O.length === 1) return `♟️ Play ${O[0].w > 0 ? "Black" : "White"} against ${nameOf(O[0].uid)}`; if (O.length) return "♟️ Watch the game";
    if (sneaking(P)) return P.moved ? "♟️ Look at the board" : "♟️ Make one move"; const r = foe(P), n = r ? NAMES[r.kind] || "them" : byPhone(P) ? "Abba, by phone" : ""; return S.g[P.key] ? `♟️ Back to your game${n ? ` with ${n}` : ""}` : `♟️ Play chess${n ? ` with ${n}` : ""}`;
}
/** Not playing: the board shows a friend's game as it stands (index.js, five times a second). */
export function watch(rt, L) { if (PLAY.now) return; publish(null); for (const P of L) { const o = others(P.id).sort((a, b) => nOf(b.pos) - nOf(a.pos))[0]; if (o && P.shown !== o.pos && C.unpack(o.pos)) { P.shown = o.pos; P.set.userData.show(o.pos); tone(520, 0.03, "triangle", 0.03); } } }
/** A guest again, and somebody moved a piece in the night. */
export function recall(rt, P, S) { const g = S.g[P.key]; if (!g || !g.s) return; g.s = 0; saveSoon(); rt.timers.push({ once: true, t: 6, gate: false, fn: () => { const r = foe(P); if (r && !rt.disposed && !rt.mode && !ctx.dialogOpen) rt.bubble(pick(SAY.who), r.p.obj, 3.4); } }); }

export async function sit(rt, P, S) {
    if (PLAY.now || rt.mode || rt.disposed) return; const sneak = sneaking(P), O0 = others(P.id); if (O0.length > 1) return rt.bubble("Shh. They're thinking.", rt.lulu.obj, 2.2);
    const kept = S.g[P.key], him = O0.length ? null : foe(P), tel = !him && byPhone(P), kind = him ? him.kind : tel ? "dad" : "any", set = P.set, T = set.userData.kinds, me = O0.length ? -O0[0].w : 1;
    let G = O0.length ? C.unpack(O0[0].pos) : kept ? C.unpack(kept.p) : null; const fresh = !G; G = G || C.newGame();
    const X = PLAY.now = { rt, P, G, me, sel: -1, L: C.legal(G), cur: C.sq(4, me > 0 ? 1 : 6), anim: null, think: null, over: null, wait: 0, vs: O0.length ? O0[0].uid : "", lost: 0, shot: 0, moves: 0, line: "", sneak };
    const grp = new THREE.Group(), own = rt.own.bind(rt), dot = new THREE.InstancedMesh(own(new THREE.CircleGeometry(SQ * 0.2, 18)), own(new THREE.MeshBasicMaterial({ color: "#2EAF7D", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })), 32), box = (c, o) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(SQ * 0.98, SQ * 0.98)), own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }))); m.rotation.x = -Math.PI / 2; m.visible = false; grp.add(m); return m; };
    const mark = box("#FFC83D", 0.75), a1 = box("#4FC3F7", 0.5), a2 = box("#4FC3F7", 0.5), red = box("#E53935", 0.6), cur = box("#F0388A", 0.55); dot.count = 0; dot.frustumCulled = false; grp.add(dot); set.add(grp);
    const el = document.createElement("div"); el.id = "chTop"; el.innerHTML = "<b></b><small></small>"; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), One = new THREE.Vector3(1, 1, 1), Col = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    const at = (s, y = 0) => V.set((C.fileOf(s) - 3.5) * SQ, UP + y, (3.5 - C.rankOf(s)) * SQ), who = () => (X.vs ? nameOf(X.vs) : tel ? "Abba, on speaker" : NAMES[kind] || "Somebody");
    const say = (t, b) => { const k = (b || "") + "|" + t; if (k === X.line) return; X.line = k; el.firstChild.textContent = b || who(); el.lastChild.innerHTML = t; el.classList.remove("say"); void el.offsetWidth; el.classList.add("say"); };
    const put = (m, s, y = 0.002) => { m.visible = s >= 0; if (s >= 0) { at(s, y); m.position.copy(V); } };
    const draw = () => {
        const n = T.map(() => 0); for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = X.G.b[s]; if (!p) continue; const k = Math.abs(p) - 1, m = T[k], j = n[k]++; if (j >= m.instanceMatrix.count) continue; at(s, X.sel === s ? 0.012 : 0); const A = X.anim; if (A && A.z === s) { const q = Math.min(1, A.t / A.d), e = q * q * (3 - 2 * q); V.lerpVectors(A.p0, V, e); V.y += Math.sin(q * Math.PI) * (Math.abs(p) === C.N ? 0.05 : 0.022); }
            m.setMatrixAt(j, M4.compose(V, Q.setFromAxisAngle(Y, p > 0 ? 0 : Math.PI), One)); m.setColorAt(j, Col.set(p > 0 ? "#FFF6E0" : "#5A3F4C")); }
        T.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
        const D = X.sel < 0 ? [] : X.L.filter(m => C.from(m) === X.sel); D.forEach((m, i) => { at(C.to(m), 0.004); dot.setMatrixAt(i, M4.compose(V, flat, One)); }); dot.count = Math.min(32, D.length); dot.instanceMatrix.needsUpdate = true;
        put(mark, X.sel, 0.003); put(a1, X.last ? C.from(X.last) : -1); put(a2, X.last ? C.to(X.last) : -1); put(red, C.inCheck(X.G) ? C.king(X.G.b, X.G.t) : -1, 0.0025); put(cur, input.device === "touch" || X.over || X.G.t !== me ? -1 : X.cur, 0.0035);
    };
    const keep = () => { if (X.over) delete S.g[P.key]; else { S.g[P.key] = { p: C.pack(X.G), by: kind, d: day(), s: sneak ? 1 : 0 }; const K = Object.keys(S.g); if (K.length > 16) delete S.g[K.sort((a, b) => S.g[a].d - S.g[b].d)[0]]; } saveSoon(); };
    const play = (m, quiet = false) => {
        const a = C.from(m), p0 = at(a).clone(), r = C.play(X.G, m), mine = r.w === me; X.anim = { z: C.to(m), p0, t: 0, d: 0.3 }; X.last = m; X.sel = -1; X.L = C.legal(X.G); X.think = null; X.wait = 0.5; X.moves++;
        tone(r.took ? 300 : 520, 0.05, "triangle", 0.12, r.took ? 180 : 420, 0.24); tone(r.took ? 900 : 1300, 0.02, "square", 0.02, 0, 0.25); if (r.check) tone(740, 0.16, "triangle", 0.06, 0, 0.4);
        if (r.over) { X.over = r.over; X.endT = 0; const won = r.over === "mate" ? (mine ? 1 : -1) : 0, k = X.vs ? "pal" : kind, W = S.w[k] || (S.w[k] = [0, 0, 0]); W[won > 0 ? 0 : won < 0 ? 1 : 2]++; const t = won > 0 ? pick(SAY.lost) : won < 0 ? pick(SAY.won) : pick(SAY.draw); say(X.vs ? (won > 0 ? "Checkmate. You win!" : won < 0 ? "Checkmate. Good game!" : "A draw") : `“${t}”`, won > 0 ? "Checkmate!" : null); if (him) { him.p.act(won > 0 ? "facepalm" : "clap"); rt.bubble(t, him.p.obj, 3.4); } if (won > 0) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.07, 0, 0.3 + i * 0.1)); emit("chess:over", { by: X.vs ? "pal" : kind, r: won, n: X.G.n }); }
        else if (!quiet) { if (!mine) say(X.vs ? (r.check ? "Check! Your move" : "Your move") : `“${r.check ? SAY.check : r.castle ? SAY.castle : r.took && Math.random() < 0.6 ? pick(TOOK) : pick(CALL[r.piece])}”`); else say(X.vs ? "is thinking" : !him && !sneak && !tel ? SAY.empty : r.took > 2 ? `“${pick(SAY.ouch)}”` : "is thinking"); }
        if (!X.vs || me > 0) keep(); tell(); draw();
    };
    const tell = () => publish(uid() ? [P.id, me, C.pack(X.G)] : null);
    const tap = s => {
        if (X.over) { if (X.endT > 1.2 && !X.vs) { X.G = C.newGame(); X.over = null; X.L = C.legal(X.G); X.last = 0; X.sel = -1; say("One more. You're white"); draw(); tell(); } return; } if (s < 0 || X.G.t !== me || X.anim || X.done) return; X.cur = s;
        const m = X.sel >= 0 && X.L.find(m => C.from(m) === X.sel && C.to(m) === s); if (m) { play(m); if (sneak) { X.done = 1.2; P.moved = true; } return; }
        const own = X.G.b[s] * me > 0, can = own && X.L.some(m => C.from(m) === s); if (own && !can) tone(220, 0.06, "sine", 0.04); X.sel = can && X.sel !== s ? s : -1; if (X.sel >= 0) tone(880, 0.025, "triangle", 0.05); draw();
    };
    // where on the board a finger is
    const ray = new THREE.Raycaster(), pl = new THREE.Plane(), nd = new THREE.Vector2(), squareAt = (x, y) => { const r = document.getElementById("scene").getBoundingClientRect(); nd.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(nd, rt.set.camera); set.updateWorldMatrix(true, false); pl.setFromNormalAndCoplanarPoint(Y, set.localToWorld(new THREE.Vector3(0, UP, 0))); if (!ray.ray.intersectPlane(pl, V)) return -1; set.worldToLocal(V); const f = Math.floor(V.x / SQ + 4), k = Math.floor(4 - V.z / SQ); return f >= 0 && f < 8 && k >= 0 && k < 8 ? C.sq(f, k) : -1; };
    X.tap = tap; X.play = play; X.squareAt = squareAt; let off = null, down = -1; const nav = new Nav(), o = rt.lulu.obj, from = { x: o.position.x, z: o.position.z };
    await rt.runMode({
        up: "LEAVE IT", finger: true,
        start() {
            document.body.appendChild(el); document.body.classList.add("ch-play"); rt.vel.set(0, 0, 0); rt.luluPose = {}; rt.fadePeople(0, true); rt.clearFades(); X.last = 0; tell(); draw();
            say(sneak ? (X.G.t === me && !P.moved ? "One move. Then go" : SAY.sneakDone) : X.vs ? (X.G.t === me ? "Your move" : "is thinking") : him ? `“${pick(fresh ? SAY.hi : SAY.back)}”` : tel ? `“${pick(fresh ? SAY.phone : SAY.phoneBack)}”` : P.phone ? "Abba's phone is off till tonight. The pieces wait" : SAY.empty, sneak ? "A game on the table" : P.phone && !tel && !X.vs ? "Her chess table" : null); if (sneak && P.moved) X.done = 1.6;
            off = bindPointer({ active: () => PLAY.now === X, down: e => { down = squareAt(e.clientX, e.clientY); tap(down); }, up: e => { const s = squareAt(e.clientX, e.clientY); if (s >= 0 && s !== down && X.sel >= 0) tap(s); } });
            const c0 = new THREE.Vector3(), l0 = new THREE.Vector3(); rt.camFn = (r, dt, snap) => {
                const c = r.set.camera, tall = innerHeight > innerWidth, a = snap ? 1 : 1 - Math.exp(-dt * 4), asp = innerWidth / innerHeight, fov = 42, need = tall ? SQ * 9.2 / 2 / Math.tan(fov * Math.PI / 360) / asp : SQ * 9.6 / 2 / Math.tan(fov * Math.PI / 360) * 1.12; if (Math.abs(c.fov - fov) > 0.05) { c.fov = fov; c.updateProjectionMatrix(); }
                set.localToWorld(c0.set(0, need * (tall ? 0.84 : 0.78), (tall ? 0.56 : 0.66) * need * me)); set.localToWorld(l0.set(0, 0, (tall ? 0.012 : -0.045) * me)); c.position.lerp(c0, a); r.camLook.lerp(l0, a); c.lookAt(r.camLook); return true; };
        },
        update(r, dt, Pr) {
            if (r.disposed || ctx.dialogOpen || Pr.back || (P.house && P.house.V.catching)) return true; if (X.done && (X.done -= dt) <= 0) return true;
            // her eyes are the lens: she herself is out of the picture
            o.visible = false; if (!X.over) for (const b of rt.bubbles.list) b.t = Math.min(b.t, 0.1);          // (what is said here is said on the strip; a bubble would lie across the board)
            if (X.anim) { X.anim.t += dt; if (X.anim.t >= X.anim.d) X.anim = null; draw(); } if (X.over) X.endT += dt; X.wait -= dt;
            const d = nav.step(dt, Pr); if (d.edge && !X.over) { const k = me > 0 ? 1 : -1, f = Math.max(0, Math.min(7, C.fileOf(X.cur) + d.dx * k)), q = Math.max(0, Math.min(7, C.rankOf(X.cur) - d.dy * k)); X.cur = C.sq(f, q); draw(); } if (Pr.interact || Pr.confirm) tap(X.cur); if (X.dev !== input.device) { X.dev = input.device; draw(); if (!S.told && X.G.t === me && !sneak && fresh) X.tip = 3.4; }
            if (X.tip && (X.tip -= dt) <= 0) { X.tip = 0; S.told = 1; if (!X.moves) say(input.device === "touch" ? "Tap a piece, then where it goes" : `${input.device === "gamepad" ? glyph("move") : "Arrows"} and ${input.device === "gamepad" ? glyph("confirm") : "Space"}: pick one up, put it down`, "Your move"); }
            // a friend beside the board
            if (uid()) { const O = others(P.id), q = O.find(q => q.w === -me); if (q && q.uid !== X.vs) { X.vs = q.uid; X.think = null; say(X.G.t === me ? "Your move" : "is thinking"); } if (!q && X.vs) { if ((X.lost += dt) > 3) { X.vs = ""; X.lost = 0; say(him || tel ? "“I'll take over. Where were we?”" : SAY.empty, him || tel ? null : " "); } } else X.lost = 0;
                if (q && q.pos !== C.pack(X.G) && nOf(q.pos) > X.G.n) { const m = C.between(X.G, q.pos); if (m) play(m); else { const g = C.unpack(q.pos); if (g) { X.G = g; X.L = C.legal(g); X.sel = -1; X.last = 0; draw(); } } } else if (q && X.over && nOf(q.pos) < 2 && X.endT > 1) { const g = C.unpack(q.pos); if (g) { X.G = g; X.over = null; X.L = C.legal(g); X.last = 0; draw(); } } }
            // whoever is home thinks, a little of it every frame
            if (!X.vs && !X.over && X.G.t !== me && X.wait <= 0 && !X.done && (him || tel || sneak && !X.moves)) { if (!X.think) { X.think = new C.Thinker(X.G, LEVEL[kind] || LEVEL.any); X.t0 = 0; } X.t0 += dt; if (X.mv == null) X.mv = X.think.step(4); if (X.mv != null && X.t0 > (sneak ? 0.1 : 0.9)) { const m = X.mv; X.mv = null; if (m > 0) { play(m, sneak); if (sneak) say("They answered. One move. Then go", "A game on the table"); } } } else if (X.vs) X.mv = null;
            return false;
        },
        stop() { over(); },
    });
    function over() {
        if (X.off) return; X.off = true; if (off) off(); PLAY.now = null; el.remove(); document.body.classList.remove("ch-play"); publish(null); if (rt.disposed) return; o.visible = true; grp.removeFromParent(); rt.camFn = null; o.position.x = from.x; o.position.z = from.z; rt.luluPose = {}; X.sel = -1; X.anim = null; draw(); P.shown = C.pack(X.G); P.set.userData.show(P.shown); if (sneak && X.moves && P.moved) rt.bubble(pick(SAY.sneak), o, 3);
    }
    rt.onGone(over); over();
}
export { C as rules };
