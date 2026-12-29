// features/robbery/atm.js — 🏧 L5a: THE ATM'S SERVICE HATCH (the bank's ATM out front — useit's machine on heist's bank;
// nothing of theirs is touched: a second ✋ at the machine's SIDE, where the hatch is).
//   👀 case it   what's in the cassette (the armoured truck's round filled it — truck.js — people have been taking cash
//                out since; robbed, it's empty until the truck comes again) + who's watching (the bank remembers: bank@town)
//   🔑 the key   Velvel's made-up "service key" (bought at his shack, clean coins; it snaps after one go) — quiet-ish
//   🪛 pry it    loud: the alarm more often, and the DYE PACK pops — half the bills come out pink (worthless)
// The camera above the screen gets her face either way: a warrant, always (law's). The alarm → the cop on the beat, fast.
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { wallet, saveSoon } from "../../core/save.js";
import { ATM, SWITCH, LINES } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, hourNow, log } from "./index.js";
import { alertOf, caseDone, oddsLine } from "./careful.js";
import { kidNear, pocketDebug } from "./pocket.js";
import { linger, herSay, wait, choose, beat, faceTo } from "./kit.js";

// (useit/town.js: the ATM box at model (5.6, 7.25), she stands at (5.6, 8.25) to use it — the hatch is on its right side)
const HATCH = { x: 6.45, z: 7.55 }, BOX = { x: 5.6, z: 7.25 };
const modelPt = (sp, mx, mz) => { const c = Math.cos(sp.rot), s = Math.sin(sp.rot); return { x: sp.cx + mx * c + mz * s, z: sp.cz - mx * s + mz * c }; };
const bank = () => (ctx.town && ctx.town.spot ? ctx.town.spot("bank") : null);
export const bankKey = () => `bank@${townId() || "town"}`;
/** (index.js' store: imported modules run before its body — so the L5 fields are made at boot) */
export function ensure() {
    if (!S.atm || typeof S.atm !== "object") S.atm = {};
    if (!S.truckHit || typeof S.truckHit !== "object") S.truckHit = {};
    S.keys = S.keys | 0;
}
on("boot", ensure);

/** What's in this town's ATM right now (the truck's round, the hours since, her last job, a robbed truck). */
export function atmHere(town = townId()) {
    ensure();
    const dn = R.dayNum(clockMs()), h = hourNow();
    return R.atmNow(town, dn, h == null ? 12 : h, { robbed: S.atm[town] != null ? S.atm[town] : null, truckHit: S.truckHit[town] || {} });
}
let clockFn = () => new Date();
import("../storefronts/hours.js").then(m => { clockFn = () => m.clock(); }).catch(() => {});
export const clockMs = () => (RB.force.day != null ? RB.force.day * 86400000 + 12 * 3600000 : clockFn().getTime());

const onFoot = () => live() && free() && !RB.job && SWITCH.atm !== false && !!ctx.town && !!ctx.town.active && ctx.state === "footRun" && !!ctx.foot && !!ctx.foot.pos && ctx.foot.phase === "walk";
let at = null;
export const atmSpot = {
    r: 1.0, short: "HATCH", ambient: true, first: true,
    pos() {
        at = null;
        const sp = bank();
        if (!onFoot() || !sp || sp.cx == null) return null;
        const p = modelPt(sp, HATCH.x, HATCH.z), me = ctx.foot.pos;
        if (Math.hypot(p.x - me.x, p.z - me.z) > 2.2) return null;
        at = { p, box: modelPt(sp, BOX.x, BOX.z) };
        return p;
    },
    label() { return at ? ATM.btn : null; },
    act() { const a = at; if (a) hatch(a).catch(e => console.error("[robbery] atm", e)); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(atmSpot); });

