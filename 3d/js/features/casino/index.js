// ─────────────────────────────────────────────────────────────────────────
//  features/casino — 🎰 RESORTS WHIRLED, a real walk-in casino by JFK (roadmap 48 (a); the owner, 2026-12-04: "a full
//  blown casino in game could be fun and worth an 18+ rating for now").
//
//   data.js      every name, line + number (the machines' reels and pay tables, the bets, the warning's 80 %)
//   odds.js      the maths, pure: every game has a REAL house edge (the test checks each machine's return < 1)
//   purse.js     every bet: taken BEFORE the outcome is drawn, settled in the save at once, never below 0, no credit;
//                the ledger (an older save code can't un-lose a bet on this device); the visit (the joke warning)
//   building.js  the building on JFK's landside (the west island by the lot) — reads ctx.airport.at(f, r) only
//   room.js      the casino floor (interiors engine; one shared room): the slot banks, the cage, the tables' corner
//                ("coming soon": blackjack → roulette → craps → poker land one by one), the buffet door, the cast
//   slots.js     a slot machine's card (touch / pad / keys)
//   bagel.js     🥯 Bagel Drop, the first parody game: a peg-board cabinet (a bagel bounces into a bin; the middle is THE HOLE)
//   wheel.js     🎡 the Wheel of Kugel, the second: a money wheel on the wall (her chip on a spot; 1 · 2 · 5 · 10 · 20 · kugel · pickle)
//
//  THE 18+ SWITCH: `ctx.adult` (core/ctx.js) — on for the web, OFF in the iPhone app until the owner approves an 18+ build.
//  Off → the building stands "closed for renovations" (a banner, a ✋ that only says so), no bets anywhere, no 📍 pin, no
//  What's-new note. Dina's mode: no casino at all (not even the building).
//  NO DAILY CAP on bets (the owner's decision — AGENTS golden rule 5's one recorded exception); no casino-only prizes;
//  the 📺 rewarded ad is never offered here (it only exists on the game-over card).
//
//  ctx.casino = { enter(), inside, open (the switch + not Dina), debug }
//  Events: casino:enter · casino:leave · casino:sit {machine} · casino:bet {game, bet, win} · casino:jackpot {machine, win}
//          · casino:warn. Stats (shared save): casinoBets, casinoWins. 3D save: "casino" (purse.js).
//  Multiplayer: one room for everyone (together/rooms.js SHARED.casino — people walking around, the cast's lines on the
//  shared clock); a jackpot rings the bell on every screen in the casino (ctx.mp.event "cjack" — rare: ≥ 100 × the bet).
//  Her bets / coins are her own result (golden rule 11's exception).
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, emit, setState } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { wallet } from "../../core/save.js";
import { pick } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { ID, NAME, FULL, MACHINES, LINES, CAST, BUFFET_PRICE } from "./data.js";
import { place, doorAt, chase, buildingDebug } from "./building.js";
import { roomV, BANKS, CAGE, BJ_TABLE, CRAPS_TABLE, ROUL_TABLE, HE_TABLE, CASINO_DEF, BUFFET } from "./room.js";
import { playHoldem, heDebug } from "./holdem.js";
import { rouletteBuild, rouletteTick, rouletteDispose, playRoulette, publicWire as roulWire, roulDebug } from "./roulette.js";
import { playSlots, slotsDebug } from "./slots.js";
import { playBagel, bagelDebug, BAGEL_SPOT } from "./bagel.js";
import { playWheel, wheelDispose, wheelDebug, WHEEL_SPOT } from "./wheel.js";
import { playBlackjack, bjDebug } from "./blackjack.js";
import { playCraps, crapsDebug } from "./craps.js";
import { hostStart, hostAfterBet, hostTalk, hostLabel, rewardsLine, hostDebug } from "./host.js";
import { floorBuild, floorTick, floorDispose, floorDebug } from "./floor.js";
import { S, V, BOOT, tonight, visitStart, visitEnd, purseDebug } from "./purse.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
/** The casino takes bets right now: the 18+ switch is on and she isn't playing as Dina. */
const open = () => !!ctx.adult && !dina();
const C = { outAt: null, outT: 0, pinned: false, said: 0, boot: false };

