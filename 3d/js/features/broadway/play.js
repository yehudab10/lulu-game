// features/broadway/play.js — 🎹 THE GAME OF BEING ON: three things to press (◄ arms · ✋ turn · ► legs), one clock. Steps slide into the ring on the beat; a line has
// three ways to say it and one is hers; a long note is kept up by hand (◄ ► ◄ ►); and when something falls off she has five seconds to have meant it.
// It knows nothing about stages: a list of moments (career.js / parts.js / street.js), a clock, and what to call back.
import { ctx, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { TUNE } from "./career.js";

css("broadwayplay", `
#bwPlay { position: fixed; inset: 0; z-index: 7; pointer-events: none; opacity: 0; transition: opacity .25s; } #bwPlay.on { opacity: 1; }
#bwTrack { position: absolute; left: calc(max(12px, env(safe-area-inset-left)) + 4px); bottom: max(12px, env(safe-area-inset-bottom)); width: calc(100vw - 236px - env(safe-area-inset-left) - env(safe-area-inset-right)); height: 66px; max-width: 760px; display: block; }
#bwKeys { position: absolute; right: calc(max(12px, env(safe-area-inset-right)) + 4px); bottom: max(12px, env(safe-area-inset-bottom)); display: flex; gap: 8px; }
#bwKeys button { width: 60px; height: 60px; border-radius: 50%; border: 3px solid #2B1B2E; padding: 0; display: grid; place-items: center; box-shadow: 0 4px 0 #2B1B2E; cursor: pointer; transition: transform .08s; position: relative; } #bwPlay.on #bwKeys button { pointer-events: auto; touch-action: none; }
#bwKeys button.down { transform: translateY(4px) scale(.94); box-shadow: 0 0 0 #2B1B2E; } #bwKeys svg { width: 64%; height: 64%; } #bwKeys i { position: absolute; top: -10px; font: 700 13px/1 var(--font); font-style: normal; color: #fff; background: #2B1B2E; border-radius: 9px; padding: 3px 7px; } #bwKeys button.beg { animation: bwCall .3s infinite alternate; }
#bwPick { position: absolute; left: 50%; bottom: calc(max(12px, env(safe-area-inset-bottom)) + 4px); transform: translate(-50%, 12px); width: min(780px, calc(100vw - 28px)); display: none; background: rgba(24, 10, 22, .9); border-radius: 20px; padding: 9px 12px 12px; box-sizing: border-box; color: #FFF8E9; }
#bwPlay.pick #bwPick { display: block; transform: translate(-50%, 0); } #bwPlay.pick #bwTrack, #bwPlay.pick #bwKeys { visibility: hidden; }
#bwPick p { margin: 0 0 8px; text-align: center; font: 700 18px/1.2 var(--font); text-wrap: balance; } #bwPick .t { height: 5px; border-radius: 3px; background: rgba(255,255,255,.18); margin: 0 6px 9px; overflow: hidden; } #bwPick .t b { display: block; height: 100%; background: #FFD54F; border-radius: 3px; transform-origin: left; }
#bwPick .o { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; } #bwPick button { font: 600 16px/1.2 var(--font); color: #2B1B2E; background: #FFF3DC; border: 3px solid #2B1B2E; border-radius: 14px; padding: 9px 8px; min-height: 56px; cursor: pointer; pointer-events: auto; text-wrap: balance; }
#bwPick button small { display: inline-block; margin-right: 6px; opacity: .6; } #bwPick button.good { background: #69F0AE; } #bwPick button.bad { background: #FF8A80; }
#bwCheer { position: absolute; left: 50%; top: 21%; transform: translate(-50%, 0) rotate(-3deg); font: 700 40px/1 var(--font); color: #FFE082; -webkit-text-stroke: 7px #2B1B2E; paint-order: stroke fill; white-space: nowrap; opacity: 0; }
#bwCheer.go { animation: bwCheer .9s ease-out; } @keyframes bwCheer { 0% { opacity: 0; scale: .5; } 18% { opacity: 1; scale: 1.12; } 70% { opacity: 1; scale: 1; } 100% { opacity: 0; translate: 0 -18px; } }
body.bw-play { --bw-up: 78px; } body.bw-play.bw-pick { --bw-up: 148px; } body.bw-play #hud .int-chip, body.bw-play #stickZone, body.bw-play .touch-hand { opacity: 0 !important; pointer-events: none !important; } body.bw-play #hud .hud-top { opacity: .28; }
@media (orientation: portrait) { #bwTrack { width: calc(100vw - 24px); left: 12px; bottom: calc(max(14px, env(safe-area-inset-bottom)) + 92px); } #bwKeys { right: 50%; transform: translateX(50%); gap: 22px; } #bwKeys button { width: 76px; height: 76px; } #bwPick .o { grid-template-columns: 1fr; } #bwPick button { min-height: 50px; } body.bw-play { --bw-up: 172px; } body.bw-play.bw-pick { --bw-up: 268px; } #bwCheer { font-size: 32px; } }
/* (on the corner outside: ROLL and JUMP stayed under the three steps, and STOP lay under the track) */
body.bw-play #tRoll, body.bw-play #tJump { display: none !important; } body.bw-play #tx_bwStop { position: fixed; left: auto; top: auto; right: calc(max(12px, env(safe-area-inset-right)) + 4px); bottom: calc(max(12px, env(safe-area-inset-bottom)) + 74px); }
@media (orientation: portrait) { body.bw-play #tx_bwStop { bottom: calc(max(14px, env(safe-area-inset-bottom)) + 168px); } }
/* (upright her jokes and her lines lay on WALK OFF) */ @media (orientation: portrait) { body.bw-play #tx_intUp { position: fixed; left: auto; bottom: auto; right: max(12px, env(safe-area-inset-right)); top: calc(max(12px, env(safe-area-inset-top)) + 68px); } }
body.tv #bwTrack { height: 96px; } body.tv #bwKeys button { width: 84px; height: 84px; } body.tv #bwPick p { font-size: 28px; } body.tv #bwPick button { font-size: 25px; min-height: 84px; } body.tv #bwCheer { font-size: 64px; } body.tv.bw-play { --bw-up: 112px; } body.tv.bw-play.bw-pick { --bw-up: 210px; }
`);
const svg = s => `<svg viewBox="0 0 40 40" fill="none" stroke="#2B1B2E" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const HEAD = `<circle cx="20" cy="8" r="4.500" fill="#fff"/>`;
/** arms up · a turn · a kick: the same three pictures on the buttons and on the discs. */
export const PIC = [svg(HEAD + `<path d="M20 14v12M20 26l-5 10M20 26l5 10M20 17 8 7M20 17 32 7"/>`), svg(`<path d="M32 20a12 12 0 1 1-4-9"/><path d="M29 3v9h-9"/>`), svg(HEAD + `<path d="M20 14v12M20 26l-3 11M20 26l15-7M20 17l-9 6M20 17l9-3"/>`)];
export const INK = ["#FF80AB", "#FFD54F", "#4DD0E1"];
const img = PIC.map(s => { const i = new Image(); i.src = "data:image/svg+xml," + encodeURIComponent(s.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" `)); return i; });
const el = (t, id, p) => { const e = document.createElement(t); if (id) e.id = id; p.appendChild(e); return e; };
const root = el("div", "bwPlay", document.body), cv = el("canvas", "bwTrack", root), keys = el("div", "bwKeys", root), pickBox = el("div", "bwPick", root), cheerEl = el("div", "bwCheer", root), g = cv.getContext("2d");
let queue = [];
const KEY = PIC.map((s, i) => { const b = el("button", "", keys); b.style.background = INK[i]; b.innerHTML = s + "<i></i>"; b.setAttribute("aria-label", ["Arms", "Turn", "Kick"][i]); b.dataset.lane = i; b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(i); }); return b; });
const GL = () => (input.device === "touch" ? ["", "", ""] : ["◄", glyph("interact"), "►"]);
export const debugPress = i => queue.push(i);
export const auto = { on: false, miss: 0, speed: 1 };          // tests: it plays by itself (miss = one in so many goes wrong), the short version `speed` times as fast