/** → "kid" | "case" | "nokey" | "empty" | "ok" | "alarm" | "" */
export async function hatch(a) {
    if (RB.job || !live()) return "";
    const town = townId() || "town", key = bankKey();
    faceTo(a.box.x, a.box.z);
    beat(a.box.x, a.box.z, 1.5, 3.2);
    const i = await choose("🏧 The ATM", ATM.opts.map((o, k) => (k === 1 ? `${o} (${S.keys | 0})` : o)));
    if (i < 0 || i === 3) return "";
    if (i === 0) {
        const n = atmHere(town), f = R.fillOf(town, R.dayNum(clockMs())), alert = alertOf(key);
        caseDone(key);
        herSay(pick(n <= 0 ? ATM.empty : n >= f * 0.7 ? ATM.full : ATM.mid), 2.8);
        log("atmCase", { n, alert: Math.round(alert * 100) / 100 });
        await wait(3);
        herSay(pick(alert > 0.15 ? ATM.watched : ATM.calm), 2.8);
        await wait(3);
        herSay(oddsLine(riskNow(ATM.key, key, 0)), 2.8);
        return "case";
    }
    if (kidNear(a.box.x, a.box.z) || pocketDebug.nearHoly(a.box.x, a.box.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "atm" }); return "kid"; }
    const useKey = i === 1;
    if (useKey && (S.keys | 0) <= 0) { herSay(pick(ATM.noKey), 2.6); return "nokey"; }
    RB.job = { place: "atm", way: "atm", t: Date.now() };
    try {
        if (useKey) S.keys--;
        const n = atmHere(town);
        S.atm[town] = R.dayNum(clockMs());           // (the cassette is hers now — empty until the truck comes again)
        saveSoon();
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 1.4 });
        herSay(pick(useKey ? ATM.keyHer : ATM.pryHer), 2.2);
        rumble(useKey ? 0.2 : 0.6, useKey ? 0.3 : 0.7, useKey ? 120 : 320, true);
        await wait(1.6);
        const wrong = rollWrong(riskNow(useKey ? ATM.key : ATM.pry, key, 0));
        let take = n;
        if (!useKey && take > 0) { take = Math.round(take * (1 - ATM.dye)); herSay(pick(ATM.dyeL), 2.4); await wait(2.2); }
        log("atmTry", { n, take, wrong, key: useKey });
        if (n <= 0) { herSay(pick(ATM.empty), 2.6); record({ place: key, way: "atm", take: 0, till: true, seen: true, charge: ATM.charge }); return "empty"; }
        // (the camera above the screen: her face — always a warrant; the alarm → the cop on the beat, fast)
        const got = record({ place: key, way: "atm", take, till: true, seen: true, charge: ATM.charge, alarm: wrong });
        herSay(fill(pick(ATM.ok), { n: got }), 2.4);
        H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
        await wait(2.4);
        if (wrong) { herSay(pick(ATM.alarmL), 2.2); rumble(0.6, 0.8, 300, true); copOutside([ATM.charge], { fast: true }); return "alarm"; }
        herSay(pick(ATM.camera), 2.6);
        return "ok";
    } finally { await linger(); RB.job = null; }
}

// ── 🔑 Velvel's "service key" (a row at his shack — underworld's velvelRow; clean coins) ──
on("boot", () => {
    const add = () => {
        if (!ctx.underworld || !ctx.underworld.velvelRow) return false;
        ctx.underworld.velvelRow({ id: "robKey",
            label: () => (live() && SWITCH.atm !== false ? fill(ATM.keyRow, { price: ATM.keyPrice }) : null),
            act: async D => {
                if (!wallet.spend(ATM.keyPrice)) { await D.say("velvel", "No coins, no key. That's the whole business."); return; }
                S.keys = (S.keys | 0) + 1; saveSoon();
                log("keyBought", { n: S.keys });
                await D.say("velvel", pick(ATM.keyVelvel));
            } });
        return true;
    };
    if (!add()) setTimeout(add, 0);
});

export const atmDebug = { atmSpot, hatch, atmHere, HATCH, BOX, modelPt };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.atm = atmDebug; });
