// features/fedprison/state.js — the term she's serving (saved), the HUD chip, and every action the camp's ✋ spots run.
// camp.js draws the place and wires its spots to these; index.js gets her in (the court → the bus) and out (home).
import { ctx, emit, css } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { SWITCH, NAME, SLOTS, SHORTEN, COMMISSARY, INMATES, LINES, MAIL, BOND, CONTACT_LINES } from "./data.js";
import * as R from "./rules.js";
import { khakisOff } from "./wear.js";

/** Her save: the term (null = free), how many federal sentences so far, who she named to the agent (for good). */
export const S = store("fedprison", { v: 1, term: null, priors: 0, served: 0, informed: [], contacts: {}, wore: null, plans: {}, sal: { uses: 0 }, tip: null, carpet: null, fame: null, carpets: 0 });
if (!S.contacts || typeof S.contacts !== "object") S.contacts = {};
/** Test knobs: rolls (0–1) for the next appeal / lawyer / guard. Empty in the game. */
export const FORCE = {};
/** A short log (tests read it). */
export const LOG = [];
export function note(ev, d = {}) { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 80) LOG.shift(); emit("fedprison:" + ev, d); }
export const T = () => S.term;
/** 🪑 VISITORS (ci/careers' families: Aunt Frumie…): other features add a person from outside who visits her while she
 *  serves — `ctx.fedprison.addVisit({ id, name, emoji?, color?, model? ("npcWoman" | "npcMan"), colors?, when(term) → bool,
 *  lines(term) → [text…] })`. She sits at the visiting room's first table when `when` says so (checked as the camp is built),
 *  says her lines at the table (no pop-up), never on Shabbos / Yom Tov; a visit is words only — nothing in it pays coins. */
export const VISITS = [];
export function addVisit(def) {
    if (!def || typeof def.id !== "string" || !/^[a-z0-9_]{1,24}$/.test(def.id) || typeof def.name !== "string") return false;
    const i = VISITS.findIndex(v => v.id === def.id);
    if (i >= 0) VISITS.splice(i, 1);
    VISITS.push(def);
    return true;
}
export const holyNow = () => { try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
/** The visitor at the table today (the first one whose `when` says yes), or null. */
export function visitorNow() {
    const t = T(); if (!t || holyNow()) return null;
    for (const v of VISITS) { let ok = false; try { ok = !!(v.when ? v.when(JSON.parse(JSON.stringify(t))) : true); } catch (e) { ok = false; } if (ok) return v; }
    return null;
}
/** 🤫 slice 4 (schemes.js fills it): the rows a contact adds to his ✋ menu, the plan, and what happens at release. */
export const PLAN = { rows: () => [], run: null, release: null, evening: null };
const roll = k => { const v = FORCE[k]; if (v != null) { delete FORCE[k]; return v; } return Math.random(); };
const pick = a => a[Math.floor(Math.random() * a.length)];
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();

// ── the HUD chip: the day, what's left, what's up next ──
css("fedprison", `
.fp-chip { background: rgba(38,50,56,.9); color: #fff; border-radius: 14px; padding: 6px 12px; font-weight: 700; font-size: 14px;
  line-height: 1.25; max-width: min(260px, 46vw); box-shadow: 0 2px 8px rgba(0,0,0,.25); border-left: 4px solid #FFD54F; }
.fp-chip .fp-next { color: #FFE082; font-size: 13px; font-weight: 600; }
.fp-chip .fp-bar { margin-top: 4px; height: 6px; border-radius: 99px; background: rgba(255,255,255,.18); overflow: hidden; }
.fp-chip .fp-bar i { display: block; height: 100%; background: linear-gradient(90deg, #FFD54F, #81C784); transition: width .6s; }
body.tv .fp-chip { font-size: 22px; } body.tv .fp-chip .fp-next { font-size: 19px; }
`);
let chip = null;
export function chipShow(on) {
    if (!on) { if (chip) { chip.remove(); chip = null; } return; }
    const t = T();
    if (!t) return chipShow(false);
    if (!chip || !chip.isConnected) {
        chip = document.createElement("div"); chip.className = "fp-chip"; chip.dataset.fp = "1";
        H.hudSlot("left").appendChild(chip);
        H.objective(chip, { prio: H.OBJ.mission, id: "fedprison", icon: "🏛️", label: "My sentence" });
    }
    const s = R.slotOf(t), lap = t.lap ? (t.lap.half ? " — now back to the start" : " — to the far fence") : "";
    const pct = Math.round(100 * (1 - R.left(t) / Math.max(1, t.total)));
    const html = `Day ${t.day} · ${R.left(t)} ${+(R.left(t)) === 1 ? "day" : "days"} left<div class="fp-next">${s.icon} ${s.short}${lap}</div><div class="fp-bar"><i style="width:${pct}%"></i></div>`;
    if (chip._h !== html) { chip.innerHTML = html; chip._h = html; }
}

// ── the day's schedule ──
/** She did something. If it's what's up, the calendar moves; out when the time's done. → { ok, adv } */
export async function doSlot(rt, id, line) {
    const t = T();
    if (!t) return { ok: false };
    const s = R.slotOf(t);
    if (s.id !== id) { await rt.say("Lulu", `${LINES.notNow} Up now: ${s.icon} ${s.short}.`, { emoji: "🕐" }); return { ok: false }; }
    if (line) await rt.say(line.who || "Lulu", line.text, line.opts || {});
    const adv = R.advance(t);
    saveSoon();
    note("slot", { id, days: adv.days, day: t.day, left: R.left(t) });
    if (adv.newDay) {
        if (adv.good) await rt.say("CO Pinsky", LINES.goodTime(adv.good), { emoji: "👮", color: "#455a64", person: rt.byId.pinsky });
    }
    if (id === "count" && t.slot === 6) { mailCall(); if (PLAN.evening) await PLAN.evening(rt); }      // (🧶 a cell check: the napkin)
    chipShow(true);
    if (R.done(t)) await release(rt);
    return { ok: true, adv };
}
/** The evening mail: Mr. Zeitlin says what the bills outside really are (highlife's own numbers); else a line from Ima. */
export function mailCall() {
    const t = T();
    if (!t || t.mail >= t.day) return;
    t.mail = t.day; saveSoon();
    let from = MAIL.ima, msg = pick(MAIL.ima.lines);
    const hl = ctx.highlife;
    try {
        if (hl && hl.on && ((hl.owing | 0) > 0 || (hl.behind | 0) > 0)) {
            from = MAIL.zeitlin;
            msg = `The bills didn't stop because you did. You owe ${hl.owing | 0} on the statement${hl.behind ? `, ${hl.behind} week${hl.behind > 1 ? "s" : ""} behind` : ""}. I'll pay what I can from your account. Sit tight. — Zeitlin`;
        } else if (hl && hl.on && hl.keeps && (hl.keeps() || []).length) {
            from = MAIL.zeitlin;
            msg = "Everything you own is still costing what it costs. I'm paying it from your account while you're away. Don't worry. Worry a little. — Zeitlin";
        }
    } catch (e) { /* the high life isn't loaded */ }
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: from.from, emoji: from.emoji, color: from.color, msg, thread: from.from, need: true }); } catch (e) { /* no phone */ }
    note("mail", { from: from.from, msg });
}

