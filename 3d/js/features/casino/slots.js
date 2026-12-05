// features/casino/slots.js — 🎰 A SLOT MACHINE, played ON the machine (the coordinator's send-back: immersion over cards).
// ✋ at a bank → she steps up to its third cabinet, the camera comes in on the machine, and its screen comes alive: the
// paytable on its glass, three real reels in the window, a payline. Only a slim strip at the bottom of the screen holds the
// controls (➖ bet less · 🎰 SPIN · ➕ bet more · get up — touch, pad, keys) and one line of news. A spin = purse.wager (the
// bet leaves the wallet first, the outcome is drawn after) → the reels roll on the game clock and stop one by one →
// collect (the win into the wallet): the machine's lamp flashes and coins pour into the tray. The joke "responsible gaming"
// notice is a slip the machine prints (and one line on the strip). A jackpot (≥ 100 × the bet) rings the bell for everyone
// in the casino (one small event — ctx.mp.event "cjack"). Cheap on phones: ONE canvas plane + one lamp while she plays, the
// canvas redrawn only while something moves.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { MACHINES, TUNE, LINES } from "./data.js";
import { spin, payOf, table } from "./odds.js";
import { drawSymbol, drawCoin } from "./art.js";
import { wager, collect, warnDue } from "./purse.js";

