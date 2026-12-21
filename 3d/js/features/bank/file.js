// features/bank/file.js — 🗂️ HER FILE (ci/freedom, golden rule 14). Numbers + lines: data.js › FILE. No rate, limit or loan
// amount changes — a cosign only lets the bank say yes at its OWN worst tier.
//   • THE ONYX's "sixty played days" (cards.js › offerAt → onyxAge): the banker READS her file — a deed + a thick balance =
//     yes; otherwise she may say "my Bubbe will cosign" (yes, once Bubbe agrees) or slide over a doctored file from Shmerel
//     (a fee, yes now — and the bank's AUDIT a few played days later may catch it: the Onyx frozen at what she owes +
//     BANK FRAUD on her file; not caught → the next audit tries again).
//   • A LOAN's "your score is X" (index.js teller menu → loanCosign): with Bubbe as cosigner the bank quotes its Poor tier
//     (loans.js › quotes reads floor()).
//   • BUBBE PAYS IF SHE DOESN'T: a missed loan payment or frozen cards while Bubbe's on the paper → Bubbe pays what's due from
//     LULU's own account (never a coin from nowhere), texts her ("we'll talk at Shabbos"), cuts the Onyx she cosigned to its
//     balance, and is off the paper for good. Empty account → Bubbe just walks away.
// Save: bank S.file = { cosign: { onyx, loan }, burned, forged: { audit } | null, found }.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { FILE, LOAN } from "./data.js";
import * as R from "./rules.js";
import { S, note } from "./index.js";
import * as LO from "./loans.js";

const F = () => (S.file = S.file || { cosign: { onyx: false, loan: false }, burned: false, forged: null, found: 0 });
/** Test knobs: force = { found } */
export const FI = { force: {}, log: [] };
const log = (ev, d) => { FI.log.push(Object.assign({ ev }, d || {})); if (FI.log.length > 30) FI.log.shift(); note("file:" + ev, d || {}); emit("bank:file", Object.assign({ ev }, d || {})); };
const text = msg => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: FILE.bubbe.from, emoji: FILE.bubbe.emoji, color: FILE.bubbe.color, msg, thread: "bubbe", dur: 5 }); } catch (e) { /* no phone */ } };
const holy = () => { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); };

/** The loan score she's treated as having (Bubbe on the paper → at least the bank's worst tier). */
export function floor(sc) { return F().cosign.loan ? Math.max(sc | 0, LOAN.tiers[LOAN.tiers.length - 1][0]) : sc; }
export const bubbeOn = () => !!(F().cosign.onyx || F().cosign.loan);
export const loanRow = () => !F().cosign.loan && (S.acct && S.acct.open) && !((LO.quotes({ kind: "car", price: 5000, lender: "bank" })[0] || {}).ok);

/** The Onyx said "age": the banker reads her file. apply(extra) = cards.js › applyFor with facts overridden. → handled */
export async function onyxAge(def, io, apply) {
    const L = FILE.lines;
    const deed = !!(ctx.realestate && ctx.realestate.count && ctx.realestate.count() > 0);
    if (deed && (S.acct.bal | 0) >= FILE.thick) {
        await io.say(L.thick);
        const r = apply({ age: 999 });
        log("thick", { ok: r.ok });
        return r;
    }
    const opts = [L.opts.fine, L.opts.bubbe];
    if (!holy()) opts.push(L.opts.forge(FILE.forgeFee));
    const i = await io.choose(L.read, opts);
    if (i === 1) {
        if (F().burned) { await io.say(L.bubbeNo); log("bubbeNo"); return { ok: false, why: "bubbe" }; }
        await io.say(L.bubbeYes);
        const r = apply({ age: 999 });
        if (r.ok) { F().cosign.onyx = true; saveSoon(); }
        log("bubbe", { ok: r.ok, why: r.why || "" });
        return r;
    }
    if (i === 2 && opts.length > 2) {
        if (!(wallet.coins >= FILE.forgeFee) || !wallet.spend(FILE.forgeFee)) { await io.say(L.broke); log("broke"); return { ok: false, why: "broke" }; }
        await io.say(L.forgeIn);
        const r = apply({ age: 999 });
        if (r.ok) { F().forged = { audit: S.played + FILE.audit[0] + Math.floor(Math.random() * (FILE.audit[1] - FILE.audit[0] + 1)) }; saveSoon(); }
        try { if (ctx.react && ctx.react.did) ctx.react.did("forgedFile", { crooked: 1 }, [], ""); } catch (e) { /* no react */ }
        log("forge", { ok: r.ok, why: r.why || "" });
        return r;
    }
    log("fine");
    return { ok: false, why: "fine" };
}

/** The teller's "ask about a cosigner" row (a loan): io = { say, choose } in the teller's voice. */
export async function loanCosign(io) {
    const L = FILE.lines;
    const i = await io.choose(L.loanAsk, [L.loanOpts.no, L.loanOpts.bubbe]);
    if (i !== 1) return false;
    if (F().burned) { await io.say(L.bubbeNo); log("bubbeNo"); return false; }
    F().cosign.loan = true; saveSoon();
    await io.say(L.loanYes);
    log("loanCosign");
    return true;
}

/** Bubbe on the paper and Lulu late → Bubbe pays from LULU's account, then she's off the paper for good. */
export function bubbeCheck() {
    const f = F();
    if (!bubbeOn()) return false;
    const due = LO.dueNow(), frozen = R.isFrozen(S.book);
    if (!(due > 0 || frozen)) return false;
    const paid = due > 0 && (S.acct.bal | 0) >= due ? LO.payDue() : false;
    const onyx = f.cosign.onyx && S.book.cards.black;
    if (onyx) S.book.cards.black.limit = Math.max(0, Math.ceil(S.book.cards.black.bal || 0));
    f.cosign = { onyx: false, loan: false }; f.burned = true; saveSoon();
    text((paid ? FILE.bubbe.covered : FILE.bubbe.broke) + (onyx ? " " + FILE.bubbe.onyx : ""));
    log("bubbePays", { paid: !!paid, onyx: !!onyx });
    return true;
}

/** The bank's audit of a doctored file (each played day: on/after its day). */
export function audit() {
    const f = F();
    if (!f.forged || S.played < f.forged.audit) return null;
    const found = FI.force.found != null ? !!FI.force.found : Math.random() < FILE.found;
    if (!found) { f.forged.audit = S.played + FILE.audit[0] + Math.floor(Math.random() * (FILE.audit[1] - FILE.audit[0] + 1)); saveSoon(); log("audit", { found: false }); return false; }
    const c = S.book.cards.black;
    if (c) c.limit = Math.max(0, Math.ceil(c.bal || 0));
    f.forged = null; f.found = (f.found | 0) + 1; saveSoon();
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([FILE.charge]); } catch (e) { /* no law */ }
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "🏦 The bank", emoji: "🏦", color: "#00695C", msg: FILE.auditLine.found, thread: "bank", dur: 5 }); } catch (e) { /* */ }
    log("audit", { found: true });
    return true;
}

on("bank:day", () => { try { audit(); bubbeCheck(); } catch (e) { console.error("[bank] file", e); } });
on("bank:loan", e => { if (e && e.phase === "missed") try { bubbeCheck(); } catch (err) { console.error("[bank] file", err); } });