// ── out ──
let releasing = false;
export const isReleasing = () => releasing;
export async function release(rt) {
    const t = T();
    if (!t) return;
    await rt.say("CO Pinsky", pick(LINES.out), { emoji: "👮", color: "#455a64", person: rt.byId.pinsky });
    S.served = (S.served | 0) + t.served; S.priors = (S.priors | 0) + 1; S.term = null; saveSoon();
    try { khakisOff(S); } catch (e) { console.warn("[fedprison] her clothes back", e); }      // (her own outfit back on — fix A.2)
    // (the people she got to know inside write once she's out — a letter each, in 📱 Messages)
    for (const id of Object.keys(S.contacts)) if (S.contacts[id].term === S.priors - 1 && !S.informed.includes(id)) {
        const I = INMATES[id];
        try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: I.name, emoji: I.emoji, color: I.color, msg: CONTACT_LINES[id].letter, thread: I.name, need: true }); } catch (e) { /* no phone */ }
    }
    try { if (PLAN.release) PLAN.release(S.priors - 1); } catch (e) { console.warn("[fedprison] a scheme at release", e); }      // (📈 Marty's letter — slice 4)
    note("release", { day: t.day, served: t.served, cut: t.cut, good: t.good });
    emit("stat", { id: "fedServed", n: 1 });
    chipShow(false);
    releasing = true;
    try { if (ctx.onegame && ctx.onegame.home) ctx.onegame.home({ via: "fedprison", line: "Home. A bed I didn't earn by folding towels. 🏠" }); }
    finally { setTimeout(() => { releasing = false; }, 4000); }
}