// ── the building: kept on the landside while it's built (~once a second, like the terminal's shop sign) ──
function tick() { place(!dina(), !ctx.adult); }
setInterval(() => { try { tick(); } catch (e) { /* the airport's own business */ } }, 800);
hook("hud", dt => { try { chase(ctx.time, dt || 1 / 30); } catch (e) { /* */ } });      // (the marquee's bulbs chase)

// ── the door ──
function doorFrame() {
    const A = ctx.airport;
    if (ctx.state !== "footRun" || !A || !A.inside || dina()) return null;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return null;
    const party = !!(ctx.party && ctx.party.active), roam = party && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
    if (party && !roam) return null;
    const p = ctx.foot && ctx.foot.pos, d = doorAt();
    if (!p || !d) return null;
    if (C.outAt && ctx.time < C.outT && Math.hypot(p.x - C.outAt.x, p.z - C.outAt.z) < 4) return null;
    const dist = Math.hypot(d.x - p.x, d.z - p.z);
    if (dist < 26 && ctx.adult && ctx.interiors.casino && ctx.interiors.casino.warm) ctx.interiors.casino.warm();
    return dist < 30 ? d : null;
}
export function enterCasino() {
    if (!open() || !ctx.interiors.casino) return false;
    const d = doorAt();
    if (!d) return false;
    const at = { x: d.x, z: d.z };
    emit("stat", { id: "footInteriors", n: 1 });
    return ctx.interiors.casino.enter({ exit: () => { setState("footRun", { resume: "interior" }); C.outAt = at; C.outT = ctx.time + 8; }, door: ID, from: "foot" });
}
function closedLine() {
    H.toast(LINES.closed, "", { key: "casinoClosed" });
    if (ctx.banter && ctx.banter.say && ctx.time - C.said > 20) { C.said = ctx.time; try { ctx.banter.say(pick(LINES.closedBubble)); } catch (e) { /* */ } }
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ pos: () => (ctx.adult ? doorFrame() : null), r: 3.0, door: true, walkIn: { id: ID, n: 0.4 }, short: "CASINO",
        label: () => `🎰 GO INTO ${NAME.toUpperCase()}`, act: () => enterCasino() });
    ctx.foot.addSpot({ pos: () => (!ctx.adult ? doorFrame() : null), r: 3.0, short: "CLOSED", label: () => "🚧 Closed for renovations", act: () => closedLine() });
});
// 📍 on the Map (only where it's open: the 13+ app never lists a casino)
on("boot", () => {
    if (C.pinned || !ctx.adult || !ctx.pins || !ctx.pins.add) return;
    C.pinned = true;
    try { ctx.pins.add({ id: "jfk:casino", lap: "jfk", cat: "town", icon: "🎰", name: NAME, sub: "slots · by the JFK parking lot", group: "jfk", arrive: "jfk" }); } catch (e) { console.error("[casino] pin", e); }
});

