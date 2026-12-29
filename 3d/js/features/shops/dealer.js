// features/shops/dealer.js — 🚗 UNCLE REFAEL'S PRE-LOVED CARS: the cars stand on a lot in each town (town data
// `uses.dealer`, shops/lot.js), price boards out front, Uncle Refael at the showroom door. On foot on the sidewalk:
//   ✋ at a car        → the car card: every car on the lot as a tile (D-pad walks the camera down the row), the
//                        focused one's stats bars + flavour line + price; buy = ask, then buy (shops/card.js);
//                        🔑 TEST DRIVE (solo): a soft cut and she's in it at the kerb — 60 s, bring it back;
//                        🔑 DRIVE IT HOME (a car she owns): she drives off in it (her old car goes home).
//   ✋ at the door     → Refael's hello + the card on the cheapest car she doesn't own.
// The focused car is lifted out of the town's merge (its `tag`) and the REAL model stands there while she looks.
// Buying writes the shared save exactly like the old Shop (garage/buy.js): ownedSkins + selectedSkin, so a new car is
// her ride at once — she drives it off the lot (her old one waits in her garage at home).
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";

// ci/cardui2: on a phone held sideways the car card gives the picture room — the name + its stats on ONE row, the
// flavour line only where there's space (the car itself stands above the card)
css("dealer-hot", `.shops-chip .bad { color: #C62828; }`);
css("dealer-card", `@media (max-height: 460px) { .sp-head:has(.sp-stats) { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 14px; align-items: center; }
  .sp-head .sp-fl { display: none; } .sp-head:has(.sp-stats) .sp-stats { margin-top: 0; } }`);
