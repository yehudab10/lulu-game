// features/apartments — 🏢 THE PARKWAY ARMS, 280 Ocean Parkway: the apartment house in Midwood. An apartment is a home like any other (features/realestate: the same registry,
// realtor, tax, selling, decorating, friends) behind a door on a floor.
//   data.js   numbers, ids, names, prices        model.js + place.js + grow.js   the building on the street, and the floors added later
//   parts.js  the lobby, the hallways, the cab   elevator.js the ride            inside.js the room they stand in        lines.js what people say
//   flat.js + view.js   a flat from the inside with its big window (also for a page without the game's services)
//   gift.js   an apartment given to her, once    ../realestate/flats.js          which flats exist, whose they are, which are for sale
//
//   ctx.apartments = { on, enter(opts), goUp(id), elevator: { stopAt(floor), riding }, super: { hand(id, line) }, give(), given, floors(), parse(id), debug }
import { ctx, on, emit, hook, setState, registerState } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import * as kit from "../shops/kit.js";
import { slotById, optOf } from "../decor/data.js";
import { SWITCH, HOUSE, TOWN, UNITS, PRICE, parse, idOf, spoken, priceOf, FLOORS } from "./data.js";
import * as IN from "./inside.js";
import { E } from "./elevator.js";
import { SUPER, LULU } from "./lines.js";
import * as GF from "./gift.js";
import { CUR } from "../realestate/house.js";
import { grow, growTick } from "./grow.js";
import * as SPOT from "./spot.js";

const pick = a => a[Math.floor(Math.random() * a.length)], fmt = n => Math.round(n).toLocaleString("en-US");
GF.HOST.inside = id => !!(CUR.rt && CUR.rec && CUR.rec.id === id);
let OUT = null;          // the way out: the sidewalk she came from
const dina = () => !!(ctx.G && ctx.G.mode === "dina"), RE = () => ctx.realestate || null, FL = () => RE() && RE().flats;
export const aptOn = () => SWITCH.on && !dina();
const chased = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));          // (as at every front door: not with a cop behind her)
const spot = () => (aptOn() && !chased() && ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot("apartments") : null);

// ── whose door is it? ──
const mine = id => !!(RE() && RE().owns(id)), held = id => !!(RE() && RE().held(id));
const hers = f => { const o = []; if (RE()) for (let u = 1; u <= UNITS; u++) { const id = idOf(f, u); if (mine(id)) o.push(id); } return o; };
const forSale = id => { const r = RE() && RE().home(id); return r && !RE().locked() && RE().debug.isListed(id) ? r : null; };
Object.assign(IN.HOST, {
    floors: () => (FL() ? FL().floorsNow() : IN.HOST.all()), shabbos: () => holyNow(), mine: f => typeof f === "number" && hers(f).length > 0,
    /** What hangs on this floor's doors (parts.js › dress). */
    hall(f) { const M = {}; for (let u = 1; u <= UNITS; u++) { const id = idOf(f, u); if (mine(id)) { const D = RE().debug.S.decor[id] || {}, c = optOf(slotById("door"), D.door || "pink"); M[u] = held(id) ? { held: true } : { mine: true, color: c && c.color, by: D.porch }; } else { const o = RE() && RE().ownerOf(id); if (o && o.seized) M[u] = { held: true }; else if (!o && forSale(id)) M[u] = { sale: true }; } } return M; },
    label(a) {
        if (!RE()) return null; const id = a.id; if (mine(id)) return held(id) ? `🏛️ ${a.label}: SEIZED. Ask the court` : `🔑 ${a.label}: go home`; const o = RE().ownerOf(id); if (o) return o.seized ? `🏛️ ${a.label}: SEIZED` : o.friend ? (RE().friendInside(id) ? `👯 ${a.label}: join ${o.name} inside` : `🚪 ${a.label}: ${o.name} lives here`) : `🚪 ${a.label}: ${o.name}`;
        const r = forSale(id); return r ? `🪧 ${a.label} FOR SALE · ${fmt(RE().valueOf(r))} 💰. ${kit.open("realty") ? "Look inside" : kit.closedLine("realty")}` : null;
    },
    open(rt, a) {
        const id = a.id; if (IN.debug.anyDoor) { toFlat(rt, a); return true; } if (!RE()) return false; const say = l => { rt.bubble(l, rt.lulu.obj, 2.8); return true; };
        if (mine(id)) { if (!held(id)) { toFlat(rt, a, "owner"); return true; } const h = RE().registry.get(id); if (h.ruled) return say("The court said no. The door heard."); RE().hearing(RE().home(id)).then(() => { if (!rt.disposed && !held(id)) IN.again(rt); }); return true; }
        const o = RE().ownerOf(id); if (o) { if (o.friend && RE().friendInside(id)) { toFlat(rt, a, "visit", o.name); return true; } if (o.seized) return say(LULU.sold[0]); IN.knock(); return say(pick(LULU.theirs(o.name))); }
        const r = forSale(id); if (r) { if (!kit.open("realty")) return say("The realtor's closed. The door is just a door today."); toFlat(rt, a, "viewing"); return true; }
        IN.knock(); return Math.random() < 0.35 ? say(pick(LULU.sold)) : false;
    },
    async mail(rt) {
        const L = RE() ? RE().owned().filter(h => parse(h.id) && !h.lost) : []; if (!L.length) return void rt.bubble(pick(LULU.mail), rt.lulu.obj, 3); const bills = L.flatMap(h => RE().bills(h.id).filter(b => !b.paid));
        if (bills.length) return void (await rt.say(L.length === 1 ? L[0].address : HOUSE.address, RE().lettersOf(bills), { emoji: "📬" })); rt.bubble(pick(LULU.mine), rt.lulu.obj, 3);
    },
    async talk(rt, p) {
        const say = l => rt.say(SUPER.name, l, { emoji: SUPER.emoji, person: p }), S = GF.S; if (!RE()) return false;
        if (S.renum) { S.renum = ""; saveSoon(); const id = GF.givenId(), a = id && parse(id); if (a) { await say(SUPER.renum(spoken(a))); return true; } }
        if (holyNow()) return false;
        if (S.given && !GF.givenId()) { const i = await rt.choose(SUPER.name, SUPER.backAsk, [SUPER.backYes, SUPER.backNo], { emoji: SUPER.emoji, person: p }); if (i !== 0) return true; const g = await GF.give(); if (rt.disposed) return true; if (g.ok) await IN.handKey(rt, parse(g.id)); else await say(SUPER.backPoor); return true; }
        const grown = FL().topNow() > FLOORS.top; if (grown && Math.random() < 0.5) { await say(pick(SUPER.growing)); return true; }
        if (!RE().count() || Math.random() < 0.2) { const c = FL().flatsFor().sort((a, b) => RE().valueOf(a) - RE().valueOf(b))[0]; if (c && (!S.told.cheap || Math.random() < 0.5)) { S.told.cheap = 1; saveSoon(); await say(pick(SUPER.cheap(c.flat, fmt(RE().valueOf(c))))); return true; } }
        return false;
    },
});

