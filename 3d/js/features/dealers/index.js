// ─────────────────────────────────────────────────────────────────────────
//  features/dealers — 🏎️ THE LUXURY CAR DEALERSHIP (+ stage 2: the EV dealership across the highway).
//  The owner (2026-11-27): "a car dealership for real good luxury cars somewhere near the highway… better cars than what
//  uncle Refael sells… a sales man and with real negotiating and upselling packages. And real luxuries for certain cars."
//
//   MAZELATI OF MONSEY ("hand-built in Monsey, Italy") — a pull-off on the right at lap metre LAP_M (data.js), once a lap,
//   address "hw:mazelati": a glass showroom (models.js, code-built), four cars on white pedestals out front (real car
//   clones with the marque's body kit, spawned only when she's near), SAL MAZEL at the door.
//     ✋ at a car → the card (every model: stats on a longer scale than Refael's, the perks, the sticker) → "🤝 Talk to Sal"
//     → the HAGGLE (haggle.js) → the F&I office (real options that work — perks.js — and nonsense that doesn't) → the car
//     is hers: her car out front takes the new paint + kit (no teleport; ci/cars will decide where the old one waits).
//   The cars are new car ids (car.js SKINS + garage/data.js SKIN_SHOP, registered at import, before the car is made):
//   real stat steps over Refael's (0.9–1.30) and a bigger nitro tank — a long-term coin SINK (6,000–38,000).
//   Every purchase goes through garage/buy.js (buyCar with the haggled price; buyExtra for options / packages).
//
//  ctx.dealers = { open(id), haggle(id), perks(id), has(k), debug }
//  Events: dealers:haggle {id, phase: start|deal|walked|poor, price, sticker} · dealers:option {id, opt, price} ·
//          dealers:nonsense {id, price} · dealers:perk {k}
//  Stats: dealersNonsense. 3D save: "dealers" (perks.js DS).
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, emit, css } from "../../core/ctx.js";
import { SKINS, KITS } from "../../car.js";
import { LAP, lapS } from "../../world.js";
import { paved } from "../../core/driving.js";
import { models, ensureModels, cloneWithColors, findNodes } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { SKIN_SHOP, SKIN_KEYS, STAT_ROWS, inv, syncInv } from "../garage/data.js";
import { owns, equipSkin } from "../garage/buy.js";
import { addPlace, local, sayAt } from "../world/places.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay } from "../shops/card.js";
import { LUX, LUX_CARS, LUX_IDS, LAP_M, SAL, OPTIONS, BUILT_IN } from "./data.js";
import { SHOW } from "./models.js";
import { showCarOf } from "./showcar.js";
import { lotWalls, inLot, inside, doors, roomLens } from "./lot.js";
import { salTick, salReset, noteArrival, cameAs, salAt } from "./sal.js";
import { startDrive, whyNot, driveDebug } from "./drive.js";
import { tone } from "../parking/sfx.js";
import { haggle, remembered } from "./haggle.js";
import { DS, perksOf, hasPerk, perksDebug } from "./perks.js";
import { openTablet, evDebug } from "./ev.js";
import { openLux, luxDebug } from "./lux.js";
import { deliverBought } from "./deliver.js";
import { schlep } from "./schlep.js";
import { otherKit, myCfg } from "./config.js";

// ── the cars join the game's car list (before the car is made: app.js imports features first) ──
for (const [id, c] of Object.entries(LUX_CARS)) {
    SKINS[id] = { name: c.name, body: c.body, light: c.light, dark: c.dark, top: c.top, acc: c.acc, grip: c.grip, brake: c.brake,
        nitro: c.nitro, perks: c.perks, kit: "mazelati", marque: "mazelati" };
    SKIN_SHOP[id] = { price: c.price, flavor: c.flavor, stripe: c.stripe, where: "Mazelati of Monsey, off the highway (half a mile past the lap line)" };
    if (!SKIN_KEYS.includes(id)) SKIN_KEYS.push(id);
}

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const LUX_AT = [];
for (let n = -25; n * LAP < 400000; n++) LUX_AT.push(n * LAP + LAP_M);
const D = { spots: [], cars: [], sal: null, saidHi: false, busy: false };
const dead = new WeakSet();
on("chunk:dispose", ({ chunk }) => { dead.add(chunk); D.spots = D.spots.filter(s => s.chunk !== chunk); });
const live = sp => sp && sp.obj && sp.chunk && !dead.has(sp.chunk);