import { models, cloneWithColors, findNodes, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { SKINS } from "../../car.js";
import * as H from "../../hud.js";
import { SKIN_SHOP, STAT_ROWS, statFill, skinClass, inv, syncInv } from "../garage/data.js";
import { buyCar, owns, equipSkin, carAway } from "../garage/buy.js";
import { hideTagged } from "../town/kit.js";
import { kerbAt } from "../places/out.js";
import { LOT, LOT_GAP } from "./lot.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay, cardFocus } from "./card.js";
import { REFAEL, PASS_DEALER } from "./data.js";
import * as kit from "./kit.js";
import { carPic } from "./carpic.js";
import { store, saveSoon } from "../../core/save.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
export const TEST = { secs: 60, back: 14, near: 45, grace: 30, charge: "GRAND THEFT AUTO",
    // 🔧 Velvel's chop shop buys the hot test car (golden rule 5 › Corruption may pay: some coins, as a gamble) — the same scale
    // as a jacked car at his shack; each one she has chopped makes the next more likely to reach the law (+chopRisk, ≤ chopMax)
    // (and each pays less than the last — "the market's flooded with Refael's bumpers": a lifetime of it adds up to a small
    //  fixed sum, chop / (1 − chopDecay) ≈ 225, never an income)
    chop: 90, chopDecay: 0.6, chopMin: 0, chopReport: 0.5, chopRisk: 0.2, chopMax: 0.95 };
// (ci/freedom, golden rule 14: time's up NEAR the lot → Yossi walks out and takes the keys, as always; far away / out of
//  town she simply HAS the car — Refael phones (`grace` s to bring it back), then reports it: GRAND THEFT AUTO, a cruiser
//  looking for that car (law's call-in), the lot remembers (connect: no test drive that day). She keeps driving it until it's
//  back on the lot, a cop gets her or the run ends — never hers to keep (it's Refael's: nothing is bought, nothing is sold).)

// ── where / when ─────────────────────────────────────────────────────────
const inTown = () => !!(ctx.town && ctx.town.active);
const spot = name => (inTown() && ctx.town.spot ? ctx.town.spot(name) : null);
const party = () => !!(ctx.party && ctx.party.active);
const roam = () => party() && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
/** On foot in a town, nothing more urgent going on: the lot is open. */
export function canShop() {
    if (!inTown() || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos) return false;
    if (party() && !roam()) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return !!spot("dealer");
}
const near = (sp, r) => { const p = ctx.foot && ctx.foot.pos; return !!(sp && p && (sp.x - p.x) ** 2 + (sp.z - p.z) ** 2 < r * r); };

// ── the ✋ spots ──────────────────────────────────────────────────────────
function carLabel(k) {
    syncInv();
    const sk = SKINS[k];
    if (inv.ownedSkins.includes(k)) return `🚗 ${sk.name.toUpperCase()} · ✓ YOURS`;
    return `🚗 ${sk.name.toUpperCase()} · ${fmt(SKIN_SHOP[k].price)} 💰`;
}
/** A ✋ spot that reaches as far as she'd naturally stand: `sp` slid toward her along its own axes — u (along the
 *  street) within [u0, u1], n (toward the street) within [n0, n1] — so the prompt is up anywhere in that strip, not only
 *  on the one square metre in front of the board. (She used to get nothing standing next to the car, or next to him.) */
function reach(sp, u0, u1, n0, n1) {
    const p = ctx.foot.pos, dx = p.x - sp.x, dz = p.z - sp.z;
    const u = Math.max(u0, Math.min(u1, dx * sp.ux + dz * sp.uz)), n = Math.max(n0, Math.min(n1, dx * sp.nx + dz * sp.nz));
    return { x: sp.x + sp.ux * u + sp.nx * n, z: sp.z + sp.uz * u + sp.nz * n };
}
function lotSpot(k) {
    return {
        // (her car's whole bay: from the kerb side of the sidewalk to the back of the lot, half a gap either side)
        r: 2.1, short: "CAR",
        pos() {
            if (!canShop() || D.busy || !kit.open("dealer")) return null;       // (shut: the door says so, the cars just stand there)
            const sp = spot("lot_" + k);
            return sp && near(sp, 30) ? reach(sp, 0, 0, -6.2, 2.6) : null;
        },
        label: () => carLabel(k),
        act: () => openLot(k),
    };
}
const doorSpot = {
    // (the door AND the man: he stands 2.2 m along from it, and walking up to HIM is what anyone does first)
    r: 2.4, short: "REFAEL",
    pos() {
        if (!canShop() || D.busy) return null;
        const sp = spot("dealer");
        return sp && near(sp, 30) ? reach(sp, -3.2, 1.2, -1.2, 2.6) : null;
    },
    label: () => (kit.open("dealer") ? "🚗 UNCLE REFAEL'S — BROWSE" : `🚗 UNCLE REFAEL'S — ${kit.closedLine("dealer")}`),
    act() {
        if (kit.shutSay("dealer")) return false;
        syncInv();
        const k = LOT.filter(x => !inv.ownedSkins.includes(x)).sort((a, b) => SKIN_SHOP[a].price - SKIN_SHOP[b].price)[0] || LOT[0];
        if (D.refael) refaelSay(pick(REFAEL.hello), 3.2);
        return openLot(k);
    },
};

// ── Uncle Refael (spawned when she's near the lot; gone when she's not) ──
const D = { refael: null, lifted: null, script: false, busy: false, said: false, t: 0, cam: null };
function refaelSay(text, sec = 2.8) { if (D.refael && ctx.foot && ctx.foot.say) ctx.foot.say(D.refael.obj, text, sec); }
function refaelTick(dt) {
    const sp = inTown() ? spot("dealer") : null;
    const p = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    // (only while she's on foot nearby: a person is ~15 draw calls — the town's budget is measured driving through)
    const want = !!(sp && p && (kit.open("dealer") || cardOpen() || TD.on) && ctx.foot && ctx.foot.active && (ctx.state === "footRun" || cardOpen()) && (sp.x - p.x) ** 2 + (sp.z - p.z) ** 2 < 45 * 45);
    if (!want) { dropRefael(); return; }
    if (!D.refael) {
        if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => {}); return; }
        D.refael = spawnPerson("npcMan", { colors: REFAEL.colors });
        D.refael.obj.name = "UncleRefael";
        ctx.scene.add(D.refael.obj);
        // (beside the door, on the lot side, facing the street)
        D.refael.obj.position.set(sp.x - sp.nx * 0.6 - sp.ux * 2.2, 0, sp.z - sp.nz * 0.6 - sp.uz * 2.2);
        D.refael.obj.rotation.y = Math.atan2(sp.nx, sp.nz);
    }
    const m = D.refael, fp = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    const close = fp && (fp.x - m.obj.position.x) ** 2 + (fp.z - m.obj.position.z) ** 2 < 14 * 14;
    if (close) m.face(fp.x, fp.z, dt, 4);
    m.update(dt, { wave: close && !D.said, talk: cardOpen() });
    if (close && !D.said && ctx.state === "footRun") {
        D.said = true;
        refaelSay(pick(REFAEL.hello), 3.4);
    }
    // Lulu walking past, once a visit
    if (!D.passed && fp && sp && near(sp, 18) && !cardOpen()) {
        D.passed = true;
        if (ctx.foot.obj && Math.random() < 0.6) setTimeout(() => { if (ctx.foot && ctx.foot.obj && !D.said) ctx.foot.say(ctx.foot.obj, pick(PASS_DEALER), 2.6); }, 900);
    }
}
function dropRefael() {
    if (!D.refael) return;
    ctx.scene.remove(D.refael.obj);
    D.refael = null;
}

