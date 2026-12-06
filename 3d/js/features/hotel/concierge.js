// features/hotel/concierge.js — 🧑‍💼 THE CONCIERGE + 📞 ROOM SERVICE FROM THE SHOPS (ci/hotel2; the owner 2026-12-06: "give a
// reason to ever use the hotel room"). Everything here is a REAL effect, for guests only, capped per real day / per stay;
// nothing pays coins out.
//   • Mr. Ostrow at the desk's far end (the desk's second ✋; Doris's "The concierge" too): ONE favour a real day —
//       today's specials → the best special in town (features/shops' own `special()`, seeded from the date: the same deal
//         everyone sees) is PINGED on her 📱 Map (ctx.pins) — the place + what + how much off;
//       a cab to her ping → CONCIERGE.cab coins (garage/buy.js › buyExtra), out of the lobby and into that town at the
//         pinged place, her car at the kerb beside her (the valet drives it over) — the same landing realestate's "go there"
//         uses (ctx.town.warp + curbSpot + foot's home start). Never while wanted / chased, on a job, in a game with friends,
//         on the road trip or Erev Shabbos (CAB_BLOCK);
//       a wake-up call (a night's stay) → the next morning at the TKA she wakes Rested + with coffee (wake.js reads it).
//   • 📞 Room service from the shops (her room's phone): the town's shop goods (RS_SHOP.goods — pepper spray, the shield,
//     coffee, Bamba, knots, babka) brought up at RS_SHOP.markup × the sticker: an item through garage/buy.js' buyItem (at the
//     sticker) + the mark-up as a buyExtra fee; a good through buyExtra + its perk (the shops kit's goodOf). RS_SHOP.cap a stay.
import { ctx, emit, setState } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { dissolve } from "../../core/transition.js";
import * as H from "../../hud.js";
import { buyExtra, buyItem } from "../garage/buy.js";
import { STOCK } from "../shops/data.js";
import { special, goodOf } from "../shops/kit.js";
import { CONCIERGE, RS_SHOP, BELLHOP } from "./data.js";
import { teleportCar } from "../foot/teleport.js";

const pad = n => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const small = t => `<small>${t}</small>`;
const PLACE_KEY = { makolet: "makolet", pizza: "pizza", bakery: "bakery", van: "black" };      // (a pin key → its STOCK key)

export const CONC = { n: 0, cabs: 0, last: "" };

/** Why the cab can't go now ("" = it can). */
export function cabBlock() {
    const G = ctx.G || {}, st = ctx.state;
    if (G.mode === "dina" || /^dina/.test(st || "")) return "Not while you're Dina.";
    if (ctx.law && (ctx.law.chasing || ctx.law.fugitive || (ctx.law.wanted || 0) > 0)) return "Not with the police looking for you. Lose them first.";
    if (ctx.foot && ctx.foot.chasing) return "Not with the police looking for you. Lose them first.";
    if (ctx.hustle && ctx.hustle.job) return "Finish your job first.";
    if (ctx.heist && ctx.heist.busy && ctx.heist.busy()) return "Finish what you started first.";
    if (ctx.party && ctx.party.active && !(ctx.party.activity && ctx.party.activity.k === "roam")) return "Not in the middle of a game with your friends.";
    if (G.mode === "story" && !G.jDone) return "You're on the road trip. The cab doesn't do road trips.";
    if (ctx.shabbos && ctx.shabbos.active) return "It's almost Shabbos! Go straight to Bubbe's.";
    if (!ctx.town || typeof ctx.town.warp !== "function" || typeof ctx.town.exitOf !== "function") return "The cabs aren't running.";
    return "";
}