// ── the pull-off: asphalt for the car, trees kept off, a sign before it ──
paved.push((s, d) => (d > 8.8 && d < 46 && Math.abs(lapS(s) - LAP_M) < 20 ? 2 : 0));
on("boot", () => { const w = ctx.world; if (w && w.reserve) for (const s of LUX_AT) { w.reserve(s - 34, s + 34, 1, 7.5, 50); (w.dry = w.dry || []).push({ s0: s - 34, s1: s + 34, d: 56, ramp: 160 }); } });          // (dry: no sea under it on the coast — journey/env.js)
function walls(spot) {
    const S = SHOW, D0 = S.desk, B = S.bar, L = S.sofa, T = [];
    for (const x of [-1.1, 0, 1.1]) T.push([D0.x + x, D0.z, 0.7]);
    for (const x of [-0.8, 0.8]) T.push([D0.x + x, D0.z + 1.75, 0.55]);
    for (let x = -2.2; x <= 2.21; x += 0.88) T.push([B.x + x, B.z + 0.5, 0.55]);
    for (let x = -1.8; x <= 1.81; x += 1.2) T.push([B.x + x, B.z + 1.5, 0.24]);
    T.push([S.engine.x, S.engine.z, 1.55], [L.x - 0.9, L.z - 1.2, 0.55], [L.x, L.z - 1.2, 0.55], [L.x + 0.9, L.z - 1.2, 0.55], [L.x + 2.1, L.z - 0.3, 0.5], [L.x + 2.1, L.z + 0.8, 0.5], [L.x - 0.1, L.z + 0.35, 0.7], [-11.8, -4.2, 0.5], [11.8, -4.2, 0.5], [-11.6, -13.6, 0.55]);
    return lotWalls(spot, S, T);
}
addPlace({
    id: "mazelati", kind: "dealer", name: LUX.full, icon: LUX.emoji, verb: "stop at Mazelati",
    where: mode => (mode === "cruise" || mode === "party" ? LUX_AT : []),
    model: "dealers_mazelati", d: LUX.d, side: 1, bay: { half: 18, d0: 9, d1: 28 }, dur: 2.4,
    sign: { d: 10.4, bg: LUX.sign.bg, w: 5.0, h: 2.8, tw: 512, th: 300, lines: LUX.sign.lines },
    colliders: spot => walls(spot),
    built: spot => { D.spots = D.spots.filter(s => live(s) && s.key !== spot.key); D.spots.push(spot); },
    host: spot => { const p = local(spot, SHOW.sal.x, SHOW.sal.z, {}); return { x: p.x, y: 1.8, z: p.z }; },
});

// ── her nearest live showroom (its chunk still standing) ──
function nearSpot(max = 120) {
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!me) return null;
    let best = null, bd = max;
    for (const sp of D.spots) {
        if (!live(sp)) continue;
        const d = Math.hypot(sp.x - me.x, sp.z - me.z);
        if (d < bd) { bd = d; best = sp; }
    }
    return best;
}
function padWorld(sp, k) { const p = SHOW.pads[k]; const w = local(sp, p.x, p.z, {}); return { x: w.x, z: w.z }; }

roomLens(() => D.at, SHOW);

// ── the cars on show + Sal: spawned near her, dropped far away (nothing loaded on the open road) ──
function anchorsOf(obj) { const a = {}; obj.traverse(o => { if (o.name && o.name.startsWith("Anchor_")) a[o.name.slice(7).replace(/\d+$/, "")] = o; }); return a; }
function showCar(id) {
    const sk = SKINS[id];
    const o = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark });
    for (const n of findNodes(o, "Driver")) n.visible = false;
    for (const n of findNodes(o, "Hair_")) n.visible = false;
    if (sk.kit && KITS[sk.kit]) KITS[sk.kit](o, anchorsOf(o), sk);
    return showCarOf(o);
}
function dropShow() {
    for (const c of D.cars) c.show.dispose();
    D.cars = [];
    if (D.sal) { D.sal.obj.removeFromParent(); D.sal = null; }
    D.at = null;
}
hook("hud", dt => {
    const sp = nearSpot(150);
    if (sp && nearSpot(70)) noteArrival();
    if (!sp || !models.lulu) { if (D.at) dropShow(); return; }
    if (D.at !== sp) {
        dropShow();
        D.at = sp;
        LUX_IDS.forEach((id, k) => {
            const p = padWorld(sp, k), show = showCar(id), obj = show.obj;
            obj.position.set(p.x, 0.2, p.z);
            obj.rotation.y = sp.rot + (k < 2 ? 0.55 : -0.55);
            ctx.scene.add(obj);
            D.cars.push({ id, obj, show, k });
        });
        if (models.npcMan) {
            D.sal = spawnPerson("npcMan", { colors: SAL.colors });
            D.sal.obj.name = "SalMazel";
            D.sal.obj.rotation.y = sp.rot; salReset(sp);
            ctx.scene.add(D.sal.obj);
        }
    }
    for (const c of D.cars) c.obj.rotation.y += dt * 0.12 * (c.k % 2 ? 1 : -1);     // (turntables)
    // (out on a test drive he sits in the car: nobody at the door)
    const out = driveDebug.T.on && driveDebug.T.sal;
    if (D.sal) { D.sal.obj.visible = !out; if (!out) salTick(dt, D.sal, sp, D.busy); }
    const q = inLot(sp);
    doors(D, sp, SHOW, [q, D.sal && !out ? salAt() : null], dt);
    if (q) { const k = SHOW.pads.findIndex(p => Math.hypot(p.x - q.x, p.z - q.z) < 4.5); if (k >= 0) D.eye = LUX_IDS[k]; }
});
on("run:start", () => { dropShow(); D.spots = []; });
on("boot", () => { ensureModels(["npcMan"]).catch(() => {}); });

