// features/lottery/scratch.js — 🪙 A SCRATCH-OFF YOU REALLY SCRATCH. The card is two canvases: the PRINT (odds.js ›
// layout — the same print for the same ticket, every time) under the SILVER, which comes off where she scratches:
//   touch / mouse — drag a finger (or the mouse) over the silver
//   controller    — the 🪙 coin follows the left stick; hold ✕ (A) to scratch · □ (X) scratches it all
//   keyboard      — arrows / WASD move the coin; hold Space (or E) to scratch · C scratches it all
// Silver flakes fly, a scratchy hiss plays, a pad rumbles a little. A spot counts as revealed once it's mostly clear (the
// rest of its silver drops off); when every spot is, the result is ON the card (the winning spots ringed, a stamp) and
// purse.settle pays a small win. Leaving early keeps the ticket in her bag (the outcome was fixed when she bought it).
// No per-frame allocations: the flakes are a fixed pool, the sample grids are flat arrays.
import { css } from "../../core/ctx.js";
import { input, glyph, rumble } from "../../input.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { sfxCoin } from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { GAMES, LINES, TUNE } from "./data.js";
import { layout } from "./odds.js";
import { settle } from "./purse.js";

css("lottery-scratch", `
#screenCard.lt-cardw { width: min(520px, 100%); padding: 8px 12px 8px; background: #FFF8E7; color: #3E2723; border: 3px solid var(--lt-c, #E0B23A); }
.lt-sc { display: flex; flex-direction: column; align-items: center; }
.lt-wrap { position: relative; width: 100%; aspect-ratio: 14 / 9; max-height: 52vh; border-radius: 12px; overflow: hidden; box-shadow: 0 3px 10px rgba(0,0,0,.25); touch-action: none; }
.lt-wrap canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; -webkit-user-select: none; user-select: none; }
.lt-silver { cursor: grab; }
.lt-coin { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle at 35% 30%, #FFF59D, #FBC02D 55%, #F57F17); box-shadow: 0 2px 4px rgba(0,0,0,.4), inset 0 0 0 2px #F9A825;
  display: none; font: 800 15px/34px Fredoka, Arial, sans-serif; text-align: center; color: #8D6E00; transition: transform .06s; }
.lt-coin.on { display: block; } .lt-coin.down { transform: scale(.86) rotate(-12deg); }
.lt-msg { min-height: 22px; text-align: center; font-weight: 800; font-size: 16px; margin: 6px 0 0; }
.lt-msg.win { color: #2E7D32; } .lt-msg.big { color: #6A1B9A; }
.lt-hint { font-size: 12px; opacity: .75; text-align: center; margin-top: 2px; }
.lt-hint:empty, .lt-msg:empty { display: none; }
#screenCard.lt-cardw .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#screenCard.lt-cardw .menu .btn { width: auto; flex: 0 1 auto; padding: 8px 14px; }
@media (max-height: 460px) {
  #screenCard.lt-cardw { width: min(560px, 100%); padding: 5px 10px 5px; }
  .lt-wrap { width: auto; height: 58vh; max-height: none; }
  .lt-msg { margin-top: 3px; font-size: 14px; min-height: 0; } .lt-hint { display: none; }
  #screenCard.lt-cardw .menu { margin-top: 4px; } #screenCard.lt-cardw .menu .btn { padding: 5px 12px; font-size: 14px; } }
body.tv #screenCard.lt-cardw { width: min(760px, 100%); } body.tv .lt-msg { font-size: 22px; } body.tv .lt-hint { font-size: 18px; }
/* ci/cardui2: ONE pink action at a time (Scratch it all, then Another), the rest white; the card hugs the ticket sideways */
#screenCard.lt-cardw { border-radius: 24px; animation: ltIn .18s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes ltIn { from { opacity: 0; transform: translateY(10px) scale(.95); } }
#screenCard.lt-cardw .menu .btn { min-height: 44px; display: inline-flex; align-items: center; gap: 6px; }
#screenCard.lt-cardw .menu .btn .ic { width: 22px; height: 22px; }
@media (max-height: 460px) { #screenCard.lt-cardw { width: auto; max-width: min(640px, 100%); } }
@media (prefers-reduced-motion: reduce) { #screenCard.lt-cardw { animation: none; } }
`);

const W = 560, HH = 360, BRUSH = 30, NX = 4, NY = 3;
const FLAKES = 90;
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");

/** The card on screen: { t (the ticket), G, card (the print), rects[], seen (per rect: samples cleared, flat), done[],
 *  print / silver / fx canvases + 2D contexts, cx, cy (the coin), down, last, sound/rumble timers, sweep, finished } */
