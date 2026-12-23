// features/robbery/envelope.js — 💼 THE FAT ENVELOPE (L2): a man in a suit comes out of the bank with the payroll and walks to
// his car — ONE a played day by the world's clock (~2 pm, not Sundays; Shabbos is shut anyway), only while she's near the
// bank. A BIG job: may pay a couple of honest hours ONCE (data.js › ENVELOPE), with the risk to match:
//   • the ✋ "💼 Lift the fat envelope" only close BEHIND him (pocket.js' way; never with a kid near — her own line)
//   • unfelt → HOT money (the purse's cap holds) — and the teller at the window may have seen her: a warrant that lasts
//     until she's booked (law's), the bank remembers her face
//   • felt → "MY PAYROLL!" — the cop on the beat a beat later (GRAND LARCENY), the caught scene if he gets her
// Nothing here touches heist's bank (its room, its robbery): the man is on the sidewalk, outside.
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { ENVELOPE, SWITCH, LINES } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, hourNow, log } from "./index.js";
import { watch, watched, isCased } from "./careful.js";
import { kidNear } from "./pocket.js";

let clockFn = () => new Date();
import("../storefronts/hours.js").then(m => { clockFn = () => m.clock(); }).catch(() => {});
const worldDay = () => R.dayKey(clockFn().getTime());

/** The man on the sidewalk: { p, x, z, ux, uz, left, felt, said, done } | null */
export const EV = { man: null, spawning: false };
const on_ = () => live() && SWITCH.envelope !== false && !!ctx.town && !!ctx.town.active && ctx.state === "footRun";
const herSay = (t, dur = 2.2) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, dur); } catch (e) { /* */ } };
const manSay = (t, dur = 2.4) => { try { if (EV.man && ctx.foot && ctx.foot.say) ctx.foot.say(EV.man.p.obj, t, dur); } catch (e) { /* */ } };
const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));

/** Is it his hour, today, here? */
export function due() {
    if (RB.force.envelope != null) return !!RB.force.envelope;
    const h = hourNow();
    if (h == null || h < ENVELOPE.hours[0] || h > ENVELOPE.hours[1]) return false;
    if (clockFn().getDay() === 0) return false;           // (Sunday: the bank's shut)
    return S.envelopeDay !== `${townId()}|${worldDay()}`;
}

/** He steps out of the bank's door and starts walking. → bool */
export async function spawn() {
    if (EV.man || EV.spawning || !ctx.town || !ctx.town.spot) return false;
    const sp = ctx.town.spot("bank");
    if (!sp) return false;
    EV.spawning = true;
    try {
        if (!models.npcMan) await ensureModels(["npcMan"]);
        if (!on_()) return false;
        const p = spawnPerson("npcMan", { colors: { Top: "#37474F", Pants: "#263238", Hat: "#212121" } });
        const nx = sp.nx || 0, nz = sp.nz || 1, ux = nz, uz = -nx;
        const x = sp.x + nx * 2.2, z = sp.z + nz * 2.2;
        p.obj.position.set(x, 0.05, z);
        p.obj.rotation.y = Math.atan2(ux, uz);
        ctx.scene.add(p.obj);
        EV.man = { p, x, z, ux, uz, left: ENVELOPE.path, felt: false, said: false, done: false };
        S.envelopeDay = `${townId()}|${worldDay()}`;
        log("envelopeOut", { town: townId() });
        return true;
    } finally { EV.spawning = false; }
}
function despawn() { if (EV.man) { try { ctx.scene.remove(EV.man.p.obj); } catch (e) { /* */ } } EV.man = null; }