// ── the real car on the lot (the focused one) ────────────────────────────
function lift(k) {
    if (D.lifted && D.lifted.k === k) return;
    drop();
    const sp = spot("lot_" + k);
    if (!sp || !models.lulu) return;
    const sk = SKINS[k];
    const obj = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark });
    for (const n of [...findNodes(obj, "Driver"), ...findNodes(obj, "Hair_")]) n.visible = false;
    obj.position.set(sp.cx, 0, sp.cz);
    obj.rotation.y = sp.rot;
    obj.name = "LotCar_" + k;
    ctx.scene.add(obj);
    if (sp.tag) hideTagged(sp.tag, true);
    D.lifted = { k, obj, tag: sp.tag || null, sp };
}
function drop() {
    if (!D.lifted) return;
    ctx.scene.remove(D.lifted.obj);
    if (D.lifted.tag) hideTagged(D.lifted.tag, false);
    D.lifted = null;
}
/** Hide / show a car's merged copy (it's out on a test drive). */
function hideLot(k, hide) { const sp = spot("lot_" + k); if (sp && sp.tag) hideTagged(sp.tag, hide); }

// ── the card ─────────────────────────────────────────────────────────────
/** (features/purpose: "Seats 4 · Trunk 2 grocery bags" under the stats — what the car is good for besides speed) */
const carLine = k => { const t = ctx.purpose && ctx.purpose.carLine ? ctx.purpose.carLine(k) : ""; return t ? `<div class="sp-carry">${t}</div>` : ""; };
function statsHtml(k) {
    const sk = SKINS[k], shop = SKIN_SHOP[k];
    const rows = STAT_ROWS.map(([lab, key]) => `<div><span class="sp-stat">${lab}</span><span class="sp-bar"><i style="width:${Math.round(statFill(sk[key]) * 100)}%;background:linear-gradient(90deg, ${sk.dark}, ${sk.body})"></i></span></div>`).join("");
    return `<span class="sp-name"><b>${sk.name}</b><span class="sp-chip">${skinClass(sk)}</span><span class="sp-fl"> — <i>${shop.flavor}</i></span></span><div class="sp-stats">${rows}</div>${carLine(k)}`;
}
function canTest() {
    return !party() && !(ctx.connect && ctx.connect.refused("testdrive")) && !!ctx.foot && (ctx.foot.ownCar === "parked" || ctx.foot.ownCar === "ok") && !TD.on;
}
/** features/cars: a car she owns that ISN'T at home (impounded, parked in a town, on a dealer's lot) can't be "brought round"
 *  from here — it used to be: 🔑 Drive it off the lot set it "with" her, so an impounded car came out free (no release fee)
 *  and a car parked across the map jumped here. → where it is ("impounded in Lakewood") or "". */
