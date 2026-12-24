// features/jewels — 💎 KARATNIK, the diamond jeweler on Gelt Street (roadmap 97; the owner, 2026-12-23: "A diamond jeweler for certain jewelry she could wear could be on gelt street as well").
//   data.js the pieces, prices, lines · fit.js measures her · forge.js + pieces.js make the pieces · worn.js puts them on her (in her one mesh) · store.js what she owns · show.js a piece by itself
//   business.js + rules.js + lines.js what else he does (sell, lend, insure, look, engrave, hand back) · notice.js people notice
//   thieves.js the pickpocket goes for a piece (and it comes back) · bag.js 📱 My stuff › My jewelry · crooked.js the stone that is glass, the man with the coat, his case with a bad lock
//   street.js the shopfront · shop.js + shop-set.js the room, the trays, the bargaining · mirror.js the lens · box.js her jewelry box at home
// Service: ctx.jewels { on, worn() → { place: id }, code(), worth(), carats(), shine() 0…4, owns(id), count(), openBox(rt), give(id), putOn(id), takeOff(place), debug }
// Events: jewels:changed { on, why } · jewels:own { id, paid } · jewels:lost { id, why } · jewels:try { id, on }. Save: store("jewels"). Friends: the 7th field of an outfit (clothes/wear.js › EXTRA).
// Nothing for Dina's mode; shut on Shabbos + Yom Tov; nothing holy is a piece.
import { ctx, on, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { EXTRA, wearDebug } from "../clothes/wear.js";
import { SWITCH, PIECES, pieceOf } from "./data.js";
import * as ST from "./store.js";
import { cleanCode, hang, STATS, loadPieces } from "./worn.js";
import { shopDebug, addBusiness, HOOKS, ready } from "./shop.js";
import * as street from "./street.js";
import { openBox, NOTES } from "./box.js";
import { picture } from "./show.js";
import { businessDebug, letter } from "./business.js";
import { noticeDebug } from "./notice.js";
import { thief, giveaway, thievesDebug } from "./thieves.js";
import { crookedDebug } from "./crooked.js";
import { bagDebug } from "./bag.js";
if (SWITCH.on) {
    EXTRA.clean = cleanCode; EXTRA.mine = () => ST.code(); EXTRA.hang = (obj, code) => { if (code || obj.userData.jwWant) hang(obj, code); };
    ST.onRedress(() => { try { wearDebug.redressMine(); } catch (e) { console.error("[jewels] dress", e); } }); on("jewels:changed", () => { if (ctx.clothes && ctx.clothes.tellFriends) ctx.clothes.tellFriends(); });
    if (ST.code()) loadPieces().catch(() => { });          // (she has something on: its shape comes with the rest)
    hook("hud", dt => { try { street.tick(dt || 1 / 60); } catch (e) { console.error("[jewels] street", e); } });
}
ctx.jewels = {
    get on() { return ST.on(); }, pieces: PIECES, piece: pieceOf, worn: ST.worn, code: ST.code, worth: ST.worth, carats: ST.carats, shine: ST.shine, owns: ST.has, count: () => (ST.on() ? ST.owned().length : 0),
    openBox, give: ST.give, putOn: ST.putOn, takeOff: ST.takeOff, wear: ST.wear, picture, enter: street.enter, ready, addBusiness, addRoomHook: f => HOOKS.push(f), thief, giveaway, hangNear: (o, c) => hang(o, c, 0),
    /** ☂️ window 2 (features/insure): what isn't insured yet, and a week on all of it, at Mr. Karatnik's own price and terms */
    insurable: () => ST.owned().filter(p => !ST.S.own[p.id].at && !ST.S.own[p.id].ins && !ST.S.own[p.id].hot && ST.S.own[p.id].known !== "glass").map(p => ({ id: p.id, premium: businessDebug.R.premiumOf(p.price) })),
    insureAll() { for (const x of ctx.jewels.insurable()) ST.S.own[x.id].ins = (ST.S.days | 0) + businessDebug.R.N.insure.days; saveSoon(); },
    debug: { S: ST.S, ST, STATS, shop: shopDebug, street, NOTES, hang, biz: businessDebug, notice: noticeDebug, thieves: thievesDebug, crooked: crookedDebug, bag: bagDebug },
};