hook("hud", dt => {
    try {
        const M = EV.man;
        if (!M) {
            if (!on_() || !free() || !ctx.foot || !ctx.foot.pos || (ctx.heist && ctx.heist.robbery)) return;
            const sp = ctx.town.spot && ctx.town.spot("bank");
            if (!sp || Math.hypot(sp.x - ctx.foot.pos.x, sp.z - ctx.foot.pos.z) > ENVELOPE.near || !due()) return;
            spawn().catch(e => console.error("[robbery] envelope", e));
            return;
        }
        if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active) { despawn(); return; }
        const o = M.p.obj.position, sp = M.felt ? 2.2 : ENVELOPE.walk;
        if (!M.hold) { o.x += M.ux * sp * dt; o.z += M.uz * sp * dt; M.left -= sp * dt; }
        M.p.update(dt, { walk: M.hold ? 0 : sp });
        if (!M.said && ctx.foot && ctx.foot.pos && Math.hypot(o.x - ctx.foot.pos.x, o.z - ctx.foot.pos.z) < 22) { M.said = true; herSay(pick(ENVELOPE.spotted), 2.6); }
        { const me = ctx.foot && ctx.foot.pos; if (me && !M.done && Math.hypot(o.x - me.x, o.z - me.z) < 6 && (me.x - o.x) * M.ux + (me.z - o.z) * M.uz < 0) watch("envelope"); }
        if (M.left <= 0) despawn();
    } catch (e) { console.error("[robbery] envelope tick", e); }
});
on("title", despawn);
on("town:leave", despawn);

/** She's close behind him (the 110° cone at his back — pocket.js' rule). */
function behind(me) {
    const M = EV.man;
    if (!M) return false;
    const o = M.p.obj.position, dx = me.x - o.x, dz = me.z - o.z, l = Math.hypot(dx, dz) || 1;
    return l < ENVELOPE.reach && (dx * M.ux + dz * M.uz) / l < -0.35;
}
export const envelopeSpot = {
    r: 2.0, short: "LIFT", ambient: true, first: true,
    pos() {
        const M = EV.man;
        if (!M || M.done || !on_() || !free() || RB.job || !ctx.foot || ctx.foot.phase !== "walk" || !behind(ctx.foot.pos)) return null;
        return { x: M.p.obj.position.x, z: M.p.obj.position.z };
    },
    label() { return EV.man && !EV.man.done ? ENVELOPE.btn : null; },
    act() { lift().catch(e => console.error("[robbery] envelope lift", e)); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(envelopeSpot); if (ctx.rob && ctx.rob.debug) ctx.rob.debug.env = envelopeDebug; });

/** The lift. → "kid" | "kept" | "kept-seen" | "felt" | "" */
export async function lift() {
    const M = EV.man;
    if (!M || M.done || RB.job || !live()) return "";
    const o = M.p.obj.position;
    if (kidNear(o.x, o.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "envelope" }); return "kid"; }
    RB.job = { place: "envelope", way: "envelope", t: Date.now() };
    M.done = true;
    try {
        const key = `bank@${townId() || "town"}`;
        const p = riskNow(ENVELOPE.risk, key, 0, isCased(key) || watched("envelope"));      // (she cased the bank, or walked behind him a while first)
        const wrong = rollWrong(p);
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 0.8 });
        rumble(0.3, 0.4, 120, true);
        const take = R.envelopeTake();
        log("envelopeTry", { p: Math.round(p * 100) / 100, wrong, take });
        await wait(0.9);
        if (!wrong) {
            const teller = RB.force.teller != null ? !!RB.force.teller : Math.random() < ENVELOPE.teller;
            const got = record({ place: key, way: "envelope", take, till: true, seen: teller, charge: ENVELOPE.charge, witnesses: teller ? ["teller"] : [] });
            herSay(fill(pick(ENVELOPE.ok), { n: got }), 2.4);
            H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
            if (teller) { await wait(2.6); herSay(pick(ENVELOPE.teller2), 2.4); }
            return teller ? "kept-seen" : "kept";
        }
        // felt: he spins round, shouts, the cop on the beat comes running — she has nothing yet (he clutches it)
        M.felt = true; M.hold = true;
        M.p.face(ctx.foot.pos.x, ctx.foot.pos.z, 1, 20);
        if (M.p.act) M.p.act("point", 1.2);
        manSay(pick(ENVELOPE.felt), 2.8);
        rumble(0.6, 0.7, 260, true);
        record({ place: key, way: "envelope", take: 0, till: true, seen: true, charge: ENVELOPE.charge, witnesses: ["teller"] });
        copOutside([ENVELOPE.charge]);
        await wait(1.6);
        if (EV.man === M) { M.hold = false; M.ux = -M.ux; M.uz = -M.uz; M.left = 12; }     // (he hurries back into the bank)
        return "felt";
    } finally { RB.job = null; }
}

export const envelopeDebug = { EV, spawn, despawn, due, lift, behind };