const away = k => carAway(k);
const awayLine = k => `Yours — but your <b>${SKINS[k].name}</b> isn't here: it's ${away(k)}. Go get it! <small>(📱 🗺️ Map)</small>`;
function tiles() {
    return LOT.map(k => ({
        id: k, name: SKINS[k].name, dot: SKINS[k].body, dotIcon: "car", pic: carPic(k), price: SKIN_SHOP[k].price,
        state: () => (owns("car", k) ? (inv.selectedSkin === k ? "placed" : "owned") : "buy"),
        tag: () => (owns("car", k) ? (inv.selectedSkin === k ? "✓ Driving it" : "Yours") : ""),
        desc: () => owns("car", k) ? pick(REFAEL.owned) : "",
        act: () => { if (owns("car", k) && inv.selectedSkin !== k) cardSay(away(k) ? awayLine(k) : `Yours! ✋ <b>🔑 Drive it off the lot</b> — or swap any time in your garage at home.`); },
        buy: () => buyHere(k),
    }));
}
function buyHere(k) {
    const r = buyCar(k, { equip: false });
    if (!r.ok) {
        if (r.why === "poor") refaelSay(pick(REFAEL.poor));
        return r;
    }
    const sk = SKINS[k];
    H.toast(`🎉 ${sk.name} is yours! Uncle Refael tosses you the keys 🔑`, "gold", { prio: 3, key: "shopsBuy" });
    refaelSay(pick(REFAEL.bought), 3.4);
    emit("shops:car", { id: k, how: "bought" });
    // (a brand-new car is her ride now — like the old Shop: she drives it off the lot; the old one goes home)
    setTimeout(() => { if (cardOpen()) { closeCard(true); endScript(); } driveOff(k, "bought"); }, 650);
    return r;
}
/** Feivel's offer on car k (the 2nd term) — or null (the bank's off, no account, blocked, too small). */
function finQ(k) {
    const B = ctx.bank;
    if (!B || !B.loansOn || !B.loansOn() || !B.open || B.blocked("car") || !SKIN_SHOP[k]) return null;
    const qs = B.quotes({ lender: "refael", kind: "car", price: SKIN_SHOP[k].price });
    const q = qs[Math.min(1, qs.length - 1)];
    return q && q.ok ? q : null;
}
async function financeIt(k) {
    const sk = SKINS[k], B = ctx.bank;
    const q = await B.loanScreen({ lender: "refael", kind: "car", what: k, label: sk.name, price: SKIN_SHOP[k].price, who: { name: "Feivel, Refael's guy" } });
    if (!q) return;
    if (!q.ok) { refaelSay(B.blockLine(q.why, q), 4); return; }
    const r = buyCar(k, { equip: false, financed: q.loan });
    if (!r.ok) { refaelSay(pick(REFAEL.poor)); return; }
    B.sign(q, { kind: "car", what: k, label: sk.name });
    H.toast(`🎉 ${sk.name} is yours! Feivel's paperwork is… creative. Refael tosses you the keys 🔑`, "gold", { prio: 3, key: "shopsBuy" });
    emit("shops:car", { id: k, how: "financed" });
    setTimeout(() => driveOff(k, "bought"), 650);
}
export function openLot(k) {
    if (!canShop() || D.busy || !ctx.foot.script) return false;
    syncInv();
    const cam = ctx.camera;
    D.cam = { pos: cam.position.clone(), look: new THREE.Vector3(), k };
    cam.getWorldDirection(D.cam.look).multiplyScalar(6).add(cam.position);
    const ok = ctx.foot.script({
        update(dt, P, F) {
            const sp = spot("lot_" + (cardFocus() || k));
            if (F.lulu && sp) { F.lulu.face(sp.cx, sp.cz, dt, 6); F.lulu.update(dt, { walk: 0 }); }
            const open = cardTick(P);
            if (!open) { drop(); D.script = false; }
            return open;
        },
        camera: dt => lotCamera(dt),
        abort() { if (cardOpen()) closeCard(true); drop(); D.script = false; },
    });
    if (!ok) return false;
    D.script = true;
    openCard({
        title: "🚗 Uncle Refael's Pre-Loved Cars",
        head: id => statsHtml(id || k),
        tiles: tiles(),
        focus: k,
        onFocus: id => { lift(id); D.cam.k = id; },
        buttons: [
            { id: "test", label: id => `🔑 Test drive the ${SKINS[id].name}`, visible: id => !owns("car", id) && canTest(), action: id => { closeCard(true); endScript(); startTest(id); } },
            // (features/bank: Refael "knows a guy" — Feivel finances it, at a worse rate; the bank's caps all the same)
            { id: "finance", label: id => { const q = finQ(id); return q ? `🏦 Take a loan from Feivel — pay ${q.down.toLocaleString("en-US")} 💰 now` : ""; }, visible: id => !owns("car", id) && !party() && !!finQ(id), action: id => { closeCard(true); endScript(); financeIt(id); } },
            { id: "drive", label: id => `🔑 Drive it off the lot`, visible: id => owns("car", id) && inv.selectedSkin !== id && !party() && !away(id), action: id => { closeCard(true); endScript(); driveOff(id, "owned"); } },
        ],
        onClose: () => { drop(); },
    });
    emit("stat", { id: "shopsVisits", n: 1 });
    emit("shops:open", { place: "dealer", town: ctx.town.id });
    { const w = ctx.connect && ctx.connect.greet("refael"); if (w) { cardSay(`🚗 <b>Uncle Refael:</b> ${w}`); refaelSay(w, 4); } }     // (features/connect: he remembers)
    return true;
}
function endScript() {
    // (the card closed by a button: the foot script ends on its next frame — cardTick returns false)
    drop();
}
function lotCamera(dt) {
    const sp = spot("lot_" + (D.cam && D.cam.k));
    if (!sp) return false;
    const cam = ctx.camera, portrait = cam.aspect < 1;
    // (from the street side, a little toward the lot's far end — away from the showroom, its tube guy and its corner)
    const dsp = spot("dealer"), away = dsp ? Math.sign((sp.cx - dsp.x) * sp.ux + (sp.cz - dsp.z) * sp.uz) || 1 : 1;
    const back = portrait ? 8.2 : 6.4, side = (portrait ? 1.6 : 2.6) * away;
    const tgt = new THREE.Vector3(sp.cx + sp.nx * back + sp.ux * side, 3.6, sp.cz + sp.nz * back + sp.uz * side);
    // (aimed under it, so the car stands in the middle of the free picture ABOVE the card — measured from the card's real
    //  top edge, ci/cardui2; the old fixed aim left the car half under a tall card on a phone held sideways)
    const fov = portrait ? 66 : 52;
    const top = (() => { const c = H.screenOpen() && H.screenCard(); const r = c && c.getBoundingClientRect(); return r && r.height ? Math.max(0.2, Math.min(1, r.top / innerHeight)) : 0.55; })();
    const yNdc = 1 - top * 0.9;                                        // (the free band's middle, in NDC: +1 = the top edge)
    const dist = Math.hypot(tgt.x - sp.cx, tgt.z - sp.cz), drop = dist * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * yNdc;
    const aim = new THREE.Vector3(sp.cx, 0.7 - drop, sp.cz);
    const k = 1 - Math.exp(-dt * 3.5);
    D.cam.pos.lerp(tgt, k); D.cam.look.lerp(aim, k);
    cam.position.copy(D.cam.pos); cam.lookAt(D.cam.look);
    cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix();
    if (ctx.cam && ctx.cam.state) ctx.cam.state.pos.copy(cam.position);
    return true;
}