export const SC = { cur: null };
const flakes = Array.from({ length: FLAKES }, () => ({ x: 0, y: 0, vx: 0, vy: 0, life: 0, s: 1, c: 0 }));
let flakeNext = 0, flakesAlive = 0;
const GREYS = ["#CFD8DC", "#B0BEC5", "#ECEFF1", "#90A4AE", "#E0E0E0"];

/** Where the spots are on the card (logical px). */
function rectsFor(G) {
    const out = [], top = 66, pad = 14;
    if (G.kind === "lucky") {
        const lw = 92, lh = 66, gap = 18, x0 = (W - (lw * 2 + gap)) / 2;
        for (let i = 0; i < G.lucky; i++) out.push({ x: x0 + i * (lw + gap), y: top + 16, w: lw, h: lh, lucky: true, i });
        const cols = 4, rows = 2, y0 = top + 16 + lh + 30, cw = (W - pad * 2 - (cols - 1) * 10) / cols, ch = (HH - y0 - pad - (rows - 1) * 8) / rows;
        for (let i = 0; i < G.cells; i++) out.push({ x: pad + (i % cols) * (cw + 10), y: y0 + Math.floor(i / cols) * (ch + 8), w: cw, h: ch, lucky: false, i });
        return out;
    }
    const cols = 3, rows = Math.ceil(G.cells / cols), cw = (W - pad * 2 - (cols - 1) * 12) / cols, ch = (HH - top - pad - (rows - 1) * 10) / rows;
    for (let i = 0; i < G.cells; i++) out.push({ x: pad + (i % cols) * (cw + 12), y: top + Math.floor(i / cols) * (ch + 10), w: cw, h: ch, lucky: false, i });
    return out;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const FONT = "Fredoka, Arial, sans-serif";

/** The print: the card's colours, its title + rule, every spot's symbol + prize; `rings` once it's revealed. */
function drawPrint(c, rings = false) {
    const g = c.pg, G = c.G, card = c.card;
    g.clearRect(0, 0, W, HH);
    g.fillStyle = G.color; g.fillRect(0, 0, W, HH);
    // (a sunburst behind it all: cheap stripes)
    g.save(); g.translate(W / 2, HH * 0.55); g.fillStyle = "rgba(255,255,255,.07)";
    for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(600, -60); g.lineTo(600, 60); g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `800 30px ${FONT}`; g.fillText(`${G.emoji} ${G.name.toUpperCase()}`, W / 2, 24);
    g.font = `600 15px ${FONT}`; g.fillStyle = "rgba(255,255,255,.9)"; g.fillText(G.rule, W / 2, 50);
    if (G.kind === "lucky") {
        g.font = `800 12px ${FONT}`; g.fillStyle = "#FFF59D";
        g.fillText("LUCKY SPOTS", W / 2, c.rects[0].y - 8);
        g.fillText("YOUR SPOTS", W / 2, c.rects[G.lucky].y - 10);
    }
    for (const R of c.rects) {
        const cell = R.lucky ? { top: card.lucky[R.i], sub: null } : card.cells[R.i];
        g.fillStyle = R.lucky ? "#FFF59D" : G.ink; rr(g, R.x, R.y, R.w, R.h, 10); g.fill();
        g.fillStyle = "#3E2723";
        const num = typeof cell.top === "number";
        if (G.kind === "match3") {
            g.font = `800 ${Math.min(34, R.h * 0.42)}px ${FONT}`; g.fillText(fmt(cell.sub), R.x + R.w / 2, R.y + R.h * 0.45);
            g.font = `700 11px ${FONT}`; g.fillText("COINS", R.x + R.w / 2, R.y + R.h * 0.78);
        } else {
            g.font = num ? `800 ${Math.min(32, R.h * 0.42)}px ${FONT}` : `${Math.min(36, R.h * 0.44)}px ${FONT}`;
            g.fillText(String(cell.top), R.x + R.w / 2, R.y + (cell.sub == null ? R.h / 2 : R.h * 0.4));
            if (cell.sub != null) { g.font = `800 13px ${FONT}`; g.fillText(`${fmt(cell.sub)} 🪙`, R.x + R.w / 2, R.y + R.h * 0.8); }
        }
        if (rings && (cell.hit || (R.lucky && c.t.win > 0 && card.cells.some(x => x.hit && x.top === cell.top)))) {
            g.strokeStyle = "#FF1744"; g.lineWidth = 4; rr(g, R.x + 3, R.y + 3, R.w - 6, R.h - 6, 9); g.stroke();
        }
    }
    if (rings) {
        const win = c.t.win;
        g.save(); g.translate(W - 92, HH - 46); g.rotate(-0.18);
        g.strokeStyle = win > 0 ? "rgba(46,125,50,.85)" : "rgba(120,120,120,.7)"; g.lineWidth = 4; rr(g, -78, -22, 156, 44, 8); g.stroke();
        g.fillStyle = g.strokeStyle; g.font = `800 ${win > 0 ? 20 : 17}px ${FONT}`;
        g.fillText(win > 0 ? `WINNER ${fmt(win)}` : "NOT A WINNER", 0, 1);
        g.restore();
    }
}
/** The silver: each spot covered, speckled, with a faint SCRATCH. */
function drawSilver(c) {
    const g = c.sg;
    g.clearRect(0, 0, W, HH);
    g.globalCompositeOperation = "source-over";
    for (const R of c.rects) {
        const gr = g.createLinearGradient(R.x, R.y, R.x + R.w, R.y + R.h);
        gr.addColorStop(0, "#D7DDE1"); gr.addColorStop(0.45, "#F5F7F8"); gr.addColorStop(0.55, "#B9C3C9"); gr.addColorStop(1, "#E3E8EB");
        g.fillStyle = gr; rr(g, R.x - 2, R.y - 2, R.w + 4, R.h + 4, 11); g.fill();
        g.fillStyle = "rgba(96,125,139,.28)";
        for (let k = 0; k < 40; k++) g.fillRect(R.x + Math.random() * R.w, R.y + Math.random() * R.h, 2, 2);
        g.fillStyle = "rgba(84,110,122,.45)"; g.font = `800 ${Math.min(15, R.w * 0.14)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(R.lucky ? "LUCKY" : "SCRATCH", R.x + R.w / 2, R.y + R.h / 2);
    }
}

// ── scratching ──
function spawnFlakes(x, y, n) {
    for (let i = 0; i < n; i++) {
        const f = flakes[flakeNext]; flakeNext = (flakeNext + 1) % FLAKES;
        if (f.life <= 0) flakesAlive++;
        f.x = x + (Math.random() - 0.5) * 16; f.y = y + (Math.random() - 0.5) * 10;
        f.vx = (Math.random() - 0.5) * 160; f.vy = -40 - Math.random() * 90;
        f.life = 0.5 + Math.random() * 0.5; f.s = 2 + Math.random() * 3; f.c = (Math.random() * GREYS.length) | 0;
    }
}
function tickFlakes(c, dt) {
    if (!flakesAlive) return;
    const g = c.fg;
    g.clearRect(0, 0, W, HH);
    flakesAlive = 0;
    for (const f of flakes) {
        if (f.life <= 0) continue;
        f.life -= dt; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.life <= 0 || f.y > HH + 8) { f.life = 0; continue; }
        flakesAlive++;
        g.fillStyle = GREYS[f.c]; g.globalAlpha = Math.min(1, f.life * 2.5);
        g.fillRect(f.x, f.y, f.s, f.s * 0.7);
    }
    g.globalAlpha = 1;
    if (!flakesAlive) g.clearRect(0, 0, W, HH);
}
/** The silver off along a stroke a → b (logical px); the spots' sample grids follow. */
function scratchSeg(c, ax, ay, bx, by) {
    if (c.finished) return;
    const g = c.sg;
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = BRUSH;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx + 0.01, by); g.stroke();
    // (a ragged edge: a few nicks round the coin)
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(bx + (Math.random() - 0.5) * BRUSH, by + (Math.random() - 0.5) * BRUSH, 3 + Math.random() * 5, 0, 6.283); g.fill(); }
    g.globalCompositeOperation = "source-over";
    const r2 = (BRUSH * 0.62) ** 2, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    let onSilver = false;
    for (let ri = 0; ri < c.rects.length; ri++) {
        if (c.done[ri]) continue;
        const R = c.rects[ri];
        if (Math.max(ax, bx) < R.x - BRUSH || Math.min(ax, bx) > R.x + R.w + BRUSH || Math.max(ay, by) < R.y - BRUSH || Math.min(ay, by) > R.y + R.h + BRUSH) continue;
        onSilver = true;
        let n = 0;
        for (let j = 0; j < NX * NY; j++) {
            const o = ri * NX * NY + j;
            if (!c.seen[o]) {
                const px = R.x + R.w * ((j % NX) + 0.5) / NX, py = R.y + R.h * (Math.floor(j / NX) + 0.5) / NY;
                const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)), qx = ax + dx * t - px, qy = ay + dy * t - py;
                if (qx * qx + qy * qy < r2) c.seen[o] = 1;
            }
            n += c.seen[o];
        }
        if (n >= Math.ceil(NX * NY * 0.6)) reveal(c, ri);
    }
    if (onSilver) {
        spawnFlakes(bx, by, 2);
        const now = performance.now();
        if (now - c.sndT > 65) { c.sndT = now; noise(0.06, 0.05, 2600 + Math.random() * 2200); }
        if (input.device !== "keyboard" && now - c.rumT > 90) { c.rumT = now; rumble(0.04, 0.22, 45); }
    }
}
/** A spot is (mostly) clear: the rest of its silver drops off. */
function reveal(c, ri) {
    if (c.done[ri]) return;
    c.done[ri] = 1;
    const R = c.rects[ri], g = c.sg;
    g.clearRect(R.x - 3, R.y - 3, R.w + 6, R.h + 6);
    spawnFlakes(R.x + R.w / 2, R.y + R.h / 2, 8);
    tone(880 + ri * 30, 0.05, "triangle", 0.05);
    if (c.done.every(Boolean)) finish(c);
}
function finish(c) {
    if (c.finished) return;
    c.finished = true;
    drawPrint(c, true);
    c.sg.clearRect(0, 0, W, HH);
    const st = settle(c.t);
    c.result = st;
    const msg = c.el.msg;
    if (st === "paid") { msg.textContent = pick(LINES.win(fmt(c.t.win))); msg.className = "lt-msg win"; sfxCoin(3); rumble(0.3, 0.5, 160, true); }
    else if (st === "big") { msg.textContent = LINES.big(fmt(c.t.win)); msg.className = "lt-msg big"; [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.12, "square", 0.07, 0, i * 0.1)); rumble(0.6, 0.8, 300, true); }
    else { msg.textContent = pick(LINES.lose); msg.className = "lt-msg"; tone(330, 0.2, "triangle", 0.06, 240); }
    if (c.onFinish) c.onFinish(c);
}

function localXY(c, e) {
    const b = c.el.silver.getBoundingClientRect();
    return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * HH];
}
function bindPointer(c) {
    const s = c.el.silver;
    s.addEventListener("pointerdown", e => { e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (err) { /* */ } c.pdown = true; const [x, y] = localXY(c, e); c.plast = [x, y]; scratchSeg(c, x, y, x, y); });
    s.addEventListener("pointermove", e => { if (!c.pdown) return; e.preventDefault(); const [x, y] = localXY(c, e); scratchSeg(c, c.plast[0], c.plast[1], x, y); c.plast = [x, y]; });
    const up = () => { c.pdown = false; };
    s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up); s.addEventListener("lostpointercapture", up);
}
function hintText() {
    if (input.device === "touch") return "Drag your finger over the silver to scratch";
    if (input.device === "gamepad") return `Hold ${glyph("confirm")} and move the stick to scratch · ${glyph("footMove")} scratches it all`;
    return `Drag the mouse — or hold ${glyph("jump")} + arrows — to scratch · ${glyph("footMove")} scratches it all`;
}

/**
 * Show ticket `t` (a scratch-off) on the card. Returns the card state; tick it with updateScratch(dt, P) every frame
 * while it's up — once it returns false, c.closed says how it was closed: "done" · "back" (‹ the machine) · "again".
 */
export function openScratch(t) {
    const G = GAMES[t.g];
    const html = `<div class="lt-sc" style="--lt-c:${G.color}"><div class="lt-wrap"><canvas class="lt-print" width="${W}" height="${HH}"></canvas><canvas class="lt-silver" width="${W}" height="${HH}"></canvas><canvas class="lt-fx" width="${W}" height="${HH}" style="pointer-events:none"></canvas><div class="lt-coin">¢</div></div>
<div class="lt-msg"></div><div class="lt-hint"></div></div>`;
    const c = { t, G, card: layout(G, t.win, t.seed), rects: rectsFor(G), done: null, seen: null, cx: W / 2, cy: HH * 0.6, sndT: 0, rumT: 0, pdown: false, plast: null,
        down: false, last: null, sweep: -1, sweepT: 0, finished: false, result: null, closed: false, onFinish: null, el: {} };
    c.done = new Uint8Array(c.rects.length); c.seen = new Uint8Array(c.rects.length * NX * NY);
    const card = H.showScreen(html, [
        { label: `${icon("coin")}<span class="ic-vh">🪙 </span>Scratch it all`, cls: "primary", id: "ltAll", action: () => scratchAll(c) },
        { label: `🎟️ Another · ${G.price}`, cls: "primary", id: "ltAgain", action: () => { c.closed = "again"; } },
        { label: "‹ The machine", cls: "alt", id: "ltBack", action: () => { c.closed = "back"; } },
        { label: `Done ${glyph("back")}`, cls: "alt", id: "ltDone", action: () => { c.closed = "done"; } },
    ], { onBack: () => { c.closed = "done"; }, cls: "lt-cardw icons", focus: "ltAll" });
    c.el = { msg: card.querySelector(".lt-msg"), hint: card.querySelector(".lt-hint"), coin: card.querySelector(".lt-coin"), silver: card.querySelector(".lt-silver"),
        all: card.querySelector("#ltAll"), again: card.querySelector("#ltAgain"), back: card.querySelector("#ltBack"), done: card.querySelector("#ltDone") };
    c.pg = card.querySelector(".lt-print").getContext("2d");
    c.sg = c.el.silver.getContext("2d");
    c.fg = card.querySelector(".lt-fx").getContext("2d");
    drawPrint(c); drawSilver(c);
    c.el.hint.innerHTML = hintText();
    bindPointer(c);
    c.onFinish = () => buttons(c);
    buttons(c);
    for (const f of flakes) f.life = 0;
    flakesAlive = 0;
    if (t.st !== "new") { c.done.fill(1); finish(c); }
    SC.cur = c;
    return c;
}
function buttons(c) {
    const f = c.finished;
    c.el.all.style.display = f ? "none" : "";
    c.el.again.style.display = f ? "" : "none";
    c.el.back.style.display = f ? "" : "none";
    c.el.done.innerHTML = f ? `Done ${glyph("back")}` : `Keep it for later ${glyph("back")}`;
    if (f) { c.el.hint.textContent = ""; H.setFocus(c.el.again.style.display !== "none" ? "ltAgain" : "ltDone"); }
}
/** Every spot left comes off, one after another (the button / □ / C). */
export function scratchAll(c = SC.cur) { if (c && !c.finished && c.sweep < 0) { c.sweep = 0; c.sweepT = 0; } }

/** Every frame while the card is up. → false once it's closed (c.closed says how: "done" | "back" | "again"). */
export function updateScratch(dt, P) {
    const c = SC.cur;
    if (!c) return false;
    if (!H.screenOpen() || !H.screenCard().querySelector(".lt-sc")) { if (!c.closed) c.closed = "done"; }
    if (c.closed) { SC.cur = null; return false; }
    tickFlakes(c, dt);
    if (c.sweep >= 0 && !c.finished) {
        c.sweepT -= dt;
        if (c.sweepT <= 0) {
            c.sweepT = 0.11;
            const ri = c.done.indexOf(0);
            if (ri >= 0) { const R = c.rects[ri]; scratchSeg(c, R.x + 8, R.y + R.h * 0.3, R.x + R.w - 8, R.y + R.h * 0.7); reveal(c, ri); }
        }
        return true;
    }
    if (!c.finished) {
        // the coin (controller / keys): move it, hold to scratch
        const pad = input.device !== "touch";
        c.el.coin.classList.toggle("on", pad);
        const held = input.interactHeld || input.jumpHeld || input.handbrake;
        if (pad) {
            const mx = input.moveX, my = input.moveY, sp = held ? 330 : 420;
            if (mx || my) { c.cx = Math.max(6, Math.min(W - 6, c.cx + mx * sp * dt)); c.cy = Math.max(6, Math.min(HH - 6, c.cy + my * sp * dt)); }
            c.el.coin.style.left = (c.cx / W * 100).toFixed(2) + "%";
            c.el.coin.style.top = (c.cy / HH * 100).toFixed(2) + "%";
            c.el.coin.classList.toggle("down", held);
            if (held) {
                // (holding still still scratches: the coin wiggles under her thumb)
                const wx = c.cx + (mx || my ? 0 : Math.sin(performance.now() / 45) * 9), wy = c.cy + (mx || my ? 0 : Math.cos(performance.now() / 61) * 5);
                if (c.last) scratchSeg(c, c.last[0], c.last[1], wx, wy); else scratchSeg(c, wx, wy, wx, wy);
                if (!c.last) c.last = [0, 0];
                c.last[0] = wx; c.last[1] = wy;
            } else c.last = null;
        }
        if (P && (P.roll || P.camera)) scratchAll(c);
        if (P && P.back) { c.closed = "done"; SC.cur = null; return false; }
        return true;
    }
    c.el.coin.classList.remove("on");
    if (P) H.menuInput(P);
    if (c.closed) { SC.cur = null; return false; }
    return true;
}
export const scratchDebug = { SC, W, HH, rectsFor, scratchSeg: (x0, y0, x1, y1) => SC.cur && scratchSeg(SC.cur, x0, y0, x1, y1), scratchAll, flakes };
