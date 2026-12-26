// features/lottery/machine.js — 🎟️ THE LOTTO MACHINES: a little terminal on the pavement where tickets are sold —
// beside each town's makolet counter (town data `uses.makolet`, read through ctx.town.spot like shops/makoletprops.js)
// and by Midwood's ☕ 24 HR Gas & Gossip (the storefront carcare claims — found through ctx.storefronts, read only).
// Nothing in shops / carcare changes: the machine is OUR prop with OUR ✋ (ci/useit's addUse: the nearest thing she
// faces; the counter + doors still win). One merged mesh + a little screen (a canvas: the last Kvetch 5 numbers, or
// OUT OF ORDER / CLOSED) per seller in the town she's in, drawn only within VIS m of her; the screen repaints only
// when what it says changes.
//   ✋ → the machine's card (a foot script: she steps up, taps the screen): the scratch-offs, a Kvetch 5 quick pick,
//   scratch one from her bag, check her Kvetch 5 tickets. The 18+ switch off → "out of order"; Shabbos / Yom Tov →
//   closed (the makolet is too). Dina's mode: no machines.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, emit, addActor, css } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { glyph } from "../../input.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { sfxCoin } from "../../audio.js";
import { tone } from "../interiors/fx.js";
import { holyNow } from "../storefronts/hours.js";
import { addUse, facing, footF, pose } from "../useit/index.js";
import { NAME, SHORT, SLOGAN, GAMES, ORDER, DRAW, TUNE, LINES } from "./data.js";
import { drawNumbers } from "./odds.js";
import { lastDrawn, ticketDay, when, drawAt, nowMs } from "./clock.js";
import { buy, settle, waiting, toCheck, drawHeld } from "./purse.js";
import { openScratch, updateScratch } from "./scratch.js";
import { solidProps, along } from "../town/props.js";

/** Batch switches (the draw lands in the second landing). */
export const LAUNCH = { draw: true };
const VIS = 45, REACH = 1.7;
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
/** Test knobs: { holy: true / false / null }. */
export const FORCE = { holy: null };
const holy = () => (FORCE.holy != null ? FORCE.holy : holyNow());
/** Tickets are on sale right now: the 18+ switch on, not Dina, not Shabbos / Yom Tov. */
export const selling = () => !!ctx.adult && !dina() && !holy();