// ── on foot: ✋ at a car on show, ✋ at Sal ──
const onFootHere = () => ctx.state === "footRun" && ctx.foot && ctx.foot.pos && !D.busy && !cardOpen() && !H.screenOpen() && !(ctx.party && ctx.party.active && !(ctx.group && ctx.group.roaming));
function carSpot(k) {
    return {
        r: 2.6, short: "CAR",
        pos() { if (!onFootHere() || !D.at) return null; const sp = D.at, p = SHOW.pads[k], w = local(sp, p.x, p.z + 3.2, {}); return { x: w.x, z: w.z }; },
        label: () => { const id = LUX_IDS[k], c = LUX_CARS[id]; return owns("car", id) ? `🏎️ ${c.name.toUpperCase()} — YOURS` : `🏎️ ${c.name.toUpperCase()} — ${fmt(c.price)} 💰`; },
        act: () => openShowroom(LUX_IDS[k]),
    };
}
const salSpot = {
    r: 2.4, short: "SAL",
    pos() { if (!onFootHere() || !D.sal) return null; const p = D.sal.obj.position; return { x: p.x, z: p.z }; },
    label: () => "🤵 TALK TO SAL MAZEL",
    act: async () => {
        D.busy = true;
        try {
            const r = remembered() || (ctx.connect && ctx.connect.greet && ctx.connect.greet("sal"));
            await say(SAL.name, r || pick(SAL.hello), { emoji: SAL.emoji, color: SAL.color });
            // (features/bank + golden rule 13: more than one piece of business → he ASKS — the cars, his card (only when she'd
            //  qualify), a payment due on his financing; "not now" comes back here; nothing she owes stands in front of the cars)
            const O = { emoji: SAL.emoji, color: SAL.color }, io = { say: t => say(SAL.name, t, O), choose: (t, o) => choose(SAL.name, t, o, O) };
            const eye = D.eye && !owns("car", D.eye) ? D.eye : LUX_IDS.find(id => !owns("car", id));
            for (let k = 0; k < 6; k++) {
                const B = ctx.bank, ops = [["🚗 Show me the cars", "cars"]];
                if (eye && ctx.state === "footRun") ops.push([`🔑 Test drive the ${LUX_CARS[eye].name}`, "drive"]);
                const card = B && B.offerable && B.offerable("sal");
                if (card) ops.push([`💳 Ask about ${card.name}`, "card"]);
                const due = B && B.on ? B.loans().filter(L => L.lender === "sal" && L.due > 0).reduce((a, L) => a + L.due, 0) : 0;
                if (due > 0) ops.push([`💸 Pay what's due · ${due.toLocaleString("en-US")}`, "due"]);
                if (ops.length === 1) break;
                ops.push(["✖ Just looking", "bye"]);
                const i = await choose(SAL.name, "What can I do for you?", ops.map(o => o[0]), O);
                const a = i >= 0 && ops[i] ? ops[i][1] : "bye";
                if (a === "cars") break;
                if (a === "bye") return;
                if (a === "drive") {
                    const no = whyNot("sal");
                    if (no) { if (no.trim()) await say(SAL.name, no, O); continue; }
                    startDrive("sal", eye, D.at, id => talk(id));
                    return;
                }
                if (a === "card") { await B.offerAt("sal", io, { force: true }); continue; }
                if (a === "due") { const n = B.payLoans(due); await say(SAL.name, n ? "Received. Mazelati Financial thanks you. I thank you. My boat thanks you." : SAL.poor, O); continue; }
            }
        } finally { D.busy = false; }
        openShowroom(LUX_IDS.find(id => !owns("car", id)) || LUX_IDS[0]);
    },
};
// ── inside: the espresso bar, THE ENGINE ──
const inSpot = (short, x, z, r, label, act) => ({ r, short, pos() { if (!onFootHere() || !D.at || !inside(SHOW, inLot(D.at))) return null; const w = local(D.at, x, z, {}); return { x: w.x, z: w.z }; }, label: () => label, act });
const salSays = a => { if (D.sal && D.sal.obj.visible) sayAt(pick(a), D.sal.obj, { who: SAL.name, dur: 3.6 }); };
const coffeeSpot = inSpot("ESPRESSO", SHOW.bar.x - 1.2, SHOW.bar.z + 1.9, 1.7, "☕ AN ESPRESSO", () => {
    const L = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu;
    if (L && L.act) L.act("drink");
    tone(520, 0.5, "sawtooth", 0.02, 180); setTimeout(() => salSays(SAL.coffee), 900);
    emit("dealers:coffee", {});
});
const engineSpot = inSpot("ENGINE", SHOW.engine.x, SHOW.engine.z + 2.0, 1.9, "🔧 REV THE ENGINE", () => {
    if (ctx.time < (D.revT || 0)) return;
    D.revT = ctx.time + 2.6;
    for (let k = 0; k < 3; k++) tone(58 + k * 14, 0.5, "sawtooth", 0.11, 170 + k * 40, k * 0.42);
    ctx.G.shake = Math.max(ctx.G.shake || 0, 0.18);
    setTimeout(() => salSays(SAL.rev), 1500);
});
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) { LUX_IDS.forEach((_, k) => ctx.foot.addSpot(carSpot(k))); for (const x of [salSpot, coffeeSpot, engineSpot]) ctx.foot.addSpot(x); } });

