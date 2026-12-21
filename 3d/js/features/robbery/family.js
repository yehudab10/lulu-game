// features/robbery/family.js — 🐟 L4: THE SHPILKIS FAMILY + 👀 A FRIEND AS LOOKOUT. Everything through careers' accessors
// (ctx.careers.family — careers/family.js › FAMILY: turf, tribute, fence, offer, took, noticed) and partners' lookout
// (ctx.partners.lookout() / cover(kind)); nothing here edits their files.
//   • a FREELANCER's job on the family's block (Midwood, around the herring shop) owes the Don a share: a man in a tracksuit
//     falls into step beside her a few seconds later — 🐟 pay (from the HOT purse), 🐟 pay + let the Don fence the rest
//     (FAMILY.fence: 70 on the coin), or 🙅 refuse (FAMILY.noticed: heat + Aunt Frumie's text). Refuse FAM.refuseMax times
//     and the next job on the block, the nephews come for the whole hot purse (cartoon: a bonk, the bow off her hair).
//   • a MEMBER owes nothing: 📱 Messages › 🔥 Hot money shows the Capo's offer of the day (FAMILY.offer — a tip, a driver from
//     rank 2, a crew from rank 3) with "📞 Take the job" (FAMILY.took); it rides on her next job: the tip × FAM.tip, the crew
//     − FAM.crew risk, the driver = no cop on the beat; the family takes its cut from the take. Aunt Frumie fences for a member
//     on the phone (FAMILY.fence: 80 on the coin).
//   • a friend keeping watch (partners' lookout): lower risk (RISK.lookout), and partners' cover("robbery") — once in a while
//     the lookout spots the cop first: no cop on the beat.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { FAM, LOOKOUT, SWITCH, HOT } from "./data.js";
import { S, RB, live, pick, fill, townId, log, wash, addHot, PRE, ESCAPE, RISK_MOD, PIN, lookout } from "./index.js";

const F = () => (ctx.careers && ctx.careers.family) || null;
const on_ = () => live() && SWITCH.family !== false && !!F();
const herSay = (t, dur = 2.4) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, dur); } catch (e) { /* */ } };
const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// ── before a job is written: the turf (we tell careers it's handled) + the Capo's plan (the tip, the cut) ──
export const FS = { due: null, used: null, man: null };
// (registered at boot: index.js' PRE / ESCAPE / PIN don't exist yet while this module first runs — the imports are hoisted)
function wire() {
if (!S.fam || typeof S.fam !== "object") S.fam = { refused: 0, owe: 0, plan: null };
PRE.push(o => {
    if (!on_() || o.quiet) return;
    const Fm = F(), pos = ctx.foot && ctx.foot.pos;
    // the Capo's plan rides on the first job with a take
    const plan = S.fam.plan;
    if (plan && plan.day === dayKey() && o.take > 0) {
        const cut = plan.kind === "tip" ? 0.2 : 0.1;
        const gross = Math.round(o.take * (plan.kind === "tip" ? FAM.tip : 1));
        o.take = Math.max(0, gross - Math.round(gross * cut));
        FS.used = { kind: plan.kind, t: Date.now() };
        S.fam.plan = null;
        log("famPlan", { kind: plan.kind, gross, take: o.take });
    }
    // a freelancer on the block: the collector comes (and careers mustn't count it a second time)
    const town = townId();
    if (pos && o.take > 0 && !Fm.member() && Fm.turf(town, pos.x, pos.z)) {
        o.noticed = true;
        FS.due = { t: FAM.after, take: o.take, town, x: pos.x, z: pos.z, way: o.way };
    }
});
RISK_MOD.crew = () => { const p = S.fam.plan; return on_() && p && p.kind === "crew" && p.day === dayKey() ? FAM.crew : 0; };

// ── the getaway: the Capo's driver, or a friend's whistle ──
ESCAPE.push(() => {
    if (!live()) return false;
    const U = FS.used;
    if (U && U.kind === "driver" && Date.now() - U.t < 30000) { FS.used = null; herSay(pick(FAM.driver), 2.4); emit("rob:escape", { how: "driver" }); return true; }
    if (lookout() && ctx.partners && ctx.partners.cover) {
        const who = ctx.partners.cover("robbery");
        if (who) { herSay(pick(LOOKOUT.whistle), 2.6); emit("rob:escape", { how: "lookout", who }); return true; }
    }
    return false;
});
}

