// features/storefronts/refuge.js — 🚪 DUCK INTO A SHOP (ci/freedom, golden rule 14). While a cop on foot was after her every
// shop door used to say "Not with the police right behind her!" — the game refusing, not the world. Now she can try: the
// OWNER comes to the door (a person, a gesture, a line said), and the owner decides —
//   • a hider (REFUGE.soft, today's mood of that shop: a hash of the shop + the date, nudged by what the street thinks of her —
//     react's trusted +, crooked −): "In the back, quick! N for my nerves." — a SECOND ✋ within REFUGE.window s pays and she's
//     inside (the room as always); the cop on her tail loses her (ctx.foot.dropChase). Risk: REFUGE.waits of the time he saw
//     her go in — when she walks out, he's waiting at the door (a new foot chase from right there, the same charges).
//   • not a hider: "NOT in MY shop! OUT!" — a point, the door rattles, the chase goes on.
//   • can't pay: "No money? Then no back room. OUT!"
// Never coins (a cost only — golden rule 5). Friends see her at the door + the chasing cop (crime/show.js); the owner at
// the door is her own scene. A player's claimed shop keeps its own door (other players' property).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { seed, dayKey } from "../shops/kit.js";

export const REFUGE = {
    soft: 0.5,                 // the share of owners who'd hide her today (before what the street thinks of her)
    trusted: 0.12, crooked: 0.1, // + / − per level of the street's facts (react)
    price: 20,                 // "for my nerves" (a cost, never a source)
    window: 4,                 // s: the second ✋ that pays
    waits: 0.3,                // the chance the cop saw her duck in and waits outside
    lines: {
        hide: ["In the back, quick! {n} for my nerves.", "Behind the counter — GO. {n}. My nerves aren't free.", "Psst! In here! {n} and I never saw you."],
        out: ["NOT in MY shop! OUT!", "Oh no. No no no. Not in here. OUT!", "I have a license to lose! OUT!"],
        broke: "No money? Then no back room. OUT!",
    },
    label: n => `💸 HIDE INSIDE — ${n} 💰`,
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (t, n) => String(t).replace(/\{n\}/g, n);
/** What she's going to try at this front's door right now (one at a time). */
export const RF = { at: null, owner: null, until: 0, log: [], waiting: null, force: null };

const streetFact = f => { try { return ctx.react && ctx.react.facts ? (ctx.react.facts("street")[f] | 0) : 0; } catch (e) { return 0; } };
/** Would this front's owner hide her today? (stable for the day: a hash of the shop + the date, nudged by her name on the street) */
export function hider(front) {
    if (RF.force != null) return !!RF.force.hide;
    const p = REFUGE.soft + REFUGE.trusted * streetFact("trusted") - REFUGE.crooked * streetFact("crooked");
    return seed(`refuge|${front.id}|${dayKey()}`) < p;
}
const now = () => ctx.time || 0;
const doorAt = front => { const d = front.door; return d ? { x: d.x - (front.nx || 0) * 2.1, z: d.z - (front.nz || 0) * 2.1 } : null; };      // (the door spot stands 2.6 m out on the pavement: the owner in the shop's doorway)
function ownerOut(front, who) {
    dropOwner();
    const at = doorAt(front);
    if (!at || !who || !models[who.key]) return null;
    const p = spawnPerson(who.key, { colors: who.colors });
    p.obj.position.set(at.x, 0, at.z);
    p.obj.name = "RefugeOwner";
    const me = ctx.foot && ctx.foot.pos;
    if (me) p.obj.rotation.y = Math.atan2(me.x - at.x, me.z - at.z);
    ctx.scene.add(p.obj);
    RF.owner = { p, t: 0, life: REFUGE.window + 1.2 };
    return p;
}
function dropOwner() { if (RF.owner) { ctx.scene.remove(RF.owner.p.obj); RF.owner = null; } }
function say(obj, text, sec = 2.8) { if (obj && ctx.foot && ctx.foot.say) ctx.foot.say(obj, text, sec, { own: true }); }

/**
 * ✋ at an open shop's door while a cop is after her. → true (handled). host = { enter(front) (into the room), rattle(front) }.
 * The first ✋: the owner comes to the door and answers. The second (a hider, within REFUGE.window s): she pays and is in.
 */
export function refuge(front, who, host) {
    const T = now();
    // (the second ✋: she takes the offer)
    if (RF.at === front.id && T < RF.until) {
        RF.at = null;
        if (!(wallet.coins >= REFUGE.price) || !wallet.spend(REFUGE.price)) {
            if (RF.owner) { RF.owner.p.act && RF.owner.p.act("point"); say(RF.owner.p.obj, REFUGE.lines.broke); }
            if (host.rattle) host.rattle(front);
            RF.log.push({ id: front.id, ev: "broke" });
            return true;
        }
        const charges = (() => { try { const ch = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.chase; return ch && ch.charges ? ch.charges.slice() : null; } catch (e) { return null; } })();
        const waits = RF.force && RF.force.waits != null ? !!RF.force.waits : Math.random() < REFUGE.waits;
        if (ctx.foot.dropChase) ctx.foot.dropChase();
        RF.waiting = waits ? { id: front.id, at: doorAt(front), n: front.nx != null ? [front.nx, front.nz] : [0, 1], charges } : null;
        dropOwner();
        try { if (ctx.react && ctx.react.did) ctx.react.did("hid", { crooked: 1 }, [], "street"); } catch (e) { /* no react */ }
        emit("stat", { id: "refugeHid", n: 1 });
        emit("storefronts:refuge", { id: front.id, ev: "hid", waits });
        RF.log.push({ id: front.id, ev: "hid", waits });
        host.enter(front);
        return true;
    }
    // (the first ✋: the owner at the door)
    const p = ownerOut(front, who);
    const yes = hider(front);
    RF.log.push({ id: front.id, ev: yes ? "offer" : "out" });
    emit("storefronts:refuge", { id: front.id, ev: yes ? "offer" : "out" });
    if (yes) {
        RF.at = front.id; RF.until = T + REFUGE.window;
        if (p && p.act) p.act("show");
        say(p ? p.obj : ctx.foot.obj, fill(pick(REFUGE.lines.hide), REFUGE.price), REFUGE.window);
    } else {
        RF.at = null;
        if (p && p.act) p.act("point");
        say(p ? p.obj : ctx.foot.obj, pick(REFUGE.lines.out));
        if (host.rattle) host.rattle(front);
    }
    return true;
}
/** The door's ✋ label while an offer stands ("" = the usual). */
export const offerLabel = front => (front && RF.at === front.id && now() < RF.until ? REFUGE.label(REFUGE.price) : "");

/** Every frame (storefronts' hud hook): the owner at the door goes back in; the cop who waited is there when she walks out. */
export function tick(dt) {
    waitedTick(dt);
    const O = RF.owner;
    if (O) {
        O.t += dt;
        const me = ctx.foot && ctx.foot.pos;
        if (me && O.p.face) O.p.face(me.x, me.z, dt, 5);
        if (O.p.update) O.p.update(dt, {});
        if (O.t > O.life || ctx.state !== "footRun") dropOwner();
    }
}
on("state", ({ to } = {}) => { if (to === "footRun" && RF.waiting && !RF.waiting.out) { RF.waiting.out = true; RF.waiting.t = 0; } });
/** He waited: once she's back on the step, a beat later, he's there (tried for a few seconds — the old chase may still be
 *  walking off). */
function waitedTick(dt) {
    const W = RF.waiting;
    if (!W || !W.out) return;
    if (ctx.state !== "footRun") { if ((W.t += dt) > 8) RF.waiting = null; return; }
    if ((W.t += dt) < 0.9) return;
    if (W.t > 6 || !W.at || !ctx.foot || !ctx.foot.startChase) { RF.waiting = null; return; }
    const from = { x: W.at.x + W.n[0] * 7, z: W.at.z + W.n[1] * 7 };
    if (ctx.foot.startChase(from, W.charges ? { charges: W.charges } : {})) {
        RF.waiting = null;
        emit("storefronts:refuge", { id: W.id, ev: "waited" });
        RF.log.push({ id: W.id, ev: "waited" });
    }
}
on("title", () => { dropOwner(); RF.at = null; RF.waiting = null; });
on("town:leave", () => { dropOwner(); RF.at = null; });
