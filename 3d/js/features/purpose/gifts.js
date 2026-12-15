// features/purpose/gifts.js — 🎁 HOME WANTS THEM (stage 3c; numbers + words: data.js › GIFTS / L). What's on her shelf
// from Israel is GIVEN, by hand, to the people who are really there:
//   👩 Ima, at home          her ✋ asks (rule 13: "something from Israel" / "just talk") → Lulu carries the pack over in both
//                            hands, Ima takes it and keeps holding it → for a real week Ima's dinner is a full Fed
//   💜 Bubbe, at the simcha  the same hand-over at her chair → she tells the block (one react deed a real week), and it's
//                            the week's gift (the cousin knows)
//   📝 Ima's list            "give Ima something from Israel" is an errand while there's something on the shelf
// A thing leaves the shelf once (caserules.take); nothing here pays a coin.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { S as CASE_S, suitcase, attach, tw, shot, unshot, itemMesh, beep } from "./suitcase.js";
import { gift as simchaGift } from "./simcha.js";
import { EVENT_HOOKS } from "../law/court.js";
import { ensureModels } from "../../models.js";
import { GIFTS, IL_GOODS, L } from "./data.js";

export const G = store("purposeGifts", { ima: 0, bubbe: -1, n: 0, heshy: 0, heshyUsed: 0 });
const X = { live: () => false, busy: false };
const DAY = 86400000;
const weekNow = () => Math.floor((Date.now() / DAY + 4) / 7);
const lineOf = (who, id) => GIFTS[who].like[id] || GIFTS[who].like["*"];
const nameOf = id => (IL_GOODS[id] ? IL_GOODS[id].name : "a parcel");
const shelfIds = () => Object.keys(CASE_S.home).filter(id => CASE_S.home[id] > 0);