// ── the room's people + spots (room.js builds the place) ──
async function machine(rt, id) {
    if (!open()) return;
    await playSlots(rt, id, BANKS.find(b => b.id === id));
}
async function cage(rt) {
    const p = rt.byId.cage;
    if (C.boot && (BOOT.held || BOOT.restored)) {
        const lines = [];
        if (BOOT.held) lines.push(LINES.held(BOOT.held));
        if (BOOT.restored) lines.push(LINES.restored);
        BOOT.held = 0; BOOT.restored = 0;
        await rt.say(`💵 ${CAST.cage.name}`, lines.join(" "), { person: p });
        return;
    }
    const n = tonight();
    if (n != null && !C.toldNight) { C.toldNight = true; rt.bubble(LINES.night(n), p.p.obj, 3.8); return; }
    C.toldNight = false;
    rt.bubble(S.bet > 0 && Math.random() < 0.5 ? rewardsLine() : pick(LINES.cage), p.p.obj, 3.4);
}
/** 🍽️ The buffet: a plate for coins → 🍽️ fed (features/perks). Never a coin out. */
async function buffet(rt) {
    const B = LINES.buffet, price = BUFFET_PRICE, p = rt.byId.ladle, o = { person: p };
    if (C.ateAt && ctx.time - C.ateAt < 60) { rt.bubble(B.full, p.p.obj, 3.2); return; }
    const k = await rt.choose(B.who, B.ask[C.ateAt ? 1 : 0], B.plates.map(x => `${x[0]} · ${price} 💰`).concat(["‹ Just smelling"]), o);
    if (!(k >= 0 && k < B.plates.length)) { rt.bubble(B.no, p.p.obj, 2.8); return; }
    if (!wallet.spend(price)) return rt.say(B.who, B.poor.replace("{n}", price), o);
    C.ateAt = ctx.time;
    await rt.say(B.who, B.plates[k][1], o);
    const L = rt.lulu.obj.position; rt.burst({ x: L.x, y: 1.3, z: L.z }, ["#FFD54F", "#8D6E63", "#FFF8E1"], 10, 1.4, 0.035);
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: "the Whirled Buffet" }); } catch (e) { /* a plate is a plate */ }
    rt.bubble(B.yum, rt.lulu.obj, 2.6);
}
async function wheel(rt) {
    if (!open()) return;
    await playRoulette(rt);
}
async function dice(rt) {
    if (!open()) return;
    if (!C.crHello) { C.crHello = true; rt.bubble(pick(LINES.craps.hello), rt.byId.stick.p.obj, 3.4); }
    await playCraps(rt);
}
async function table(rt) {
    if (!open()) return;
    if (!C.bjHello) { C.bjHello = true; rt.bubble(pick(LINES.bj.hello), rt.byId.dealer.p.obj, 3.4); }
    await playBlackjack(rt);
}
roomV.build = rt => {
    // (one title at a time — the coordinator's clutter send-back: the room's banner says the name and fades; the engine's
    //  name pill + the controls hint at the top go; the controls hint shows at the bottom, the first visit only)
    if (rt.chip) for (const k of [".int-title", ".int-hint"]) { const e = rt.chip.querySelector(k); if (e) e.style.display = "none"; }
    if (!S.hinted) { S.hinted = true; H.padHint(rt.hintHtml()); rt.timers.push({ once: true, t: 7, gate: false, fn: () => H.padHint("") }); }
    visitStart();
    emit("casino:enter", {});
    emit("shops:open", { place: "casino", town: "jfk" });
    C.boot = true;
    for (const b of BANKS) {
        const m = MACHINES[b.id];
        rt.hot({ id: "slots_" + b.id, x: b.x, z: b.z, r: 1.6, label: () => `${m.emoji} Play ${m.name}`, action: r => machine(r, b.id), enabled: () => open() });
    }
    rt.hot({ id: "cage", x: CAGE.x + 1.3, z: CAGE.z, r: 1.4, who: "cage", label: () => "💵 Ask the cage how the night's going", action: r => cage(r) });
    rt.hot({ id: "host", x: 3.6, z: 4.0, r: 1.2, who: "host", label: () => hostLabel(), action: r => hostTalk(r) });
    rt.hot({ id: "blackjack", x: BJ_TABLE.x, z: BJ_TABLE.z + 1.25, r: 1.4, who: "dealer", label: () => "🃏 Play blackjack", action: r => table(r), enabled: () => open() });
    rt.hot({ id: "craps", x: CRAPS_TABLE.x, z: CRAPS_TABLE.z + 1.35, r: 1.4, who: "stick", label: () => "🎲 Play craps", action: r => dice(r), enabled: () => open() });
    rt.hot({ id: "holdem", x: HE_TABLE.x, z: HE_TABLE.z + 1.3, r: 1.4, who: "dealer2", label: () => "🂡 Play hold'em", action: async r => { if (open()) await playHoldem(r); }, enabled: () => open() });
    rt.hot({ id: "roulette", x: ROUL_TABLE.x + 0.3, z: ROUL_TABLE.z + 1.3, r: 1.4, who: "croupier", label: () => "🎡 Play roulette", action: r => wheel(r), enabled: () => open() });
    rt.hot({ id: "bagel", x: BAGEL_SPOT.x, z: BAGEL_SPOT.z, r: 1.4, label: () => "🥯 Play Bagel Drop", action: async r => { if (open()) await playBagel(r); }, enabled: () => open() });
    rt.hot({ id: "wheel", x: WHEEL_SPOT.x, z: WHEEL_SPOT.z, r: 1.4, who: "wheel", label: () => "🎡 Spin the Wheel of Kugel", action: async r => { if (open()) await playWheel(r); }, enabled: () => open() });
    rt.hot({ id: "buffet", x: BUFFET.x - 1.25, z: BUFFET.z, r: 1.4, who: "ladle", label: () => `🍽️ Take a plate · ${BUFFET_PRICE} coins`, action: r => buffet(r) });
    // (the cast's lines: on the room's shared clock — everyone in the casino hears the same one)
    rt.every(16, 30, r => { if (!r.disposed) r.bubble(pick(LINES.feder), r.byId.feder.p.obj, 3.2); }, { first: 8 });
    rt.every(18, 34, r => { if (!r.disposed) r.bubble(pick(LINES.change), r.byId.change.p.obj, 3.0); }, { first: 15 });
    rt.every(28, 50, r => { if (!r.disposed) r.bubble(pick(LINES.guard), r.byId.guard.p.obj, 3.0); }, { first: 24 });
    rt.every(30, 55, r => { if (!r.disposed) r.bubble(pick(LINES.host), r.byId.host.p.obj, 3.0); }, { first: 36 });
    hostStart(rt);
    floorBuild(rt);
    rouletteBuild(rt, ROUL_TABLE);
};
roomV.dispose = () => { visitEnd(); floorDispose(); rouletteDispose(); wheelDispose(); emit("casino:leave", {}); };
roomV.tick = (rt, dt) => { try { floorTick(rt, dt); rouletteTick(rt, dt); } catch (e) { console.error("[casino] floor", e); } };
// 🤵 Lenny watches the bets (a new tier, a big night → he waves her over — host.js)
on("casino:bet", e => { try { if (roomV.rt && !roomV.rt.disposed) hostAfterBet(roomV.rt, (e && e.bet) || 0); } catch (err) { console.error("[casino] host", err); } });