css("lottery-machine", `
#screenCard.lt-menu { width: min(520px, 100%); padding: 10px 14px 8px; background: #102A43; color: #F0F4F8; border: 3px solid #FFC107; }
.lt-m-head { font-weight: 800; font-size: 19px; color: #FFC107; text-align: center; }
.lt-m-slogan { font-size: 12px; text-align: center; opacity: .75; font-style: italic; }
.lt-m-msg { min-height: 18px; text-align: center; font-weight: 700; font-size: 14px; margin: 6px 0 2px; color: #FFE082; }
.lt-m-msg:empty { display: none; }
.lt-m-have { text-align: center; font-size: 13px; opacity: .9; }
#screenCard.lt-menu .menu { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }
#screenCard.lt-menu .menu .btn { width: auto; padding: 7px 8px; font-size: 14px; line-height: 1.15; }
#screenCard.lt-menu .menu .btn small { display: block; font-size: 11px; opacity: .75; font-weight: 600; }
#screenCard.lt-menu .menu .btn.lt-wide { grid-column: 1 / -1; }
@media (max-height: 460px) { #screenCard.lt-menu { width: min(640px, 100%); padding: 6px 10px 5px; } .lt-m-slogan { display: none; }
  #screenCard.lt-menu .menu { grid-template-columns: 1fr 1fr 1fr; margin-top: 4px; gap: 4px; } #screenCard.lt-menu .menu .btn { padding: 4px 6px; font-size: 13px; }
  #screenCard.lt-menu .menu .btn small { font-size: 10px; } }
body.tv #screenCard.lt-menu { width: min(760px, 100%); } body.tv .lt-m-head { font-size: 28px; } body.tv #screenCard.lt-menu .menu .btn { font-size: 20px; }
/* ci/cardui2: the machine's games as little drawn tickets — each in its own colour with a perforated stub, its picture,
   the price a gold coin chip; the joke under it only on big screens; ONE pink action (check / scratch one), Leave white */
#screenCard.lt-menu { width: min(600px, 100%); border-radius: 24px; box-shadow: 0 6px 0 #0A1C2E, 0 14px 30px rgba(0, 0, 0, .35); }
.lt-m-head { display: flex; align-items: center; justify-content: center; gap: 8px; letter-spacing: .02em; }
.lt-m-head .ic { width: 28px; height: 28px; }
.lt-m-have { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 2px; }
.lt-m-coins { display: inline-flex; align-items: center; gap: 5px; padding: 2px 11px; border-radius: 999px; background: #FFF3C4; color: #5C4300; font-weight: 700; font-variant-numeric: tabular-nums; }
.lt-m-coins .ic { width: 18px; height: 18px; }
.lt-m-age { font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 6px; border: 1.5px solid currentColor; opacity: .75; }
#screenCard.lt-menu .menu .btn.lt-tk { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 2px 8px; text-align: left;
  background: var(--tk, #0277BD); color: #fff; border: 0; border-radius: 14px; padding: 8px 12px 8px 10px; min-height: 52px; box-shadow: 0 4px 0 rgba(0, 0, 0, .35);
  -webkit-mask: radial-gradient(circle 5px at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 5px at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat; }
#screenCard.lt-menu .menu .btn.lt-tk.focus { outline: none; box-shadow: inset 0 0 0 3px #FFC107, inset 0 0 0 5px rgba(0, 0, 0, .25), 0 4px 0 rgba(0, 0, 0, .35); transform: translateY(-1px); }
.lt-tk .lt-ic { grid-row: span 2; width: 38px; height: 38px; border-radius: 50%; background: rgba(255, 255, 255, .92); display: inline-flex; align-items: center; justify-content: center; font-size: 20px; }
.lt-tk .lt-ic .ic { width: 26px; height: 26px; }
.lt-tk .lt-n { font-weight: 700; font-size: 15px; line-height: 1.1; overflow: hidden; text-overflow: ellipsis; }
.lt-tk .lt-p { grid-row: span 2; display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; background: #FFF3C4; color: #5C4300; font-weight: 700; font-size: 15px; font-variant-numeric: tabular-nums; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .18); }
.lt-tk .lt-p .ic { width: 16px; height: 16px; }
#screenCard.lt-menu .menu .btn.lt-tk small { grid-column: 2; opacity: .85; font-size: 11px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#screenCard.lt-menu .menu .btn.lt-leave { background: #fff; color: #102A43; min-height: 44px; box-shadow: 0 4px 0 #9FB3C8; }
#screenCard.lt-menu .menu .btn.lt-act { min-height: 46px; }
@media (max-width: 560px), (max-height: 460px) { #screenCard.lt-menu .menu .btn.lt-tk small.lt-joke { display: none; } .lt-tk .lt-ic { grid-row: auto; } .lt-tk .lt-p { grid-row: auto; } }
@media (max-width: 560px) { #screenCard.lt-menu .menu .btn.lt-tk { grid-template-columns: auto minmax(0, 1fr); padding: 8px 10px; } .lt-tk .lt-p { grid-column: 1 / -1; justify-self: start; font-size: 14px; } .lt-tk .lt-n { font-size: 14px; white-space: normal; } }
@media (max-height: 460px) { #screenCard.lt-menu { width: min(700px, 100%); } #screenCard.lt-menu .menu .btn.lt-tk { min-height: 46px; padding: 5px 10px 5px 8px; } .lt-tk .lt-ic { width: 32px; height: 32px; } .lt-tk .lt-ic .ic { width: 22px; height: 22px; } .lt-tk .lt-n { font-size: 14px; } }
body.tv #screenCard.lt-menu { width: min(900px, 100%); } body.tv .lt-tk .lt-ic { width: 56px; height: 56px; } body.tv .lt-tk .lt-ic .ic { width: 38px; height: 38px; } body.tv .lt-tk .lt-p { font-size: 22px; }
@media (prefers-reduced-motion: reduce) { #screenCard.lt-menu .menu .btn.lt-tk.focus { transform: none; } }
`);