// ── driving one off the lot (a car she owns: for good · a test drive: 60 s) ──
/** Put her in skin k at the kerb in front of its spot (a soft cut). Her own car (wherever she left it) is "brought round". */
function seatAtKerb(k, how) {
    const sp = spot("lot_" + k);
    if (!sp || !ctx.foot || !ctx.foot.drive) return false;
    const kb = kerbAt(sp, 0);
    const swap = () => {
        drop();
        if (ctx.car.skinKey !== k) ctx.car.setSkin(k);
        ctx.foot.drive({ own: true, x: kb.x, z: kb.z, h: kb.h, how });
        if (ctx.car.showDriver) ctx.car.showDriver(true);
    };
    if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap();
    return true;
}
function driveOff(k, why) {
    if (!inTown()) { equipSkin(k); return false; }
    equipSkin(k);                      // (the shared save's selectedSkin + the 3D car — before the swap: the stub goes)
    const ok = seatAtKerb(k, "dealer");
    if (ok) {
        hideLot(k, true);
        TD.gone = TD.gone || new Set(); TD.gone.add(k);
        setTimeout(() => H.toast(ctx.cars && ctx.enabled("cars") ? `🔑 ${SKINS[k].name} — off the lot! The one you came in stays parked where you left it 🚗` : `🔑 ${SKINS[k].name} — off the lot! Your other cars wait in your garage at home 🏠`, "pink", { prio: 2, key: "shopsDrive" }), 500);
    }
    emit("shops:car", { id: k, how: why === "bought" ? "drove-new" : "drove" });
    return ok;
}

