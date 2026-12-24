// ─────────────────────────────────────────────────────────────────────────
//  features/roadster — 🛸 THE TUSHLA LUFTMENSCH (roadmap 106, ci/roadster; plan + hand-over: 3d/docs/next/ci-roadster.md): a car that goes up a little and comes
//  down again. Not for sale (ask the man who sweeps), not for the road (ask the Permits window), and the dearest thing on wheels.
//
//  data.js numbers + words · model.js the body (a car.js KIT) · air.js up and down (pure) · fly.js her hands on it · sound.js · law.js what cops see ·
//  papers.js City Hall · field.js + places-data.js Getzel's field, where it may fly · evening.js the launch evening · night.js off the floor · get.js the broom, the crate, the wrench · index.js the skin, the save, what others ask
//
//  ctx.roadster = { on, mine, flying, tiles(art) (carcare's body shop), debug }
//  events: roadster:bought { how } · roadster:crate · roadster:built { ok } · roadster:peek · roadster:up { ramp } · roadster:land { g: soft | ok | hard | bad | lost, v, t, top }
//          roadster:field { phase: go | done, t, best } · roadster:hoop { i, ok } · roadster:cart · roadster:evening { phase: in | drive | over | sold | let | poor | abort } · roadster:night { phase: in | seen | full | alarm | away | plate | back }
//          roadster:roof { car } · roadster:rope · roadster:overcop · roadster:ticket { what, n } · roadster:paper { kind, phase } · roadster:permit
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { SKINS } from "../../car.js";
import { PAID, SKIN_SHOP } from "../garage/data.js";
import { ID, CAR, CRATE, SWITCH } from "./data.js";
import "./model.js";
import { initFly, flyDebug, friend } from "./fly.js";
import { initLaw, lawDebug } from "./law.js";
import { initPapers, stamp, drawer } from "./papers.js";
import { initGet, mine, tiles, getDebug } from "./get.js";
import { initEvening, eveningDebug } from "./evening.js";
import { initNight, nightDebug, locked, away } from "./night.js";
import { initField, inField, fieldDebug } from "./field.js";

// (always registered, the switch off or not: a save that owns one keeps its car)
SKINS[ID] = { name: CAR.name, body: CAR.body, light: CAR.light, dark: CAR.dark, top: CAR.top, acc: CAR.acc, grip: CAR.grip, brake: CAR.brake, nitro: CAR.nitro, perks: CAR.perks, kit: CAR.kit, marque: CAR.marque, ev: CAR.ev, luft: SWITCH.on, eye: CAR.eye };
SKIN_SHOP[ID] = { price: CAR.price, flavor: CAR.flavor, stripe: CAR.stripe, where: CAR.where };

const S = store("roadster", { v: 1, how: "", met: 0, asked: 0, saw: 0, crate: 0, tank: "", nuts: null, permit: 0, stampDay: 0, paper: null, papers: 0, tickets: 0, flights: 0, best: 0, soft: 0, bad: 0, spent: 0, told: 0, field: 0, fields: 0, eve: 0, hot: 0, taken: 0, nightFail: 0 });
// (what she paid for it: off the floor at night = nothing, whatever plate it has now. Else: take it, leave it to somebody, take it again)
PAID[ID] = () => (S.how === "night" ? 0 : S.how === "crate" ? CRATE.price : CAR.price);
ctx.roadster = {
    get on() { return SWITCH.on; }, get mine() { return SWITCH.on && mine(); }, stolen: k => k === ID && S.how === "night" && mine(), get flying() { const J = ctx.play && ctx.play.jump; return !!(J && J.pilot); }, tiles, friend, inField, get locked() { return SWITCH.on && locked(); }, get away() { return away(); }, get papers() { return S.permit >= 3 ? "permit" : S.paper ? S.paper.kind : ""; },
    debug: { S, ID, fly: flyDebug, law: lawDebug, get: getDebug, field: fieldDebug, evening: eveningDebug, night: nightDebug, stamp: d => stamp(S, d), drawer: k => drawer(S, k) },
};
on("boot", () => { initFly(S); initLaw(S); if (!SWITCH.on) return; initPapers(S, mine); initGet(S); initField(S); initEvening(S); initNight(S); });
// a toll plaza, passed over the arm: the camera looks up too (manhattan/toll.js)
on("manhattan:toll", e => { if (e && e.how === "over") emit("stat", { id: "luftTolls", n: 1 }); });
