// features/fedprison — 🏛️ THE FEDERAL PRISON (roadmap 78, ci/fedprison; plan 3d/docs/next/ci-fedprison.md).
//
// The owner, 2026-12-21: "a more high-end prison for federal crimes… higher security and maybe more time spent there,
// maybe a nicer overall cell… build connections… plot some schemes there also."
//
//   data.js    every number, name and line (SWITCH, FEDERAL, SENTENCE, SLOTS, SHORTEN, COMMISSARY, INMATES, LINES)
//   rules.js   pure maths: isFederal / sentenceFor / advance / the ways out early / simulate (golden rule 5)
//   state.js   the term (save3d.f.fedprison), the HUD chip, every action the camp's ✋ spots run, release → home
//   camp.js    Shlufy Pines Federal Camp — one locked walk-in room on the interiors engine, built from boxes
//   schemes.js / carpet.js  what is plotted inside and paid off outside (🧶 the carpet job: carpetdata.js, carpetrules.js)
//   bus.js     "fedBus": the marshals' bus from the court to the gate (a skippable scene)
//
// HOW SHE GETS HERE: law's court gives a JAIL verdict on a sheet with a FEDERAL charge (a tag on law's own charge
// strings: data.js › FEDERAL) → law.onSentence asks us → the bus → the camp. Every other jail verdict = the town jail.
// HOW SHE GETS OUT: the days pass as she does the day's schedule; good time, an appeal, her lawyer, CO Brisket, the
// agent — each its price or its risk. Out = ctx.onegame.home(). A reload mid-sentence = back inside on the same day.
//
// Service: ctx.fedprison { on, federal(charges) → [federal charges], isFederal(charge), tag(key), sentence(charges) →
//   bool (straight there — another feature's federal case without a trial), term (read-only copy), addVisit(def), contacts(),
//   debug }. Events: fedprison:sentence { charges, total } (a new term — ci/careers' families read it), fedprison:release, …
// Nothing in Dina's mode; US only (ctx.region: abroad, the court's federal sheet goes to the town jail as before).
import { ctx, on, setState } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { SWITCH, SENTENCE, SLOTS, SHORTEN, INMATES, CONTACT_LINES, NAME } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, LOG, T, note, live, chipShow, isReleasing, addVisit } from "./state.js";
import { CAMP, LAP, company } from "./camp.js";
import { busDebug } from "./bus.js";
import { KHAKIS, wearing as khakis } from "./wear.js";
import { schemesDebug } from "./schemes.js";
import { carpetDebug } from "./carpet.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = (Q.match(/[?&]fedprison=([^&]*)/) || [])[1];
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bfedprison\b/.test(Q);

const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
const canSend = () => live() && !abroad() && !!(ctx.interiors && ctx.interiors.fedprison);

/** Start a term and send her: the bus (or straight inside when `resume`). */
function begin(charges, { resume = false } = {}) {
    if (!resume) {
        S.term = R.newTerm(charges, S.priors | 0);
        saveSoon();
        note("sentence", { charges: S.term.charges, total: S.term.total });
    }
    try { if (ctx.law && ctx.law.hold) ctx.law.hold(20); } catch (e) { /* */ }
    setState("fedBus", { resume });
    return true;
}