// (from one room straight into the next: the state between them — a room can't open while the one before it is still the state; as features/subway does it)
registerState("aptStep", { hud: true, touch: false, pausable: false, world: false, driving: false, update() { if (ctx.stateT > 0.6 && OUT) OUT(); } });
function through(id, opts) { if (ctx.state === "interior") setState("aptStep"); let ok = false; try { ok = ctx.interiors[id].enter(opts) !== false; } catch (e) { console.error("[apartments] " + id, e); } if (!ok && OUT) OUT(); return ok; }
/** Into the building (opts: place, unit). The way out is always the sidewalk she came from. */
export function enter(opts = {}) {
    const I = ctx.interiors[IN.ROOM]; if (!I || !aptOn()) return false;
    if (!opts.again) OUT = null; const back = OUT || (OUT = () => setState("footRun", { resume: "interior" }));
    return through(IN.ROOM, { exit: back, door: IN.ROOM, from: "foot", place: opts.place, unit: opts.unit });
}
/** From the hallway through a door: the apartment is features/realestate's own room, and its door leads back here. mode: "owner" | "viewing" | "visit" (owner: whose) */
export function toFlat(rt, a, mode = "owner", owner = null) {
    const H = ctx.interiors.realestateHouse; if (!H || !RE()) return false; const rec = RE().home(a.id); if (!rec || !RE().flatIn(rec, mode, owner)) return false;
    rt.opts.exit = () => through("realestateHouse", { door: "realestateHouse", from: "apt", exit: () => enter({ again: true, place: a.floor, unit: a.unit }) }); H.warm(); rt.leave(); return true;
}
/** (features/realestate › goto.js) She's put down at the building's door: on up, to the hallway in front of apartment `id`. */
export function goUp(id) { const a = parse(id); if (!a || !aptOn()) return false; setTimeout(() => { if (ctx.state === "footRun") enter({ place: a.floor, unit: a.unit }); }, 60); return true; }

on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("aptStep");
    if (ctx.pins && ctx.pins.add && SWITCH.on) ctx.pins.add({ id: "midwood:apartments", town: TOWN, spot: "apartments", cat: "town", icon: "🏢", name: HOUSE.short, get sub() { return "apartments · 280 Ocean Parkway"; } });
    if (ctx.pins && ctx.pins.good && SWITCH.on) ctx.pins.good("midwood:apartments", "An apartment of your own. The smallest ones are the cheapest homes in town.");
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.6, door: true, room: IN.ROOM, short: "ENTER", pos: spot, label: () => `🏢 ENTER ${HOUSE.name}`, walkIn: { id: IN.ROOM }, act: () => enter() });
});
/** Whoever has the coins for the cheapest apartment and no home of her own hears about it, once: from Ima, or from somebody on the street (features/connect › tales "parkwayArms"). */
function word() { const S = GF.S; if (S.told.word || !RE() || !aptOn() || wallet.coins < PRICE.back[0] || !(ctx.town && ctx.town.active && ctx.town.id === TOWN)) return; S.told.word = 1; saveSoon(); if (!RE().count()) emit("apartments:cheap", { n: priceOf(parse(idOf(FLOORS.first, UNITS))) }); }
let wT = 0; on("town:enter", () => { wT = 0; });
hook("hud", dt => { if ((wT += dt) < 2) return; wT = 0; try { word(); growTick(aptOn()); } catch (e) { console.error("[apartments]", e); } });

ctx.apartments = {
    get on() { return aptOn(); }, enter, goUp, parse, idOf, top: FLOORS.top, floors: () => IN.HOST.floors(),
    elevator: { stopAt: f => E.stopAt(f), get riding() { return E.phase === "ride"; } },
    /** The super, while she's in the lobby: he hands her the key to apartment `id` and says which one ("Fourteen C."), or `line`. → a promise */
    super: { name: SUPER.name, hand: (id, line) => IN.handKey(IN.NOW.rt, parse(id), line) },
    /** An apartment nobody owns, hers for one coin, once (gift.js) · take, paidFor, stuff: the same, given (and furnished) on Story Mode's page (features/fivemin/door.js). */
    give: () => GF.give(), take: g => GF.take(g), paidFor: (id, n) => GF.paidFor(id, n), stuff: t => GF.stuff(t), get given() { return GF.givenId(); },
    debug: Object.assign(IN.debug, { SPOT, IN, E, GF, toFlat, spot, grow, word, HOST: IN.HOST, anyDoor: false }),
};
