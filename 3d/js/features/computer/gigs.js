// features/computer/gigs.js — 🕶️ ODD JOBS (roadmap 93 d): one tile on her own computer's desktop, once the Fixer has asked. Three small games drawn on a canvas, each played with ONE
// button at the right moment (a thumb, Space / Enter, ✕), against made-up machines. No method, no code, no password: a picture is swapped, a machine sneezes, a man moves up a line.
// The stake is paid and the dice are thrown before the game starts (gigrules.js): closing the lid in the middle is a miss. It runs only while its page is open.
import { ctx, css, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { ui } from "../../core/uisfx.js";
import { tone } from "../interiors/fx.js";
import * as UI from "../apps/ui.js";
import { add } from "./programs.js";
import { CS } from "./screen.js";
import { GW } from "./raidwords.js";
import { P, live, evidence, quiet } from "./raid.js";
import * as G from "./gigrules.js";

const W = 640, HH = 300, ICON = { mayor: "badge", parking: "parking", queue: "friends" }, S = { g: null, run: null, st: null, res: null, raf: 0, last: 0, api: null, el: null };
css("gigs", `
.gg-list { display: grid; gap: 10px; } .gg-cv { display: block; width: 100%; aspect-ratio: ${W} / ${HH}; border-radius: 18px; box-shadow: inset 0 0 0 3px rgba(43, 27, 46, .16), 0 4px 0 rgba(43, 27, 46, .14); touch-action: manipulation; cursor: pointer; }
.lphone .btn.gg-act { min-height: 64px; font-size: 20px; justify-content: center; border-radius: 20px; transition: transform .08s; } .lphone .btn.gg-act:active { transform: translateY(3px) scale(.98); }
.gg-bar { display: flex; align-items: center; gap: 6px; min-height: 26px; } .gg-bar b { width: 22px; height: 22px; border-radius: 50%; background: rgba(43, 27, 46, .14); } .gg-bar b.on { background: #2F7D4A; } .gg-bar em { flex: 1; text-align: right; font-style: normal; font-weight: 700; color: #B71C1C; font-size: 14.5px; }
.gg-end { text-align: center; } .gg-end big { display: block; font-size: 40px; font-weight: 800; color: #2F7D4A; animation: ggPop .4s cubic-bezier(.2, .9, .2, 1.5) both; } .gg-end big.no { color: #B71C1C; } @keyframes ggPop { from { transform: scale(.4); opacity: 0; } }
.lc-body > .pa.gg-play, .lc-body > .pa.gg-end { max-width: min(900px, 112vh) !important; } .gg-end .gg-cv { cursor: default; } .gg-play .lp-note, .gg-end .lp-note, .gg-end .pa-t { text-wrap: balance; }
@media (max-aspect-ratio: 1/1) { .lc-body > .pa.gg-play, .lc-body > .pa.gg-end { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; } .lphone .btn.gg-act { min-height: 92px; font-size: 24px; } .gg-play .lp-note { font-size: 17px; } }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) { .gg-play { display: grid !important; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 4px 12px; align-items: center; } .gg-play .gg-cv { grid-row: 1 / span 3; } .lc-body > .pa.gg-end { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 4px 14px; align-items: center; } .gg-end .gg-cv { grid-row: 1 / span 4; } .gg-end .pa-t, .gg-end .lp-note { margin: 0; } .gg-play .lp-note { margin: 0; font-size: 13.5px; } }
@media (prefers-reduced-motion: reduce) { .gg-end big { animation: none; } }
`);

// ── the three games: what moves, when the moment is right, and the picture ──
const h01 = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, INK = "#2b1b2e";
const GAME = {
    // the guard's lantern goes round the hall; the computer is at the bottom of it
    mayor: { ph: s => (s.t / Math.max(2.2, 3.6 - s.hits * 0.24)) % 1, at(s) { const p = GAME.mayor.ph(s); return Math.abs(p - 0.5) < 0.17; }, ok: s => !GAME.mayor.at(s) },
    // the feather swings past a nose
    parking: { x: s => Math.sin(s.t * (1.7 + s.hits * 0.16)), ok: s => Math.abs(GAME.parking.x(s)) < 0.36 },
    // the one ahead turns round now and then (a shoulder twitches first)
    queue: { cyc(s) { const c = 2.6 - s.hits * 0.12, n = Math.floor(s.t / c), k = s.t / c - n, w = 0.42 + h01(n + s.seed) * 0.2; return { looks: k > w, soon: k > w - 0.16 && k <= w }; }, ok: s => !GAME.queue.cyc(s).looks },
};
export const good = () => !!S.st && GAME[S.g.id].ok(S.st);
const person = (g, x, y, c, face = 0, k = 1) => {
    g.save(); g.translate(x, y); g.scale(k, k); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = "round"; g.fillStyle = c; g.beginPath(); g.moveTo(-22, 62); g.quadraticCurveTo(-24, 10, 0, 8); g.quadraticCurveTo(24, 10, 22, 62); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FFD9B8"; g.beginPath(); g.arc(0, -8, 17, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#4E342E"; g.beginPath(); if (face) g.arc(0, -11, 17.5, Math.PI, 0); else g.arc(0, -9, 17.5, Math.PI * 0.82, Math.PI * 0.18); g.fill(); if (face) { g.fillStyle = INK; g.beginPath(); g.arc(-6, -6, 2.4, 0, 7); g.arc(6, -6, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(0, face > 1 ? 6 : 0, 5, face > 1 ? Math.PI : 0.2, face > 1 ? 0 : Math.PI - 0.2); g.stroke(); } g.restore();
};
const DRAW = {
    mayor(g, s) {
        g.fillStyle = "#26305F"; g.fillRect(0, 0, W, HH); g.fillStyle = "#38447F"; g.fillRect(40, 34, 560, 232); g.fillStyle = "#26305F"; g.fillRect(112, 92, 416, 92); g.fillStyle = "#55639F"; for (let i = 0; i < 6; i++) g.fillRect(132 + i * 66, 104, 40, 68);
        const p = GAME.mayor.ph(s), a = GAME.mayor.at(s), Q = [[76, 62], [564, 62], [564, 236], [76, 236]], per = [488, 174, 488, 174], tot = 1324; let d = (p - 0.5 + 1) % 1 * tot + 906, i = 0; d %= tot; while (d > per[i]) { d -= per[i]; i = (i + 1) % 4; } const A = Q[i], B = Q[(i + 1) % 4], k = d / per[i], x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k;
        // the computer, with the mayor turning into a goose piece by piece
        g.save(); g.translate(320, 236); g.fillStyle = "#E7DFCB"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(-68, -62, 136, 92); g.fill(); g.stroke(); g.fillStyle = "#8FD0EE"; g.fillRect(-58, -52, 116, 72);
        for (let j = 0; j < s.goal; j++) { g.save(); g.beginPath(); g.rect(-58 + j * 116 / s.goal, -52, 116 / s.goal + 0.5, 72); g.clip(); if (j < s.hits) { g.fillStyle = "#B7E08A"; g.fillRect(-58, -52, 116, 72); g.fillStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.ellipse(-6, 12, 34, 19, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(16, 4); g.quadraticCurveTo(26, -38, 32, -34); g.quadraticCurveTo(46, -36, 40, -20); g.quadraticCurveTo(34, -10, 30, 10); g.fill(); g.stroke(); g.fillStyle = "#F57C00"; g.beginPath(); g.moveTo(42, -32); g.lineTo(56, -26); g.lineTo(42, -22); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(37, -29, 2.6, 0, 7); g.fill(); g.strokeStyle = "#C62828"; g.lineWidth = 7; g.beginPath(); g.moveTo(-26, -4); g.lineTo(14, 26); g.stroke(); } else { person(g, 0, -10, "#37474F", 1, 1.15); g.strokeStyle = "#FFC62B"; g.lineWidth = 5; g.beginPath(); g.moveTo(-16, 8); g.quadraticCurveTo(0, 26, 16, 8); g.stroke(); } g.restore(); } g.restore();
        // the guard and his light
        const grd = g.createRadialGradient(x, y, 6, x, y, 86); grd.addColorStop(0, a ? "rgba(255,120,90,.85)" : "rgba(255,226,130,.8)"); grd.addColorStop(1, "rgba(255,226,130,0)"); g.fillStyle = grd; g.beginPath(); g.arc(x, y, 86, 0, 7); g.fill(); person(g, x, y - 10, "#5C6BC0", a ? 2 : 1, 0.62);
    },
    parking(g, s) {
        g.fillStyle = "#CFE3D4"; g.fillRect(0, 0, W, HH); const u = s.hits / s.goal, puff = 1 + u * 0.12 + Math.sin(s.t * 9) * 0.012 * s.hits; g.save(); g.translate(320, 164); g.scale(puff, puff); g.fillStyle = "#90A4AE"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-150, 110); g.lineTo(-138, -92); g.quadraticCurveTo(0, -120, 138, -92); g.lineTo(150, 110); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#263238"; g.beginPath(); g.moveTo(-110, -72); g.quadraticCurveTo(0, -92, 110, -72); g.lineTo(110, -8); g.lineTo(-110, -8); g.closePath(); g.fill();
        g.strokeStyle = "#B2FF59"; g.lineWidth = 7; g.lineCap = "round"; for (const q of [-1, 1]) { g.beginPath(); if (u > 0.5) { g.moveTo(q * 62 - 18, -40); g.lineTo(q * 62 + 18, -46 + 6 * Math.sin(s.t * 12)); } else g.arc(q * 62, -38, 13, Math.PI, 0); g.stroke(); }
        g.fillStyle = `hsl(${12 - u * 12}, ${60 + u * 35}%, ${70 - u * 14}%)`; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 12, 30 + u * 9, 25 + u * 7, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(-11, 20, 5, 7, 0, 0, 7); g.ellipse(11, 20, 5, 7, 0, 0, 7); g.fill(); g.fillStyle = "#263238"; g.fillRect(-70, 62, 140, 14); g.fillStyle = "#FFF"; g.fillRect(-52, 68, 104, 10 + u * 34); g.fillStyle = "#C62828"; g.font = "700 13px Fredoka, Arial"; g.textAlign = "center"; if (u > 0.3) g.fillText("TICKET", 0, 88); g.restore();
        const x = 320 + GAME.parking.x(s) * 236, y = 176 + Math.abs(GAME.parking.x(s)) * 22, hot = GAME.parking.ok(s); g.save(); g.translate(x, y); g.rotate(-0.5 + GAME.parking.x(s) * 0.5); g.fillStyle = hot ? "#FF7043" : "#FFF"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -30, 28, -92); g.quadraticCurveTo(-18, -66, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-6, 26); g.quadraticCurveTo(8, -20, 26, -86); g.stroke(); g.restore();
    },
    queue(g, s) {
        g.fillStyle = "#F9E3D0"; g.fillRect(0, 0, W, HH); g.fillStyle = "#E3BFA2"; g.fillRect(0, 226, W, 74); g.fillStyle = "#F57C00"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(506, 40, 124, 188); g.fill(); g.stroke(); g.fillStyle = "#FFF3E0"; g.fillRect(526, 98, 84, 130); g.fillStyle = "#FFB74D"; g.beginPath(); g.ellipse(568, 68, 20, 15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#43A047"; g.beginPath(); g.ellipse(582, 50, 9, 5, -0.5, 0, 7); g.fill();
        const C = GAME.queue.cyc(s), step = 58, m = s.goal - s.hits, c = ["#5C6BC0", "#8E5CC2", "#2F7D4A", "#C62828", "#00838F", "#6D4C41", "#AD1457"]; s.mx = (s.mx == null ? m : s.mx) + (m - (s.mx == null ? m : s.mx)) * 0.2;
        for (let i = 0; i < s.goal; i++) { const ahead = i === m - 1, slot = i < m ? i : i + 1; person(g, 470 - slot * step, 180, c[i % 7], ahead && C.looks ? 2 : 0, 0.98); if (ahead && C.soon) { g.fillStyle = "#C62828"; g.font = "800 34px Fredoka, Arial"; g.textAlign = "center"; g.fillText("?", 470 - slot * step, 142); } if (ahead && C.looks) { g.fillStyle = "#C62828"; g.font = "800 34px Fredoka, Arial"; g.textAlign = "center"; g.fillText("!", 470 - slot * step, 142); } }
        const mx = 470 - s.mx * step, by = Math.abs(s.mx - m) > 0.05 ? Math.abs(Math.sin(s.t * 18)) * 9 : 0; person(g, mx, 184 - by, "#FFC62B", 1, 1.08); g.fillStyle = "#212121"; g.fillRect(mx - 24, 158 - by, 48, 6); g.fillRect(mx - 15, 138 - by, 30, 22);
    },
};
function frame(now) {
    S.raf = 0; const s = S.st, cv = S.el && S.el.querySelector(".gg-cv"); if (!s || !cv || !CS.open) return stopLoop(); const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000)); S.last = now; step(dt); if (!S.st) return;
    const g = cv.getContext("2d"); g.setTransform(cv.width / W, 0, 0, cv.height / HH, 0, 0); DRAW[S.g.id](g, s); if (s.hurt > 0) { s.hurt -= dt; g.fillStyle = `rgba(198, 40, 40, ${Math.max(0, s.hurt) * 0.9})`; g.fillRect(0, 0, W, HH); } S.raf = requestAnimationFrame(frame);
}
/** How it ended, one picture: the goose, the sneeze, Moishe at the door — or not. */
function still(cv, id, win) {
    const g = cv.getContext("2d"), n = S.g.goal; g.setTransform(cv.width / W, 0, 0, cv.height / HH, 0, 0); DRAW[id](g, { t: id === "mayor" ? (win ? 0.1 : 1.8) : id === "parking" ? 0.92 : 2.4, hits: win ? n : id === "mayor" ? 0 : 1, goal: n, slips: 0, seed: 3, end: 1 });
    if (id === "parking" && win) for (let i = 0; i < 26; i++) { g.save(); g.translate(30 + h01(i) * 580, 24 + h01(i + 50) * 250); g.rotate(h01(i + 90) * 3 - 1.5); g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 2.5; g.fillRect(-13, -18, 26, 36); g.strokeRect(-13, -18, 26, 36); g.fillStyle = "#C62828"; g.fillRect(-8, -12, 16, 5); g.fillStyle = "#B0BEC5"; g.fillRect(-8, -2, 16, 3); g.fillRect(-8, 5, 11, 3); g.restore(); }
}
function stopLoop() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
export function step(dt) { const s = S.st; if (!s) return; s.t += dt; if (s.t >= G.GT.secs) finish(); }
/** The one button. */
export function press() {
    const s = S.st; if (!s || s.t < 0.25) return; const ok = GAME[S.g.id].ok(s); if (ok) { s.hits++; tone(420 + s.hits * 60, 0.07, "triangle", 0.08, 520 + s.hits * 80); } else { s.slips++; s.hurt = 0.35; s.line = GW.slip[S.g.id]; tone(170, 0.16, "sawtooth", 0.06, 110); } bar();
    if (s.hits >= s.goal || s.slips >= G.GT.slips) finish();
}
const bar = () => { const b = S.el && S.el.querySelector(".gg-bar"), s = S.st; if (b && s) b.innerHTML = Array.from({ length: s.goal }, (_, i) => `<b class="${i < s.hits ? "on" : ""}"></b>`).join("") + `<em>${UI.esc(s.line || "")}</em>`; };
export function start(id) {
    const g = G.BY[id]; if (!g || S.st || quiet()) return false; if (!wallet.spend(g.stake)) { if (S.api) S.api.toast(GW.poor); return false; } S.g = g; S.run = G.begin(P, g); S.res = null; S.st = { t: 0, hits: 0, slips: 0, goal: g.goal, hurt: 0, line: "", seed: P.n }; saveSoon(); emit("stat", { id: "oddJobs", n: 1 }); ui("open"); return true;
}
/** How well: every hit counts, a slip takes some of it back. */
export const quality = s => Math.max(0, Math.min(1, s.hits / s.goal - s.slips * 0.12));
export function finish(q = null) {
    const s = S.st; if (!s) return null; stopLoop(); S.st = null; const r = G.end(S.run, S.g, q == null ? quality(s) : q); if (r.pay) wallet.add(r.pay); evidence.add(Object.assign({ by: "gigs" }, r.note)); saveSoon(); S.res = r; emit("computer:gig", { id: S.g.id, win: r.win, pay: r.pay, stake: S.g.stake });
    if (r.win) { tone(523, 0.1, "triangle", 0.09); tone(659, 0.1, "triangle", 0.09, 0, 0.1); tone(784, 0.18, "triangle", 0.09, 0, 0.2); } else tone(220, 0.3, "triangle", 0.08, 110); if (S.api && CS.open && S.el && S.el.isConnected) S.api.refresh({ top: true }); return r;
}
add({ id: "gigs", show: () => live() && P.asked && !!CS.m && !quiet(), tile: () => ({ icon: "shades", color: "#455A64", title: GW.title, small: GW.small }), title: () => (S.g && (S.st || S.res) ? S.g.name : GW.title),
    back() { if (S.st) { finish(0); S.res = null; } else if (!S.res) return false; S.res = null; S.api.refresh({ top: true }); return true; },
    stop() { if (S.st) { const a = S.api; S.api = null; finish(0); S.api = a; } stopLoop(); S.res = null; S.el = null; },
    render(el, api) {
        S.api = api; S.el = el; stopLoop();
        if (S.st) {
            el.innerHTML = `<div class="pa gg-play"><canvas class="gg-cv" width="${W * 2}" height="${HH * 2}"></canvas><p class="lp-note">${GW.how[S.g.id]}</p><div class="gg-bar"></div><button class="btn pa-btn b-primary gg-act" id="ggAct">${GW.act[S.g.id]}</button></div>`; bar();
            el.querySelector(".gg-cv").addEventListener("pointerdown", e => { e.preventDefault(); press(); }); const b = el.querySelector("#ggAct"); let at = 0; b.addEventListener("pointerdown", () => { at = performance.now(); press(); }); b.addEventListener("click", () => { if (performance.now() - at > 600) press(); at = 0; }); api.focus("#ggAct"); S.last = performance.now(); S.raf = requestAnimationFrame(frame); return;
        }
        if (S.res) { const r = S.res, id = S.g.id; el.innerHTML = `<div class="pa gg-end"><canvas class="gg-cv" width="${W * 2}" height="${HH * 2}"></canvas><big class="${r.win ? "" : "no"}">${r.win ? GW.fee(r.pay) : "−" + S.g.stake}</big><p class="pa-t">${r.win ? GW.won[id] : GW.lost[id]}</p><p class="lp-note">${r.win ? GW.left : GW.gone(S.g.stake)}</p><button class="btn pa-btn b-primary" data-again="1">${GW.again}</button></div>`; still(el.querySelector(".gg-cv"), id, r.win); el.querySelector("[data-again]").addEventListener("click", () => { S.res = null; api.refresh({ top: true }); }); return; }
        el.innerHTML = `<div class="pa"><p class="lp-note">${GW.head}</p><div class="gg-list">${G.GIGS.map(g => `<button class="btn lp-row pa-row" data-wide="1" data-gig="${g.id}">${UI.tile(ICON[g.id], g.color, g.id)}<span class="lp-tx"><b>${g.name}</b><small>${GW.stake(g.stake)}, ${GW.pay(G.pays(P, g))}</small></span></button>`).join("")}</div></div>`;
        el.querySelector(".gg-list").addEventListener("click", e => { const b = e.target.closest("[data-gig]"); if (b && start(b.dataset.gig)) api.refresh({ top: true }); });
    } });
/** The Fixer asks once she has done a job of his (features/underworld). */
export function asked() { if (P.asked || !live()) return false; P.asked = true; saveSoon(); try { ctx.phone.text(Object.assign({ need: true }, GW.fixer)); } catch (e) { /* no phone */ } return true; }
on("stat", e => { if (e && e.id === "uwJobs") setTimeout(asked, 9000); });
export const gigsDebug = { S, G, GAME, start, press, step, finish, good, quality, asked };