/** The hand-over, staged: she carries the pack to `who` (a person of this room), it passes into their hands, they keep it. */
export async function handOver(rt, who, id, say) {
    const rec = rt.byId[who];
    if (!rec || !rec.p || X.busy) return false;
    X.busy = true;
    try {
        const d = attach(rt), o = rt.lulu.obj, P = rec.p.obj;
        const g = new THREE.Group(); g.name = "PurposeGift"; g.add(itemMesh(id, d.own)); g.scale.setScalar(0.3); rt.add(g);
        d.carry = g;
        const dx = o.position.x - P.position.x, dz = o.position.z - P.position.z, len = Math.hypot(dx, dz) || 1;
        await rt.walkTo(P.position.x + dx / len * 1.05, P.position.z + dz / len * 1.05, 3);
        if (rt.disposed || d.gone) return false;
        d.face = Math.atan2(P.position.x - o.position.x, P.position.z - o.position.z);
        shot(rt, P, 7);
        await tw(d, 0.35, () => { });
        // out of her hands, into theirs
        d.carry = null;
        const from = g.position.clone(), tx = P.position.x + (o.position.x - P.position.x) * 0.3, tz = P.position.z + (o.position.z - P.position.z) * 0.3, ty = rec.pose && rec.pose.sit ? 0.95 : 1.15;          // (ci/polish3: held UP at their chest, not low in a lap — the picture never showed what she gave)
        d.lift = 0.75;
        try { if (rec.p.act) rec.p.act("take"); } catch (e) { /* */ }
        beep(990, 0.08);
        await tw(d, 0.45, k => { g.position.set(from.x + (tx - from.x) * k, from.y + (ty - from.y) * k + Math.sin(k * Math.PI) * 0.12, from.z + (tz - from.z) * k); g.scale.setScalar(0.3 + 0.12 * k); d.lift = 0.75 * (1 - k); });
        d.lift = 0; d.face = null;
        // (theirs now: it stays in their hands for the rest of the visit)
        P.attach(g);
        if (rt.disposed) return true;
        await say();
        try { if (rec.p.act) rec.p.act("thanks"); } catch (e) { /* */ }
        rt.wait(1.5).then(() => { if (!rt.disposed) unshot(rt); });
        return true;
    } finally { X.busy = false; }
}
/** Ask which thing (one kind on the shelf: that one) → an id | null. */
async function which(rt) {
    const ids = shelfIds();
    if (ids.length < 2) return ids[0] || null;
    const k = await rt.choose("Lulu", L.whichGift, ids.map(id => `${IL_GOODS[id] ? IL_GOODS[id].icon : "📦"} ${nameOf(id)}`).concat([L.giftNot]), { emoji: "🧳" });
    return k >= 0 && k < ids.length ? ids[k] : null;
}
/** Wrap a person's ✋ with the offer (rule 13: she's asked; "just talk" is their own ✋, untouched). */
function offer(rt, hotId, who, label, ask, sp, give) {
    const h = rt.hots.find(x => x.id === hotId);
    if (!h || h._purposeGift) return;
    h._purposeGift = true;
    const act = h.action, lab = h.label;
    const has = () => X.live() && shelfIds().length > 0;
    h.label = r => (has() ? label : typeof lab === "function" ? lab(r) : lab);
    h.action = async (r, hh) => {
        if (!has()) return act(r, hh);
        const k = await r.choose(sp.who, ask, [L.giveYes, L.giveNo], Object.assign({ person: r.byId[who] }, sp));
        if (r.disposed) return;
        if (k === 1) return act(r, hh);
        if (k !== 0) return;
        const id = await which(r);
        if (!id || r.disposed) return;
        if (!suitcase.take(id)) return;             // (off the shelf first, once: a reload mid-scene never gives it twice)
        G.n++; saveSoon();
        await handOver(r, who, id, () => r.say(sp.who, lineOf(who, id), Object.assign({ person: r.byId[who] }, sp)));
        give(id);
        emit("purpose:gift", { to: who, id });
        emit("stat", { id: "purposeGifts", n: 1 });
    };
}
on("interior:enter", e => {
    if (!e || !X.live()) return;
    try {
        const rt = current();
        if (!rt) return;
        if (e.id === "luluHome") offer(rt, "ima", "ima", L.imaLabel, L.imaAsk, { who: "Ima", emoji: "👩" }, () => { G.ima = Date.now() + GIFTS.ima.days * DAY; saveSoon(); });
        if (e.id === "purposeSimcha") offer(rt, "purpose:bubbe", "bubbe", L.bubbeLabel, L.bubbeAsk, { who: "Bubbe", emoji: "🎉", color: "#8E24AA" }, id => {
            try { simchaGift(nameOf(id).replace(/\s*\(.*\)$/, "").replace(/^Halva, a whole brick$/, "real halva")); } catch (err) { /* */ }
            const w = weekNow();
            if (G.bubbe !== w) { G.bubbe = w; saveSoon(); try { if (ctx.react && ctx.react.did) ctx.react.did("israelGift", { generous: 1 }, [], "block"); } catch (err) { /* */ } }
        });
        if (e.id === "hospital") offer(rt, "heshy", "heshy", L.heshyLabel, L.heshyAsk, { who: "Heshy", emoji: "🩹" }, () => { G.heshy = 1; saveSoon(); });
    } catch (err) { console.error("[purpose] gifts", err); }
});
// ⚖️ Heshy's alibi (law/court.js › EVENT_HOOKS): he owes her one + none used in the last GIFTS.heshy.days real days + it is
// HER OWN hearing, alone → he takes the stand; the lightest of two or more counts becomes a warning (law does the drop and
// the sums). Spent when it has played. It exists only inside a hearing she is already in: nothing here touches a chase.
const alibiReady = () => X.live() && !!G.heshy && Date.now() - (G.heshyUsed || 0) >= GIFTS.heshy.days * DAY;
EVENT_HOOKS.push((court, info) => {
    if (!info || !info.solo || !alibiReady()) return null;
    return { id: "heshy", nudge: "help", drop: 1, lines: GIFTS.heshy.court, played(d) { G.heshy = 0; G.heshyUsed = Date.now(); saveSoon(); emit("purpose:alibi", { dropped: d || null }); emit("stat", { id: "purposeAlibis", n: 1 }); } };
});
on("purpose:gift", e => { if (e && e.to === "heshy") ensureModels(["heshyPerson"]).catch(() => { }); });
on("boot", () => { if (G.heshy) ensureModels(["heshyPerson"]).catch(() => { }); });
/** Ima's dinner while her week runs: a full Fed (perks' own short one came first; this one lasts). */
on("day:home", () => {
    if (!X.live() || !(Date.now() < G.ima)) return;
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: GIFTS.ima.fedMins, from: GIFTS.ima.from }); } catch (e) { /* */ }
});
/** 📝 Ima's list: one more errand, only while her shelf has something and she's home (so nobody's list moves otherwise). */
const LIST = { id: "purposeIsrael", kind: "event", ev: "purpose:gift", icon: "🎁", short: "From Israel", place: null, text: L.listIsrael, ima: L.listIsraelIma };
export function initGifts(live) {
    X.live = live;
    on("boot", () => { try { if (ctx.day && ctx.day.addItem) ctx.day.addItem("errand", Object.assign(LIST, { can: () => live() && !(ctx.region && ctx.region.abroad) && shelfIds().length > 0 })); } catch (e) { console.warn("[purpose] list", e); } });
}
export const giftsApi = { imaWeek: () => Date.now() < G.ima, given: () => G.n, alibi: () => alibiReady() };
export const GIFTS_DBG = { G, X, LIST, handOver, weekNow, shelfIds, alibiReady, EVENT_HOOKS };
