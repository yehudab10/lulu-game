// features/connect/list.js — 📝 IMA'S LIST KNOWS HER LIFE (ci/polish-connect). The list is the one thing always on her screen, and
// it told a judge with a penthouse to "do a little job". Through day's LIST_HOOKS:
//   • the JOB is hers: a shift at her own work, her office, an order at her shop, her machines — when she has one;
//   • the FUN one is, for a new player most days and later now and then, a place she has never been (leads.js), so the list
//     itself shows her around. Going there ticks it.
// Same rules + pay as every other list item (day/pay.js: once a day). Nothing here on Shabbos / Yom Tov, abroad, in Dina's mode.
import { ctx, on, emit } from "../../core/ctx.js";
import { LIST_HOOKS, AFTER_DINNER } from "../day/index.js";
import { holyNow } from "../storefronts/hours.js";
import { LEADS, pinOf } from "./leads.js";
import { backPin, goPin } from "./favors.js";

/** Tune here. */
export const LIST = { newDays: 6, everyLater: 3, poor: 300 };      // her first 6 finished lists: a new place each day; later one day in 3
const T = () => ctx.talk && ctx.talk.debug;
const live = () => !!(ctx.talk && ctx.talk.on) && !(ctx.region && ctx.region.abroad) && !holyNow();
const q = f => { try { return f(); } catch (e) { return null; } };
const CORP = { aba: "midwood:corp_aba" };

/** Her own work: { id, has() → truthy when it's hers and there is something to do, … a day item }. */
export const WORK = [
    { id: "myShift", icon: "💼", short: "Go to work", kind: "stat", stat: "careersShifts", n: 1, has: () => ctx.careers && ctx.careers.nextShift && ctx.careers.nextShift(),
        get place() { const s = q(this.has); return (s && s.place) || null; }, text: "Go to work: one shift at your job", ima: "go to work, they don't pay you to stand in my kitchen" },
    { id: "myOffice", icon: "🏢", short: "The office", kind: "event", ev: "connect:office", has: () => ctx.corp && ctx.corp.job && ctx.corp.job(),
        get pin() { const j = q(this.has); return j ? CORP[j.co] || "midwood:corp_tower" : null; }, text: "Put in a shift at the office", ima: "go to the office, and don't let them give your chair away" },
    { id: "myShop", icon: "🏪", short: "Your shop", kind: "stat", stat: "shopOrders", n: 1, has: () => ctx.playershops && ctx.playershops.mine && ctx.playershops.mine().length,
        text: "Fill an order at your shop", ima: "somebody ordered from your store, don't keep people waiting" },
    { id: "myRoute", icon: "🥤", short: "Your machines", kind: "stat", stat: "routeCollects", n: 1, has: () => ctx.route && ctx.route.on && ctx.route.S.machines.length,
        text: "Empty one of your vending machines", ima: "empty your machines before somebody else does" },
];
/** A place she's never been, as a list item. Only ones a girl can walk into on any weekday, without a passport or a fortune. */
const GO = {
    lanes: "go bowling, Sheldon's mother asks about you", coney: "take the train to Coney and get some air, you're pale", dent: "see a movie at the Dent, like a person",
    market: "look in at Glatt Mahal, they give out samples", coach: "try the coach once, so I'll know somebody drove carefully", farm: "stop at the farm, Dina wants a report on the goats",
    bank: "open an account at the bank already", manhattan: "go see the city once, and hold your bag", clothes: "buy yourself something nice to wear", kumquat: "go see where they make those phones", hotel: "look in at that hotel by the airport, your aunt keeps asking",
};
export const goId = id => "go:" + id;