// ── the ways out early ──
const days = n => `${n} day${n === 1 ? "" : "s"}`;
export async function appealDesk(rt, who) {
    const t = T(); if (!t) return;
    const S_ = { person: who, emoji: "🖋️", color: "#6a1b9a" }, need = SHORTEN.appeal.sessions, plan = PLAN.rows("yossel") || [];
    const opts = t.appealWork >= need ? [`📮 Send the appeal · ${SHORTEN.appeal.stamps} 💰 in stamps`, "💬 Talk to Yossel", ...plan, "Not now"] : [`📚 Work on my appeal (${t.appealWork}/${need})`, "💬 Talk to Yossel", ...plan, "Not now"];
    const i = await rt.choose(who.name, t.appealWork >= need ? "The papers are ready. Ask the judge for less time?" : "The law library. Cases, codes, one typewriter. It sticks on the E.", opts, S_);
    if (i === 1) { await rt.say(who.name, pick(INMATES.yossel.lines), S_); t.talked = t.talked || {}; if (t.talked.yossel !== t.day) { t.talked.yossel = t.day; await bond(rt, "yossel", 1, "talk"); } return; }
    if (i > 1 && i < 2 + plan.length) return PLAN.run && PLAN.run(rt, "yossel", S_, i - 2);
    if (i !== 0) return;
    if (t.appealWork < need) {
        t.appealWork++; t.served += 1; saveSoon(); chipShow(true);
        if (t.appealWork === 1) bond(null, "yossel", 1, "brief");
        note("appealWork", { n: t.appealWork });
        return rt.say("Lulu", t.appealWork >= need ? "Done. Twelve pages. Yossel says the margins are beautiful." : pick(["I read about a man who got out because of a comma. I'm looking for my comma.", "Case law. So much case law. I found three typos in the code. None of them help me."]), { emoji: "📚" });
    }
    if (!rt.pay(SHORTEN.appeal.stamps)) return rt.say(who.name, "Stamps cost money. Even here. ESPECIALLY here.", S_);
    const r = R.fileAppeal(t, roll("appeal")); saveSoon(); chipShow(true);
    note("appeal", r);
    await rt.say("Lulu", "Mailed. Now we wait. …Not long. The court's quick when it says no.", { emoji: "📮" });
    if (r.ok) await rt.say("The appeals court", `Granted in part. ${days(r.cut)} off. The judge liked the margins.`, { emoji: "⚖️", color: "#283593" });
    else await rt.say("The appeals court", "Denied. (A form letter. Not even a nice font.)", { emoji: "⚖️", color: "#283593" });
    if (R.done(t)) await release(rt);
}
export async function lawyerPhone(rt) {
    const t = T(); if (!t) return;
    const fee = R.lawyerFee(t);
    const i = await rt.choose("The phone", `Call your lawyer? He can ask the judge for less time. ${t.lawyer ? "He remembers you. His price went up." : "He bills from the first ring."}`, [`📞 Call · ${fee} 💰`, "Not now"], { emoji: "📞" });
    if (i !== 0) return;
    if (!rt.pay(fee)) return rt.say("Your lawyer's office", `"He'll call back when there's a retainer." (${fee} 💰) *click*`, { emoji: "📞" });
    const r = R.lawyerMotion(t, roll("lawyer")); saveSoon(); chipShow(true);
    note("lawyer", Object.assign({ fee }, r));
    if (r.ok) await rt.say("Your lawyer", `"I filed. They bought it. ${days(r.cut)} off. You're welcome. You'll get my bill. You already got my bill."`, { emoji: "💼", color: "#1565c0" });
    else await rt.say("Your lawyer", "\"The judge said no. Judges. What can you do. The fee's the fee.\"", { emoji: "💼", color: "#1565c0" });
    if (R.done(t)) await release(rt);
}
export async function guardTalk(rt, who) {
    const t = T(); if (!t) return;
    const S_ = { person: who, emoji: "🍖", color: "#5c6f86" }, price = R.guardPrice(t);
    const i = await rt.choose(who.name, pick(LINES.brisket), ["💬 Chat", `🗂️ "Lose" my paperwork · ${price} 💰`, "Never mind"], S_);
    if (i === 0) return rt.say(who.name, pick(LINES.brisket), S_);
    if (i !== 1) return;
    if (!rt.pay(price)) return rt.say(who.name, "*looks at your empty hands* The paperwork is feeling very found right now.", S_);
    const r = R.bribeGuard(t, roll("guard")); saveSoon(); chipShow(true);
    note("guard", Object.assign({ price }, r));
    if (r.caught) {
        await rt.say(who.name, "*a man in a windbreaker steps out of the walk-in fridge* Oh no. That's Internal Affairs. Hi, Gary.", S_);
        await rt.say("CO Pinsky", `Bribing a federal officer, Bruck? A write-up and ${days(r.added)} more. And no good time today.`, { emoji: "👮", color: "#455a64", person: rt.byId.pinsky });
        return;
    }
    await rt.say(who.name, `*the envelope vanishes into the brisket* Huh. Your file's… thinner. About ${days(r.cut)} thinner. Weird. Paperwork.`, S_);
    if (R.done(t)) await release(rt);
}
export async function agentTalk(rt, who) {
    const t = T(); if (!t) return;
    const S_ = { person: who, emoji: "🕴️", color: "#263238" };
    const i = await rt.choose(who.name, pick(LINES.agent), ["💬 Chat", "🗣️ Give him a name", "Never mind"], S_);
    if (i === 0) return rt.say(who.name, "The coffee's terrible. I bring my own. I'm not allowed to share. Rules.", S_);
    if (i !== 1) return;
    const ids = Object.keys(INMATES).filter(k => !t.informed.includes(k));
    const names = ids.map(k => `${INMATES[k].emoji} ${INMATES[k].name} (${INMATES[k].trade})`);
    const j = await rt.choose(who.name, "Who? Something I can use. It takes time off. It also takes friends off. Your call.", [...names, "Never mind"], S_);
    if (j < 0 || j >= ids.length) return;
    const k = ids[j], r = R.inform(t, k);
    if (!S.informed.includes(k)) S.informed.push(k);
    saveSoon(); chipShow(true);
    note("inform", { who: k, cut: r.cut });
    await rt.say(who.name, `*writes it down* Thank you. ${days(r.cut)} off. And Lulu — he'll know. They always know.`, S_);
    if (R.done(t)) await release(rt);
}
export async function commissary(rt, who) {
    const t = T(); if (!t) return;
    const S_ = { person: who, emoji: "🛒", color: "#5c6f86" };
    const i = await rt.choose(who.name, "Commissary. Cash only. Well — your account. Same thing.", [...COMMISSARY.map(c => `${c.icon} ${c.name} · ${c.price} 💰`), "Never mind"], S_);
    if (i < 0 || i >= COMMISSARY.length) return;
    const c = COMMISSARY[i];
    if (!rt.pay(c.price)) return rt.say(who.name, "Not enough on your account, hon.", S_);
    t.bag[c.id] = (t.bag[c.id] | 0) + 1; saveSoon();
    note("buy", { id: c.id });
    return rt.say(who.name, `One ${c.name.toLowerCase()}. Don't trade it for anything I'd have to write down.`, S_);
}
/** Time beside an inmate adds up (BOND); at `need` he's her contact for good — he says so, once. */
export async function bond(rt, id, n = 1, why = "") {
    const t = T(); if (!t || !INMATES[id] || t.informed.includes(id) || S.informed.includes(id)) return false;
    t.rel = t.rel || {}; t.rel[id] = (t.rel[id] | 0) + n; saveSoon();
    note("bond", { id, n, why, rel: t.rel[id] });
    if (S.contacts[id] || t.rel[id] < BOND.need) return false;
    S.contacts[id] = { term: S.priors | 0, day: t.day }; saveSoon();
    note("contact", { id });
    emit("stat", { id: "fedContacts", n: 1 });
    const I = INMATES[id];
    if (rt) await rt.say(I.name, CONTACT_LINES[id].made, { person: rt.byId[id], emoji: I.emoji, color: I.color });
    return true;
}
/** An inmate: a short menu (golden rule 13) — talk (counts once a prison day), a favour from her commissary bag. The one
 *  she named to the agent won't talk to her again. */