export function makeConcierge(SAVE, stays) {
    const used = () => SAVE.conc === today();
    const use = what => { SAVE.conc = today(); SAVE.concWhat = what; CONC.n++; CONC.last = what; if (ctx.hotel && ctx.hotel.saveSoon) ctx.hotel.saveSoon(); emit("hotel:concierge", { what }); };
    const who = CONCIERGE.name, L = CONCIERGE.lines;

    /** The best special in town today → { pin, place, gd, pct } | null */
    function bestSpecial() {
        const town = (ctx.town && ctx.town.active && ctx.town.id) || (ctx.town && ctx.town.home && ctx.town.home.town) || "midwood";
        let best = null;
        for (const key of CONCIERGE.places) {
            const sk = PLACE_KEY[key] || key, st = STOCK[sk];
            if (!st || !st.special) continue;
            const sp = special(sk, st.special);
            if (!sp) continue;
            const pin = `${town}:${key}`, p = ctx.pins && ctx.pins.get ? ctx.pins.get(pin) : null;
            if (!p) continue;
            if (!best || sp.pct > best.pct) best = { pin, place: p.name, gd: goodOf(sp.id), pct: sp.pct };
        }
        return best;
    }

    async function talk(rt) {
        const opt = { emoji: "🧑‍💼", person: rt.byId.ostrow };
        const s = stays.current();
        if (!s) return rt.say(who, L.notGuest, opt);
        if (used()) return rt.say(who, L.used, opt);
        const ping = ctx.pins && ctx.pins.current ? ctx.pins.get(ctx.pins.current) : null;
        const opts = ["Today's specials" + small("the best deal in town, pinged on your Map"),
            `A cab to my ping · ${CONCIERGE.cab}` + small(ping && ping.town ? `to ${ping.name} — your car comes too` : "ping a place in town on your Map first")];
        const night = s.kind !== "day";
        if (night) opts.push("A wake-up call" + small("tomorrow at the TKA you wake up Rested, with coffee"));
        opts.push("Nothing, thanks");
        const i = await rt.choose(who, L.hi, opts, opt);
        if (i === 0) {
            const b = bestSpecial();
            if (!b) return rt.say(who, L.noSpecials, opt);
            try { ctx.pins.ping(b.pin, { from: "hotel" }); } catch (e) { console.warn("[hotel] specials ping", e); }
            use("specials");
            return rt.say(who, L.specials(`${b.gd ? b.gd.name : "a deal"} −${b.pct}%`, b.place), opt);
        }
        if (i === 1) {
            if (!ping || !ping.town) return rt.say(who, L.cabNoPin, opt);
            const why = cabBlock();
            if (why) return rt.say(who, L.cabNo(why), opt);
            if (wallet.coins < CONCIERGE.cab) return rt.say(who, L.broke, opt);
            await rt.say(who, L.cab(ping.name), opt);
            return cab(rt, ping.id);
        }
        if (night && i === 2) {
            s.wake = 1;
            use("wake");
            return rt.say(who, L.wake, opt);
        }
    }

    const sleepMs = ms => new Promise(r => setTimeout(r, ms));
    async function until(fn, ms) { const t0 = performance.now(); while (performance.now() - t0 < ms) { if (fn()) return true; await sleepMs(50); } return !!fn(); }

    /** 🚕 Out of the lobby → the pinged place in its town; her car at the kerb beside her. → a promise of true / false. */
    async function cab(rt, pinId) {
        const T = ctx.town, town = pinId.split(":")[0];
        if (!T.loaded(town)) { T.load(town); if (!await until(() => T.loaded(town), 20000)) { H.toast("The cab's stuck in traffic. Try again in a moment.", "red"); return false; } }
        if (rt && !rt.disposed) rt.leave();
        if (!await until(() => ctx.state === "footRun" && ctx.foot && ctx.foot.phase === "walk", 10000)) return false;
        const why = cabBlock();
        if (why) { H.toast(why, "red"); return false; }
        const r = buyExtra("hotel", "cab", CONCIERGE.cab);           // (paid at the kerb, never below 0)
        if (!r.ok) { H.toast(L.broke, "red"); return false; }
        use("cab");
        H.toast(`−${CONCIERGE.cab} 💰 the cab`, "red");
        return new Promise(res => dissolve(() => res(land(pinId, town)), { ms: 650 }));
    }
    function land(pinId, town) {
        const T = ctx.town, F = ctx.foot;
        const s = ctx.car && Number.isFinite(ctx.car.s) ? ctx.car.s : 0;
        const exitS = T.exitOf(town, Math.max(0, s - 4000));
        if (exitS == null) return false;
        // (her car only when it's hers and in one piece: a borrowed ride stays where it stands, a wreck where features/cars
        //  says — she arrives on foot; ../foot/teleport.js, ci/fixes6)
        const tc = teleportCar();
        if (F && F.active && F.end) F.end("teleport");
        if (ctx.state !== "playing") setState("playing");
        if (!T.warp({ town, exitS, speed: 0, quiet: true })) return false;
        const t = ctx.pins.target(pinId);
        if (!t || t.kind !== "at") return false;
        const k = T.curbSpot && T.curbSpot({ near: { x: t.x, z: t.z }, minD: 0, maxD: 40, len: 6 });
        if (k && tc.car) { ctx.car.place(k.x, k.z, k.h); ctx.car.s = k.s; ctx.car.d = k.d; }
        ctx.car.vx = ctx.car.vz = ctx.car.vF = 0;
        if (ctx.car.showDriver) ctx.car.showDriver(false);
        // (on the sidewalk between the kerb and the place, facing it)
        const kx = k ? k.x : t.x + 4, kz = k ? k.z : t.z;
        const dx = t.x - kx, dz = t.z - kz, dd = Math.hypot(dx, dz) || 1, step = Math.min(3, dd * 0.5);
        const at = { x: kx + dx / dd * step, z: kz + dz / dd * step }, face = Math.atan2(dx, dz);
        if (!tc.car) ctx.car.place(at.x, at.z, face);            // (no car of hers: the physics car is only her anchor)
        const ok = ctx.foot.start("home", {
            at, face, noIntro: true, drivable: tc.car, noCar: !tc.car, line: "", camBlend: 0,
            home: { hazards: false, quiet: () => !!ctx.foot.pos && Math.hypot(ctx.foot.pos.x - at.x, ctx.foot.pos.z - at.z) < 30, driveState: "playing" },
        });
        if (ok && ctx.cam && ctx.cam.snap) ctx.cam.snap();
        CONC.cabs++;
        emit("hotel:cab", { pin: pinId, town, ok: !!ok, paid: CONCIERGE.cab });
        return !!ok;
    }

    /** 📞 Room service from the shops: a good brought up at the mark-up. → true when one came. */
    async function shopService(rt, s) {
        const opt = { emoji: "📞", person: null };
        if ((s.rsShop | 0) >= RS_SHOP.cap) { await rt.say(BELLHOP.name, `That's ${RS_SHOP.cap} deliveries this stay. The elevator needs a rest.`, opt); return false; }
        const list = RS_SHOP.goods.map(id => goodOf(id)).filter(Boolean);
        const price = gd => Math.ceil(gd.price * RS_SHOP.markup);
        const i = await rt.choose(BELLHOP.name, "From the shops in town — brought up on a silver tray. The tray costs extra.", [...list.map(gd => `${gd.name} · ${price(gd)}` + small(gd.does)), "Never mind"], opt);
        const gd = list[i];
        if (!gd) return false;
        const total = price(gd);
        if (wallet.coins < total) { await rt.say(BELLHOP.name, "The tray AND the thing, madam. The wallet says just the tray.", opt); return false; }
        let r;
        if (gd.kind === "item") { r = buyItem(gd.id); if (r.ok && total > gd.price) buyExtra("hotel", "rs-fee", total - gd.price); }
        else { r = buyExtra("good", gd.id, total); if (r.ok && gd.def && gd.def.perk && ctx.perks && ctx.perks.give) ctx.perks.give(gd.def.perk, { mins: gd.def.mins, from: "hotel" }); }
        if (!r || !r.ok) return false;
        s.rsShop = (s.rsShop | 0) + 1;
        if (ctx.hotel && ctx.hotel.saveSoon) ctx.hotel.saveSoon();
        H.toast(`−${total} 💰 ${gd.icon} ${gd.name}`, "red");
        emit("hotel:roomServiceShop", { id: gd.id, price: total });
        return true;
    }

    return { talk, cab, shopService, bestSpecial, used, CONC };
}