// ── where the machines stand (world coords, in the town she's in) ──
/** [{ id, x, z (the machine), sx, sz (where she stands), ox, oz (its front faces out this way) }] */
function sellers() {
    const out = [], T = ctx.town;
    if (!T || !T.active) return out;
    const sp = T.spot ? T.spot("makolet") : null;
    if (sp) {
        // (in = toward the shop, from the town's own building centre — as makoletprops.js does; the machine stands at the
        //  front wall past the ice-pop freezer (the gumball machine's side has the shop's door), she stands on the pavement)
        const k = (sp.cx != null ? (sp.cx - sp.x) * sp.nx + (sp.cz - sp.z) * sp.nz : -1) > 0 ? 1 : -1, ix = sp.nx * k, iz = sp.nz * k;
        const x = sp.x + sp.ux * 3.8 + ix * 1.3, z = sp.z + sp.uz * 3.8 + iz * 1.3;
        out.push({ id: `${T.id}:makolet`, at: "makolet", x, z, sx: x - ix * 1.05, sz: z - iz * 1.05, ox: -ix, oz: -iz });
    }
    const SF = ctx.storefronts, list = SF && SF.debug && SF.debug.F && SF.debug.F.list;
    if (list) for (const f of list) {
        if (!f.door || !f.st || f.st.named !== "24 HR GAS & GOSSIP") continue;
        // (n points out of the shop, to the street: Bracha stands at door + u·1.8 facing it — the machine on the other side)
        const x = f.door.x - f.ux * 2.7 + f.nx * 0.45, z = f.door.z - f.uz * 2.7 + f.nz * 0.45;
        out.push({ id: `${T.id}:gossip`, at: "gossip", x, z, sx: x + f.nx * 1.05, sz: z + f.nz * 1.05, ox: f.nx, oz: f.nz });
    }
    return out;
}

// ── the machine: one merged mesh + its screen ──
function part(geo, color, x, y, z, rx = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (rx) g.rotateX(rx);
    g.translate(x, y, z);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k);
    return g;
}
let BODY = null;
function bodyGeo() {
    if (BODY) return BODY;
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const parts = [
        part(B(0.66, 0.95, 0.48), "#0D47A1", 0, 0.475, 0),               // the cabinet
        part(B(0.7, 0.05, 0.52), "#FFC107", 0, 0.97, 0),                 // its gold rim
        part(B(0.62, 0.62, 0.36), "#1565C0", 0, 1.3, -0.04),             // the head (the screen's on its front)
        part(B(0.7, 0.16, 0.4), "#FFC107", 0, 1.69, -0.04),              // the sign box on top
        part(B(0.5, 0.03, 0.06), "#212121", 0, 0.86, 0.25),              // the ticket slot
        part(B(0.06, 0.06, 0.05), "#E53935", 0.24, 0.86, 0.25),          // the PRINT button
    ];
    // the four dispensers of scratch-offs, in the games' colours, behind a little window
    ORDER.forEach((id, i) => parts.push(part(B(0.12, 0.26, 0.02), GAMES[id].color, -0.21 + i * 0.14, 0.52, 0.245)));
    parts.push(part(B(0.6, 0.34, 0.01), "#BBDEFB", 0, 0.52, 0.236));
    BODY = mergeGeometries(parts);
    return BODY;
}
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 });