// ── the test drive ───────────────────────────────────────────────────────
const TD = { on: false, k: null, orig: null, t: 0, chip: null, gone: null, ending: false, over: false, overT: 0, hot: false };
// (one activity at a time — ci/sweep-logic2: a robbery to foil / a cameo / a job's offer started mid test drive, in a car
//  that goes back to the lot in a minute)
ctx.addActivity("testdrive", () => TD.on && !TD.hot);      // (a stolen car is just the car she drives now)
export function startTest(k) {
    if (!canTestFrom() || !spot("lot_" + k)) return false;
    Object.assign(TD, { on: true, k, orig: ctx.car.skinKey, t: 0, ending: false, town: ctx.town.id, over: false, overT: 0, hot: false });
    refaelSay(pick(REFAEL.testStart), 3);
    if (!seatAtKerb(k, "testDrive")) { TD.on = false; return false; }
    hideLot(k, true);
    emit("stat", { id: "shopsTestDrives", n: 1 });
    emit("shops:test", { id: k, phase: "start" });
    return true;
}
function canTestFrom() { return canShop() && !party() && !(ctx.connect && ctx.connect.refused("testdrive")) && (ctx.foot.ownCar === "parked" || ctx.foot.ownCar === "ok"); }
function chip(text) {
    if (!text) { if (TD.chip) { TD.chip.remove(); TD.chip = null; } return; }
    if (!TD.chip) { TD.chip = document.createElement("div"); TD.chip.className = "day-chip shops-chip"; H.hudSlot("left").appendChild(TD.chip); H.objective(TD.chip, { prio: H.OBJ.errand, id: "testdrive" }); }
    if (TD.chip.dataset.t !== text) { TD.chip.dataset.t = text; TD.chip.innerHTML = text; }
}
function testTick(dt) {
    if (!TD.on || TD.ending) return;
    if (ctx.paused) return;          // (the HUD keeps ticking under the pause menu: the 60 s — and "time's up" — must not)
    const st = ctx.state;
    if (st === "playing") TD.t += dt;
    const left = Math.max(0, TEST.secs - TD.t);
    const here = inTown() && ctx.town.id === TD.town;
    const sp = here ? spot("lot_" + TD.k) : null;
    const kb = sp ? kerbAt(sp, 0) : null;
    if (kb && !TD.hot) beacon("shopsTest", kb.x, kb.z, "#FF4F9A", 2.4, 16); else hideBeacon("shopsTest");
    const name = SKINS[TD.k].name;
    if (TD.hot) chip(`🔥 Hot&nbsp;car&nbsp;· <span class="bad">the ${name}</span><small>Uncle Refael called the police</small>`);
    else if (TD.over) chip(`🔑 Overdue&nbsp;· <span class="bad">${Math.max(0, Math.ceil(TEST.grace - TD.overT))}&nbsp;s</span><small>Uncle Refael wants the ${name} back</small>`);
    else chip(`🔑 Test&nbsp;drive&nbsp;· <span class="ok">${Math.ceil(left)}&nbsp;s</span><small>bring the ${name} back to Uncle Refael's</small>`);
    if (!here) { if (!TD.hot) stolen("left"); return; }           // (out of town with it: he calls it in at once)
    if (TD.over && !TD.hot && (st === "playing" || st === "footRun")) { TD.overT += dt; if (TD.overT >= TEST.grace) stolen("overdue"); }
    if (st === "footRun") { if (!TD.over && !TD.hot) endTest("out"); return; }      // (overdue / hot: the car stays where she left it)
    if (st !== "playing") return;
    const c = ctx.car;
    const d = kb ? Math.hypot(c.pos.x - kb.x, c.pos.z - kb.z) : 1e9;
    const back = kb && TD.t > 6 && d < TEST.back && Math.abs(c.speed || c.vF || 0) < 1.6;
    if (back) endTest("back");
    else if (left <= 0 && !TD.over) {
        if (d < TEST.near) endTest("time");                         // (Yossi's right there: he takes the keys)
        else overdue();
    }
}
// ── 🔧 the chop shop (features/underworld › Velvel asks): the hot test car is one more "borrowed" car he'll take ──
const CH = store("shopsChop", { n: 0 });
/** What Velvel pays for the n-th Refael car (n = how many she has chopped already). Pure. */
export const chopPay = n => Math.max(TEST.chopMin, Math.round(TEST.chop * Math.pow(TEST.chopDecay, Math.max(0, n | 0))));
/** The hot test car she's in → { key, label, pay, hot, report } | null (only once Refael has reported it). */
export function hotCar() {
    if (!TD.on || !TD.hot || TD.ending || ctx.state !== "playing") return null;
    if (chopPay(CH.n) <= 0) return null;          // (nobody's buying Refael's bumpers anymore: Velvel doesn't want it)
    return { key: "testcar", label: `${SKINS[TD.k].name} (Refael's)`, pay: chopPay(CH.n), hot: true, report: Math.min(TEST.chopMax, TEST.chopReport + TEST.chopRisk * CH.n) };
}
/** Velvel took it: Refael's car is gone for parts — her own car is brought round (Velvel's trick), the lot remembers. */
export function chopped() {
    if (!TD.on || !TD.hot) return false;
    CH.n++; saveSoon();
    try { if (ctx.connect && ctx.connect.did) ctx.connect.did("testwreck", { why: "chopped", car: TD.k }); } catch (e) { /* */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("chopcar", { crooked: 2 }, [], "trade"); } catch (e) { /* */ }
    emit("stat", { id: "shopsTestChopped", n: 1 });
    return endTest("chopped");
}
/** Time's up and she's nowhere near the lot: Refael phones. */
function overdue() {
    TD.over = true; TD.overT = 0;
    refaelText(pick(REFAEL.overdue));
    emit("shops:test", { id: TD.k, phase: "overdue" });
}
/** She kept it: Refael reports his car stolen (law's call-in: a cruiser looks for the car she's in). */
function stolen(why) {
    if (TD.hot) return;
    TD.hot = true; TD.over = true;
    refaelText(pick(why === "left" ? REFAEL.stolenLeft : REFAEL.stolen));
    try { if (ctx.law && ctx.law.callIn) ctx.law.callIn(TEST.charge, { msg: `📞 Uncle Refael reported the ${SKINS[TD.k].name} stolen` }); } catch (e) { console.error("[shops] report", e); }
    try { if (ctx.connect && ctx.connect.did) ctx.connect.did("testwreck", { why: "stolen", car: TD.k }); } catch (e) { /* */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("testcar", { crooked: 2 }, [], "trade"); } catch (e) { /* */ }
    emit("stat", { id: "shopsTestStolen", n: 1 });
    emit("shops:test", { id: TD.k, phase: "stolen", why });
}
function refaelText(msg) {
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: REFAEL.name, emoji: "🚗", color: "#455A64", msg, dur: 4.4 }); else H.toast(`📱 ${REFAEL.name}: “${msg}”`, "", { prio: 2, key: "shopsTest" }); } catch (e) { /* */ }
}
/** End the test drive. why: back (parked at the lot) | time | out (she got out) | left (out of town) | abort (a scene took over). */
export function endTest(why = "back") {
    if (!TD.on || TD.ending) return false;
    TD.ending = true;
    hideBeacon("shopsTest");
    chip("");
    const k = TD.k, orig = TD.orig, finish = () => {
        TD.on = false; TD.ending = false;
        if (!(TD.gone && TD.gone.has(k))) hideLot(k, false);
        emit("shops:test", { id: k, phase: "end", why });
    };
    const restore = () => { if (ctx.car.skinKey !== orig) ctx.car.setSkin(orig); };
    const wasHot = TD.hot;
    TD.over = false; TD.hot = false;
    if (why === "abort" || why === "chopped") { restore(); finish(); if (why === "chopped") setTimeout(() => refaelText(pick(REFAEL.chopped)), 2500); return true; }
    if (why === "left") {
        // (she drove it out of town: Yossi swaps them back at the next light — her own car, right where she is)
        const sw = () => { restore(); };
        if (ctx.dissolve && !ctx.skipping) ctx.dissolve(sw); else sw();
        H.toast("📱 Uncle Refael: “Yossi swapped them back at the light. Next time, come back.” 🔑", "", { prio: 2, key: "shopsTest" });
        finish();
        return true;
    }
    if (wasHot && why === "back" && ctx.law && !ctx.law.chasing && ctx.law.clearHeat) { try { ctx.law.clearHeat("📞 Uncle Refael called the police back: “never mind”", { lowKey: false }); } catch (e) { /* */ } }
    // back on the lot: on her feet on the sidewalk by the car's spot, her OWN car at the kerb out front
    const sp = spot("lot_" + k);
    const swap = () => {
        restore();
        if (!sp || !ctx.foot || !ctx.foot.start) return;
        if (ctx.foot.active) ctx.foot.end("shops");
        const kb = kerbAt(sp, 6), c = ctx.car;
        c.place(kb.x, kb.z, kb.h); c.s = kb.s; c.d = kb.d; c.vx = c.vz = c.vF = 0;
        const face = Math.atan2(-sp.nx, -sp.nz);
        ctx.foot.start("droveOff", { at: { x: sp.x - sp.nx * 0.4, z: sp.z - sp.nz * 0.4 }, face, noIntro: true, drivable: true, line: "" });
        D.said = true;
        setTimeout(() => refaelSay(pick(wasHot ? REFAEL.stolenBack : REFAEL.testBack), 3.4), 500);
    };
    try { if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap(); } catch (e) { console.error("[shops] test end", e); restore(); }
    finish();
    return true;
}