const D = () => q(() => T().LC);
const undone = l => { const c = D(); return !!c && !q(() => l.done(c)) && (!l.when || !!q(() => l.when(c))); };
export function init() {
    const add = ctx.day && ctx.day.addItem;
    if (!add) return;
    // (assigning would run the getters once: the row itself is the item)
    for (const w of WORK) { w.named = true; w.can = () => !!q(w.has); ctx.day.addItem("job", w); }
    for (const l of LEADS) if (GO[l.id]) ctx.day.addItem("silly", { id: goId(l.id), named: true, kind: "event", ev: "talk:been:" + l.id, icon: l.icon || "🧭", short: l.name, text: `Go and see ${l.name.replace(/^The /, "the ")}`, ima: GO[l.id],
        get pin() { return pinOf(l, ctx.town && ctx.town.active ? ctx.town.id : "midwood"); } });
    // (a kitchen of her own: now and then Ima's fun is that she eats something she made)
    ctx.day.addItem("silly", { id: "cook", icon: "🍲", named: true, kind: "stat", stat: "homeCooked", n: 1, short: "Cook at home", text: "Cook something in your own kitchen", ima: "make yourself something hot, in your OWN kitchen, a person can't live on pizza",
        can: () => !!q(() => ctx.home.startAt && ctx.realestate.owns(ctx.home.startAt.key) && ctx.purpose), get pin() { const s = q(() => ctx.home.startAt.key); return s ? "mine:" + s : null; } });
    // (somebody she knows is waiting for something: that's the best "fun" there is)
    const F = () => (live() && ctx.talk.carrying ? ctx.talk.carrying()[0] : null), fv = (k, or) => { const x = q(F); return x ? k(x) : or; };
    ctx.day.addItem("silly", { id: "favor", icon: "🫶", named: true, kind: "event", ev: "connect:favorStep", can: () => !!q(F),
        get short() { return fv(x => (x.did ? `Tell ${x.f.by}` : x.f.name), "A favor"); }, get text() { return fv(x => (x.did ? `Go and tell ${x.f.by}` : `${x.f.name} (${x.f.hint})`), "A favor for somebody"); },
        get pin() { return fv(x => (x.did ? backPin(x.f, ctx.town && ctx.town.active ? ctx.town.id : "midwood") : goPin(x.f, ctx.town && ctx.town.active ? ctx.town.id : "midwood")), null); }, ima: "you promised somebody something, a promise is a promise" });
    on("connect:favor", e => { if (e && e.st !== "asked") emit("connect:favorStep", {}); });
    LIST_HOOKS.job.push(d => {
        if (!live()) return null;
        const L = WORK.filter(w => q(w.has));
        return L.length ? L[d % L.length].id : null;
    });
    LIST_HOOKS.silly.push(d => {
        if (!live()) return null;
        if (q(F)) return "favor";
        const days = ctx.day.debug.DAY.days | 0;
        if (days >= LIST.newDays && d % LIST.everyLater) return d % 5 === 0 ? "cook" : null;
        // (one of the next three, a different one each day: "go bowling" six days running was a mother with one idea)
        const tier = T().tierNow(), all = LEADS.filter(x => GO[x.id] && x.tier <= tier && undone(x));
        const there = all.filter(x => q(() => ctx.pins.get(pinOf(x, ctx.town && ctx.town.active ? ctx.town.id : "midwood"))));      // (only where the Map can lead her)
        const L = (there.length ? there : all).slice(0, 3);
        const n = Math.round(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) / 86400000);
        // (later it's every third day: the day itself then always gave the same one of three, and it was bowling again for a month)
        return L.length ? goId(L[(days >= LIST.newDays ? Math.floor(n / LIST.everyLater) : n) % L.length].id) : null;
    });
    // up from the table with the list done, her first evenings: the line on her screen was empty and nobody said a word. Ima does, and
    // the arrow leads there (a ping: one tap puts it away)
    AFTER_DINNER.push(() => {
        const h = new Date().getHours();
        if (!live() || !ctx.town || !ctx.town.active || (ctx.day.debug.DAY.days | 0) > LIST.newDays || h >= 21 || h < 6) return null;
        const tier = T().tierNow(), l = LEADS.find(x => GO[x.id] && x.tier <= tier && undone(x) && String(pinOf(x, ctx.town.id)).startsWith(ctx.town.id + ":"));
        return l ? { line: `You ate? Good. Now ${GO[l.id]}!`, pin: pinOf(l, ctx.town.id) } : null;
    });
    // she's been: whatever made it true, the item on today's list ticks
    const look = () => { if (!ctx.day.debug.S.active) return; for (const it of ctx.day.list()) if (!it.done && it.id.startsWith("go:")) { const l = LEADS.find(x => goId(x.id) === it.id); if (l && !undone(l)) emit("talk:been:" + l.id, {}); } };
    for (const ev of ["stat", "interior:enter", "coney:built", "manhattan:built"]) on(ev, () => setTimeout(look, 900));
    for (const ev of ["corp:shift", "finance:shift"]) on(ev, e => { if (e && e.on === false) emit("connect:office", {}); });
}
