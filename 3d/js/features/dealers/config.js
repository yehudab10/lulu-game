// features/dealers/config.js — ⚡ THE TUSHLA CONFIGURATOR (the owner, 2026-11-27: "The tushla dealership should also be
// more of a Tesla experience" — a parody, as it is). No salesmen, ever: everything happens on one big white screen.
//   • pick the MODEL (the cars on the floor), then PAINT · WHEELS · INTERIOR · HORN (data.js EV_CONFIG) — the car on its
//     plinth wears the choice right away (a live preview), the PRICE updates live; ⚡ Full Schlep Driving is an add-on
//     on the same screen; 🏠 the home charger too (features/fuel, when it's there).
//   • ORDER — a fixed price, no haggling, two taps (garage/buy.js: buyCar + one buyExtra per option); then the DELIVERY:
//     the car rolls out of the showroom by itself ("Nobody was in it. This is normal.") and a software-update joke.
//   • 🔑 TEST DRIVE from the screen: up the highway to the Lookout and back to the lot (drive.js).
//   • An owned Tushla: the same screen re-configures it (only new options cost anything) or puts her in it.
//   Every number + name in data.js; a screen card (H.showScreen): a phone (portrait / landscape), the TV, a controller.
import * as THREE from "three";
import { ctx, on, hook, emit, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { SKINS } from "../../car.js";
import { inv, syncInv, STAT_ROWS } from "../garage/data.js";
import { owns, equipSkin, buyCar, buyExtra, carAway, canPay } from "../garage/buy.js";
import { EV_CARS, EV_IDS, EV_CONFIG, SUB, ZEV, EV } from "./data.js";
import { DS } from "./perks.js";
import { schlep } from "./schlep.js";
import { score10 } from "./lux.js";
import { carsLive, deliverBought, forecourt, homeLine, slotFor } from "./deliver.js";
import { startDrive, whyNot } from "./drive.js";
import { thumbUrl } from "../../core/thumbs.js";
import { carPic } from "../shops/carpic.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const GROUPS = ["paint", "wheels", "interior", "horn"];
const NAMES = { paint: "Paint", wheels: "Wheels", interior: "Interior", horn: "Horn" };
export const CF = { open: false, id: null, cfg: null, schlep: false, armed: false, msg: "", E: null, roll: null, log: [] };
if (!DS.evCfg) DS.evCfg = {};
if (!DS.evPaid) DS.evPaid = {};
const opt = (g, id) => EV_CONFIG[g].find(o => o.id === id) || EV_CONFIG[g][0];
const cfgOf = id => Object.assign({ paint: "stock", wheels: "bagel", interior: "black", horn: "chime" }, DS.evCfg[id] || {});
const paid = (id, g, o) => !o.price || (DS.evPaid[id] || []).includes(g + ":" + o.id);

// ── what a car wears (the real car + the preview on the plinth) ──
const _c = new THREE.Color();
export function applyCfg(model, cfg) {
    if (!model || !cfg) return;
    const P = opt("paint", cfg.paint), W = opt("wheels", cfg.wheels), I = opt("interior", cfg.interior);
    model.traverse(o => {
        if (!o.isMesh || !o.material || !o.material.name) return;
        const n = o.material.name;
        const own = () => { if (!o.material.userData.cfgOwn) { o.material = o.material.clone(); o.material.userData.cfgOwn = true; } };
        if (P.hex && /^Body(Light|Dark)?$/.test(n)) { own(); _c.set(P.hex); if (n === "BodyLight") _c.offsetHSL(0, 0, 0.12); if (n === "BodyDark") _c.offsetHSL(0, 0, -0.14); o.material.color.copy(_c); }
        if (/Seat|Interior|Upholst/i.test(n)) { own(); o.material.color.set(I.hex); }
    });
    model.traverse(o => { if (o.name && /^Wheel_/.test(o.name)) o.traverse(m => { if (m.isMesh && m.material && !/Tire|Tyre|Rubber/i.test(m.material.name || "")) { if (!m.material.userData.cfgOwn) { m.material = m.material.clone(); m.material.userData.cfgOwn = true; } m.material.color.set(W.hex); } }); });
}
// her own Tushlas wear their configuration (car.js runs the kit on every setSkin)
let baseTushla = null;
/** Another player's Tushla (multiplayer / party draw it): the plain kit + HER configuration (`cfg` = { paint, wheels,
 *  interior } option ids from the online update; none = stock) — never mine. */
export function otherKit(model, anchors, sk, cfg) {
    if (baseTushla) baseTushla(model, anchors, sk);
    applyCfg(model, Object.assign({ paint: "stock", wheels: "bagel", interior: "black" }, cfg || {}));
}
/** My Tushla's configuration as the online update carries it ([paint, wheels, interior] ids), or null (not a Tushla). */
export function myCfg(key) { return key && EV_IDS.includes(key) ? (({ paint, wheels, interior }) => [paint, wheels, interior])(cfgOf(key)) : null; }
export function wrapKit(KITS) {
    const base = KITS.tushla;
    baseTushla = base;
    KITS.tushla = (model, anchors, sk) => { base(model, anchors, sk); if (sk && sk.evKey && DS.evCfg[sk.evKey]) applyCfg(model, cfgOf(sk.evKey)); };
}
// 💨 Whoopee Mode: her own horn in a Tushla that has it (a short, PG raspberry; the world reacts as to any honk)
on("honk", () => {
    const k = ctx.car && ctx.car.skinKey;
    if (!k || !EV_IDS.includes(k) || cfgOf(k).horn !== "whoopee" || !owns("car", k)) return;
    import("../parking/sfx.js").then(m => { m.tone(140, 0.22, "sawtooth", 0.07); setTimeout(() => m.tone(95, 0.18, "sawtooth", 0.06), 140); }).catch(() => {});
});

// ── the price ──
function lines(id = CF.id, cfg = CF.cfg) {
    const out = [];
    if (!owns("car", id)) out.push({ what: EV_CARS[id].name, price: EV_CARS[id].price });
    for (const g of GROUPS) { const o = opt(g, cfg[g]); if (o.price && !paid(id, g, o)) out.push({ what: `${NAMES[g]}: ${o.name}`, price: o.price, g, o }); }
    if (CF.schlep && !schlep.active()) out.push({ what: "⚡ Full Schlep Driving (30 days)", price: SUB.price, sub: true });
    return out;
}
export const total = (id, cfg) => lines(id, cfg).reduce((a, l) => a + l.price, 0);

// ── the screen ──
css("dealers-config", `
#screenCard.card.tsl-card { width: min(900px, calc(100vw - 24px)); max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); overflow-y: auto; padding: 18px 22px 14px;
  background: #FFFFFF; color: #171A20; border-radius: 14px; border: 1px solid #E4E6EA; box-shadow: 0 18px 50px rgba(0,0,0,.25); font-family: Helvetica, Arial, sans-serif; }
.tsl-brand { letter-spacing: .5em; font-size: 12px; font-weight: 700; color: #171A20; text-align: center; }
.tsl-model { font-size: 32px; font-weight: 500; text-align: center; margin: 4px 0 2px; }
.tsl-sub { text-align: center; font-size: 13px; color: #5C5E62; margin-bottom: 10px; }
.tsl-specs { display: flex; justify-content: center; gap: 22px; margin: 4px 0 12px; flex-wrap: wrap; }
.tsl-specs div { text-align: center; } .tsl-specs b { display: block; font-size: 22px; font-weight: 500; } .tsl-specs small { font-size: 11px; color: #5C5E62; }
.tsl-g { text-align: left; margin: 10px 0 6px; font-size: 12px; font-weight: 700; color: #5C5E62; letter-spacing: .08em; text-transform: uppercase; }
.tsl-g span { font-weight: 400; text-transform: none; letter-spacing: 0; color: #171A20; margin-left: 6px; }
.tsl-opts { display: flex; flex-wrap: wrap; gap: 8px; }
#screenCard.tsl-card .tsl-opts .btn { width: auto; flex: 0 0 auto; margin: 0; display: inline-flex; align-items: center; }
.tsl-opts .btn { min-height: 0; padding: 7px 12px; font-size: 13px; background: #F4F4F4; color: #171A20; border: 2px solid transparent; border-radius: 8px; box-shadow: none; font-weight: 500; }
.tsl-opts .btn.on { border-color: #3E6AE1; background: #FFFFFF; }
.tsl-opts .btn.focus { outline: 3px solid #3E6AE1; outline-offset: 2px; }
#screenCard.tsl-card .btn { scroll-margin: 40px 0 84px; }          /* (the one picked isn't half under the fade over the buttons) */
.tsl-opts .btn i { display: inline-block; width: 18px; height: 18px; border-radius: 50%; vertical-align: -4px; margin-right: 6px; border: 1px solid rgba(0,0,0,.15); }
.tsl-opts .btn em { font-style: normal; color: #5C5E62; margin-left: 6px; font-size: 12px; }
.tsl-sum { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-top: 14px; border-top: 1px solid #E4E6EA; padding-top: 10px; }
.tsl-sum span { font-size: 13px; color: #5C5E62; } .tsl-sum b { font-size: 26px; font-weight: 500; white-space: nowrap; }
.tsl-msg { font-size: 13px; color: #3E6AE1; min-height: 18px; margin-top: 4px; text-align: center; }
.tsl-post { font-size: 12px; color: #5C5E62; text-align: center; margin-top: 4px; }
#screenCard.tsl-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
#screenCard.tsl-card .menu .btn { border-radius: 6px; box-shadow: none; }
#screenCard.tsl-card .menu .btn.tsl-order { background: #3E6AE1; color: #FFFFFF; font-weight: 700; }
#screenCard.tsl-card .menu .btn.secondary { background: #F4F4F4; color: #171A20; }
@media (max-width: 560px) { .tsl-model { font-size: 26px; } #screenCard.card.tsl-card { padding: 14px 12px 10px; } .tsl-specs { gap: 14px; } .tsl-specs b { font-size: 18px; } }
@media (max-height: 480px) { #screenCard.card.tsl-card { padding: 8px 14px 6px; } .tsl-model { font-size: 22px; margin: 0; } .tsl-sub { margin-bottom: 2px; font-size: 12px; } .tsl-specs { margin: 2px 0 4px; }
  .tsl-specs b { font-size: 16px; } .tsl-g { margin: 4px 0 6px; } .tsl-opts .btn { padding: 4px 9px; font-size: 12px; } .tsl-sum { margin-top: 6px; padding-top: 5px; } .tsl-sum b { font-size: 20px; } .tsl-post { display: none; } }
/* lookpass4: the car you're building, on the screen — its picture in the paint / wheels / interior picked (each look drawn
   once: core/thumbs.js); sideways the car + the price on the left, the options on the right; Order pinned at the foot */
.tsl-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 0 24px; align-items: start; }
.tsl-stage { position: relative; height: 168px; display: flex; align-items: center; justify-content: center; margin: 0 0 4px; }
.tsl-stage::after { content: ""; position: absolute; left: 14%; right: 14%; bottom: 9%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgba(23, 26, 32, .22), transparent); }
.tsl-stage img { position: relative; z-index: 1; height: 120%; max-width: 100%; object-fit: contain; scale: 1.3; animation: tslIn .3s cubic-bezier(.2, .8, .2, 1) both; }
.tsl-stage .tsl-wait { position: relative; z-index: 1; width: 40px; height: 40px; border-radius: 50%; border: 3px solid #E4E6EA; border-top-color: #3E6AE1; animation: tslSpin .8s linear infinite; }
@keyframes tslIn { from { opacity: .2; transform: scale(.97); } to { opacity: 1; transform: none; } }
@keyframes tslSpin { to { transform: rotate(1turn); } }
#screenCard.tsl-card .menu { position: sticky; bottom: -14px; z-index: 3; margin: 6px -22px -14px; padding: 10px 22px 14px; background: linear-gradient(180deg, rgba(255,255,255,0), #FFFFFF 26%); }
@media (max-width: 560px) { .tsl-body { grid-template-columns: 1fr; } .tsl-stage { height: 140px; } #screenCard.tsl-card .menu { margin: 6px -12px -10px; padding: 10px 12px 10px; bottom: -10px; } }
@media (max-height: 480px) { .tsl-stage { height: 112px; } .tsl-body { gap: 0 16px; } #screenCard.tsl-card .menu { margin: 4px -14px -6px; padding: 6px 14px 6px; bottom: -6px; flex-wrap: nowrap; gap: 6px; }
  #screenCard.tsl-card .menu .btn { flex: 1 1 0; width: auto; min-width: 0; min-height: 40px; padding: 4px 8px; font-size: 13px; line-height: 1.15; white-space: normal; }
  #screenCard.tsl-card .menu .btn.tsl-order { flex: 1.6 1 0; } }
@media (prefers-reduced-motion: reduce) { .tsl-stage img, .tsl-stage .tsl-wait { animation: none; } }
/* lookpass4 (review): the options scroll inside the card above the buttons (a soft fade) — nothing behind the button bar */
#screenCard.card.tsl-card { display: flex; flex-direction: column; overflow: hidden; }
#screenCard.card.tsl-card > .tsl { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-bottom: 16px;
  -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 20px), transparent); mask-image: linear-gradient(180deg, #000 calc(100% - 20px), transparent); }
#screenCard.card.tsl-card > .menu { position: static !important; flex: none; margin: 6px 0 0 !important; padding: 0 !important; background: none !important; }
/* (the car stays in the picture while she goes through paint and wheels: on a phone's side it had scrolled away) */
@media (min-width: 561px) { .tsl-body > :first-child { position: sticky; top: 0; } }
@media (max-width: 560px) { .tsl-l { display: contents; } .tsl-stage { position: sticky; top: 0; z-index: 2; background: #fff; } #screenCard.tsl-card .btn { scroll-margin: 160px 0 24px; } }
@media (max-width: 560px) and (max-height: 760px) { .tsl-stage { height: 104px; } #screenCard.tsl-card .btn { scroll-margin-top: 122px; } #screenCard.card.tsl-card > .menu { flex-wrap: nowrap; gap: 6px; } #screenCard.card.tsl-card > .menu .btn { flex: 1 1 0; width: auto; min-width: 0; padding: 6px 5px; font-size: 13px; line-height: 1.15; white-space: normal; } #screenCard.card.tsl-card > .menu .btn.tsl-order { flex-grow: 1.4; } }
body.tv .tsl-stage { height: 260px; }
body.tv #screenCard.card.tsl-card { width: min(1200px, calc(100vw - 80px)); } body.tv .tsl-model { font-size: 48px; } body.tv .tsl-opts .btn { font-size: 18px; padding: 10px 16px; } body.tv .tsl-sum b { font-size: 36px; }
`);
/** The car being built, on its stand: drawn once per look (model · paint · wheels · interior), a spinner for that frame. */
function stage(id, cfg) {
    const look = [cfg.paint, cfg.wheels, cfg.interior].join("-");
    const P = carPic(id, { key: look, dress: o => applyCfg(o, cfg) });
    if (!P) return "";
    P.opts = Object.assign({}, P.opts, { dispose: o => o.traverse(m => { if (m.isMesh && m.material && m.material.userData.cfgOwn) m.material.dispose(); }) });
    const u = thumbUrl(P.key, P.build, P.opts, url => { const st = CF.open && CF.id === id && [CF.cfg.paint, CF.cfg.wheels, CF.cfg.interior].join("-") === look && document.querySelector("#screenCard .tsl-stage"); if (st) st.innerHTML = `<img alt="" src="${url}">`; });
    return u ? `<img alt="" src="${u}">` : `<i class="tsl-wait"></i>`;
}
function html() {
    const id = CF.id, c = EV_CARS[id], sk = SKINS[id], cfg = CF.cfg, own = owns("car", id), L = lines(), tot = L.reduce((a, l) => a + l.price, 0);
    const cr = ctx.purpose && ctx.purpose.carry ? ctx.purpose.carry(id) : null;     // (features/purpose: seats + trunk)
    const specs = STAT_ROWS.map(([lab, key]) => `<div><b>${score10(sk[key]).toFixed(1)}</b><small>${lab.toLowerCase()}</small></div>`).join("")
        + (cr ? `<div><b>${cr.seats}</b><small>seats</small></div><div><b>${cr.trunk}</b><small>grocery bags</small></div>` : "");
    const models = EV_IDS.map(k => `<button class="btn nav${k === id ? " on" : ""}" id="tsl-m-${k}" data-tm="${k}">${EV_CARS[k].name}<em>${owns("car", k) ? "✓ yours" : fmt(EV_CARS[k].price) + " 💰"}</em></button>`).join("");
    const group = g => `<div class="tsl-g">${NAMES[g]}<span>${opt(g, cfg[g]).name}</span></div><div class="tsl-opts">${EV_CONFIG[g].map(o => {
        const sw = o.hex ? `<i style="background:${o.hex}"></i>` : g === "paint" ? `<i style="background:${sk.body}"></i>` : "";
        const pr = !o.price || paid(id, g, o) ? (o.price ? "✓" : "") : `+${fmt(o.price)}`;
        return `<button class="btn nav${cfg[g] === o.id ? " on" : ""}" id="tsl-${g}-${o.id}" data-tg="${g}" data-to="${o.id}">${sw}${o.name}${pr ? `<em>${pr}</em>` : ""}</button>`;
    }).join("")}</div>`;
    const sub = schlep.active() ? `<button class="btn nav on" id="tsl-sub" data-tsub="1">⚡ Full Schlep Driving<em>✓ active · renews in ${schlep.daysLeft()} ${+(schlep.daysLeft()) === 1 ? "day" : "days"}</em></button>`
        : `<button class="btn nav${CF.schlep ? " on" : ""}" id="tsl-sub" data-tsub="1">⚡ Full Schlep Driving<em>${CF.schlep ? "✓ added" : `+${SUB.price} / ${SUB.days} days`}</em></button>`;
    const FU = ctx.fuel, homeBtn = FU && FU.buyHome && FU.HOME ? `<button class="btn nav${FU.home ? " on" : ""}" id="tsl-home" data-thome="1">🏠 Home charger<em>${FU.home ? "✓ installed" : `+${fmt(FU.HOME.price)}`}</em></button>` : "";
    return `<div class="tsl">
      <div class="tsl-brand">${(EV.full || "TUSHLA").toUpperCase().includes("TUSHLA") ? "T U S H L A" : EV.full}</div>
      <div class="tsl-body"><div class="tsl-l">
      <div class="tsl-model">${c.name}</div>
      <div class="tsl-sub">${own ? "Yours. Configure it, or just drive it." : "Order online. No salesmen. No haggling. Delivery: today (it drives itself over)."}</div>
      <div class="tsl-stage">${stage(id, cfg)}</div>
      <div class="tsl-specs">${specs}</div>
      <div class="tsl-sum"><span>${L.length ? L.map(l => l.what).join(" · ") : own ? "Nothing new to pay for" : ""}</span><b>${tot ? fmt(tot) + " 💰" : own ? "✓" : "0 💰"}</b></div>
      <div class="tsl-msg">${CF.msg || ""}</div>
      </div><div class="tsl-r">
      <div class="tsl-g">Model</div><div class="tsl-opts">${models}</div>
      ${GROUPS.map(group).join("")}
      <div class="tsl-g">Add-ons</div><div class="tsl-opts">${sub}${homeBtn}</div>
      <div class="tsl-post">📱 ${ZEV.name}: “${CF.post}”</div>
      </div></div>
    </div>`;
}
/** Open the screen on model `id` (✋ the tablet / a car on the floor). */
export function openConfig(id) {
    if (H.screenOpen() || !ctx.foot || !ctx.foot.script) return false;
    syncInv();
    id = EV_IDS.includes(id) ? id : EV_IDS.find(k => !owns("car", k)) || EV_IDS[0];
    Object.assign(CF, { open: true, id, cfg: cfgOf(id), schlep: false, armed: false, msg: "", post: pick(ZEV.posts) });
    paint("tsl-m-" + id);
    CF.log.push({ ev: "open", id });
    return ctx.foot.script({ update(dt, P) { if (!CF.open) return false; if (!H.screenOpen() || !H.screenCard().querySelector(".tsl")) { CF.open = false; preview(null); return false; } H.menuInput(P); return CF.open; }, abort() { if (H.screenOpen() && H.screenCard().querySelector(".tsl")) close(); else if (CF.open) { CF.open = CF.armed = false; preview(null); } } });
}
/** features/bank: Tushla Credit on the car's price (the options + the subscription stay cash) — the 2nd term, or null. */
function finQ(id = CF.id) {
    const B = ctx.bank;
    if (!B || !B.loansOn || !B.loansOn() || !B.open || owns("car", id) || B.blocked("car")) return null;
    const qs = B.quotes({ lender: "tushla", kind: "car", price: EV_CARS[id].price });
    const q = qs[Math.min(1, qs.length - 1)];
    return q && q.ok ? q : null;
}
function paint(focus = null) {
    const id = CF.id, own = owns("car", id), tot = total(id, CF.cfg);
    const keep = focus || (H.screenCard().querySelector(".focus") || {}).id || null;
    const orderLabel = own ? (tot ? (CF.armed ? `Tap again — ${fmt(tot)} 💰` : `Update — ${fmt(tot)} 💰`) : (inv.selectedSkin === id ? "✓ Driving it" : "🔑 Drive this one"))
        : (CF.armed ? `Tap again to order — ${fmt(tot)} 💰` : `Order — ${fmt(tot)} 💰`);
    const btns = [];
    if (!own) btns.push({ label: "🔑 Test drive to the Lookout", id: "tslTest", cls: "secondary", action: () => testDrive(id) });
    const fq = finQ();
    if (!fq) CF.fin = false;
    else btns.push({ label: CF.fin ? `🏦 Financed: ${fmt(fq.down)} 💰 down · ${fmt(fq.per)} a statement × ${fq.terms}` : `🏦 Finance the car — ${fmt(fq.down)} 💰 down`, id: "tslFin", cls: "secondary", action: () => { CF.fin = !CF.fin; CF.armed = false; CF.msg = CF.fin ? `Tushla Credit: ${fmt(fq.loan)} borrowed, a flat ${fmt(fq.fee)} fee, ${fmt(fq.per)} on each statement. No humans were involved.` : ""; paint("tslFin"); } });
    btns.push({ label: orderLabel, id: "tslOrder", cls: "tsl-order", action: () => order() });
    btns.push({ label: `Close ${glyph("back")}`, id: "tslClose", cls: "secondary", action: () => close() });
    const card = H.showScreen(html(), btns, { onBack: () => close(), onTab: d => model(d), focus: keep || 0, cls: "tsl-card" });
    for (const b of card.querySelectorAll("[data-tm]")) b.addEventListener("click", () => setModel(b.dataset.tm));
    for (const b of card.querySelectorAll("[data-tg]")) b.addEventListener("click", () => choose(b.dataset.tg, b.dataset.to));
    for (const b of card.querySelectorAll("[data-tsub]")) b.addEventListener("click", () => { if (!schlep.active()) { CF.schlep = !CF.schlep; CF.armed = false; paint(); } });
    for (const b of card.querySelectorAll("[data-thome]")) b.addEventListener("click", () => homeCharger());
    preview(CF.cfg);
}
function setModel(k) { if (!EV_IDS.includes(k)) return; preview(null); Object.assign(CF, { id: k, cfg: cfgOf(k), armed: false, msg: "" }); CF.log.push({ ev: "model", id: k }); paint("tsl-m-" + k); }
function model(d) { const i = EV_IDS.indexOf(CF.id); setModel(EV_IDS[(i + d + EV_IDS.length) % EV_IDS.length]); }
/** Pick an option (the price + the plinth update at once). */
export function choose(g, o) {
    if (!CF.open || !EV_CONFIG[g] || !EV_CONFIG[g].some(x => x.id === o)) return false;
    CF.cfg = Object.assign({}, CF.cfg, { [g]: o }); CF.armed = false; CF.msg = "";
    CF.log.push({ ev: "choose", g, o });
    paint(`tsl-${g}-${o}`);
    return true;
}
// the car on its plinth wears the configuration being built (put back on close / another model)
function preview(cfg) {
    const E = CF.E && CF.E();
    if (!E) return;
    for (const c of E.cars) {
        if (cfg && c.id === CF.id) { c.show.dress(o => { resetPaint(c.id, o); applyCfg(o, cfg); }); c.previewed = true; }
        else if (c.previewed) { c.show.dress(o => { resetPaint(c.id, o); applyCfg(o, cfgOf(c.id)); }); c.previewed = false; }
    }
}
function resetPaint(id, model) {
    const sk = SKINS[id];
    model.traverse(o => { if (o.isMesh && o.material && o.material.userData.cfgOwn && /^Body(Light|Dark)?$/.test(o.material.name)) o.material.color.set(o.material.name === "Body" ? sk.body : o.material.name === "BodyLight" ? sk.light : sk.dark); });
}
function homeCharger() {
    const FU = ctx.fuel;
    if (!FU || !FU.buyHome) return;
    const homes = (() => { try { return ctx.realestate ? ctx.realestate.owned().filter(h => !h.lost) : []; } catch (e) { return []; } })();
    if (!homes.length) { CF.msg = `It installs at a home you OWN. Ima: "You're NOT drilling into MY wall."`; paint("tsl-home"); return; }
    if (FU.home && homes.length < 2) { CF.msg = `Installed at ${FU.home.address}. Park a Tushla there — it's full next time.`; paint("tsl-home"); return; }
    if (CF.homeArmed !== true) { CF.homeArmed = true; CF.msg = `Tap again: ${FU.home ? `move it for ${fmt(FU.HOME.move)}` : `install it at ${homes[0].address || "your home"} for ${fmt(FU.HOME.price)}`} 💰.`; paint("tsl-home"); return; }
    CF.homeArmed = false;
    const r = FU.buyHome();
    CF.msg = r.ok ? `🏠🔋 Installed at ${r.home.address}.` : r.why === "poor" ? "Not enough coins." : "The screen says no. Calmly.";
    paint("tsl-home");
}

// ── order → delivery ──
export function order() {
    const id = CF.id, own = owns("car", id), L = lines(), tot = L.reduce((a, l) => a + l.price, 0);
    if (own && !tot && inv.selectedSkin !== id && carAway(id)) { CF.msg = `Yours — but it's ${carAway(id)}. Go get it.`; paint("tslOrder"); return { ok: false, why: "away" }; }
    if (own && !tot && inv.selectedSkin !== id && homeLine(id)) { CF.msg = homeLine(id); paint("tslOrder"); return { ok: false, why: "away" }; }
    if (own && !tot) { if (inv.selectedSkin !== id && equipSkin(id)) { ctx.foot.repaintCar && ctx.foot.repaintCar(); CF.msg = "It's out front. It unlocked when it sensed you. Probably."; } paint("tslOrder"); return { ok: true, price: 0 }; }
    const fq = CF.fin && !own ? finQ(id) : null;
    if (fq ? !canPay(tot - fq.loan, "down") : !canPay(tot, "car")) { CF.msg = `Insufficient funds — ${fmt(tot - wallet.coins)} 💰 short. The screen says it very calmly.`; CF.armed = false; paint("tslOrder"); return { ok: false, why: "poor" }; }
    if (!CF.armed) { CF.armed = true; CF.msg = "One more tap. (That's the whole sales process.)"; paint("tslOrder"); return { ok: false, why: "armed" }; }
    CF.armed = false;
    let spent = 0;
    // (features/cars on: the new car is DELIVERED — it stands on the forecourt, she gets in it there — deliver.js, ci/fixes6)
    const toLot = !own && carsLive();
    if (!own) {
        const r = buyCar(id, { equip: !toLot, select: !toLot, financed: fq ? fq.loan : 0 });
        if (!r.ok) { CF.msg = "The screen froze. Then unfroze. Try again."; paint("tslOrder"); return r; }
        spent += r.price;
        if (fq) { ctx.bank.sign(fq, { kind: "car", what: id, label: EV_CARS[id].name }); CF.fin = false; }
    }
    for (const l of L) {
        if (l.sub) { if (schlep.subscribe().ok) spent += l.price; continue; }
        if (!l.g) continue;
        if (buyExtra("carOption", `${id}:${l.g}:${l.o.id}`, l.o.price).ok) { (DS.evPaid[id] = DS.evPaid[id] || []).push(l.g + ":" + l.o.id); spent += l.o.price; }
    }
    DS.evCfg[id] = Object.assign({}, CF.cfg); saveSoon();
    // (buyCar already put her in it — before the configuration was saved: re-skin so it wears it)
    if (!own && !toLot) equipSkin(id);
    if (ctx.car && ctx.car.skinKey === id) ctx.car.setSkin(id);
    emit("dealers:ev", { id, price: spent, cfg: DS.evCfg[id], act: own ? "update" : "order" });
    CF.log.push({ ev: "order", id, spent });
    close();
    deliver(id, own, toLot);
    return { ok: true, price: spent };
}
function deliver(id, own, toLot) {
    const E = CF.E && CF.E(), c = E && E.cars.find(x => x.id === id);
    if (c) CF.roll = { c, t: 0, from: c.obj.position.clone(), h: c.obj.rotation.y, id };
    H.toast(own ? `⚡ Updated — the ${EV_CARS[id].name} has its new look.` : `🚗 Delivery! The ${EV_CARS[id].name} rolls out of the showroom by itself. Nobody's in it. This is normal.`, "gold", { prio: 2, key: "tslOrder" });
    // (to the lot: it rolls out onto the forecourt and STAYS there as her parked car — the rolling showroom model hands
    //  over to it when it stops; no model to roll → there at once. Until then a reload finds it at home — never nowhere)
    if (toLot) {
        const sp = E && E.at, w = forecourt(sp, slotFor(id, EV.full));
        const done = () => { deliverBought(id, sp, EV.full, w); CF.log.push({ ev: "delivered", id, at: w ? "forecourt" : "home" }); };
        if (CF.roll && w) { CF.roll.to = w; CF.roll.done = done; } else done();
        return;
    }
    setTimeout(() => { H.toast(pick(EV_CONFIG.updates), "", { key: "tslUpdate" }); if (ctx.foot && ctx.foot.repaintCar) ctx.foot.repaintCar(); }, 3200);
}
hook("hud", dt => {
    const R = CF.roll;
    if (!R) return;
    R.t += dt;
    const k = Math.min(1, R.t / 3), e = k * k * (3 - 2 * k), fx = Math.sin(R.h), fz = Math.cos(R.h);
    if (R.to) {
        // (to the forecourt spot where her parked car will stand: the showroom model drives there, then hands over)
        R.c.obj.position.set(R.from.x + (R.to.x - R.from.x) * e, R.from.y, R.from.z + (R.to.z - R.from.z) * e);
        const dh = Math.atan2(Math.sin(R.to.h - R.h), Math.cos(R.to.h - R.h));
        R.c.obj.rotation.y = R.h + dh * e;
        if (R.t > 3) { R.c.obj.visible = false; CF.roll = null; if (R.done) R.done(); }
        return;
    }
    R.c.obj.position.set(R.from.x + fx * 9 * e, R.from.y, R.from.z + fz * 9 * e);
    if (R.t > 4.5) { R.c.obj.visible = false; CF.roll = null; }        // (out of the door and off to her: the plinth's empty)
});

// ── 🔑 the test drive from the screen: up to the Lookout and back (drive.js), the car does the talking ──
export function testDrive(id) {
    const E = CF.E && CF.E(), sp = E && E.at;
    if (!sp || owns("car", id)) return false;
    const no = whyNot("tushla");
    if (no) { if (no.trim() && CF.open) { CF.msg = no; paint("tslTest"); } return false; }
    close();
    if (!startDrive("tushla", id, sp, k => openConfig(k))) return false;
    CF.log.push({ ev: "test", id });
    return true;
}

export function close() {
    if (!CF.open) return;
    CF.open = false; CF.armed = false;
    preview(null);
    H.hideScreen();
    if (ctx.state === "footRun" && ctx.cam && ctx.cam.blend) ctx.cam.blend(0.8);
}
export const configDebug = { CF, choose, order, testDrive, total, close, applyCfg, cfgOf, setModel };