function screenKey() {
    if (!ctx.adult) return "out";
    if (holy()) return "holy";
    return LAUNCH.draw ? "draw:" + lastDrawn() : "open";
}
function paintScreen(m, key) {
    const g = m.g, w = m.cv.width, h = m.cv.height;
    g.fillStyle = "#FFC107"; g.fillRect(0, 0, w, 44);
    g.fillStyle = "#0D47A1"; g.font = "800 30px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(SHORT, w / 2, 23);
    g.fillStyle = "#0B1B2B"; g.fillRect(0, 44, w, h - 44);
    if (key === "out" || key === "holy") {
        g.fillStyle = key === "out" ? "#E53935" : "#FFE082"; g.font = "800 30px Fredoka, Arial, sans-serif";
        g.fillText(key === "out" ? "OUT OF ORDER" : "CLOSED", w / 2, 112);
        g.font = "600 17px Fredoka, Arial, sans-serif"; g.fillStyle = "#B0BEC5";
        g.fillText(key === "out" ? "sorry for the inconvenience" : "Shabbos · Yom Tov", w / 2, 150);
    } else if (key.startsWith("draw:")) {
        const nums = drawNumbers(DRAW, key.slice(5));
        g.fillStyle = "#90CAF9"; g.font = "700 17px Fredoka, Arial, sans-serif"; g.fillText(`${DRAW.emoji} ${DRAW.name.toUpperCase()} · LAST NIGHT`, w / 2, 66);
        nums.forEach((n, i) => {
            const x = w / 2 + (i - 2) * 48, y = 112;
            g.fillStyle = i === 4 ? "#FF7043" : "#FFF8E1"; g.beginPath(); g.arc(x, y, 21, 0, 6.283); g.fill();
            g.fillStyle = "#0D47A1"; g.font = "800 22px Fredoka, Arial, sans-serif"; g.fillText(String(n), x, y + 1);
        });
        g.fillStyle = "#FFE082"; g.font = "700 16px Fredoka, Arial, sans-serif"; g.fillText(`NEXT DRAW ${DRAW.hour % 12 || 12} PM · SCRATCH-OFFS`, w / 2, 160);
    } else {
        g.fillStyle = "#FFE082"; g.font = "800 24px Fredoka, Arial, sans-serif"; g.fillText("SCRATCH-OFFS", w / 2, 92);
        g.fillStyle = "#90CAF9"; g.font = "700 18px Fredoka, Arial, sans-serif"; g.fillText(ORDER.map(id => GAMES[id].price).join(" · ") + " 🪙", w / 2, 132);
    }
    m.tex.needsUpdate = true;
    m.key = key;
}
function build(s) {
    const grp = new THREE.Group(); grp.name = "lottoMachine";
    grp.add(new THREE.Mesh(bodyGeo(), MAT));
    const cv = document.createElement("canvas"); cv.width = 320; cv.height = 180;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.31), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scr.position.set(0, 1.33, 0.142); scr.rotation.x = -0.12;
    grp.add(scr);
    grp.position.set(s.x, 0, s.z);
    grp.rotation.y = Math.atan2(s.ox, s.oz);
    const m = { s, grp, cv, g: cv.getContext("2d"), tex, scr, key: "" };
    paintScreen(m, screenKey());
    return m;
}
function drop(m) { m.grp.removeFromParent(); m.tex.dispose(); m.scr.geometry.dispose(); m.scr.material.dispose(); }

const MC = { key: "", list: [], actor: null, t: 0 };
const solid = solidProps();
function clear() { solid.clear(); for (const m of MC.list) drop(m); MC.list = []; MC.key = ""; }
function tick(dt) {
    if (dina() || !ctx.scene) { if (MC.list.length) clear(); return true; }
    const T = ctx.town;
    const ss = T && T.active ? sellers() : [];
    const key = (T && T.active ? T.id : "") + ss.map(s => `${s.id}:${s.x.toFixed(1)}:${s.z.toFixed(1)}`).join("|");
    if (key !== MC.key) { clear(); MC.key = key; for (const s of ss) { const m = build(s); ctx.scene.add(m.grp); MC.list.push(m); } }
    solid.set(key, ss.flatMap(s => along(s.x, s.z, s.oz, -s.ox, 0.7, 0.26)));
    const her = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    for (const m of MC.list) m.grp.visible = !!her && Math.hypot(her.x - m.s.x, her.z - m.s.z) < VIS;
    if ((MC.t -= dt || 0.016) <= 0) {
        MC.t = 1;
        const k = screenKey();
        for (const m of MC.list) if (m.grp.visible && m.key !== k) paintScreen(m, k);
    }
    return true;
}
function ensureActor() { if (!MC.actor || !ctx.actors.includes(MC.actor)) MC.actor = addActor({ foot: true, update: dt => { try { return tick(dt); } catch (e) { console.error("[lottery] machines", e); return true; } } }); }
on("town:enter", ensureActor);
on("town:leave", clear);
on("title", clear);

