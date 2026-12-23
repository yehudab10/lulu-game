// features/day — 📝 A DAY IN LULU'S LIFE (roadmap step 6).
//
// A reason to play each day, in the world rather than a menu. A Cruise that starts at home
// (world's home start) hands Lulu IMA'S LIST for today — one errand at a real place up the
// road, a way to earn a little gelt, and something silly — in Ima's own words at the door.
// The list lives in a small chip on the HUD (the next thing + how far), a soft light column
// stands over the place she's heading for, and each tick is a toast + a few coins. When it's
// all done: "🏠 Home for dinner!" — the column moves to her own driveway; pulling in (or walking
// up) is the day's ending: Ima on the porch, Dina cheering, a dinner bonus.
//
// THE RULES (coin economy, AGENTS golden rule 5): the list is the SAME all day (seeded by the
// device's local date) and each item pays ONCE a day; the dinner bonus once a day. A new list
// tomorrow. Nothing here repeats within a day, so nothing can be farmed.
//
// Items (data below — add more freely):
//   errand  (kind "place")  a real place you pull into: ⛽ Gas 'n' Go, 🌄 the Lookout, 🏡 Bubbe's
//                           — done on world's `world:visit` {id}; (kind "event") a town errand — `town:exit`
//   job     (kind "job")    any side job passed (hustle's 📞 payphones / 📋 boards) — `hustle:end` result "pass"
//   silly   (kind "stat")   counted from the shared `stat` events: pet an animal, 5 close calls,
//                           chat with strangers on foot, pop into a shop on foot…
// Off in a 🎉 party (unless friends say yes to 👯 › Missions › 📝 Ima's list together — together.js: the offerer's
// list, helpers tick it too and get the thank-you at dinner, never the coins), in Story / the Shabbos Rush (they have
// their own goals) and in ?test runs unless &enable=day.
//
// Service: ctx.day { active, list(), today, done(id), complete, home, imaLine(G), debug }.
// Events: day:start {list}, day:tick {id, pay}, day:home {pay}. Stats: dayItems, dayDone.
import * as THREE from "three";
import { ctx, on, emit, hook, css, pick } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { glyph } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { PAY } from "./pay.js";
import "./together.js";            // 👯 Ima's list with friends (a 👯 › Missions invitation)

/** THE LIST IS GONE FOR PLAYERS (the owner, 2026-12-23: "remove the imas list task, seems unnecessary and not sure it's what I want
 *  new players to see right away"): no line, no light column, no errands at the door, no row in the phone, no invitation. Only the old
 *  tests still have it, until its code goes too (`?daylist=0` = a test page as players have it). */
export const LIST_ON = !!ctx.TEST && new URLSearchParams(location.search).get("daylist") !== "0";

const DAY = store("day", { day: -1, list: [], prog: {}, paid: [], home: false, days: 0, best: 0, no: -1 });      // no: the day she said "not today"
export { PAY };                                                 // (./pay.js — pure, so Node can read it: scripts/money-benchmark.mjs)
// 🌟 A GOOD DAY (ci/earn): home for dinner on a day with no wreck, no arrest, no ticket, no ER and no speed-camera
// flash → Ima adds PAY.good, once a real day (the same `paid` ledger as the rest of the list).

const ITEMS = {
    errand: [
        { id: "gas", short: "Fill up", kind: "place", place: "gas", icon: "⛽", text: "Fill up at Gas 'n' Go", ima: "fill up the tank — it's on EMPTY again" },
        { id: "lookout", short: "Lake photo", kind: "place", place: "lookout", icon: "📸", text: "A photo of the lake for Bubbe (the Lookout)", ima: "send Bubbe a picture of the lake from the Lookout" },
        { id: "bubbe", short: "Bubbe's challah", kind: "place", place: "family_bubbe", icon: "🥖", text: "Drop off Bubbe's challah", ima: "drop the challah at Bubbe's" },
        { id: "town", short: "Dry cleaning", kind: "event", ev: "town:exit", icon: "👔", text: "Pick up Abba's dry cleaning in town", ima: "pick up Abba's dry cleaning in town" },
    ],
    job: [
        { id: "job", short: "Side job", kind: "job", icon: "💼", text: "Earn some gelt with a side job", ima: "do a little job — gelt doesn't grow on trees" },
    ],
    silly: [
        { id: "pet", short: "Pet an animal", kind: "stat", stat: "pets", n: 1, icon: "🐾", text: "Pet an animal (Dina wants to hear ALL about it)", ima: "Dina says pet a dog for her. Don't ask me" },
        { id: "close", short: "5 close calls", kind: "stat", stat: "closeCalls", n: 5, icon: "😎", text: "5 close calls (do NOT tell Ima)", ima: "and NO close calls! ...Dina dared you? Oy" },
        { id: "chat", short: "Say hi ×2", kind: "stat", stat: "footChats", n: 2, icon: "💬", text: "Say hi to 2 people on foot", ima: "be friendly — say hi to people, it's a mitzvah" },
        { id: "inside", short: "Pop into a shop", kind: "stat", stat: "footInteriors", n: 1, icon: "🚪", text: "Pop into a shop on foot", ima: "go inside somewhere, get some air conditioning" },
        // (ci/polish-connect: four in all, for a year of days. What the street has to play with — features/useit)
        { id: "sit", short: "Sit a minute", kind: "event", ev: "useit:sit", icon: "🪑", text: "Sit down on a bench for a minute", ima: "sit down one minute, on a bench, like a person", can: () => !!ctx.useit },
        { id: "swing", short: "The swings", kind: "event", ev: "useit:swing", icon: "🌳", text: "Go on the swings in the school yard", ima: "go on the swings, Dina says you're too old for it", can: () => !!ctx.useit },
        { id: "hop", short: "Hopscotch", kind: "event", ev: "useit:hop", icon: "👟", text: "Play hopscotch on the sidewalk (Midwood)", ima: "play one hopscotch, the little girls say nobody big ever does", can: () => !!ctx.useit },
        { id: "meter", short: "Feed a meter", kind: "event", ev: "useit:meter", icon: "🅿️", text: "Put a coin in a parking meter", ima: "put a coin in somebody's meter, once somebody did it for me", can: () => !!ctx.useit },
        { id: "qride", short: "One stop on the Q", kind: "event", ev: "useit:train", icon: "🚇", text: "Ride the Q one stop (Midwood)", ima: "ride the Q one stop and tell me if it's still slow", can: () => !!ctx.useit },
    ],
};
const ALL = [...ITEMS.errand, ...ITEMS.job, ...ITEMS.silly];
const byId = id => ALL.find(x => x.id === id);