// 🔔 another player hit a jackpot in here: the bell rings on this screen too
on("mp:event", e => {
    try {
        if (!e || e.k !== "cjack" || !e.d || ctx.state !== "interior" || !roomV.rt || roomV.rt.disposed) return;
        const m = MACHINES[e.d.m]; if (!m) return;
        const rt = roomV.rt;
        for (let i = 0; i < 4; i++) tone(988, 0.1, "square", 0.05, 0, i * 0.18);
        rt.bubble(LINES.jackpotThem(m.name), rt.byId.change.p.obj, 3.4);
    } catch (err) { /* */ }
});

ctx.casino = {
    enter: enterCasino,
    /** 🎡 for the online update (multiplayer › me.cr): [joined, the spin she has a roulette bet on | −1] — in the casino only. */
    publicWire: () => roulWire(),
    get inside() { return !!(V.inside && roomV.rt && !roomV.rt.disposed); },
    get open() { return open(); },
    debug: { C, S, V, BOOT, building: buildingDebug, slots: slotsDebug, bj: bjDebug, craps: crapsDebug, host: hostDebug, floor: floorDebug, roul: roulDebug, he: heDebug, bagel: bagelDebug, wheel: wheelDebug, purse: purseDebug, def: CASINO_DEF, doorFrame, doorAt, tick, MACHINES, FULL },
};
