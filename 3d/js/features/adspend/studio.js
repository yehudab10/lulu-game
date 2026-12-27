// features/adspend/studio.js — 🎨 HER AD: a screen that shows it moving, and a few picks under it (picture · name · line · colours), then which wall. Nothing typed;
// every combination reads. Over the paused game (hud.js › showScreen: fingers, pad and keys). Also: this week's board, the page in 📱.
import { ctx, css, emit, on } from "../../core/ctx.js";
import { resume } from "../../core/screens.js";
import { ui } from "../../core/uisfx.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { wallet } from "../../core/save.js";
import { ART, face } from "../timessq/art.js";
import { FIRST, SECOND, PICS, LINES, PALS, TIERS, CROOK, COMPANIES, DAY, L } from "./data.js";
import * as R from "./rules.js";
import * as AD from "./index.js";
import { showOff } from "./mordy.js";

css("adspend", `
.card.ad-card { width: min(600px, 100%); max-height: 96vh; padding: 14px; overflow: auto; text-align: left; color: #FFF6E9; background: linear-gradient(170deg, #2A1038, #150A22 70%); border: 3px solid #FFD54F; }
.ad { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
.ad h3 { margin: 0; font-size: 19px; color: #FFE082; }
.ad p { margin: 0; font-size: 14.5px; line-height: 1.35; color: #EBDDF7; }
.ad-wall { position: relative; border-radius: 10px; padding: 7px; background: #0B0612; box-shadow: 0 0 0 2px #4A2C63, 0 0 34px var(--glow, rgba(255,120,60,.45)); }
.ad-wall canvas { display: block; width: 100%; height: auto; border-radius: 5px; }
.ad-row { display: grid; grid-template-columns: 44px 1fr 44px; gap: 6px; align-items: stretch; }
.ad-row .ad-v { display: grid; place-items: center; text-align: center; min-height: 44px; padding: 2px 8px; border-radius: 12px; background: rgba(255,255,255,.1); font-weight: 800; font-size: 15px; letter-spacing: .02em; color: #fff; }
.ad-row .ad-v small { display: block; font-weight: 600; font-size: 12px; color: #CDB8DE; letter-spacing: 0; }
.ad-row .ad-v.bad small { color: #FF8A80; }
.ad-card .ad-b { font: inherit; font-weight: 800; border: 0; cursor: pointer; color: #2A1038; background: #FFD54F; border-radius: 12px; min-height: 44px; display: grid; place-items: center; box-shadow: 0 3px 0 rgba(0,0,0,.35); transition: transform .1s; }
.ad-card .ad-b:active { transform: scale(.94); }
.ad-card .ad-b.focus, .ad-card .ad-s.focus, .ad-card .ad-t.focus { outline: 3px solid #fff; outline-offset: 2px; }
.ad-sw { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; }
.ad-card .ad-s { width: 100%; height: 42px; border: 0; border-radius: 11px; cursor: pointer; padding: 0; position: relative; box-shadow: inset 0 0 0 2px rgba(255,255,255,.25); }
.ad-card .ad-s.on { box-shadow: inset 0 0 0 3px #fff, 0 0 12px rgba(255,255,255,.45); }
.ad-go { display: grid; grid-template-columns: 1fr 2fr; gap: 8px; }
.ad-go .btn { margin: 0; min-height: 48px; }
.ad-ts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.ad-card .ad-t { font: inherit; color: #fff; border: 0; cursor: pointer; border-radius: 14px; background: rgba(255,255,255,.1); padding: 10px 6px; display: grid; justify-items: center; align-content: end; gap: 6px; text-align: center; }
.ad-card .ad-t.on { background: rgba(255,213,79,.24); box-shadow: inset 0 0 0 3px #FFD54F; }
.ad-t canvas { max-width: 100%; height: auto; border-radius: 4px; box-shadow: 0 0 14px rgba(255,255,255,.25); }
.ad-t b { font-size: 14.5px; line-height: 1.15; } .ad-t span { display: inline-flex; gap: 4px; align-items: center; font-weight: 800; color: #FFE082; }
.ad-card .ad-env { font: inherit; font-size: 14px; font-weight: 700; color: #FFCDD2; background: none; border: 2px dashed rgba(255,138,128,.6); border-radius: 12px; min-height: 44px; padding: 6px 12px; cursor: pointer; }
.ad-card .ad-env.on { color: #fff; border-style: solid; background: rgba(229,57,53,.28); } .ad-card .ad-env.focus { outline: 3px solid #fff; }
.ad-list { display: grid; gap: 5px; }
.ad-li { display: grid; grid-template-columns: 34px 1fr auto; gap: 9px; align-items: center; font-size: 14px; font-weight: 700; color: #fff; }
.ad-li canvas { width: 34px; height: 34px; border-radius: 8px; }
.ad-bar { display: block; height: 8px; border-radius: 6px; background: linear-gradient(90deg, #FFD54F, #FF7043); margin-top: 4px; width: calc(var(--p) * 1%); min-width: 4px; }
.ad-li.off { opacity: .55; } .ad-li.off .ad-bar { background: #78909C; }
.ad-li em { font-style: normal; font-size: 12px; font-weight: 800; padding: 3px 9px; border-radius: 99px; background: rgba(255,255,255,.12); } .ad-li em.hit { background: #2E7D32; } .ad-li em.flop { background: #C62828; } .ad-li em.dark { background: #455A64; }
@media (orientation: landscape) and (max-height: 560px) {
  .card.ad-card { width: min(800px, 96vw); padding: 12px; } .ad.two { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); column-gap: 14px; } .ad.two > .ad-wall { align-self: center; grid-row: 1 / span 6; } .ad.two > .ad-r { grid-column: 2; grid-row: 1 / span 6; display: grid; gap: 7px; align-content: start; }
  .ad-list { grid-template-columns: 1fr 1fr; column-gap: 18px; } .ad-row .ad-v { min-height: 40px; }
}
.ad-r { display: grid; gap: 8px; min-width: 0; grid-template-columns: minmax(0, 1fr); }
.lp-ad { display: grid; gap: 10px; } .lp-ad canvas { width: 100%; height: auto; border-radius: 8px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US"), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const U = { open: false, page: "", d: null, tier: "small", env: false, raf: 0, t0: 0 };

// ── the picture, moving: the shader's grounds drawn small (rays, stripes, dots, rings, a sweep, checks), the ad's face on top ──
const faces = new Map();
function faceCv(ad, kind, w, h) { const k = [ad.id, ad.line, kind, w].join("|"); if (faces.has(k)) return faces.get(k); if (faces.size > 24) faces.clear(); const c = document.createElement("canvas"); c.width = w; c.height = h; face(c.getContext("2d"), ad, kind, w, h); faces.set(k, c); return c; }
export function drawAd(cv, ad, t) {
    const g = cv.getContext("2d"), w = cv.width, h = cv.height, m = Math.min(w, h); g.save(); g.fillStyle = ad.c1; g.fillRect(0, 0, w, h); g.fillStyle = ad.c2;
    if (ad.pat === 0) { g.translate(w / 2, h / 2); g.rotate(t * 0.35); for (let i = 0; i < 9; i++) { g.rotate(Math.PI * 2 / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * 0.18); g.lineTo(w, w * 0.18); g.fill(); } }
    else if (ad.pat === 1) { g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); const s = m * 0.25, o = (t * m * 0.12) % (s * 2); for (let x = -w - s * 2; x < w; x += s * 2) g.fillRect(x + o, -w, s, w * 2); }
    else if (ad.pat === 2) { const s = m / 5, o = (t * 0.25 % 1) * s; for (let x = -s; x < w + s; x += s) for (let y = s / 2; y < h + s; y += s) { g.beginPath(); g.arc(x + o, y, s * (0.2 + 0.1 * Math.sin(t * 1.6 + x / m * 3)), 0, 7); g.fill(); } }
    else if (ad.pat === 3) { const s = m * 0.42, o = (t * m * 0.2) % s; g.lineWidth = s / 2; g.strokeStyle = ad.c2; for (let r = o; r < w; r += s) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } }
    else if (ad.pat === 4) { const k = g.createLinearGradient(0, h, 0, 0); k.addColorStop(0, ad.c1); k.addColorStop(1, ad.c2); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.28)"; const x = ((t * 0.22) % 1.4 - 0.2) * w; g.beginPath(); g.moveTo(x, h); g.lineTo(x + h * 0.4, 0); g.lineTo(x + h * 0.4 + w * 0.14, 0); g.lineTo(x + w * 0.14, h); g.fill(); }
    else { const s = m / 4, o = (t * 0.5 % 2) * s; for (let x = -2 * s, i = 0; x < w + s; x += s, i++) for (let y = -s, j = 0; y < h + s; y += s, j++) if ((i + j) % 2) g.fillRect(x + o, y, s, s); }
    g.restore();
    const c = t % 5.4, words2 = c > 3 && ad.line, f = faceCv(ad, words2 ? "line" : "wide", 768, words2 ? 288 : 384), k = Math.min(w * 0.96 / f.width, h * 0.94 / f.height) * (0.965 + 0.025 * Math.sin(t * (words2 ? 5 : 2.2))), a = words2 ? 0 : 0.03 * Math.sin(t * 1.7);
    g.save(); g.translate(w / 2, h / 2); g.rotate(a); g.scale(k, k); g.drawImage(f, -f.width / 2, -f.height / 2); g.restore();
    const into = c < 0.3 ? 1 - c / 0.3 : c > 3 && c < 3.3 ? 1 - (c - 3) / 0.3 : 0; if (into > 0) { g.fillStyle = `rgba(255,255,255,${into * 0.7})`; g.fillRect(0, 0, w, h); }
    // (the little lamps it is made of)
    g.fillStyle = "rgba(0,0,0,.13)"; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1);
}
function run(card) {
    cancelAnimationFrame(U.raf); const cvs = [...card.querySelectorAll("canvas[data-live]")]; let last = 0;
    const f = ms => { if (!U.open || !card.isConnected || H.screenOpen && !H.screenOpen()) return; U.raf = requestAnimationFrame(f); if (ms - last < 33) return; last = ms; const ad = R.decode(R.encode(U.d)); for (const c of cvs) drawAd(c, ad, (ms - U.t0) / 1000); };
    const ad = U.d && R.decode(R.encode(U.d)); if (ad) for (const c of cvs) drawAd(c, ad, (performance.now() - U.t0) / 1000); U.raf = requestAnimationFrame(f);
}

function start() {
    if (U.open || !AD.live()) return false;
    if (!(ctx.state === "footRun" || ctx.state === "playing") || (H.screenOpen() && !(ctx.phone && ctx.phone.isOpen))) return false;
    if (ctx.phone && ctx.phone.isOpen) ctx.phone.closePhone();
    if (!ctx.paused) { ctx.paused = true; A.sfxHorn(false); A.updateEngine(0, 0, 0, 0, false, false); A.duckMusic(0.12); emit("pause", { paused: true }); } ui("open"); U.open = true; U.t0 = performance.now(); return true;
}
export function close() { if (!U.open) return; U.open = false; cancelAnimationFrame(U.raf); resume(); }

on("state", ({ to }) => { if (to === "title" && U.open) { U.open = false; cancelAnimationFrame(U.raf); } });      // (the title screen from under it: shut, not open for good)

/** Her ad: o { code } to start from one she had. */
export function openStudio(o = {}) {
    const B = AD.business(); if (!B.kinds.length || !start()) return false;
    const w = R.weekOf(AD.now()), r = (n, k) => Math.floor(R.h01(`adstart:${w}:${AD.S.n}:${k}`) * n), kind = B.kinds[0];
    U.d = { kind, pic: 0, a: r(FIRST.length, "a"), b: 0, l: r(12, "l"), c: r(PALS.length, "c") };
    if (o.code && R.decode(o.code) && B.kinds.includes(o.code.split("-")[0])) { const p = o.code.split("-"); U.d = { kind: p[0], pic: +p[1], a: +p[2], b: +p[3], l: +p[4], c: +p[5] }; }
    U.kinds = B.kinds; U.tier = "small"; U.env = false; make("adGo"); return true;
}
const all = () => U.kinds.flatMap(k => PICS[k].map((_, i) => [k, i]));
const step = (k, by) => { const d = U.d, w = (v, n) => (v + by + n) % n; if (k === "pic") { const A = all(), i = A.findIndex(x => x[0] === d.kind && x[1] === d.pic), n = A[w(i, A.length)]; if (n[0] !== d.kind) d.b = 0; d.kind = n[0]; d.pic = n[1]; } if (k === "a") d.a = w(d.a, FIRST.length); if (k === "b") d.b = w(d.b, SECOND[d.kind].length); if (k === "l") d.l = w(d.l, LINES.length); };
const row = (k, main, sub, bad) => `<div class="ad-row"><button class="ad-b" id="adP_${k}" data-k="${k}" data-by="-1" aria-label="Before">${icon("back", { size: 22 })}</button><div class="ad-v${bad ? " bad" : ""}"><span>${esc(main)}<small>${esc(sub)}</small></span></div><button class="ad-b" id="adN_${k}" data-k="${k}" data-by="1" aria-label="Next">${icon("next", { size: 22 })}</button></div>`;
const NOTE = { lie: "It isn't true. The Commission can read.", smear: "The shop next door can read too." }, STY = { joke: "A joke", proud: "Proud", price: "About the price" };
const glow = d => `--glow:${PALS[d.c][0]}99`;
function make(focus) {
    U.page = "make"; const d = U.d, l = LINES[d.l], n = all().length;
    const html = `<div class="ad two"><div class="ad-wall" style="${glow(d)}"><canvas data-live width="768" height="384"></canvas></div>
      <div class="ad-r">${n > 1 ? row("pic", "The picture", `${all().findIndex(x => x[0] === d.kind && x[1] === d.pic) + 1} of ${n}`) : ""}${row("a", FIRST[d.a], "First word")}${row("b", SECOND[d.kind][d.b], "What you sell")}${row("l", l.t, l.crook ? NOTE[l.crook] : STY[l.s], !!l.crook)}
      <div class="ad-sw">${PALS.map((p, i) => `<button class="ad-s${i === d.c ? " on" : ""}" id="adC_${i}" data-c="${i}" aria-label="Colors ${i + 1}" style="background:linear-gradient(135deg, ${p[0]} 50%, ${p[1]} 50%)"></button>`).join("")}</div>
      <div class="ad-go"><button class="btn alt" id="adX">Leave</button><button class="btn primary" id="adGo">Choose a screen</button></div></div></div>`;
    const card = H.showScreen(html, [], { onBack: close, onPause: close, focus: focus || "adGo", cls: "ad-card icons" });
    card.querySelectorAll(".ad-b").forEach(b => b.addEventListener("click", () => { step(b.dataset.k, +b.dataset.by); U.t0 = performance.now() - (b.dataset.k === "l" ? 3300 : 400); ui("pick"); make(b.id); }));
    card.querySelectorAll(".ad-s").forEach(b => b.addEventListener("click", () => { d.c = +b.dataset.c; ui("pick"); make(b.id); }));
    card.querySelector("#adX").addEventListener("click", close); card.querySelector("#adGo").addEventListener("click", () => { ui("pick"); wall("adT_" + U.tier); });
    run(card);
}
const SIZE = { small: [76, 38], big: [98, 49], giant: [112, 56] }, SAY = { small: "Over a shop door", big: "The size of a house", giant: "Round the whole corner" };
const priceNow = () => (U.env ? AD.quote("small") + CROOK.cash : AD.quote(U.tier));
function wall(focus) {
    U.page = "wall"; const p = priceNow(), short = p - wallet.coins;
    const html = `<div class="ad two"><div class="ad-wall" style="${glow(U.d)}"><canvas data-live width="768" height="384"></canvas></div><div class="ad-r"><h3>Up there for a week</h3>
      <div class="ad-ts">${Object.keys(TIERS).map(k => `<button class="ad-t${U.tier === k && !U.env ? " on" : ""}" id="adT_${k}" data-t="${k}"><canvas data-live width="${SIZE[k][0] * 2}" height="${SIZE[k][1] * 2}" style="width:${SIZE[k][0]}px"></canvas><b>${esc(SAY[k])}</b><span>${icon("coin", { size: 18 })}${fmt(AD.quote(k))}</span></button>`).join("")}</div>
      <button class="ad-env${U.env ? " on" : ""}" id="adEnv">${U.env ? `The envelope is on the table: a house-sized screen for ${fmt(p)}` : `Slide Mordy an envelope (${CROOK.cash} coins)`}</button>
      <p>${short > 0 ? `You're ${fmt(short)} coins short.` : "It pays if your shop is busy: every order brings a little more while it's up."}</p>
      <div class="ad-go"><button class="btn alt" id="adBack">Back</button><button class="btn primary" id="adPay"${short > 0 ? " disabled" : ""}>${icon("coin", { size: 20 })} Pay ${fmt(p)}</button></div></div></div>`;
    const card = H.showScreen(html, [], { onBack: () => make(), onPause: close, focus: focus || "adPay", cls: "ad-card icons" });
    card.querySelectorAll(".ad-t").forEach(b => b.addEventListener("click", () => { U.tier = b.dataset.t; U.env = false; ui("pick"); wall(b.id); }));
    card.querySelector("#adEnv").addEventListener("click", () => { U.env = !U.env; ui("pick"); wall("adEnv"); });
    card.querySelector("#adBack").addEventListener("click", () => make());
    card.querySelector("#adPay").addEventListener("click", () => {
        const r = AD.buy({ tier: U.tier, code: R.encode(U.d), envelope: U.env }); if (!r.ok) { ui("nope"); return wall("adBack"); }
        ui("chaching"); close();
        if (ctx.timessq && ctx.timessq.in && ctx.timessq.in(6)) { showOff(AD.V.show.screen); setTimeout(() => { try { ctx.banter.say(L.up[AD.S.n % L.up.length]); } catch (e) { /* */ } }, 1400); }
    });
    run(card);
}

// ── who's paying this week ──
const WORD = { dark: "dark", trouble: "in trouble", bust: "bankrupt", fresh: "just back", tight: "counting coins" };
export function openBoard() {
    if (!start()) return false; U.page = "board"; U.d = null;
    const B = R.boardAt(AD.now()), top = Math.max(1, ...B.map(b => b.spent)), sideways = innerHeight < 560;
    const html = `<div class="ad"><h3>Who's paying for the lights this week</h3><div class="ad-list">${B.slice(0, sideways ? 10 : 12).map(b => { const off = !b.turns, tag = b.health === "trouble" || b.health === "bust" ? ["dark", WORD[b.health]] : b.last && b.last.kind !== "meh" ? [b.last.kind, b.last.kind === "hit" ? "a hit" : "a flop"] : b.health ? ["", WORD[b.health]] : off ? ["dark", "not this week"] : null;
        return `<div class="ad-li${off ? " off" : ""}"><canvas width="68" height="68" data-co="${b.id}"></canvas><span>${esc(b.name)}<i class="ad-bar" style="--p:${Math.round(b.spent / top * 100)}"></i></span>${tag ? `<em class="${tag[0]}">${tag[1]}</em>` : `<em>${fmt(b.spent)}</em>`}</div>`; }).join("")}</div>
      <p>The bigger the company, the bigger the wall. When one goes dark, the lights know first.</p></div>`;
    const card = H.showScreen(html, [{ label: "OK", id: "adOk", cls: "primary", action: close }], { onBack: close, onPause: close, focus: "adOk", cls: "ad-card icons" }), W = AD.weekAds();
    card.querySelectorAll("canvas[data-co]").forEach(c => { const a = W.find(x => x.id === c.dataset.co), g = c.getContext("2d"); g.fillStyle = a.c1; g.fillRect(0, 0, 68, 68); g.translate(34, 34); g.scale(27, 27); (ART[a.art] || ART.blank)(g); });
    return true;
}
/** The page in 📱: her ad as it is, how it's doing, the same one again. */
export function phonePage(el) {
    const L1 = AD.S.ads.filter(a => !a.co); if (!L1.length) { el.innerHTML = `<p class="lp-empty">Nothing of yours is up.</p>`; return; }
    el.innerHTML = `<div class="lp-ad">${L1.map((a, i) => `<div><canvas width="640" height="320" data-i="${i}"></canvas><div class="lp-note"><b>${a.told ? { hit: "A hit.", meh: "It's fine.", flop: "A flop." }[a.kind || "meh"] : "Too early to tell."}</b> ${Math.max(1, Math.ceil((a.until - AD.now()) / DAY))} ${+(Math.max(1, Math.ceil((a.until - AD.now()) / DAY))) === 1 ? "day" : "days"} left. All your ads together: orders pay ${AD.percent()}% more.</div></div>`).join("")}<button class="btn" id="adMore">Another week or a new one</button></div>`;
    el.querySelectorAll("canvas[data-i]").forEach(c => { const ad = R.decode(L1[+c.dataset.i].code); let t0 = performance.now(), last = 0; const f = ms => { if (!c.isConnected) return; requestAnimationFrame(f); if (ms - last < 50) return; last = ms; drawAd(c, ad, (ms - t0) / 1000); }; drawAd(c, ad, 0); requestAnimationFrame(f); });
    el.querySelector("#adMore").addEventListener("click", () => openStudio({ code: L1[L1.length - 1].code }));
}
export { COMPANIES };
