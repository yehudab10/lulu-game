// features/deadsea/kiosk.js — 🍦 the Lowest Kiosk on Earth (the shop kit's one buy card) + the hostel's words (ci/il-sea). Sinks only.
import { ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { GOODS, STOCK, KIT } from "../shops/data.js";
import { choose, say as dsay } from "../../core/dialog.js";
import { FROM } from "../perks/data.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { PLACES } from "../ilhotel/data.js";
import { KIOSK as D } from "./data.js";
import { KIOSK, toWorld } from "./layout.js";
import { here, herLocal, shut, say, F_ } from "./index.js";
const ID = "ds_kiosk";
for (const [id, g] of Object.entries(D.goods)) GOODS[id] = g;
STOCK[ID] = { goods: ["dsPop", "dsToast", "il_mud"], special: ["dsPop"] };
KIT.hours[ID] = { all: "0-6 0-24" }; KIT.keeper[ID] = { buy: D.buy, poor: D.poor, enter: D.hello }; FROM[ID] = D.from;

let busy = false;
/** 🧳 With a Shlepper of hers (features/trade) he also sells by the crate: into her trade bags, sold at home (Mr. Pinter's cosmetics shelf). */
async function crates() {
    const T = ctx.trade && ctx.trade.seller, c = D.crates, o = { emoji: "🏺", color: "#4DB6AC" };
    for (let k = 0; k < 30; k++) {
        const i = await choose(D.who, c.q(T.room), [c.crate(T.price("mud")), c.done], o); if (i !== 0) return;
        const why = T.buy("mud"); if (why) { await dsay(D.who, c[why] || c.away, o); return; }
        H.toast("🏺 A crate of mud, into your Shlepper", "gold", { prio: 3, key: "tradeBuy" }); await dsay(D.who, c.yes[0], o);
    }
}
export async function open() {
    if (busy || !here() || cardOpen() || !ctx.foot.script) return false;
    if (shut()) { say(ctx.il.restSay(D.closed), 3); return false; }
    if (ctx.trade && ctx.trade.on && ctx.trade.seller && ctx.trade.seller.bags > 0) {
        busy = true; let i = 0; try { i = await choose(D.who, D.crates.ask, [D.crates.cold, D.crates.crate(ctx.trade.seller.price("mud")), D.crates.done], { emoji: "🍦", color: "#4DB6AC" }); if (i === 1) await crates(); } finally { busy = false; }
        if (i !== 0) return false;
    }
    const lk = toWorld(KIOSK.x, KIOSK.z), ok = ctx.foot.script({
        update(dt, P, F) { if (F.lulu) { F.lulu.face(lk.x, lk.z, dt, 6); F.lulu.update(dt, { walk: 0 }); } return cardTick(P); }, abort() { if (cardOpen()) closeCard(true); } });
    if (!ok) return false;
    const T = kit.goodsTiles(ID, { onBuy: r => H.toast(`${r.gd.icon} ${r.gd.name}${r.free ? " · free (punch card)" : ""}`, "gold", { prio: 3, key: "shopsBuy" }), onFail: () => { } });
    kit.bell(); openCard({ title: D.title, tiles: T, focus: T[0] && T[0].id, head: () => `${kit.punchRow(ID)} · <small>☀️ ice, toast, mud</small>` }); return true;
}
// 🛏️ THE SALTY PILLOW: features/ilhotel builds the house, the door and the room from the town's row; these are its words
PLACES.dsHostel = {
    name: "The Salty Pillow", he: "הכרית המלוחה", sub: "BUNKS · A FAN · THE FAN IS LOUD", emoji: "🛏️", sign: ["THE SALTY PILLOW", "הכרית המלוחה"], panel: "#F3E3C8", surround: "#FFF8EC", shutter: "#4DB6AC",
    host: { name: "Tikva (the night desk)", colors: { Shirt: "#00897B", Pants: "#4E342E", Hair: "#EF6C00" } }, snorer: { name: "The snorer (top bunk)" }, guitar: { name: "Harmonica guy" },
    lines: {
        offer: p => `A bunk tonight? ${p} coins, a fan, and the lowest pillow in the world. Shake before use.`,
        key: b => `Bunk ${b}. If you wake up crunchy, that's normal. If the bunk is crunchy, that's the last guest.`,
        poor: "No coins, no bunk, sweetheart. But the sherut goes up all night and for the broke it goes free. You have family in Jerusalem? Everybody has family in Jerusalem.",
        back: "Your bunk's still yours. It's still salty. So am I.",
        shabbosNo: "Shabbos: no money till it's out. You booked already? Then go, lie down, that's what it's for.",
        guitar: ["♪ one long note on a harmonica ♪", "He knows two songs. One of them is breathing in.", "\"This one is about the shower.\""],
        snore: ["ZZZRRRRRNK.", "…hhhhhhHHHNNNGK.", "(even the snore is low)"],
    },
    lulu: { bunkSleep: ["I've been lying down all day. Now I'll lie down for the NIGHT.", "Four hundred meters under everybody. ZZZ."], morning: ["Good morning, bottom of the world!", "I slept like a stone. A salted stone.", "Up. The only way there is."] },
    good: "🛏️ a bunk by the water, cheap · 😴 Rested + jet lag gone · the sea at night and first thing in the morning · your day starts here",
    rested: { bunk: PLACES.tlvHostel && PLACES.tlvHostel.rested ? PLACES.tlvHostel.rested.bunk : undefined },
};
export function register() {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "deadseaKiosk", r: 2.4, short: "BUY", pos() { const p = herLocal(), F = F_(); if (!p || ctx.state !== "footRun" || !F || F.phase !== "walk" || cardOpen() || Math.hypot(p.x - KIOSK.x, p.z - KIOSK.z + 2.4) > 6) return null; return toWorld(KIOSK.x, KIOSK.z - 2.4); }, label: () => D.label, act: open });
}