// ── 🐟 the collector ──
hook("hud", dt => {
    try {
        const D = FS.due;
        if (D) {
            if (ctx.state !== "footRun" || RB.job) return;
            if ((D.t -= dt) > 0) return;
            FS.due = null;
            if (on_()) collect(D).catch(e => console.error("[robbery] collector", e));
        }
        const M = FS.man;
        if (M) {
            if (ctx.state !== "footRun") { gone(); return; }
            const o = M.p.obj.position, me = ctx.foot && ctx.foot.pos;
            if (me && M.walk) { const dx = me.x - o.x, dz = me.z - o.z, l = Math.hypot(dx, dz); if (l > 1.2) { const k = Math.min(l - 1.2, 2.4 * dt) / l; o.x += dx * k; o.z += dz * k; } }
            if (me) M.p.face(me.x, me.z, dt, 8);
            M.p.update(dt, { walk: M.walk ? 2.4 : 0 });
        }
    } catch (e) { console.error("[robbery] family tick", e); }
});
function gone() { const M = FS.man; FS.man = null; if (M) { try { ctx.scene.remove(M.p.obj); } catch (e) { /* */ } } }
on("title", () => { gone(); FS.due = null; });
on("town:leave", () => { gone(); FS.due = null; });

async function spawnMan() {
    if (!models.npcMan) await ensureModels(["npcMan"]);
    const me = ctx.foot.pos, h = (ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.h) || 0;
    const p = spawnPerson("npcMan", { colors: { Top: "#1B5E20", Pants: "#1B5E20", Hair: "#212121" } });     // (the tracksuit)
    p.obj.position.set(me.x - Math.sin(h) * 5, 0.05, me.z - Math.cos(h) * 5);
    ctx.scene.add(p.obj);
    FS.man = { p, walk: true };
    return p;
}
async function choose(title, opts) {
    if (RB.force.fam != null) return RB.force.fam;
    try { const D = await import("../../core/dialog.js"); return await D.choose(title, "", opts); } catch (e) { return 2; }
}
/** The man in the tracksuit. → "paid" | "fenced" | "refused" | "nephews" | "" */
export async function collect(D) {
    const Fm = F();
    if (!Fm || RB.job) return "";
    RB.job = { place: "family", way: "tribute", t: Date.now() };
    try {
        const p = await spawnMan();
        for (let i = 0; i < 40 && FS.man && Math.hypot(p.obj.position.x - ctx.foot.pos.x, p.obj.position.z - ctx.foot.pos.z) > 1.4; i++) await wait(0.1);
        if (FS.man) FS.man.walk = false;
        // refused too often → the nephews: the whole hot purse, with interest (cartoon)
        if ((S.fam.refused | 0) >= FAM.refuseMax) {
            const n = S.hot | 0;
            S.hot = 0; S.fam.refused = 0; S.fam.owe = 0;
            herSay(pick(FAM.nephews), 3.2);
            rumble(0.8, 0.8, 300, true);
            try { if (ctx.foot.stars && ctx.foot.obj) ctx.foot.stars(ctx.foot.obj); } catch (e) { /* */ }
            emit("rob:family", { what: "nephews", n });
            log("famNephews", { n });
            await wait(RB.force.linger || 2.4); gone();
            return "nephews";
        }
        const t = Fm.tribute(D.take, D.town, D.x, D.z);
        if (!t) { gone(); return ""; }
        try { if (ctx.foot.say) ctx.foot.say(p.obj, t.line.replace(/^A man in a tracksuit falls into step beside her\. /, ""), 3.2); } catch (e) { /* */ }
        await wait(1.6);
        const owe = Math.min(t.owe, S.hot | 0), rest = Math.max(0, (S.hot | 0) - owe), fz = Fm.fence(rest);
        const opts = [fill(FAM.opts[0], { owe }), fz ? fill(FAM.opts[1], { n: rest, back: fz.back }) : null, FAM.opts[2]].filter(Boolean);
        let i = await choose("🐟 " + "The Don's man", opts);
        if (!fz && i === 1) i = 2;
        if (i === 0 || i === 1) {
            S.hot = Math.max(0, (S.hot | 0) - owe);
            S.fam.owe = 0;
            let back = 0;
            if (i === 1 && fz && rest > 0) back = wash(fz.back / Math.max(1, rest), "family").back;
            try { if (ctx.foot.say) ctx.foot.say(p.obj, pick(i === 1 ? FAM.fenced : FAM.paid), 2.8); } catch (e) { /* */ }
            if (back) H.toast(`🐟 +${back} 💰 clean`, "gold", { prio: 3, key: "robWash" });
            emit("rob:family", { what: i === 1 ? "fenced" : "paid", owe, back });
            log("famPaid", { owe, back });
            await wait(RB.force.linger || 2.4); gone();
            return i === 1 ? "fenced" : "paid";
        }
        S.fam.refused = (S.fam.refused | 0) + 1; S.fam.owe = (S.fam.owe | 0) + t.owe;
        const n = Fm.noticed(D.town, D.x, D.z);
        try { if (ctx.foot.say) ctx.foot.say(p.obj, pick(FAM.refused), 2.8); } catch (e) { /* */ }
        if (n && n.line) setTimeout(() => { try { H.toast(n.line, "red", { prio: 2, key: "famNoticed" }); } catch (e) { /* */ } }, 2600);
        emit("rob:family", { what: "refused", owe: t.owe, refused: S.fam.refused });
        log("famRefused", { owe: t.owe, refused: S.fam.refused });
        await wait(RB.force.linger || 2.4); gone();
        return "refused";
    } finally { RB.job = null; }
}