// ── law's court asks us at a JAIL verdict ──
function claim(charges) {
    if (!canSend() || !R.federalOf(charges).length) return null;
    const total = R.sentenceFor(charges, S.priors | 0);
    return { caption: `${total} ${+total === 1 ? "day" : "days"} · federal time`, go: () => begin(charges) };
}
on("boot", () => {
    if (ctx.law && ctx.law.onSentence) ctx.law.onSentence(claim);
    // 🧑‍🤝‍🧑 slice 3: OTHER PLAYERS IN THE YARD — the camp is one place for every player serving, wherever she was arrested
    //  (together's ZONED room: a fixed zone "fedpr" on the wire → one place room). Seen walking / sitting / doing the lap;
    //  nothing they do reaches her term, her coins or her people (the room's people stay each screen's own: sharedLife false).
    if (ctx.together && ctx.together.addShared) ctx.together.addShared("fedprison", () => (S.term && live() ? "pines" : null), { zone: "fedpr" });
    // 📱 the people she got to know inside are contacts outside (slice 2) — a row each, once she's made the bond; the one she
    //  named to the agent never shows (he's an enemy now)
    if (ctx.community && ctx.community.addContact) for (const id of Object.keys(INMATES)) {
        const I = INMATES[id];
        ctx.community.addContact({ id: "fp_" + id, icon: I.emoji, name: I.name, tag: I.trade, color: I.color,
            when: () => live() && !!S.contacts[id] && !S.informed.includes(id),
            render(el) { el.innerHTML = `<div class="lp-note">${I.emoji} <b>${I.name}</b>, ${I.trade}. ${CONTACT_LINES[id].card}</div><p class="lp-fine">${S.term ? `He's inside ${NAME.short} with you.` : "He picks up on the second ring. He always picks up on the second ring."}</p>`; } });
    }
});

// ── a reload mid-sentence: back inside on the same day (the first title of the session), and no road out by a new run ──
let booted = false;
on("state", ({ to }) => {
    if (to === "title" && !booted) {
        booted = true;
        if (S.term && live()) setTimeout(() => { if (S.term && ctx.state === "title") begin(null, { resume: true }); }, 0);
    }
});
// ── …and none by a ride she sends for on the phone (a car to a dinner, a house of hers): it set her down in the street, or on the title ──
const OUTSIDE = new Set(["playing", "footRun"]);
let back = 0;
function fetched() {
    if (back) return;
    back = setTimeout(() => {
        back = 0; const room = ctx.state === "interior" ? inRoom : "";
        if (!S.term || !live() || isReleasing() || !(OUTSIDE.has(ctx.state) || (ctx.state === "interior" && room && room !== "fedprison"))) return;
        note("fetched", { from: room || ctx.state }); begin(null, { resume: true });
    }, 0);
}
let inRoom = "";
on("interior:enter", e => { inRoom = (e && e.id) || ""; if (S.term && inRoom !== "fedprison") fetched(); });
on("state", ({ from, to }) => { if (S.term && OUTSIDE.has(to) && from === "interior") fetched(); });
on("run:start", () => {
    if (!S.term || !live() || isReleasing()) return;
    // (a run started from inside — the phone, a menu — doesn't walk her out of a federal camp)
    setTimeout(() => { if (S.term && ctx.state !== "interior" && ctx.state !== "fedBus") begin(null, { resume: true }); }, 0);
});

ctx.fedprison = {
    get on() { return live(); },
    /** The federal charges on a sheet (other features: ci/trade's customs). */
    federal: charges => R.federalOf(charges),
    isFederal: c => R.isFederal(c),
    /** Another feature's charge is federal too: tag("CUSTOMS FRAUD") — matched as a substring of law's charge strings. */
    tag: key => R.tag(key),
    /** Straight to federal time without a trial (a plea another feature made). → bool */
    sentence(charges) { if (!canSend() || S.term) return false; return begin(charges || ["FEDERAL CHARGES"]); },
    /** 🪑 A visitor from outside while she serves (ci/careers' families): { id, name, emoji?, color?, model?, colors?,
     *  when(term) → bool, lines(term) → [text] } — words at the visiting table, never Shabbos / Yom Tov, no coins. → bool */
    addVisit: def => addVisit(def),
    /** A copy of the term she's serving (null when free). */
    get term() { return S.term ? JSON.parse(JSON.stringify(S.term)) : null; },
    get serving() { return !!S.term; },
    /** The inmates who are her contacts now (slice 2; slice 4's schemes start from them): [{ id, name, trade }] */
    contacts: () => Object.keys(S.contacts || {}).filter(id => INMATES[id] && !S.informed.includes(id)).map(id => ({ id, name: INMATES[id].name, trade: INMATES[id].trade })),
    debug: { S, R, FORCE, LOG, SWITCH, SENTENCE, SLOTS, SHORTEN, LAP, CAMP, bus: busDebug, begin, chipShow, KHAKIS, khakis, company, schemes: schemesDebug, carpet: carpetDebug,
        on(v = true) { SWITCH.on = !!v; }, reset() { S.term = null; S.priors = 0; S.served = 0; S.informed = []; S.contacts = {}; S.wore = null; S.plans = {}; S.sal = { uses: 0 }; S.tip = null; S.carpet = null; S.fame = null; S.carpets = 0; LOG.length = 0; saveSoon(); } },
};