const S = { active: false, beacon: null, chip: null, chipText: "", homeT: 0, dateOverride: null, group: null };   // group: 👯 my list with friends (together.js)

// ── today ────────────────────────────────────────────────────────────────
function today() {
    if (S.dateOverride != null) return S.dateOverride;
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function hash(n, k) { let h = (n * 2654435761 + k * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return h >>> 0; }
/** Today's list (the same all day, seeded by the date). */
/** Errands that can't be done in the one world: Bubbe's driveway is the Story Trip's road, not on the Cruise lap
 *  (world/places.js familyStops → none), so "drop the challah at Bubbe's" never ticked off and the list never finished. */
const OFF_MAP = new Set(["bubbe"]);
// (an added errand may say when it can't be done: `can()` → false drops it from that DAY's pool — features/market: its store
//  is closed for Pesach. It reads the date, so friends on one date still get one list.)
const canDo = x => { try { return !x.can || x.can() !== false; } catch (e) { return true; } };
const errands = () => ITEMS.errand.filter(x => !OFF_MAP.has(x.id) && canDo(x));          // (live: features/shops adds errands with addItem)
/** A feature may NAME the day's errand (features/purpose: the weekday's — Thursday's big shop, Friday's bakery run):
 *  LIST_HOOKS.errand.push((yyyymmdd, ids) → an errand id | null). It reads the date, so friends on one date get one list;
 *  an id not in today's pool is ignored (the hash picks, as before). */
export const LIST_HOOKS = { errand: [], job: [], silly: [] };
/** (ci/polish-connect) …and the day's job / silly thing (features/connect/list.js: HER work, a place she has never been). An item
 *  with `named: true` is only ever on the list because a hook named it — the hash never picks it. */
const hashable = L => L.filter(x => !x.named);
function namedItem(group, d) {
    for (const f of LIST_HOOKS[group]) { try { const id = f(d), it = id && ITEMS[group].find(x => x.id === id); if (it && canDo(it)) return id; } catch (e) { console.error("[day] list hook", e); } }
    return null;
}
function namedErrand(d, E) {
    for (const f of LIST_HOOKS.errand) { try { const id = f(d, E.map(x => x.id)); if (id && E.some(x => x.id === id)) return id; } catch (e) { console.error("[day] errand hook", e); } }
    return null;
}
/** The day's one of `L`: the whole pool goes round before anything comes back (a hash gave "pet a dog" three days running). By date alone. */
function turn(L, d, k) {
    if (L.length < 3) return L[hash(d, k) % L.length];
    const n = Math.round(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) / 86400000), round = b => L.map((x, i) => [hash(b * 31 + i, k), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const b = Math.floor(n / L.length), R = round(b), last = round(b - 1)[L.length - 1];
    if (R[0] === last) R.push(R.shift());
    return R[n % L.length];
}
function listFor(d) {
    const E = errands();
    const J = hashable(ITEMS.job), F = hashable(ITEMS.silly).filter(canDo);
    return [namedErrand(d, E) || turn(E, d, 1).id, namedItem("job", d) || J[hash(d, 2) % J.length].id, namedItem("silly", d) || turn(F, d, 3).id];
}
/** Shabbos / Yom Tov: there is no list. (It said "do a little job, gelt doesn't grow on trees", at eleven on Shabbos morning: ci/polish-connect) */
const holy = () => { try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return S.dateOverride == null && !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
const shabbos = () => { try { return !!ctx.seasons.day().shabbos; } catch (e) { return true; } };
function ensureToday() {
    const d = today();
    if (holy()) { if (DAY.day !== d) { DAY.day = d; DAY.list = []; DAY.prog = {}; DAY.paid = []; DAY.home = false; DAY.bad = null; saveSoon(); } return; }
    if (DAY.day === d && DAY.list.length) {
        // (a list handed out before this fix: swap an impossible errand for today's doable one — the rest stays as it was)
        // (…and an added errand that can't be done today — features/market closed for Pesach — the same way)
        const i = DAY.list.findIndex(id => (OFF_MAP.has(id) || !canDo(byId(id) || {})) && !isDone(id));
        if (i >= 0) { DAY.list[i] = listFor(d)[i]; saveSoon(); }
        return;
    }
    DAY.day = d; DAY.list = listFor(d); DAY.prog = {}; DAY.paid = []; DAY.home = false; DAY.bad = null;
    saveSoon();
}
/** 🙅 She said "not today" to today's list (ci/hudaway): no chip, no light column, no list lines — just no list reward. */
const declined = () => DAY.no === DAY.day && DAY.day !== -1;
const isDone = id => (DAY.prog[id] || 0) >= ((byId(id) || {}).n || 1);
const complete = () => DAY.list.length > 0 && DAY.list.every(isDone);

const partOf = () => { try { return ctx.houseHours.part(); } catch (e) { return ""; } };
const q_ate = () => { try { return ctx.houseHours.ate(); } catch (e) { return false; } };
/** What "home" is for, by the hour. */
const HOMEWARD = () => (/evening|late/.test(partOf()) || (partOf() === "dinner" && q_ate()) ? "🏠 Home to bed" : "🏠 Home for dinner!");
/** At the door on Shabbos / Yom Tov (the one thing of the list's that players keep). */
const GREET = { shabbos: ["Good Shabbos, mamele! Everything can wait. I can't believe I said that. 💕", "Good Shabbos! Today you're allowed to do NOTHING. Do it nicely. 💕"], yomtov: ["Good Yom Tov, mamele! Everything can wait. I can't believe I said that. 💕", "Good Yom Tov! Today you're allowed to do NOTHING. Do it nicely. 💕"] };
/** Ima's line at the door for today's list. */
/** also: she has just been told the car is hers and when dinner is (the very first start): the list goes on from there. */
function imaLine(also) {
    ensureToday();
    if (holy()) { const g = shabbos() ? "Good Shabbos" : "Good Yom Tov"; return pick([`${g}, mamele! No list today. Not even a small one. 💕`, `${g}! Everything can wait. I can't believe I said that. 💕`, `${g}! Today you're allowed to do NOTHING. Do it nicely. 💕`]); }
    if (DAY.home) return pick(["Back again? Dinner's in the fridge. Drive SAFE!", "You did everything already — go have FUN. Carefully!"]);
    if (declined()) return pick(["Have a good day, mamele! Drive SAFE! 💕", "Go, have fun — carefully! 💕"]);      // (no list, no nagging: she said not today)
    const todo = DAY.list.filter(id => !isDone(id)).map(byId);
    if (!todo.length) return "Everything's done? Then come HOME for dinner! 🍲";
    const parts = todo.map(it => it.ima || String(it.text || it.short || "").replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase())).filter(Boolean), pt = partOf();
    // (by the hour: "Home for dinner!" at a quarter past seven, to somebody getting up from the table, was a mother who had not looked)
    const end = pt === "dinner" ? (q_ate() ? "And not too late!" : "But eat first! It's on the table!") : pt === "evening" || pt === "late" ? "And not too late! I'm sleeping with one eye." : "Home for dinner!";
    if (also) return `And while you're out: ${parts.slice(0, -1).join(", ")}${parts.length > 1 ? ", and " : ""}${parts[parts.length - 1]}! 💕`;
    return `Lulu! ${/dinner|evening|late/.test(pt) ? "What's left" : "Today"}: ${parts.slice(0, -1).join(", ")}${parts.length > 1 ? " — and " : ""}${parts[parts.length - 1]}. ${end} 💕`;
}

// ── on / off ─────────────────────────────────────────────────────────────
function allowed() {
    const G = ctx.G;
    return LIST_ON && ctx.enabled("day") && G && ((!(ctx.party && ctx.party.active) && G.mode === "cruise") || !!S.group);
}
on("world:homeStart", ({ mode, friday }) => {
    // (a real Friday afternoon: Ima asks for the Erev Shabbos Rush instead — the list waits until she walks off / made it)
    if (mode !== "cruise" || !allowed() || friday) { S.active = false; return; }
    ensureToday();
    S.active = !DAY.home && !declined() && !holy();
    if (S.active) emit("day:start", { list: DAY.list.slice() });
});
on("run:start", () => { S.active = false; clearChip(); hideBeacon(); });
// (Friday: she walked off instead of getting in for the rush — an ordinary day after all)
on("world:depart", ({ mode, left }) => {
    if (S.active || mode !== "cruise" || !left || !allowed() || !(ctx.shabbos && ctx.shabbos.atDoor && ctx.shabbos.atDoor())) return;
    ensureToday();
    S.active = !DAY.home && !declined() && !holy();
    if (S.active) emit("day:start", { list: DAY.list.slice() });
});
on("state", ({ to }) => { if (to === "title") { S.active = false; clearChip(); hideBeacon(); } });

// ── progress ─────────────────────────────────────────────────────────────
function bump(id, n = 1) {
    if (!S.active || !DAY.list.includes(id) || isDone(id)) return;
    DAY.prog[id] = (DAY.prog[id] || 0) + n;
    saveSoon();
    const it = byId(id);
    if (!isDone(id)) { if ((it.n || 1) > 1) H.toast(`${it.icon} ${DAY.prog[id]}/${it.n} — Ima's list`, "", { prio: 2 }); return; }
    let pay = 0;
    if (!DAY.paid.includes(id)) { DAY.paid.push(id); pay = PAY.item; addCoins(pay, "day"); emit("stat", { id: "dayItems", n: 1 }); }
    if (!ctx.skipping) A.sfxCoin(5);
    H.toast(`✅ ${it.icon} ${it.text.replace(/ \(.*\)$/, "")}${pay ? ` +${pay} 💰` : ""}`, "gold", { prio: 3 });
    emit("day:tick", { id, pay });
    if (complete()) H.banner(`📝 <b>IMA'S LIST — DONE!</b><small>🏠 home for dinner</small>`, 2600);
    S.chipText = "";
}
on("world:visit", e => { for (const id of DAY.list) { const it = byId(id); if (it && it.kind === "place" && e && e.id === it.place) bump(id); } });
on("hustle:end", e => { if (e && e.result === "pass") for (const id of DAY.list) if ((byId(id) || {}).kind === "job") bump(id); });
on("earn:job", e => { if (e && e.phase === "done") for (const id of DAY.list) if ((byId(id) || {}).kind === "job") bump(id); });     // (a 🕐 shift / 📦 delivery / 🙋 ride is a job too — ci/earn)
// (kind "event": done when its event fires — e.g. town:exit, she took an exit into a town)
const EVS = new Set();
function listenEv(ev) { if (EVS.has(ev)) return; EVS.add(ev); on(ev, () => { for (const id of DAY.list) { const it = byId(id); if (it && it.kind === "event" && it.ev === ev) bump(id); } }); }
for (const x of ALL) if (x.kind === "event") listenEv(x.ev);
// 🌟 what spoils a good day (only in her own game — never Dina's mode)
function spoil(why) { if (!LIST_ON || ctx.G && ctx.G.mode === "dina") return; ensureToday(); if (!DAY.bad) { DAY.bad = why; saveSoon(); } }
on("wreck", () => spoil("wreck"));
on("law:arrest", () => spoil("arrest"));
on("law:bust", e => { if (e && e.outcome !== "free") spoil("ticket"); });
on("er:admit", () => spoil("er"));
on("stat", e => { if (e && e.id === "camFlashes") spoil("camera"); });
on("stat", e => { if (!e) return; for (const id of DAY.list) { const it = byId(id); if (it && it.kind === "stat" && it.stat === e.id) bump(id, e.n || 1); } });

// ── the HUD chip + the light column ──────────────────────────────────────
css("day", `
.day-chip { background: rgba(255,253,245,.94); color: #3b2140; border-radius: 16px; padding: 6px 12px; margin-top: 6px; font-weight: 700; font-size: 14px;
  box-shadow: 0 2px 0 rgba(0,0,0,.12); max-width: 300px; line-height: 1.25; }
.day-chip small { display: block; font-weight: 600; opacity: .72; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }      /* (one line, always: a long errand used to wrap and push the WELCOME banner into the ✋ button on a small phone) */
.day-chip .ok { color: #2E7D32; }
#hud #objLine .day-chip { align-items: center; }
.day-chip .dc-list { display: inline-flex; align-items: center; gap: 5px; flex: none; }
.day-chip .dc-list .ic { width: 16px; height: 16px; }
.day-chip .dc-pips { display: inline-flex; gap: 3px; } .day-chip .dc-pips i { width: 7px; height: 7px; border-radius: 50%; background: rgba(59,33,64,.22); }
.day-chip .dc-pips i.on { background: #43A047; box-shadow: 0 0 0 1.5px rgba(67,160,71,.3); }
.day-chip .dc-next { display: inline-flex !important; align-items: center; gap: 5px; min-width: 0; }
.day-chip .dc-next .ic { width: 18px; height: 18px; flex: none; }
.day-chip .dc-next b { font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.day-chip .dc-far { flex: none; font-size: .9em; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: rgba(59,33,64,.08); color: #6d4f72; }
body.tv .day-chip { font-size: 20px; max-width: 440px; } body.tv .day-chip small { font-size: 16px; }
`);
function clearChip() { if (S.chip) { S.chip.remove(); S.chip = null; S.chipText = ""; } }
const MI = 1609;
/** Where she is along the HIGHWAY (places are roadside: their s is the highway's). In a town ctx.car.s is the town's own road
 *  (a street's base + along — ci/qaweekend: the chip read "Drop off Bubbe's challah · 307.8 mi back" on Route 9): the exit's s. */
const hwS = () => (ctx.town && ctx.town.active && ctx.town.highwayS != null ? ctx.town.highwayS : ctx.car.s);
function nearestS(placeId) {
    const at = ctx.places && ctx.places.at ? ctx.places.at(placeId) || [] : [];
    const s = hwS();
    let best = null;
    for (const x of at) if (best == null || Math.abs(x - s) < Math.abs(best - s)) best = x;
    return best;
}
function target() {
    if (!S.active || holy()) return null;
    const todo = DAY.list.filter(id => !isDone(id)).map(byId);
    if (!todo.length) {
        const P = ctx.places && ctx.places.home && ctx.places.home.park;
        if (!P) return null;
        // home is a house on a town street (roadmap 14: Midwood): in that town, the beam over the driveway; on the
        // highway, the town's exit; in another town, back out to the highway first
        const HM = ctx.home, T = ctx.town;
        if (HM && HM.site === "town") {
            const name = (T && T.towns && T.towns[HM.town] && T.towns[HM.town].name) || "home";
            if (T && T.active && T.id === HM.town) return { kind: "home", x: P.x, z: P.z, far: Math.hypot(P.x - ctx.car.pos.x, P.z - ctx.car.pos.z), label: HOMEWARD() };
            if (T && T.active) return { kind: "home", label: `${HOMEWARD()} · back to the highway → ${name}` };
            const ex = T && T.home;
            return { kind: "home", s: ex ? ex.exitS : null, label: `${HOMEWARD()} · the ${name} exit` };
        }
        return { kind: "home", s: P.s, x: P.x, z: P.z, label: HOMEWARD() };
    }
    // (in town with "a side job" still to do: the nearest 🕐 HELP WANTED board — ci/earn's shifts are a job, and they're right here)
    const job = todo.find(it => it.kind === "job"), T0 = ctx.town;
    const board = job && T0 && T0.active && ctx.earnShifts && ctx.earnShifts.nearest ? ctx.earnShifts.nearest() : null;
    if (board) {
        const me = ctx.state === "footRun" && ctx.foot && ctx.foot.pos ? ctx.foot.pos : ctx.car.pos;
        return { kind: "job", x: board.x, z: board.z, far: Math.hypot(board.x - me.x, board.z - me.z), label: `${job.icon} ${job.text} · ${board.emoji} HELP WANTED`, it: job };
    }
    // (in town with an errand at one of ITS doors — features/market's Glatt Mahal, the makolet: `place` = a town spot name —
    //  the light column over that door, like the HELP WANTED board)
    const atDoor = T0 && T0.active && T0.spot ? todo.find(it => (it.kind === "event" || it.named) && it.place && T0.spot(it.place)) : null;
    if (atDoor) {
        const sp = T0.spot(atDoor.place), me = ctx.state === "footRun" && ctx.foot && ctx.foot.pos ? ctx.foot.pos : ctx.car.pos;
        return { kind: "spot", x: sp.x, z: sp.z, far: Math.hypot(sp.x - me.x, sp.z - me.z), label: `${atDoor.icon} ${atDoor.text}`, it: atDoor };
    }
    const place = todo.find(it => it.kind === "place");
    // (a place on her Map — features/pins: `pin`; in this town before a roadside errand, anywhere else after it)
    const pinned = ctx.pins && ctx.pins.target ? todo.find(it => { const p = it.pin && ctx.pins.get(it.pin); return p && (!place || (T0 && T0.active && p.town === T0.id)); }) : null;
    if (pinned) { const p = ctx.pins.target(pinned.pin); if (p) return { kind: "spot", x: p.x, z: p.z, far: p.d, label: `${pinned.icon} ${pinned.text}`, it: pinned }; }
    if (place) {
        const s = nearestS(place.place);
        // (live: the ones built round her, with their x / z. spots() has none, so the light over the place never showed: ci/polish-connect)
        const spot = ctx.places && ctx.places.live ? ctx.places.live(place.place).find(sp => Math.abs(sp.s - (s || 0)) < 5) : null;
        return { kind: "place", s, x: spot ? spot.x : null, z: spot ? spot.z : null, label: `${place.icon} ${place.text}`, it: place };
    }
    return { kind: todo[0].kind, label: `${todo[0].icon} ${todo[0].text}`, it: todo[0] };
}
/** In a town, a highway target points at the town's way out (features/town wayOut: where its streets hand over to the
 *  on-ramp) — the beam over that corner, the distance to it — so she's never lost getting out of town. */
function viaWayOut(t) {
    if (!t || t.far != null || !(ctx.town && ctx.town.active) || typeof ctx.town.wayOut !== "function") return t;
    if (t.kind !== "home" && t.s == null) return t;
    // (ci/polish-connect: on foot, with her car somewhere in this town: the car first. A new player walked half a mile to the on-ramp)
    const c = ctx.foot && ctx.foot.active && ctx.foot.parkedCar;
    if (c && c.drivable && !c.wrecked) return Object.assign({}, t, { x: c.x, z: c.z, far: Math.hypot(c.x - ctx.car.pos.x, c.z - ctx.car.pos.z), car: true, label: t.label + " · your car first" });
    let w = null;
    try { w = ctx.town.wayOut(); } catch (e) { w = null; }
    if (!w || !Number.isFinite(w.x)) return t;
    return Object.assign({}, t, { x: w.x, z: w.z, far: Math.hypot(w.x - ctx.car.pos.x, w.z - ctx.car.pos.z), way: true,
        label: t.label + (t.kind === "home" ? "" : " · this way to the highway") });
}
/** The objective line's words for a target: its icon + a SHORT noun (an item's `short`, else its text up to " from / at /
 *  for / in town / on foot", no parentheses, ≤ 4 words); a way-out hint as an arrow. */
function shortLabel(t) {
    const it = t.it;
    const way = t.way ? " · → highway" : t.car ? " · → your car" : "";
    if (t.kind === "home") return t.label.replace(/ · back to the highway → /, " · → ").replace(/ · the (.+) exit$/, " · $1 exit").replace("Home for dinner!", "Home for dinner") + way;
    if (it && it.short) return `${it.icon} ${it.short}${way}`;
    let w = String((it && it.text) || t.label).replace(/\s*\([^)]*\)/g, "").replace(/ · .*$/, "");
    const cut = w.search(/\s(from|at|for|in town|on foot|with)\b/);
    if (cut > 3) w = w.slice(0, cut);
    const words = w.trim().split(/\s+/);
    if (words.length > 4) w = words.slice(0, 4).join(" ") + "…";
    return `${it ? it.icon + " " : ""}${w.trim()}${way}`;
}
// (lookpass6 D: the goal line SHOWS instead of writing — a drawn picture for the thing, the list's progress as pips, the
//  distance as its own little chip; the words stay as hidden text. ITEM_IC: an item's emoji → its icons.js drawing)
const ITEM_IC = { "⛽": "fuel", "📸": "camera", "🥖": "food", "👔": "dress", "💼": "jobs", "🐾": "paw", "😎": "shades", "💬": "talk", "🚪": "door",
    "🥛": "cup", "🏠": "home", "🥪": "sandwich", "🚗": "car", "🛒": "cart", "🎁": "gift", "🕯️": "candle", "🛍️": "bag", "🍲": "pot", "🧺": "cart" };
const itemPic = e => { const n = ITEM_IC[e]; return n ? `${icon(n, { size: 18 })}<span class="ic-vh">${e} </span>` : e ? `${e} ` : ""; };
function chipHtml(t, n, total, sl, dist) {
    const em = t && t.it ? t.it.icon : t && t.kind === "home" ? "🏠" : "";
    const words = em && sl.startsWith(em) ? sl.slice(em.length).trim() : sl;
    const pips = `<span class="dc-pips" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
    return `<span class="dc-list">${icon("list", { size: 16 })}<span class="ic-vh">Ima's list </span><span class="ok ic-vh">${n}/${total}</span>${pips}</span>`
        + `<small class="dc-next">${itemPic(em)}<b>${words}</b>${dist ? `<span class="dc-far">${dist.replace(/^ · /, "")}</span>` : ""}${t && sl !== t.label ? `<span class="ic-vh"> — ${t.label}</span>` : ""}</small>`;
}
const OFFL = { id: "", v: false };
function offLap() { const T = ctx.town; if (!T || !T.active || !T.exitOf) return false; if (OFFL.id !== T.id) { OFFL.id = T.id; OFFL.v = T.exitOf(T.id) == null; } return OFFL.v; }
const _rt = {};
/** 90 m along the highway toward s, from where she is. */
function roadTo(s) {
    const hw = ctx.world && (ctx.world.highway || ctx.world.road), me = ctx.car.s;
    if (!hw || !hw.point) return null;
    const p = hw.point(me + Math.sign(s - me) * Math.min(90, Math.abs(s - me)), 0, _rt);
    return p && Number.isFinite(p.x) ? p : null;
}
/** On the plane or in Israel: Ima's list waits at home ("Lake photo" was her goal on the beach of Tel Aviv). */
function overseas() { if (ctx.region && ctx.region.abroad) return true; const A = ctx.abroad; return ctx.state === "interior" && !!(A && A.flying); }
function chipTick() {
    const def = ctx.states[ctx.state];
    if (!S.active || !def || !def.hud || overseas() || (ctx.firstStart && ctx.firstStart("list"))) { clearChip(); return; }
    const t = viaWayOut(target());
    const n = DAY.list.filter(isDone).length;
    // (a highway place from a town: its distance from the exit she took — hwS; a town target (home in Midwood) carries its own `far`)
    // (somewhere the train goes, off the highway's lap: "73 mi back" means nothing on the boardwalk; only what is right here has a distance)
    const away = ctx.state === "interior" || !!(ctx.region && ctx.region.abroad);      // (in a room, in the plane, overseas: "0.6 mi back" with an arrow was never true)
    const off = away || (offLap() && !(t && t.far != null && t.far < 1500));
    const far = off ? null : t && t.far != null ? t.far : t && t.s != null ? Math.abs(t.s - hwS()) : null;
    const back = t && t.far == null && t.s != null && t.s < hwS();
    const dist = far != null ? (far > 300 ? ` · ${(far / MI).toFixed(1)} mi${back ? " back" : ""}` : far > 25 ? ` · ${Math.round(far)} m` : " · here!") : "";
    // (ci/artpass: the objective line is a picture + a count + ONE short noun + the distance — "📝 0/3 · 🥛 Milk · 1.2 mi";
    //  the full wording stays in the DOM as hidden text: the phone's list says it in full)
    const sl = t ? shortLabel(t) : "";
    // (the arrow: at the thing itself in this town or close by; on the highway the way the ROAD goes to it. Straight across a bend it would
    //  point into a field, and without one "0.9 mi back" at the end of the ramp left her to guess left or right)
    S.at = !t || far == null ? null : t.x != null && (far < 150 || (ctx.town && ctx.town.active && t.far != null)) ? t : t.s != null && !(ctx.town && ctx.town.active) ? roadTo(t.s) : null;
    const txt = chipHtml(t, n, DAY.list.length, sl, dist);
    if (!S.chip) { S.chip = document.createElement("div"); S.chip.className = "day-chip"; H.hudSlot("left").appendChild(S.chip); S.chipText = "";
        // (🫳 a tap puts it away until she asks for it in 📱 — saved for today; tomorrow's list shows once, briefly, then stays away)
        H.objective(S.chip, { prio: H.OBJ.list, id: "day", icon: "📝", badge: ".ok", label: "Ima's list", at: () => S.at, away: { stamp: () => DAY.day } }); }
    if (txt !== S.chipText) { S.chipText = txt; S.chip.innerHTML = txt; }
}
function beacon() {
    if (S.beacon) return S.beacon;
    const g = new THREE.Group();
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 28, 18, 1, true),
        new THREE.MeshBasicMaterial({ color: "#FFD54F", transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    col.position.y = 14;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32), new THREE.MeshBasicMaterial({ color: "#FF4F9A", transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
    g.add(col, ring);
    g.name = "DayBeacon";
    g.visible = false;
    ctx.scene.add(g);
    S.beacon = g;
    return g;
}
function hideBeacon() { if (S.beacon) S.beacon.visible = false; }
function beaconTick(dt) {
    const t = viaWayOut(target());
    const b = beacon();
    const on = !!(t && t.x != null && !(H.isAway && H.isAway("day", DAY.day)) && Math.hypot(t.x - ctx.car.pos.x, t.z - ctx.car.pos.z) < 450 && (t.kind !== "home" || ctx.state !== "footRun" || Math.hypot(t.x - ctx.car.pos.x, t.z - ctx.car.pos.z) > 4));
    b.visible = on;
    if (!on) return;
    b.position.set(t.x, 0, t.z);
    const k = 1 + Math.sin(ctx.time * 3) * 0.06;
    b.children[1].scale.set(k, k, k);
    // (ci/lookpass: the column is for finding the place from down the street — up close it fades to a whisper and the ring
    //  on the ground says "here": at the shop it stood as a washed-out yellow slab over the door, worst at night on HIGH)
    const cp = ctx.camera && ctx.camera.position, cd = cp ? Math.hypot(cp.x - t.x, cp.z - t.z) : 99;
    // (ci/lookpass item 8: on HIGH the scene is drawn into the bloom's HDR target, where an additive column adds in linear
    //  light — the same opacity came out ~3× as strong and deep yellow, a shaft across the shop sign behind it. Up close
    //  `hdr` brings it back to what LOW / MEDIUM show; from `far` m out it's the full beam, for finding the place.)
    const f = smooth01((cd - BEAM.near) / (BEAM.far - BEAM.near));
    b.children[0].material.opacity = BEAM.op * (BEAM.min + (1 - BEAM.min) * f) * (ctx.gfx && ctx.gfx.bloom ? BEAM.hdr + (1 - BEAM.hdr) * f : 1);
}
/** The day's beam: its opacity far off; from `far` m (the camera's distance to it) in to `near` m it fades to `min` of that;
 *  `hdr`: × this up close while HIGH's bloom draws the scene in linear light (core/post.js); full again by `far`. */
export const BEAM = { op: 0.32, near: 9, far: 28, min: 0.12, hdr: 0.35 };
const smooth01 = x => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

/** What Ima says once she's up from the table: fn() → { line, pin } | null (connect: a place she's never been). */
export const AFTER_DINNER = [];
// ── home for dinner: the day's ending ────────────────────────────────────
function homeTick(dt) {
    if (!S.active || !complete() || DAY.home) return;
    const P = ctx.places && ctx.places.home && ctx.places.home.park;
    if (!P) return;
    const c = ctx.car, d = Math.hypot(c.pos.x - P.x, c.pos.z - P.z);
    const slow = ctx.state === "footRun" || c.speed < 2.2;
    S.homeT = d < 7 && slow && (ctx.state === "playing" || ctx.state === "footRun") ? S.homeT + dt : 0;
    if (S.homeT < 0.5) return;
    DAY.home = true;
    DAY.days++;
    saveSoon();
    let pay = 0;
    if (!DAY.paid.includes("home")) { DAY.paid.push("home"); pay = PAY.home; addCoins(pay, "dayHome"); }
    let good = 0;
    if (!DAY.bad && !DAY.paid.includes("good")) { DAY.paid.push("good"); good = PAY.good; addCoins(good, "dayGood"); emit("stat", { id: "dayGood", n: 1 }); }
    saveSoon();
    emit("stat", { id: "dayDone", n: 1 });
    if (!ctx.skipping && A.sfxFanfare) A.sfxFanfare();
    const said = (ctx.talk && ctx.talk.line("ima", { where: "dinner" })) || pick(["My errand girl! Wash your hands, dinner's ready! 🍲", "Everything?! Who ARE you? Sit, eat!", "Bubbe called — she LOVED it. Now EAT."]);
    // (ci/artpass2: a card that SHOWS it — Ima's line, then what it paid as drawn chips; the good-day words stay as hidden text)
    const chips = (pay ? `<span class="dn-c">${icon("coin")}<b>+${pay}</b></span>` : "") +
        (good ? `<span class="dn-c good">${icon("star")}<b>+${good}</b><span class="sr-only"> A good day — no wrecks, no tickets</span></span>` : "");
    const banner = `<span class="dn-card">${icon("home", { size: 30 })}<b>HOME FOR DINNER!</b><small>Ima: “${said}”</small>${chips ? `<span class="dn-chips">${chips}</span>` : ""}</span>`;
    // the day's ending: park, walk up to the porch, the title (world's beat) — or just the banner without it
    // (with friends: just the banner — the beat ends in a fresh solo run at home, and the group stays together)
    let next = null;
    if (!S.group) for (const f of AFTER_DINNER) { try { next = f(); } catch (e) { console.error("[day] after dinner", e); } if (next) break; }
    if (S.group || !(ctx.places.home.comeHome && ctx.places.home.comeHome({ line: banner, next: next ? next.line : "" }))) H.banner(banner, 3400, { prio: 2 });
    emit("day:home", { pay, good });
    if (next && next.pin && ctx.pins && ctx.pins.ping && !(ctx.pins.target && ctx.pins.target())) ctx.pins.ping(next.pin, { from: "dinner" });
    S.active = false;
    clearChip(); hideBeacon();
}

css("day-dinner", `
#banner .dn-card { display: flex; flex-direction: column; align-items: center; gap: 2px; }
#banner .dn-card > .ic { width: 34px; height: 34px; margin-bottom: 2px; }
#banner .dn-card small { opacity: .85; max-width: 30ch; }
#banner .dn-chips { display: flex; gap: 8px; justify-content: center; margin-top: 8px; }
#banner .dn-c { display: inline-flex; align-items: center; gap: 5px; padding: 3px 12px 3px 6px; border-radius: 999px; background: #FFF3C4; color: #5C4300;
  font-size: 17px; font-variant-numeric: tabular-nums; box-shadow: inset 0 -2px 0 rgba(122, 90, 0, .18); animation: dnChip .32s cubic-bezier(.2,.8,.2,1) both; }
#banner .dn-c.good { background: #FFE1EE; color: #AD1457; animation-delay: .18s; }
#banner .dn-c .ic { width: 22px; height: 22px; }
@keyframes dnChip { from { transform: translateY(6px) scale(.8); opacity: 0; } }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`);

hook("hud", dt => {
    if (!S.active) { if (S.chip) clearChip(); if (S.beacon && S.beacon.visible) hideBeacon(); return; }
    chipTick();
    beaconTick(dt);
    homeTick(dt);
});

// ── 🙅 "not today" (ci/hudaway): from 📱 Ima's list, or to Ima herself at the door (a ✋ beside her while she hands it out) ──
function decline(opts = {}) {
    if (!LIST_ON) return false;
    ensureToday();
    if (DAY.home || declined() || S.group) return false;      // (a list shared with friends: theirs too — no)
    DAY.no = DAY.day; saveSoon();
    S.active = false; clearChip(); hideBeacon();
    emit("day:decline", { day: DAY.day });
    const ima = ctx.places && ctx.places.home && ctx.places.home.people && ctx.places.home.people.ima;
    const line = pick(["Not today? OK, mamele — another day. Drive safe! 💕", "Fine, fine — go have a nice day. I'll ask Dina. 💕", "OK! Just be home in one piece. 💕"]);
    if (opts.door && ima && ima.obj && ima.obj.visible && ctx.foot && ctx.foot.say) ctx.foot.say(ima.obj, line, 2.8, { cls: "pink", own: true });      // (her answer to the ✋: always said)
    return true;
}
function undecline() {
    if (!LIST_ON) return false;
    ensureToday();
    if (!declined()) return false;
    DAY.no = -1; saveSoon();
    if (H.showAgain) H.showAgain("day");
    const def = ctx.states[ctx.state];
    if (allowed() && def && def.hud) { S.active = !DAY.home && !holy(); S.chipText = ""; if (S.active) emit("day:start", { list: DAY.list.slice() }); }
    return true;
}
// (the ✋ beside Ima: only while she's handing out today's list at the door — not on the first-ever start, nothing ticked yet)
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    const ima = () => {
        const P = ctx.places && ctx.places.home, p = P && P.people && P.people.ima;
        if (!p || !p.obj || !p.obj.visible || !S.active || S.group || declined() || DAY.list.some(isDone) || ctx.state !== "footRun") return null;
        const d = P.depart && P.depart();
        if (!d || !d.live || d.first) return null;
        return { x: p.obj.position.x, z: p.obj.position.z };
    };
    ctx.foot.addSpot({ pos: ima, r: 1.9, label: "🙅 NOT TODAY, IMA", short: "NOT TODAY", act: () => decline({ door: true }) });
});

// ── the service ──────────────────────────────────────────────────────────
ctx.day = {
    get active() { return S.active; },
    get today() { ensureToday(); return DAY.day; },
    list: () => { if (!LIST_ON) return []; ensureToday(); return (holy() ? [] : DAY.list).map(id => ({ id, done: isDone(id), prog: DAY.prog[id] || 0, n: (byId(id) || {}).n || 1, text: (byId(id) || {}).text, icon: (byId(id) || {}).icon })); },
    done: id => isDone(id),
    /** The item the HUD's goal line is pointing her to now (the 📱 list's "Next" says the same) — null when none. */
    next: () => { try { const t = target(); return t && t.it ? { id: t.it.id, icon: t.it.icon, text: t.it.text } : null; } catch (e) { return null; } },
    get complete() { return complete(); },
    get home() { return DAY.home; },
    imaLine: also => allowed() ? imaLine(also) : !LIST_ON && ctx.G && ctx.G.mode === "cruise" && holy() ? pick(GREET[shabbos() ? "shabbos" : "yomtov"]) : null,
    /** 🙅 Not today (📱 / the ✋ at Ima): no list today — no chip, no beacon, no list lines; only its reward is missed. */
    decline: opts => decline(opts),
    /** Changed her mind (📱): today's list is back. */
    undecline: () => undecline(),
    get declined() { if (!LIST_ON) return false; ensureToday(); return declined(); },
    PAY, ITEMS,
    /** Another feature adds a list item (group "errand" | "job" | "silly"; kind "event" = done when `ev` fires —
     *  features/shops: "say hi to Uncle Refael", "pick up pepper spray at the makolet"). Same rules: once a day. */
    addItem(group, it) {
        if (!ITEMS[group] || !it || !it.id || byId(it.id)) return false;
        ITEMS[group].push(it); ALL.push(it);
        if (it.kind === "event") listenEv(it.ev);
        return true;
    },
    debug: {
        DAY, S, spoil,
        /** Pretend it's another day (yyyymmdd) — or null for the real date. */
        date(v) { S.dateOverride = v == null ? null : v; ensureToday(); return DAY.list.slice(); },
        target: () => { const t = target(); return t && { kind: t.kind, s: t.s, x: t.x, z: t.z, label: t.label }; },
        beacon: () => !!(S.beacon && S.beacon.visible),
        chip: () => S.chip ? S.chip.textContent : "",
        activate() { ensureToday(); S.active = !DAY.home; return S.active; },
    },
};
/** For together.js (Ima's list with friends): the list's insides. */
export const DAYX = { DAY, S, ALL, byId, bump, ensureToday, isDone, complete };
