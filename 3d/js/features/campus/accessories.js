// features/campus/accessories.js — 🎧 the flagship store's ACCESSORIES SHELF: shop-kit goods (shops/data.js › STOCK.kumquat:
// Kumquat Buds, a lanyard, coffee; the Keynote Mug as the week's rare one) on the shops' own buy card — so ci/freedom's
// 🤏 Pocket it works here through its own engine (shops/lift.js › liftInRoom: Noa blocks the door, pay / put it back / run;
// LIFT.watch.kumquat = 0.8: a phone store's security). The phones stay phonestore's (its own card).
import { emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import * as kit from "../shops/kit.js";
import * as LF from "../shops/lift.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay, repaint } from "../shops/card.js";

export const PLACE = "kumquat";
const pick = a => a[Math.floor(Math.random() * a.length)];
const KEEPER = "maven", KEEPER_NAME = "Noa the Maven";
/** The card, as a room mode (the store's ✋ "the accessories wall"). */
export function accessoriesCard(rt) {
    const k = rt.byId[KEEPER], o = k ? k.p.obj : rt.lulu.obj;
    const say = (t, sec = 2.6) => { if (!rt.disposed) rt.bubble(t, o, sec); };
    const tiles = kit.goodsTiles(PLACE, {
        onBuy: r => {
            const gd = r.gd;
            H.toast(`${gd.icon} ${gd.name}`, "gold", { prio: 3, key: "campusAcc" });
            say(pick(["Great choice. It's orange.", "That's the one the engineers fight over.", "Want a bag? It's also orange."]));
            emit("campus:accessory", { id: gd.id, price: r.paid != null ? r.paid : gd.price });
        },
        onFail: r => { if (r.why === "poor") say("A little short? The lanyard's cheaper. It's still a lanyard."); else if (r.why === "owes") { const t = LF.owesLine(PLACE); say(t, 3); cardSay(t); } },
    }).filter(Boolean);
    return rt.runMode({
        start() {
            const buttons = LF.buttons({ place: PLACE, start: gd => {
                closeCard(true);
                rt.wait(0.15).then(() => { if (!rt.disposed) LF.liftInRoom(rt, { place: PLACE, gd, keeper: KEEPER, name: KEEPER_NAME, slot: null }); });
            }, say: t => { say(t, 3); cardSay(t); }, refresh: () => repaint() });
            openCard({ title: `<span class="pst-t">KUMQUAT</span> · Accessories`, tiles, focus: tiles[0] && tiles[0].id, buttons,
                head: () => `<small>🕐 ${kit.todayLine(PLACE)}</small>`, onPoor: () => say("A little short? The lanyard's cheaper.") });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); },
    });
}