// ── the ✋ ──
function nearest() {
    const P = ctx.foot && ctx.foot.pos;
    if (!P) return null;
    for (const m of MC.list) {
        if (!m.grp.visible) continue;
        if (Math.hypot(m.s.sx - P.x, m.s.sz - P.z) < REACH && facing(m.s.x, m.s.z)) return { x: m.s.sx, z: m.s.sz, px: m.s.x, pz: m.s.z, m };
    }
    return null;
}
const say = t => { const F = footF(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, t, 2.8); };
addUse({ id: "lotto", short: "LOTTO", r: REACH,
    label: () => (!ctx.adult ? LINES.out : holy() ? LINES.shabbos : `🎟️ ${SHORT} — SCRATCH-OFFS${LAUNCH.draw ? " · KVETCH 5" : ""}`),
    find: () => nearest(),
    act: c => {
        if (!ctx.adult) { say(pick(LINES.outBubble)); return; }
        if (holy()) { say(pick(LINES.shabbosBubble)); return; }
        openMachine(c);
    } });

// ── the machine's card + the scratch card, as one foot script ──
/** { view: "menu" | "card" | null, at (the spot: where she stands), card (the scratch card), msg } */
export const M = { view: null, at: null, card: null, msg: "" };
function menuHtml() {
    return `<div class="lt-m"><div class="lt-m-head">${icon("ticket")}<span class="ic-vh">🎟️ </span>${NAME.toUpperCase()}</div><div class="lt-m-slogan">"${SLOGAN}"</div>
<div class="lt-m-msg">${M.msg || ""}</div><div class="lt-m-have"><span class="ic-vh">You have </span><span class="lt-m-coins">${icon("coin")}<b>${fmt(wallet.coins)}</b></span><span class="ic-vh"> 💰 · </span><span class="lt-m-age">18+</span><span class="ic-vh"> · please play responsibly (it says)</span></div></div>`;
}
function showMenu(msg = null) {
    if (msg != null) M.msg = msg;
    const bag = waiting().length, check = toCheck().length;
    // (ci/cardui2: a ticket = its picture · its name · the price as a coin chip; the joke under it on big screens)
    const PIC = { gefilte: "fish", kugel: "knish", mazel: "coins", parking: "parking" };
    const pic = (id, emoji) => (PIC[id] ? icon(PIC[id]) + `<span class="ic-vh">${emoji}</span>` : emoji);
    const tk = (emoji, name, price, sub, joke = true) => `<span class="lt-ic">${emoji}</span><span class="lt-n">${name}</span><span class="ic-vh"> · </span><span class="lt-p">${icon("coin")}${price}</span><small${joke ? ` class="lt-joke"` : ""}>${sub}</small>`;
    const b = ORDER.map(id => { const G = GAMES[id]; return { label: tk(pic(id, G.emoji), G.name, G.price, G.blurb), cls: "secondary lt-tk", id: "lt_" + id, action: () => buyScratch(id) }; });
    if (LAUNCH.draw) {
        const day = ticketDay(), held = drawHeld(day);
        b.push({ label: tk(DRAW.emoji, `${DRAW.name} quick pick`, DRAW.price, `drawn ${when(day)}${held ? ` · you hold ${held}` : ""}`, false), cls: "secondary lt-tk lt-wide", id: "lt_kvetch5", action: () => buyDraw() });
        if (check) b.push({ label: `🧾 Check my ${DRAW.name} tickets (${check})`, cls: "primary lt-wide lt-act", id: "lt_check", action: () => checkTickets() });
    }
    if (bag) b.push({ label: `🪙 Scratch one from my bag (${bag})`, cls: "primary lt-wide lt-act", id: "lt_bag", action: () => scratchBag() });
    b.push({ label: `Leave ${glyph("back")}`, cls: "secondary lt-wide lt-leave", id: "lt_leave", action: () => close() });
    const card = H.showScreen(menuHtml(), b, { onBack: () => close(), cls: "lt-menu icons", focus: check ? "lt_check" : bag ? "lt_bag" : "lt_" + ORDER[0] });
    for (const id of ORDER) { const e = card.querySelector("#lt_" + id); if (e) e.style.setProperty("--tk", GAMES[id].color); }
    { const e = card.querySelector("#lt_kvetch5"); if (e) e.style.setProperty("--tk", DRAW.color || "#283593"); }
    M.view = "menu";
}
function buyScratch(id) {
    if (!selling()) return showMenu(LINES.out);
    const t = buy(id);                       // (the price leaves the wallet HERE — before the card exists)
    if (t.why) { tone(180, 0.12, "square", 0.05); return showMenu(t.why === "broke" ? LINES.broke : ""); }
    tone(520, 0.06, "square", 0.05); tone(780, 0.08, "square", 0.05, 0, 0.06);
    M.card = openScratch(t);
    M.view = "card";
}
function scratchBag() {
    const t = waiting()[0];
    if (!t) return showMenu("");
    M.card = openScratch(t);
    M.view = "card";
}
function buyDraw() {
    if (!selling()) return showMenu(LINES.out);
    const t = buy("kvetch5");
    if (t.why) { tone(180, 0.12, "square", 0.05); return showMenu(t.why === "broke" ? LINES.broke : LINES.full(TUNE.perDraw)); }
    tone(660, 0.06, "square", 0.05); tone(990, 0.1, "square", 0.05, 0, 0.07);
    showMenu(LINES.drawBought(t.nums.join(" · "), when(t.day)));
}
function checkTickets() {
    const list = toCheck();
    let paid = 0, big = 0;
    for (const t of list) { const st = settle(t); if (st === "paid") paid += t.win; if (st === "big") big += t.win; }
    if (paid) sfxCoin(3);
    showMenu(LINES.checked(list.length, fmt(paid)) + (big ? " " + LINES.big(fmt(big)) : ""));
}
function close() {
    M.view = null; M.card = null; M.msg = "";
    if (H.screenOpen()) H.hideScreen();
}
/** Open the machine (c: the ✋'s spot — where she stands + the machine). */
export function openMachine(c) {
    if (!selling() || M.view || !ctx.foot || !ctx.foot.script) return false;
    const F = footF(), P = F && F.lulu;
    let t = 0;
    const face = Math.atan2(c.px - c.x, c.pz - c.z);
    const ok = ctx.foot.script({
        update(dt, Pin) {
            t += dt;
            if (P) {
                const o = P.obj;
                o.position.x += (c.x - o.position.x) * Math.min(1, dt * 7); o.position.z += (c.z - o.position.z) * Math.min(1, dt * 7);
                let dy = face - o.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
                o.rotation.y += dy * Math.min(1, dt * 9);
                P.update(dt, { walk: 0 });
                F.pos.set(o.position.x, 0, o.position.z);
            }
            return step(dt, Pin);
        },
        abort() { close(); pose(0); },
    });
    if (!ok) return false;
    M.at = c; M.msg = pick(LINES.welcome);
    if (P && P.act) P.act("tap");
    pose(12);
    emit("lottery:open", { at: c.m ? c.m.s.at : null });
    showMenu();
    return true;
}
function step(dt, P) {
    if (M.view === "card") {
        if (updateScratch(dt, P)) return true;
        const how = M.card ? M.card.closed : "done", g = M.card && M.card.t.g;
        M.card = null;
        if (how === "again" && g) { buyScratch(g); return M.view !== null; }
        if (how === "back") { showMenu(""); return true; }
        close(); pose(0);
        return false;
    }
    if (M.view === "menu") {
        if (!H.screenOpen() || !H.screenCard().querySelector(".lt-m")) { M.view = null; pose(0); return false; }
        H.menuInput(P);
        if (!M.view) pose(0);
        return M.view !== null;
    }
    pose(0);
    return false;
}
export const machineDebug = { MC, M, LAUNCH, FORCE, sellers, tick, nearest, openMachine, showMenu, buyScratch, buyDraw, checkTickets, close, screenKey, selling };