export async function inmateTalk(rt, id) {
    const t = T(); if (!t) return;
    const I = INMATES[id], who = rt.byId[id], S_ = { person: who, emoji: I.emoji, color: I.color };
    if (t.informed.includes(id) || S.informed.includes(id)) return note("cold", { id }), rt.say(I.name, pick(["*turns his back*", "We got nothing to talk about. You know why.", "*stares at the wall like it's more interesting. It is.*"]), S_);
    const bag = COMMISSARY.filter(c => (t.bag[c.id] | 0) > 0);
    const plan = PLAN.rows(id) || [];
    const opts = ["💬 Talk", ...bag.map(c => `🎁 Give him the ${c.name.toLowerCase()}`), ...plan, "Not now"];
    const i = bag.length || plan.length ? await rt.choose(I.name, `${I.trade[0].toUpperCase()}${I.trade.slice(1)}. ${S.contacts[id] ? "An old friend now." : "He looks you over."}`, opts, S_) : 0;
    if (i === 0) {
        await rt.say(I.name, pick(I.lines), S_);
        t.talked = t.talked || {};
        if (t.talked[id] !== t.day) { t.talked[id] = t.day; await bond(rt, id, 1, "talk"); }
        return;
    }
    if (i > bag.length && i <= bag.length + plan.length) return PLAN.run && PLAN.run(rt, id, S_, i - bag.length - 1);
    if (i < 1 || i > bag.length) return;
    const c = bag[i - 1];
    t.bag[c.id] -= 1; saveSoon();
    await rt.say(I.name, `*the ${c.name.toLowerCase()} disappears into a pocket* I won't forget this. I'm a guy who remembers.`, S_);
    await bond(rt, id, BOND.gift, "gift");
}
