// features/robbery/rings.js — 🔦 L5c: SECRETS' RINGS ROB BACK. She helped herself to a ring's stash (features/secrets'
// "💰 Help yourself" — its own job, its own coins: `secrets:robbed`); the ring remembers. A while later, on foot in that
// town, the ring's cousin falls into step beside her: 💸 give it back (with a little on top — from her hot purse first),
// 🏃 run for it, or 📰 threaten to tip the Shmooze (a bluff). Either way the ring now knows her (ctx.secrets.remember).
// Never with a kid near (he waits — "not here"); never by a shul; shut on Shabbos like everything here.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { saveSoon, wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { RINGS, SWITCH } from "./data.js";
import { S, RB, live, free, pick, fill, townId, log } from "./index.js";
import { kidNear, pocketDebug } from "./pocket.js";
import { herSay, objSay, wait, choose, faceTo, beat } from "./kit.js";

export const RG = { man: null, t: 0 };
const FAMS = n => (n ? `${n}` : "family");
on("secrets:robbed", e => {
    try {
        if (!e || !e.key || SWITCH.rings === false) return;
        const r = ctx.secrets && ctx.secrets.rings ? ctx.secrets.rings().find(x => x.key === e.key) : null;
        S.grudge = { key: e.key, town: (r && r.town) || townId(), fam: (r && r.fam) || "", coins: e.coins | 0, at: Date.now() };
        saveSoon(); log("grudge", { key: e.key, coins: e.coins });
    } catch (er) { /* */ }
});
const ready = () => { const G = S.grudge; return !!G && live() && free() && !RB.job && SWITCH.rings !== false && ctx.state === "footRun" && townId() === G.town && !!ctx.foot && !!ctx.foot.pos && ctx.foot.phase === "walk"; };
hook("hud", dt => {
    try {
        const M = RG.man;
        if (M) {
            if (ctx.state !== "footRun") { gone(); return; }
            const o = M.p.obj.position, me = ctx.foot.pos;
            if (me && M.walk) { const dx = me.x - o.x, dz = me.z - o.z, l = Math.hypot(dx, dz); if (l > 1.2) { const k = Math.min(l - 1.2, 2.6 * dt) / l; o.x += dx * k; o.z += dz * k; } }
            if (me) M.p.face(me.x, me.z, dt, 8);
            M.p.update(dt, { walk: M.walk ? 2.6 : 0 });
            return;
        }
        if (!ready()) return;
        if ((RG.t += dt) < (RB.force.ringAfter != null ? RB.force.ringAfter : RINGS.after)) return;
        if (kidNear(ctx.foot.pos.x, ctx.foot.pos.z) || pocketDebug.nearHoly(ctx.foot.pos.x, ctx.foot.pos.z)) return;      // (not here — he waits)
        RG.t = 0;
        comeBack().catch(er => console.error("[robbery] ring", er));
    } catch (e) { console.error("[robbery] rings tick", e); }
});
function gone() { const M = RG.man; RG.man = null; if (M) { try { ctx.scene.remove(M.p.obj); } catch (e) { /* */ } } }
on("title", () => { gone(); RG.t = 0; });
on("town:leave", () => { gone(); RG.t = 0; });

/** The cousin. → "paid" | "ran" | "caught" | "tip" | "tipNo" | "broke" | "" */
export async function comeBack() {
    const G = S.grudge;
    if (!G || RB.job) return "";
    RB.job = { place: "ring", way: "ringBack", t: Date.now() };
    try {
        if (!models.npcMan) await ensureModels(["npcMan"]);
        const me = ctx.foot.pos, h = (ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.h) || 0;
        const p = spawnPerson("npcMan", { colors: { Top: "#4E342E", Pants: "#3E2723", Hat: "#212121" } });     // (the cousin's coat)
        p.obj.position.set(me.x - Math.sin(h) * 5, 0.05, me.z - Math.cos(h) * 5);
        ctx.scene.add(p.obj);
        RG.man = { p, walk: true };
        for (let i = 0; i < 40 && RG.man && Math.hypot(p.obj.position.x - ctx.foot.pos.x, p.obj.position.z - ctx.foot.pos.z) > 1.4; i++) await wait(0.1);
        if (RG.man) RG.man.walk = false;
        // (she turns to him, the camera frames the two of them — core/talkcam's two-shot)
        faceTo(p.obj.position.x, p.obj.position.z); beat(p.obj.position.x, p.obj.position.z, 1.62, 6);
        const fam = FAMS(G.fam), want = Math.max(10, Math.round(G.coins * RINGS.extra));
        objSay(p.obj, fill(pick(RINGS.hello), { fam }), 3.2);
        await wait(2.4);
        S.grudge = null; saveSoon();
        try { if (ctx.secrets && ctx.secrets.remember) ctx.secrets.remember(G.key, "robbed her back"); } catch (e) { /* */ }
        const have = (S.hot | 0) + wallet.coins;
        if (have <= 0) { objSay(p.obj, pick(RINGS.broke), 3); await wait(2.4); gone(); return "broke"; }
        const i = await choose("🔦 The " + fam + "'s cousin", [fill(RINGS.opts[0], { n: want }), RINGS.opts[1], RINGS.opts[2]]);
        const take = () => {
            // (her hot purse first — it's theirs anyway — then her wallet; never more than she has)
            const fromHot = Math.min(S.hot | 0, want);
            S.hot = (S.hot | 0) - fromHot;
            let left = want - fromHot;
            if (left > 0) { const n = Math.min(left, wallet.coins); if (n > 0 && wallet.spend(n)) left -= n; }
            saveSoon(); emit("rob:ring", { key: G.key, took: want - left });
            return want - left;
        };
        let out;
        if (i === 1) {
            const ok = RB.force.roll != null ? !RB.force.roll : Math.random() < RINGS.run;
            if (ok) { herSay(fill(pick(RINGS.ranOk), { fam }), 3); out = "ran"; }
            else { take(); rumble(0.5, 0.5, 200, true); objSay(p.obj, pick(RINGS.ranNo), 3); out = "caught"; }
        } else if (i === 2) {
            const ok = RB.force.roll != null ? !RB.force.roll : Math.random() < RINGS.tip;
            if (ok) { objSay(p.obj, pick(RINGS.tipOk), 3); out = "tip"; }
            else { take(); objSay(p.obj, pick(RINGS.tipNo), 3); out = "tipNo"; }
        } else { take(); objSay(p.obj, pick(RINGS.paid), 3); out = "paid"; }
        log("ringBack", { key: G.key, out });
        await wait(RB.force.linger || 2.6);
        gone();
        return out;
    } finally { RB.job = null; }
}

export const ringsDebug = { RG, comeBack };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.rings = ringsDebug; });