css("casino-slots", `
#screen:has(> #screenCard.cz-strip) { align-items: flex-end; background: none; }
#screenCard.cz-strip { width: min(680px, 100%); padding: 6px 10px 6px; background: rgba(26,14,46,.9); color: #F3E5F5; border: 2px solid #E0B23A;
  border-radius: 18px; animation: none; }
.cz-line { text-align: center; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cz-line b { color: #FFD54F; }
.cz-coin { display: inline-block; width: .95em; height: .95em; margin-left: 4px; vertical-align: -.12em; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE082, #FFC107 60%, #B8860B); box-shadow: inset 0 0 0 2px #B8860B; } .cz-line .cz-msg { color: #FFD54F; font-weight: 700; }
.cz-warn { background: #FFF59D; color: #3E2723; border-radius: 10px; padding: 4px 10px; font-size: 12.5px; margin: 4px 0 0; text-align: center; }
.cz-warn:empty { display: none; }
#screenCard.cz-strip .menu { flex-direction: row; justify-content: center; flex-wrap: nowrap; gap: 8px; margin-top: 5px; }
#screenCard.cz-strip .menu .btn { width: auto; flex: 0 1 auto; padding: 7px 12px; font-size: 15px; }
#screenCard.cz-strip .menu .btn.cz-spin, #screenCard.cz-strip .menu .btn.bj-main, #screenCard.cz-strip .menu .btn.cr-main { min-width: 120px; flex: 1 1 120px; max-width: 220px; }
@media (max-height: 460px) { #screenCard.cz-strip { padding: 4px 8px; } #screenCard.cz-strip .menu { margin-top: 3px; } #screenCard.cz-strip .menu .btn { padding: 4px 10px; font-size: 13.5px; }
  .cz-line { font-size: 12.5px; } .cz-warn { font-size: 11.5px; padding: 2px 8px; } }
body.tv #screenCard.cz-strip { width: min(900px, 100%); } body.tv .cz-line { font-size: 22px; } body.tv .cz-warn { font-size: 19px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The machine she's at: { id, m, at, bet, r (the spin in flight), t, stopAt[], stopped[], pos[] (reel positions in strip
 *  cells), target[], msg, warn, lastWin, flash, pour, screen } */
export const SL = { cur: null, lastBet: 5, force: null };
/** Each machine's reel strip (its symbols in a fixed shuffled order, by weight — what scrolls past in the window). */
const STRIPS = {};
function stripOf(id) {
    if (STRIPS[id]) return STRIPS[id];
    const m = MACHINES[id], out = [];
    m.w.forEach((n, i) => { for (let k = 0; k < n; k++) out.push(i); });
    let s = 99991 + id.length * 7;
    for (let i = out.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    return (STRIPS[id] = out);
}
/** The first strip cell past `p` (at least one turn on) that shows symbol k — where the reel comes to rest. */
function cellFor(id, k, p) {
    const S = stripOf(id), n = S.length, start = Math.ceil(p) + n;
    for (let c = start; c < start + n; c++) if (S[c % n] === k) return c;
    return start;
}

// ── the machine's screen: one canvas (the paytable on the glass, the reel window, the payline, a printed slip) ──
const CW = 512, CH = 600, REEL = { y0: 236, h: 222, w: 128, x0: 64, gap: 16 };
function drawScreen(c) {
    const g = c.screen.g, m = c.m, S = stripOf(c.id), n = S.length;
    g.fillStyle = "#14081F"; g.fillRect(0, 0, CW, CH);
    g.fillStyle = m.color; g.fillRect(0, 0, CW, 64);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#FFF8E1"; g.font = `700 38px Fredoka, Arial, sans-serif`; g.fillText(m.name.toUpperCase(), CW / 2 + 22, 34);
    drawSymbol(g, m.syms[5], CW / 2 - g.measureText(m.name.toUpperCase()).width / 2 - 14, 33, 44);
    // the paytable on the glass (two columns): the drawn symbols, then what they pay
    g.font = `700 24px Fredoka, Arial, sans-serif`; g.textAlign = "left";
    table(m).slice(0, 8).forEach((p, i) => {
        const x0 = i % 2 ? CW * 0.53 : CW * 0.05, y = 92 + Math.floor(i / 2) * 34;
        for (let k = 0; k < 3; k++) { if (k < p.n) drawSymbol(g, m.syms[p.k], x0 + 16 + k * 30, y, 28); else { g.fillStyle = "#6A5A7A"; g.beginPath(); g.arc(x0 + 16 + k * 30, y, 4, 0, 7); g.fill(); } }
        g.fillStyle = "#FFD54F"; g.fillText(`×${p.x}`, x0 + 108, y + 1);
    });
    g.textAlign = "center";
    // the reels
    for (let r = 0; r < 3; r++) {
        const x = REEL.x0 + r * (REEL.w + REEL.gap);
        g.fillStyle = "#FFFDF5"; g.fillRect(x, REEL.y0, REEL.w, REEL.h);
        g.save(); g.beginPath(); g.rect(x, REEL.y0, REEL.w, REEL.h); g.clip();
        const p = c.pos[r], base = Math.floor(p), frac = p - base, cell = REEL.h / 3;
        for (let k = -2; k <= 2; k++) {
            const sym = S[(((base + k) % n) + n) % n], y = REEL.y0 + REEL.h / 2 + (k - frac) * cell;
            if (sym === m.syms.length - 1) { g.fillStyle = "#BCAAA4"; g.fillRect(x + 34, y - 3, REEL.w - 68, 6); }
            else drawSymbol(g, m.syms[sym], x + REEL.w / 2, y, cell * 0.78);
        }
        g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x, REEL.y0, REEL.w, 22); g.fillRect(x, REEL.y0 + REEL.h - 22, REEL.w, 22);
        g.restore();
        g.strokeStyle = "#E0B23A"; g.lineWidth = 5; g.strokeRect(x, REEL.y0, REEL.w, REEL.h);
    }
    // the payline
    g.strokeStyle = c.flash > 0 && Math.floor(c.flash * 8) % 2 ? "#FFFFFF" : "#FF1744"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(REEL.x0 - 20, REEL.y0 + REEL.h / 2); g.lineTo(CW - REEL.x0 + 20, REEL.y0 + REEL.h / 2); g.stroke();
    // the win / bet line under the window
    g.font = `700 34px Fredoka, Arial, sans-serif`;
    g.fillStyle = c.lastWin > 0 ? "#FFD54F" : "#F3E5F5";
    const tx = c.r ? "GOOD LUCK!" : c.lastWin > 0 ? `WIN ${fmt(c.lastWin)}` : `BET ${c.bet}`;
    g.fillText(tx, CW / 2, 494);
    if (!c.r) drawCoin(g, CW / 2 + g.measureText(tx).width / 2 + 24, 492, 28);
    // the printed slip (the joke notice): a strip of paper out of the slot at the bottom
    if (c.warn) {
        g.fillStyle = "#FFFDF0"; g.fillRect(96, 526, CW - 192, CH - 526);
        g.fillStyle = "#3E2723"; g.font = `700 21px Fredoka, Arial, sans-serif`; g.fillText("RESPONSIBLE GAMING", CW / 2, 552);
        g.font = `600 19px Fredoka, Arial, sans-serif`; g.fillText("NOTICE — please read", CW / 2, 578);
    } else { g.fillStyle = "#2A1840"; g.fillRect(150, 540, CW - 300, 14); }
    c.screen.tex.needsUpdate = true;
}
function makeScreen(rt, at) {
    const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const W = 0.84, Ht = W * CH / CW;
    const mesh = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, Ht)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
    mesh.position.set(at.x, 0.9 + Ht / 2, at.z + 0.44); mesh.name = "casino_slotScreen";
    rt.add(mesh);
    const lamp = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.98, 0.14, 0.8)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF3C4", toneMapped: false })));
    lamp.position.set(at.x, 1.96, at.z); lamp.name = "casino_slotLamp";
    rt.add(lamp);
    return { mesh, lamp, tex, g: cv.getContext("2d") };
}
function dropScreen(c) {
    if (!c || !c.screen) return;
    c.screen.mesh.removeFromParent(); c.screen.lamp.removeFromParent();
    c.screen = null;
}

// ── the strip ──
function paint() {
    const c = SL.cur; if (!c) return;
    if (c.screen) drawScreen(c);
    if (!H.screenOpen()) return;
    const card = H.screenCard();
    const line = card.querySelector(".cz-line");
    if (line) line.innerHTML = `${c.msg ? `<span class="cz-msg">${c.msg}</span> · ` : ""}Bet <b>${c.bet}</b> · You have <b>${fmt(wallet.coins)}</b><i class="cz-coin"></i>`;
    const w = card.querySelector(".cz-warn"); if (w) w.textContent = c.warn || "";
    const sp = card.querySelector(".cz-spin"); if (sp) sp.innerHTML = c.r ? "…" : `Spin · ${c.bet}`;
}
function setBet(d) {
    const c = SL.cur; if (!c || c.r) return;
    const B = TUNE.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + d))];
    SL.lastBet = c.bet; c.msg = ""; c.lastWin = 0; tone(600 + d * 80, 0.04, "square", 0.03);
    paint();
}
/** One spin (the button / tests). → the result, or null (can't cover the bet / one in flight). */
export function doSpin() {
    const c = SL.cur; if (!c || c.r) return null;
    const m = c.m;
    const r = wager(c.bet, () => { const reels = SL.force ? SL.force.slice() : spin(m); return { reels, win: c.bet * payOf(m, reels) }; }, "slots:" + c.id);
    if (!r) { c.msg = wallet.coins > 0 ? `Not enough for ${c.bet}. Try a smaller bet.` : LINES.broke; tone(180, 0.1, "square", 0.04); paint(); return null; }
    c.r = r; c.t = 0; c.stopped = [false, false, false]; c.msg = ""; c.lastWin = 0; c.flash = 0;
    c.stopAt = [TUNE.spin, TUNE.spin + 0.3, TUNE.spin + 0.6];
    c.target = r.reels.map((k, i) => cellFor(c.id, k, c.pos[i] + 18 * c.stopAt[i]));
    c.from = c.pos.slice();
    tone(300, 0.08, "triangle", 0.05, 500);
    if (c.screen) c.screen.lamp.material.color.set("#6A5A3A");          // (the press: the lamp dips)
    paint();
    return r;
}
function settle(rt) {
    const c = SL.cur, r = c.r;
    collect(r);
    c.r = null; c.lastWin = r.win;
    if (r.win > 0) {
        c.msg = r.win >= c.bet * TUNE.jackpotX ? LINES.jackpot(fmt(r.win), c.m.name) : pick(LINES.win(fmt(r.win)));
        c.flash = r.win >= c.bet * 10 ? 3 : 1.6; c.pour = Math.min(2.5, 0.6 + r.win / c.bet / 20);
        for (let i = 0; i < 3; i++) tone(660 + i * 220, 0.12, "triangle", 0.08, 0, i * 0.1);
        if (r.win >= c.bet * TUNE.jackpotX) {
            emit("casino:jackpot", { machine: c.id, win: r.win });
            try { if (ctx.mp && ctx.mp.event) ctx.mp.event("cjack", { m: c.id }); } catch (e) { /* offline */ }
        }
    } else { c.msg = pick(LINES.lose); tone(220, 0.12, "sine", 0.04, 160); }
    if (c.screen && !c.flash) c.screen.lamp.material.color.set("#FFF3C4");
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); tone(880, 0.05, "square", 0.04); tone(880, 0.05, "square", 0.04, 0, 0.12); }
    paint();
}
/** One frame: the reels roll and stop (eased onto their symbol); the lamp flashes; coins pour into the tray. */
function step(rt, dt) {
    const c = SL.cur;
    let dirty = false;
    if (c.r) {
        c.t += dt;
        for (let i = 0; i < 3; i++) {
            if (c.stopped[i]) continue;
            const u = Math.min(1, c.t / c.stopAt[i]), e = 1 - Math.pow(1 - u, 3);
            c.pos[i] = c.from[i] + (c.target[i] - c.from[i]) * e;
            if (u >= 1) { c.stopped[i] = true; c.pos[i] = c.target[i]; tone(420 + i * 40, 0.05, "square", 0.05); }
            dirty = true;
        }
        if (c.stopped.every(Boolean)) { settle(rt); return; }
    }
    if (c.flash > 0) {
        c.flash -= dt; dirty = true;
        if (c.screen) c.screen.lamp.material.color.set(c.flash > 0 && Math.floor(c.flash * 8) % 2 ? c.m.color : "#FFF3C4");
    }
    if (c.pour > 0) {
        c.pour -= dt;
        c.pourT = (c.pourT || 0) - dt;
        if (c.pourT <= 0 && rt && rt.burst) { c.pourT = 0.12; rt.burst({ x: c.at.x, y: 0.7, z: c.at.z + 0.62 }, ["#FFD54F", "#FFC107", "#FFF59D"], 4, 0.7, 0.035); tone(1200 + Math.random() * 400, 0.03, "triangle", 0.03); }
    }
    if (dirty && c.screen) drawScreen(c);
}
/** The camera in on the machine: over her shoulder, the screen filling the view above the strip. */
const CP = new THREE.Vector3(), CL = new THREE.Vector3();
function machineCam(rt, dt, snap) {
    const c = SL.cur, cam = rt.set.camera;
    CP.set(c.at.x - 0.3, 2.02, c.at.z + 1.95); CL.set(c.at.x, 1.12, c.at.z + 0.44);
    const k = snap ? 1 : 1 - Math.exp(-dt * 4);
    cam.position.lerp(CP, k); rt.camLook.lerp(CL, k); cam.lookAt(rt.camLook);
}

/** Step up to machine `id`'s bank (bank: its aisle spot { x, z }). Resolves when she gets up. */
export async function playSlots(rt, id, bank) {
    const m = MACHINES[id]; if (!m) return;
    const at = { x: (bank ? bank.x : 0) + 0.55, z: (bank ? bank.z : 0) - 0.9 };       // (the bank's third cabinet — Mrs. Feder has the second)
    await rt.walkTo(at.x + 0.7, at.z + 1.15, 2.5);          // (beside the stool, a little to the right: the camera looks past her)
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI;
    SL.cur = { id, m, at, bet: TUNE.bets.includes(SL.lastBet) ? SL.lastBet : 5, r: null, t: 0, stopAt: [], stopped: [true, true, true], pos: [3, 9, 15], target: [0, 0, 0], from: [0, 0, 0],
        msg: "", warn: "", lastWin: 0, flash: 0, pour: 0, done: false, screen: null };
    const c = SL.cur;
    c.screen = makeScreen(rt, at);
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (SL.cur === c && c.screen ? machineCam(rt, dt, snap) : baseCam.call(rt, dt, snap));
    H.showScreen(`<div class="cz"><div class="cz-line"></div><div class="cz-warn"></div></div>`, [
        { label: "− Bet less", cls: "secondary", action: () => setBet(-1) },
        { label: `Spin · ${c.bet}`, cls: "primary cz-spin", id: "czSpin", action: () => doSpin() },
        { label: "+ Bet more", cls: "secondary", action: () => setBet(1) },
        { label: `Get up ${glyph("back")}`, cls: "secondary", action: () => { c.done = true; } },
    ], { onBack: () => { c.done = true; }, cls: "cz-strip", focus: "czSpin" });
    paint();
    emit("casino:sit", { machine: id });
    let ended = false;
    const end = () => {
        if (ended) return; ended = true;
        if (c.r) { collect(c.r); c.r = null; }          // (left mid-spin: the outcome stands, the win is paid)
        dropScreen(c);
        rt.updateCamera = baseCam;
        if (H.screenOpen() && H.screenCard().querySelector(".cz")) H.hideScreen();
        if (SL.cur === c) SL.cur = null;
    };
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz")) c.done = true;
            step(r2, dt);
            if (!c.r && !c.done) H.menuInput(P);
            if (r2.leaving) c.done = true;
            return c.done && !c.r;
        },
        stop() { end(); },
    });
    end();
}
export const slotsDebug = { SL, doSpin, setBet, paint, stripOf };