// ── the card: lux.js (browse every car on the floor, compare, Sal only on his button) ──
/** ✋ at a car on the floor → the Mazelati card at that car (lux.js): browse + compare, Sal only on his button. */
export function openShowroom(id) {
    if (cardOpen() || H.screenOpen()) return false;
    return openLux(id, k => talk(k));
}
async function talk(id) {
    if (D.busy) return;
    D.busy = true;
    try {
        const r = await haggle(id);
        if (r.ok) {
            // it stands on the forecourt as her parked car — ✋ get in (deliver.js, ci/fixes6); features/cars off: the car she
            // parked out front takes the new paint + kit, as before
            if (!deliverBought(id, nearSpot(), LUX.full) && ctx.foot && ctx.foot.repaintCar) ctx.foot.repaintCar();
            H.toast(`🏎️ The ${LUX_CARS[id].name} is yours! ${fmt(r.price)} ${r.price < LUX_CARS[id].price ? ` (saved ${fmt(LUX_CARS[id].price - r.price)})` : ""} 💰`, "gold", { prio: 3, key: "dealersBuy" });
        }
    } finally { D.busy = false; }
}

// ── the 📱 Map (ci/hud's ctx.pins, when it's on main) ──
let pinned = false;
hook("hud", () => {
    if (pinned || !ctx.pins || !ctx.pins.add) return;
    pinned = true;
    try { ctx.pins.add({ id: LUX.addr, name: LUX.full, icon: LUX.emoji, cat: "shops", lap: LAP_M, d: LUX.d, sub: "luxury cars · 6,000–38,000 💰" }); } catch (e) { /* the registry's own rules */ }
});

ctx.dealers = {
    open: openShowroom, haggle, perks: perksOf, has: hasPerk,
    /** ⚡ Tushla's tablet (stage 2) + Full Schlep Driving (the subscription + the self-driving). */
    tablet: openTablet, schlep,
    /** Other players' Tushlas (multiplayer / party): her configuration on our copy of the car — config.js. */
    otherKit, myCfg,
    /** She is out in one of theirs, on trial (Sal's, a Tushla). */
    get trying() { return !!driveDebug.T.on; },
    debug: { D, DS, LUX_AT, nearSpot, padWorld, talk, perks: perksDebug, ev: evDebug, lux: luxDebug, drive: driveDebug, sal: { salAt, cameAs } },
};