// ── wiring ───────────────────────────────────────────────────────────────
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot(doorSpot);
    for (const k of LOT) ctx.foot.addSpot(lotSpot(k));
});
hook("hud", dt => {
    try { refaelTick(dt); testTick(dt); } catch (e) { console.error("[shops] dealer", e); }
});
// (a scene that isn't driving / walking takes over mid test drive — an arrest, the ER, a knock-out: the car goes back)
on("state", ({ to }) => {
    if (TD.on && !TD.ending && !["playing", "footRun", "paused", "intro"].includes(to) && !(ctx.states[to] && ctx.states[to].driving && to !== "wrecked")) endTest("abort");
});
on("wreck", () => { if (TD.on) endTest("abort"); });
on("run:start", () => { if (TD.on) endTest("abort"); TD.gone = null; });
on("title", () => { if (TD.on) endTest("abort"); dropRefael(); drop(); TD.gone = null; });
on("town:enter", () => { D.said = false; D.passed = false; TD.gone = null; });
on("town:leave", () => { dropRefael(); drop(); D.said = false; D.passed = false; });

/** Is (x, z) ON the car lot (between the sidewalk and the back of the lot, along the row of cars)? Open ground — the
 *  watchdog + unstuck ask (it sits inside the block's rectangle, like Lulu's own lot). */