/** o: { moments, now() → t, mood, house (big | dry | sweet), on(kind, moment, ok) } */
export class Play {
    constructor(o) { this.o = o; this.L = o.moments.map(m => Object.assign({}, m)); this.mood = o.mood != null ? o.mood : 0.5; this.got = 0; this.all = 0; this.streak = 0; this.cur = null; this.oops = 0; this.flash = [0, 0, 0]; this.hooked = false; this.up = 0; this.lastKey = -1; this.t = -1e9; queue = []; root.classList.add("on"); document.body.classList.add("bw-play"); this.glyphs(); }
    glyphs() { const G = GL(), k = G.join("|"); if (k === this.gk) return; this.gk = k; KEY.forEach((b, i) => { b.lastChild.innerHTML = G[i]; b.lastChild.style.display = G[i] ? "" : "none"; }); }
    end() { root.classList.remove("on", "pick"); document.body.classList.remove("bw-play", "bw-pick"); KEY.forEach(b => b.classList.remove("beg")); this.cur = null; }
    get acc() { return this.all ? this.got / this.all : 0.5; }
    feel(d) { this.mood = Math.max(0, Math.min(1, this.mood + d)); if (this.mood <= TUNE.hook && !this.o.noHook) this.hooked = true; }
    cheer(s, c = "#FFE082") { cheerEl.textContent = s; cheerEl.style.color = c; cheerEl.classList.remove("go"); void cheerEl.offsetWidth; cheerEl.classList.add("go"); }
    score(m, ok, w = 1) { m.done = true; m.ok = ok; this.all += w; if (ok) this.got += w * (ok === true ? 1 : ok); this.o.on(m.k, m, ok); }
    /** What was pressed this frame: 0 1 2. */
    static read(P) { const q = queue; queue = []; if (P.navLeft || P.left) q.push(0); if (P.interact || P.confirm) q.push(1); if (P.navRight || P.right) q.push(2); return q; }
    update(dt, P) {
        const t = this.o.now(), q = Play.read(P); this.glyphs(); if (this.oops > 0) this.oops -= dt; for (let i = 0; i < 3; i++) if (this.flash[i] > 0) this.flash[i] -= dt; for (const k of q) { this.flash[k] = 0.16; KEY[k].classList.add("down"); setTimeout(() => KEY[k].classList.remove("down"), 110); }
        if (t < this.t - 0.5 || t > this.t + 3) for (const m of this.L) if (!m.done && m.t < t - 0.4) m.done = m.skipped = true;      // (the short version jumped over it)
        this.t = t;
        // a line, a disaster, a long note
        const c = this.cur || this.L.find(m => m.k !== "note" && !m.done && t >= m.t0 && t < m.t); if (c && c !== this.cur) this.open(c);
        if (this.cur) { if (c.k === "hold") this.hold(c, dt, q, t); else { if (auto.on && t > c.t0 + 1) q.push(this.best(c)); if (q.length) this.answer(c, q[0]); else if (t >= c.t) this.answer(c, -1); else this.bar.style.transform = `scaleX(${(c.t - t) / (c.t - c.t0)})`; } if (this.cur) { this.draw(t); return; } q.length = 0; }
        // the steps
        const N = this.L.filter(m => m.k === "note" && !m.done && m.t < t + 0.5); if (auto.on && N[0] && t >= N[0].t - 0.02) { this.k = (this.k || 0) + 1; if (!(auto.miss && this.k % auto.miss === 0)) q.push(N[0].lane); }
        for (const k of q) { const m = N.find(n => !n.done && Math.abs(n.t - t) < 0.36); if (!m) { this.feel(-0.006); continue; } const d = Math.abs(m.t - t); if (m.lane !== k) { this.miss(m); continue; } this.streak++; this.score(m, d < 0.15 ? true : 0.7); m.hit = t; this.feel(d < 0.15 ? 0.018 : 0.01); if (this.streak % 12 === 0) this.cheer(["They're CLAPPING!", "Again! AGAIN!", "Look at her GO!"][(this.streak / 12 - 1) % 3]); }
        for (const m of N) if (!m.done && t > m.t + 0.36) this.miss(m);
        this.draw(t);
    }
    miss(m) { this.streak = 0; this.score(m, false); m.lost = this.t; this.oops = 0.75; this.feel(-0.034); }
    best(c) { return c.k === "line" ? c.ok : Math.max(0, c.style.indexOf(this.o.house)); }
    open(c) {
        this.cur = c; if (c.k === "hold") { this.up = 0.75; this.lastKey = -1; KEY[0].classList.add("beg"); KEY[2].classList.add("beg"); this.cheer("HOLD IT!"); return; }
        root.classList.add("pick"); document.body.classList.add("bw-pick"); pickBox.textContent = ""; const p = el("p", "", pickBox), T = el("div", "", pickBox), o = el("div", "", pickBox), G = GL(); T.className = "t"; this.bar = el("b", "", T); o.className = "o"; p.textContent = c.k === "line" ? "Your line! What is it?" : c.text;
        this.btn = c.opts.map((s, i) => { const b = el("button", "", o); if (G[i]) { const k = el("small", "", b); k.innerHTML = G[i]; } b.appendChild(document.createTextNode(s)); b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(i); }); return b; }); this.o.on("ask", c, null);
    }
    shut() { this.cur = null; root.classList.remove("pick"); document.body.classList.remove("bw-pick"); }
    answer(c, i) { c.pick = i; const ok = c.k === "line" ? i === c.ok : i >= 0 && c.style[i] === this.o.house; this.score(c, c.k === "line" ? ok : ok ? true : i < 0 ? false : 0.4, 3); this.feel(ok ? 0.13 : i < 0 ? -0.16 : c.k === "line" ? -0.1 : -0.02); if (!ok) this.oops = 0.9; this.shut(); }
    hold(c, dt, q, t) {
        if (auto.on && (this.aT = (this.aT || 0) + dt) > 0.24) { this.aT = 0; q.push(this.lastKey === 0 ? 2 : 0); }
        for (const k of q) if (k !== 1 && k !== this.lastKey) { this.lastKey = k; this.up = Math.min(1, this.up + 0.17); } this.up = Math.max(0, this.up - dt * 0.5); c.low = (c.low || 0) + (this.up < 0.25 ? dt : 0);
        if (t >= c.t || this.up <= 0) { const ok = this.up > 0 && c.low < 0.9; KEY[0].classList.remove("beg"); KEY[2].classList.remove("beg"); this.score(c, ok, 4); this.feel(ok ? 0.16 : -0.09); this.cur = null; if (ok) this.cheer("BRAVA!"); else this.oops = 1; }
    }
    /** The track: the ring on the left, what's coming from the right, the house's mood along the top. */
    draw(t) {
        const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const top = 15, H = h - top, y = top + H / 2, r = H / 2 - 4, x0 = r + 8, sp = (w - x0) / 2.6;
        g.fillStyle = "rgba(24,10,22,.78)"; g.beginPath(); g.roundRect(0, top, w, H, H / 2); g.fill();
        // the house
        const m = this.mood, mc = m > 0.66 ? "#69F0AE" : m > 0.3 ? "#FFD54F" : "#FF6E6E"; g.fillStyle = "rgba(24,10,22,.78)"; g.beginPath(); g.roundRect(0, 0, w, 10, 5); g.fill(); g.fillStyle = mc; g.beginPath(); g.roundRect(2, 2, Math.max(6, (w - 4) * m), 6, 3); g.fill(); g.font = "17px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(m > 0.82 ? "🤩" : m > 0.6 ? "😄" : m > 0.38 ? "🙂" : m > 0.18 ? "😐" : "😴", Math.min(w - 11, Math.max(11, (w - 4) * m)), 7);
        if (this.cur && this.cur.k === "hold") { const u = this.up; g.fillStyle = u < 0.25 ? "#FF6E6E" : "#FFD54F"; g.beginPath(); g.moveTo(x0, y); for (let x = x0; x <= w - 16; x += 6) g.lineTo(x, y - (u * 2 - 1) * (H / 2 - 9) - Math.sin(x * 0.09 + t * 22) * 4 * u); g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); g.fillStyle = "#fff"; g.font = "700 15px Fredoka, Arial"; g.textAlign = "left"; g.fillText("◄ ► ◄ ►  keep it up!", 16, top + 11); return; }
        g.lineWidth = 4; g.strokeStyle = "#fff"; g.beginPath(); g.arc(x0, y, r + 1, 0, 7); g.stroke(); const f = this.flash.findIndex(v => v > 0); if (f >= 0) { g.globalAlpha = 0.5; g.fillStyle = INK[f]; g.beginPath(); g.arc(x0, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
        for (const n of this.L) { if (n.k !== "note") { if (!n.done && n.t0 > t && n.t0 < t + 2.6) { const x = x0 + (n.t0 - t) * sp; g.fillStyle = n.k === "wrong" ? "#FF8A65" : "#B39DDB"; g.beginPath(); g.roundRect(x, top + 5, 12, H - 10, 6); g.fill(); } continue; } if (n.skipped || n.t > t + 2.7 || n.t < t - 0.7) continue; const u = n.t - t; let x = x0 + u * sp, yy = y, a = 1, s = 1; if (n.hit) { const k = (t - n.hit) / 0.3; if (k > 1) continue; x = x0; a = 1 - k; s = 1 + k * 0.7; } else if (n.done) { const k = (t - n.lost) / 0.5; if (k > 1 || !(k >= 0)) continue; a = 1 - k; yy += k * 22; } g.globalAlpha = a; g.fillStyle = n.done && !n.hit ? "#8D8D95" : INK[n.lane]; g.strokeStyle = "#2B1B2E"; g.lineWidth = 3; g.beginPath(); g.arc(x, yy, r * 0.9 * s, 0, 7); g.fill(); g.stroke(); const z = r * 1.2 * s; if (img[n.lane].complete) g.drawImage(img[n.lane], x - z / 2, yy - z / 2, z, z); g.globalAlpha = 1; }
    }
}
export const shown = () => root.classList.contains("on");
void ctx;
