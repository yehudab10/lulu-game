// features/onpaper/vaad.js — 🪑 THE BUILDING'S COMMITTEE (ci/il-sea). She missed the meeting, so she's the chairwoman. One thing a day on the
// board by the door: 🛗 the elevator is stuck with somebody in it (a crank, a floor to stop at), 💧 the tank on the roof drips (three valves,
// pipes that cross), 💸 3B doesn't pay (listen to him). No coins: Mazal owes her one (features/guys), and the building is a little nicer.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { say as dsay, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { input, addTouchButton } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { freeTree } from "../../core/kept.js";
import { Parts, mats } from "../coney/kit.js";
import { VAAD, TUNE, MAZAL } from "./data.js";
import { S, G, today, say, pick, ACTS, MORE, F_, shut } from "./index.js";
import * as SITE from "./site.js";

const ORDER = ["lift", "tank", "b3"], N = TUNE.floors;
/** What's on the board today → "lift" | "tank" | "b3" | "" (one a day; each once, then round again). */
export function task() { const v = S.vaad; if (!S.home || S.home.day === today() && !G.force.vaad) return ""; if (G.force.vaad) return G.force.vaad; if (v.day === today()) return ""; return ORDER[(v.n | 0) % 3]; }
function done(what) { const v = S.vaad; v.day = today(); v.n = (v.n | 0) + 1; v.did[what] = (v.did[what] | 0) + 1; G.force.vaad = ""; saveSoon(); try { if (ctx.guys && ctx.guys.owe) { ctx.guys.met("mazal"); ctx.guys.owe("mazal"); } } catch (e) { /* */ } emit("onpaper:vaad", { what }); emit("stat", { id: "onpaperVaad", n: 1 }); say(pick(VAAD.thanks), 3.4); }
export async function board() {
    if (G.busy) return; G.busy = true; const per = SITE.SITE.folk.mazal, o = { emoji: MAZAL.emoji, color: MAZAL.color, person: per };
    try {
        if (!S.vaad.sat) { S.vaad.sat = 1; saveSoon(); await dsay(VAAD.who, VAAD.elect[0], o); await dsay(VAAD.who, VAAD.elect[1], o); }
        const k = task(); if (!k || shut()) return void await dsay(VAAD.board.replace(/^\S+ /, ""), VAAD.none, { emoji: "📋", color: "#8D6E63" });
        const i = await choose(VAAD.board.replace(/^\S+ /, ""), VAAD.list[k], ["On it", "Not now"], { emoji: "📋", color: "#8D6E63" }); if (i !== 0) return; if (k === "b3") await b3(); else if (k === "lift") lift(); else tank();
    } catch (e) { console.error("[onpaper] board", e); } finally { G.busy = false; }
}
// ── 💸 3B ──
async function b3() {
    const T = VAAD.b3, o = { emoji: "🚪", color: "#5D4037" }, i = await choose(T.who, T.hello, T.rows, o); if (i < 0) return;
    if (i === 0) { for (const l of T.listen) await dsay(T.who, l, o); await dsay(MAZAL.who, T.done, { emoji: MAZAL.emoji, color: MAZAL.color, person: SITE.SITE.folk.mazal }); return done("b3"); }
    await dsay(T.who, (i === 1 ? T.cake : T.board)[0], o);          // (he shuts the door; he's there tomorrow as well — or she knocks again)
}
// ── 🛗 the elevator: the crank turns, the cab slides, a floor is a floor ──
export const LF = { on: false, y: 0, v: 0, ok: 0, say: 0 };
addTouchButton({ id: "vaadOff", emoji: "↩️", label: "LEAVE IT", action: "back", visible: () => (LF.on || TK.on) && ctx.state === "footRun" && !ctx.dialogOpen });
const liftY = f => (f - 1) * SITE.FH + 1.25;
export function lift() {
    const V = SITE.SITE; if (!V.lift || LF.on || !ctx.foot.script) return false; const cab = V.lift, top = N, at = SITE.world(SITE.BX / 2 + 0.6, 0, 4.4), from = SITE.world(9.5, 7.2, 19), look = SITE.world(3.4, 6.2, 0); Object.assign(LF, { on: true, y: 2.52, v: 0, ok: 0, say: 0.4, t: 0, roof: false }); cab.position.y = liftY(LF.y);
    const end = () => { LF.on = false; H.prompt(""); };
    if (ctx.cam.blend) ctx.cam.blend(0.5); const ok = ctx.foot.script({ hand: true, handWord: "CRANK", noPickups: true, update(dt, P, F) {
        const L = F.lulu; LF.t += dt; L.obj.position.x += (at.x - L.obj.position.x) * Math.min(1, dt * 4); L.obj.position.z += (at.z - L.obj.position.z) * Math.min(1, dt * 4); F.pos.set(L.obj.position.x, 0, L.obj.position.z); L.face(V.g.position.x, V.g.position.z, dt, 5);
        const k = ctx.dialogOpen ? 0 : -input.moveY + (input.interactHeld ? 0.8 : 0); L.update(dt, { walk: 0, dance: false, cheer: false, point: Math.abs(k) > 0.2 && Math.sin(LF.t * 11) > 0 });
        // (it's heavy: it answers late, and it wants to go down)
        LF.v += (k * 1.5 - 0.10) * dt; LF.v *= Math.exp(-0.85 * dt); LF.y += LF.v * dt; if (LF.y < 1) { LF.y = 1; LF.v = 0; } if (LF.y > top + 0.55) { LF.y = top + 0.55; LF.v = 0; if (!LF.roof) { LF.roof = true; speak(VAAD.lift.far); } } else if (LF.y < top) LF.roof = false;
        cab.position.y = liftY(LF.y); if (Math.abs(LF.v) > 0.05 && (LF.ck = (LF.ck || 0) - dt * (1 + Math.abs(LF.v) * 5)) < 0) { LF.ck = 0.5; tone(150 + LF.y * 30, 0.05, "square", 0.03, 120); }
        const n = Math.round(LF.y), off = LF.y - n, near = Math.abs(off) < 0.07 && n >= 2 && n <= top; LF.ok = near && Math.abs(LF.v) < 0.12 ? LF.ok + dt : 0; cab.material.emissiveIntensity = near ? 0.9 : 0.25;
        if ((LF.say -= dt) < 0) { LF.say = 2.6; speak(LF.t < 1.2 ? pick(VAAD.lift.hello) : near ? "THERE! STAY!" : off > 0 ? VAAD.lift.down : VAAD.lift.up); }
        H.prompt("🔧 " + (near ? "HOLD IT THERE" : "CRANK UP · DOWN")); if (LF.ok > 0.9) { end(); speak(VAAD.lift.there, 3.4); tone(880, 0.25, "sine", 0.08, 1320); done("lift"); return false; }
        if (P.back) { end(); return false; } return true; },
        camera(dt) { ctx.cam.cinematic(from, look, dt, 4, innerHeight > innerWidth ? 66 : 48); return true; }, abort: end });
    if (!ok) LF.on = false; return ok;
}
const _a = new THREE.Object3D();
function speak(t, sec = 2.4) { const V = SITE.SITE; if (!V.lift) return; if (_a.parent !== V.g) V.g.add(_a); _a.position.copy(V.lift.position); _a.position.y -= 0.8; _a.updateMatrixWorld(true); ctx.foot.say(_a, t, sec); }
// ── 💧 the tank: which of three taps goes to the pipe that drips? the pipes cross ──
export const TK = { on: false, i: 1, map: [0, 1, 2], drip: 0, g: null };
export function tank() {
    const V = SITE.SITE; if (TK.on || !V.g || !ctx.foot.script) return false; const Y = N * SITE.FH + 0.28 + (S.home && S.home.extra === "up" ? SITE.FH + 0.4 : 0), P = new Parts(), g = TK.g = new THREE.Group(), M = mats(), Z = SITE.AT.door[1] - 3.2; TK.M = M;
    const perm = [[1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2]][Math.floor(Math.random() * 4)]; Object.assign(TK, { on: true, i: 1, map: perm, drip: Math.floor(Math.random() * 3), t: 0, turn: -1, tt: 0, wrong: 0 });
    // tap i (at the bottom) leads to joint perm[i] (under the tank)
    P.cyl(0.75, 0.75, 3.6, 0, 3.0, 0, "#FFFFFF", 14, { rz: Math.PI / 2 }); for (const s of [-1.4, 1.4]) P.box(0.12, 2.3, 0.9, s, 1.15, -0.1, "#90A4AE"); P.box(3.8, 0.08, 2.2, 0, 1.0, -1.6, "#1A2A4A", { rx: 0.6, look: "shiny" });
    const X = i => (i - 1) * 1.15, pipe = (x0, y0, x1, y1, z, c) => { const l = Math.hypot(x1 - x0, y1 - y0); P.cyl(0.055, 0.055, l, (x0 + x1) / 2, (y0 + y1) / 2, z, c, 7, { rz: Math.atan2(-(x1 - x0), y1 - y0) }); };
    for (let i = 0; i < 3; i++) { const z = 0.62 + i * 0.1, j = perm[i], c = ["#B87333", "#C98A52", "#A5652E"][i]; pipe(X(i), 0.5, X(i), 0.85, z, c); pipe(X(i), 0.85, X(j), 1.85, z, c); pipe(X(j), 1.85, X(j), 2.4, z, c); P.sphere(0.09, X(j), 2.25, z, "#78909C", { seg: 7 }); P.box(0.3, 0.09, 0.09, X(i), 0.52, z + 0.08, "#E53935"); P.box(0.09, 0.3, 0.09, X(i), 0.52, z + 0.08, "#E53935"); }
    P.build(g, M); const dg = new THREE.SphereGeometry(0.06, 6, 5), dm = new THREE.MeshBasicMaterial({ color: "#81D4FA" }); TK.dm = dm; TK.dr = new THREE.Mesh(dg, dm); g.add(TK.dr); const sel = TK.sel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 6, 20), new THREE.MeshBasicMaterial({ color: "#FFEB3B" })); g.add(sel); g.position.set(0, Y, Z); V.g.add(g); g.updateMatrixWorld(true);
    const end = () => { TK.on = false; H.prompt(""); if (TK.g) { for (const m of Object.values(M)) m.dispose(); freeTree(TK.g); TK.g.removeFromParent(); TK.g = null; } const F = F_(), w = SITE.world(SITE.AT.board[0], 0, SITE.AT.board[1] + 2.2); if (F && F.lulu && w) { F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0.05, w.z); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); } };
    const from = SITE.world(0.4, Y + 2.3, Z + 6.6), look = SITE.world(0, Y + 1.6, Z), edge = { x: 0, on: false }; say(VAAD.tank.start.replace(/^Mazal: /, ""), 3.6);
    const ok = ctx.foot.script({ hand: true, handWord: "TIGHTEN", noPickups: true, update(dt, Pd, F) {
        TK.t += dt; const L = F.lulu, mx = input.moveX; if (Math.abs(mx) > 0.5 && !edge.on) { edge.on = true; TK.i = Math.max(0, Math.min(2, TK.i + Math.sign(mx))); tone(500, 0.04, "square", 0.03); } else if (Math.abs(mx) < 0.25) edge.on = false; if (Pd.navLeft) TK.i = Math.max(0, TK.i - 1); if (Pd.navRight) TK.i = Math.min(2, TK.i + 1);
        const w = SITE.world(2.35, Y, Z + 0.9);          /* (beside it: the pipes are the puzzle) */ L.obj.position.x += (w.x - L.obj.position.x) * Math.min(1, dt * 7); L.obj.position.z += (w.z - L.obj.position.z) * Math.min(1, dt * 7); L.obj.position.y = Y; F.pos.set(L.obj.position.x, 0, L.obj.position.z); const t = SITE.world(X(TK.i), Y, Z + 0.7); L.face(t.x, t.z, dt, 8); L.update(dt, { walk: 0, idle: false, point: TK.tt > 0 }); L.obj.position.y = Y;
        sel.position.set(X(TK.i), 0.52, 0.86); sel.scale.setScalar(1 + 0.1 * Math.sin(TK.t * 6)); const u = (TK.t * 1.1) % 1; TK.dr.position.set(X(TK.drip), 2.2 - 2.1 * u * u, 0.95); if (u < TK.lu) tone(1300, 0.04, "sine", 0.05, 700); TK.lu = u;
        if (TK.tt > 0) { TK.tt -= dt; if (TK.tt <= 0) { if (perm[TK.turn] === TK.drip) { say(VAAD.tank.done, 3); end(); done("tank"); return false; } TK.wrong++; say(VAAD.tank.wrong, 2.4); tone(200, 0.3, "sawtooth", 0.05, 120); } }
        else if (Pd.interact || Pd.confirm) { TK.turn = TK.i; TK.tt = 0.9; for (let q = 0; q < 3; q++) setTimeout(() => tone(700 - q * 90, 0.09, "square", 0.04, 500), q * 200); } H.prompt(`◀ ▶ · ✋ ${VAAD.tank.label.replace("🔧 ", "")}`); if (Pd.back) { end(); return false; } return true; },
        camera(dt) { ctx.cam.cinematic(from, look, dt, 9, innerHeight > innerWidth ? 60 : 46); return true; }, abort: end });
    if (!ok) end(); else if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return ok;
}
MORE.push(() => (S.home ? { k: "board", x: SITE.AT.board[0] + 0.5, z: SITE.AT.board[1] + 1.3, r: 1.9 } : null));
ACTS.board = { label: () => (task() ? "📋 THE BOARD · 1" : "📋 THE BUILDING'S BOARD"), act: board };
Object.assign(ctx.onpaper.debug, { vaad: { task, board, lift, tank, LF, TK, b3 } });
