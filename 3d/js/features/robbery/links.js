// features/robbery/links.js — L5b: what the other features' worlds do with her jobs (each through ITS hook, guarded):
//   ☂️ NEBECH MUTUAL (ci/corporate's insurer, ctx.corp.effect): every robbed shop's till files a claim — the insurer's books
//      pay it (no coins to her). And HER OWN player shop (playershops' room, the owner inside) can "be robbed" too: one ✋
//      "☂️ Call Nebech Mutual" — the insurance fraud: a cheque (clean coins) or the adjuster sees through it (a warrant).
//      The adjuster remembers every claim (S.claims — fading over CLAIM.memory real days): the world's suspicion, no counter.
//   🏦 THE BANK AGAIN (features/heist's own job): after her heist the bank remembers her (bank@town — the ATM, the envelope,
//      the money truck all get harder; heist's pay + cooldown stay heist's).
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { saveSoon, wallet } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CLAIM, BANKAGAIN, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, record, status, rollWrong, log } from "./index.js";

// ── ☂️ every robbed shop files a claim with Nebech Mutual (its books — corp.effect: costs, fading) ──
const SHOPS = /^(pizza|bakery|makolet|shop|breakin)/;
on("rob:job", e => {
    try {
        if (!e || !(e.take > 0) || SWITCH.claims === false || !ctx.corp || !ctx.corp.effect || !ctx.corp.company || !ctx.corp.company("nebech")) return;
        if (!SHOPS.test(String(e.place || "")) && e.way !== "breakin") return;
        ctx.corp.effect("nebech", { costs: e.take }, "claim: " + String(e.place).split("@")[0]);
    } catch (er) { /* no corporate */ }
});

// ── ☂️ the fraud: her own shop, the owner inside ──
let shopRoom = null;
import("../playershops/room.js").then(m => { shopRoom = m.ROOM; }).catch(() => {});
on("interior:enter", ({ id } = {}) => {
    if (id !== "playershop" || !live() || SWITCH.fraud === false) return;
    const rt = current();
    if (!rt) return;
    const go = () => {
        if (rt.disposed || rt.data.robClaim || !shopRoom || !shopRoom.cur || shopRoom.cur.mode !== "owner") return;
        rt.data.robClaim = true;
        const at = rt.spots && (rt.spots.counter || rt.spots.till) || { x: 0.6, z: -1.2 };
        rt.hot({ id: "robClaim", x: at.x + 0.9, z: at.z + 0.6, r: 0.8, label: () => (live() && ctx.corp ? CLAIM.btn : null), enabled: () => free() && !RB.job,
            action: () => { claim(rt).catch(er => console.error("[robbery] claim", er)); } });
    };
    if (rt.ready) go(); else { let n = 0; const iv = setInterval(() => { if (rt.disposed || ++n > 400) return clearInterval(iv); if (rt.ready) { clearInterval(iv); go(); } }, 50); }
});
/** → "paid" | "fraud" | "" */
export async function claim(rt) {
    if (RB.job || !live()) return "";
    if (!Array.isArray(S.claims)) S.claims = [];
    RB.job = { place: "claim", way: "fraud", t: Date.now() }; if (rt) rt.onGone(() => { RB.job = null; });
    try {
        const now = Date.now();
        S.claims = S.claims.filter(t => now - t < CLAIM.memory * 86400000);
        const p = R.claimRisk(S.claims, now, status()), wrong = rollWrong(p);
        S.claims.push(now); saveSoon();
        log("claim", { p: Math.round(p * 100) / 100, wrong, n: S.claims.length });
        if (rt && !rt.disposed) rt.bubble(pick(CLAIM.her), rt.lulu.obj, 3.2);
        await (rt && rt.wait ? rt.wait(3.4) : Promise.resolve());
        if (wrong) {
            if (rt && !rt.disposed) rt.bubble(pick(CLAIM.no), rt.lulu.obj, 3.2);
            // (no chase: the adjuster calls it in — a warrant, her record)
            record({ place: "claim@nebech", way: "fraud", take: 0, seen: true, charge: CLAIM.charge });
            return "fraud";
        }
        const n = R.claimPay();
        wallet.add(n);                                       // (a cheque: clean coins — the gamble of rule 5 › Corruption may pay)
        record({ place: "claim@nebech", way: "fraud", take: 0, seen: false, quiet: true });
        try { if (ctx.corp && ctx.corp.effect) ctx.corp.effect("nebech", { costs: n }, "claim: her shop"); } catch (e) { /* */ }
        if (rt && !rt.disposed) rt.bubble(fill(pick(CLAIM.paid), { n }), rt.lulu.obj, 3.2);
        H.toast(`☂️ +${n} 💰`, "gold", { prio: 3, key: "robClaim" });
        return "paid";
    } finally { RB.job = null; }
}

// ── 🏦 the bank again: her heist → the bank remembers her ──
on("heist:job", e => {
    try {
        if (!e || SWITCH.bankAgain === false || !(e.phase === "escaped" || e.phase === "busted")) return;
        const key = `bank@${e.town || "town"}`, was = S.places[key];
        const a = R.alertNow(was) + (e.phase === "escaped" ? BANKAGAIN.escaped : BANKAGAIN.busted);
        S.places[key] = { alert: Math.min(1.5, a), at: Date.now(), n: ((was && was.n) || 0) + 1, seenHere: true };
        saveSoon();
        log("bankAgain", { key, alert: Math.round(a * 100) / 100 });
    } catch (er) { /* */ }
});
/** The teller's look / the new sign — atm.js' case line reads it (the bank remembers). */
export const bankLine = () => pick(BANKAGAIN.line);

export const linksDebug = { claim, bankLine };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.links = linksDebug; });