// ── 📱 the member's rows in Messages › 🔥 Hot money: the Capo's offer of the day + Aunt Frumie's fence ──
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function pinRows() {
PIN.push({ id: "famOffer",
    html() {
        if (!on_() || !F().member()) return "";
        const p = S.fam.plan;
        if (p && p.day === dayKey()) return `<div class="rb-row">${esc(FAM.planOn[p.kind] || "")}</div>`;
        const o = F().offer();
        return o ? `<div class="rb-row">${esc(o.line)}<br><button data-rb="famOffer">${esc(FAM.planBtn)}</button></div>` : "";
    },
    act() { const o = on_() && F().offer(); if (!o) return; F().took(o.kind); S.fam.plan = { kind: o.kind, day: dayKey() }; log("famTook", { kind: o.kind }); emit("rob:family", { what: "took", kind: o.kind }); },
});
PIN.push({ id: "famFence",
    html() {
        if (!on_() || !F().member() || !(S.hot > 0)) return "";
        const fz = F().fence(S.hot | 0);
        return fz ? `<div class="rb-row">${esc(fz.line)}<br><button data-rb="famFence">🐟 Aunt Frumie: ${S.hot | 0} → ${fz.back} clean</button></div>` : "";
    },
    act() { const n = S.hot | 0, fz = on_() && F().fence(n); if (!fz) return; const r = wash(fz.back / Math.max(1, n), "family"); if (r.back) H.toast(`🐟 +${r.back} 💰 clean`, "gold", { prio: 3, key: "robWash" }); },
});

}

on("boot", () => { wire(); pinRows(); if (ctx.rob && ctx.rob.debug) ctx.rob.debug.fam = { FS, collect, S: () => S.fam }; });