export function onLot(x, z) {
    if (!(ctx.town && ctx.town.active)) return false;
    // (one strip along the row of cars: from just past the first car (up to the showroom's wall) to just past the last)
    const a = spot("lot_" + LOT[0]), b = spot("lot_" + LOT[LOT.length - 1]);
    if (!a || !b) return false;
    const uB = (b.x - a.x) * a.ux + (b.z - a.z) * a.uz, dx = x - a.x, dz = z - a.z, u = dx * a.ux + dz * a.uz, n = dx * a.nx + dz * a.nz;
    const pad = LOT_GAP / 2 + 0.8;
    return u > Math.min(0, uB) - pad && u < Math.max(0, uB) + pad && n > -7.2 && n < 1.2;
}

// ── driving up to the lot: one quiet line on the prompt (the ✋ needs her on her feet) ──
const DRIVE = { on: false };
hook("hud", () => {
    let show = false;
    if (ctx.state === "playing" && !(ctx.foot && ctx.foot.active) && inTown() && !(party() && !roam()) && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && ctx.car.speed < 2.2) {
        const sp = spot("dealer");
        if (sp && Math.hypot(ctx.car.pos.x - sp.x, ctx.car.pos.z - sp.z) < 60) {
            for (const k of LOT) { const ls = spot("lot_" + k); if (ls && Math.hypot(ctx.car.pos.x - ls.x, ctx.car.pos.z - ls.z) < 9) { show = true; break; } }
            if (!show && Math.hypot(ctx.car.pos.x - sp.x, ctx.car.pos.z - sp.z) < 10) show = true;
        }
    }
    if (show) H.prompt("🚗 Uncle Refael's — get out and walk up to a car to look 🚶‍♀️");
    else if (DRIVE.on) H.prompt("");
    DRIVE.on = show;
});

export const dealerDebug = { D, TD, TEST, CH, hotCar, chopped, chopPay, openLot, startTest, endTest, canShop, canTest: canTestFrom, lift, drop, onLot, DRIVE };
