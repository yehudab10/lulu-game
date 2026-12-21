// features/fedprison — 🏛️ THE FEDERAL PRISON (roadmap 78, ci/fedprison; plan 3d/docs/next/ci-fedprison.md).
//
// The owner, 2026-12-21: "a more high-end prison for federal crimes… higher security and maybe more time spent there,
// maybe a nicer overall cell… build connections… plot some schemes there also."
//
//   data.js    every number, name and line (SWITCH, FEDERAL, SENTENCE, SLOTS, SHORTEN, COMMISSARY, INMATES, LINES)
//   rules.js   pure maths: isFederal / sentenceFor / advance / the ways out early / simulate (golden rule 5)
//   state.js   the term (save3d.f.fedprison), the HUD chip, every action the camp's ✋ spots run, release → home
//   camp.js    Shlufy Pines Federal Camp — one locked walk-in room on the interiors engine, built from boxes
//   bus.js     "fedBus": the marshals' bus from the court to the gate (a skippable scene)
//
// HOW SHE GETS HERE: law's court gives a JAIL verdict on a sheet with a FEDERAL charge (a tag on law's own charge
// strings: data.js › FEDERAL) → law.onSentence asks us → the bus → the camp. Every other jail verdict = the town jail.
// HOW SHE GETS OUT: the days pass as she does the day's schedule; good time, an appeal, her lawyer, CO Brisket, the
// agent — each its price or its risk. Out = ctx.onegame.home(). A reload mid-sentence = back inside on the same day.
//
// Service: ctx.fedprison { on, federal(charges) → [federal charges], isFederal(charge), tag(key), sentence(charges) →
//   bool (straight there — another feature's federal case without a trial), term (read-only copy), debug }
// Nothing in Dina's mode; US only (ctx.region: abroad, the court's federal sheet goes to the town jail as before).
import { ctx, on, setState } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { SWITCH, SENTENCE, SLOTS, SHORTEN } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, LOG, T, note, live, chipShow, isReleasing } from "./state.js";
import { CAMP, LAP } from "./camp.js";
import { busDebug } from "./bus.js";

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
    return { caption: `${total} days · federal time`, go: () => begin(charges) };
}
on("boot", () => { if (ctx.law && ctx.law.onSentence) ctx.law.onSentence(claim); });

// ── a reload mid-sentence: back inside on the same day (the first title of the session), and no road out by a new run ──
let booted = false;
on("state", ({ to }) => {
    if (to === "title" && !booted) {
        booted = true;
        if (S.term && live()) setTimeout(() => { if (S.term && ctx.state === "title") begin(null, { resume: true }); }, 0);
    }
});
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
    /** A copy of the term she's serving (null when free). */
    get term() { return S.term ? JSON.parse(JSON.stringify(S.term)) : null; },
    get serving() { return !!S.term; },
    debug: { S, R, FORCE, LOG, SWITCH, SENTENCE, SLOTS, SHORTEN, LAP, CAMP, bus: busDebug, begin, chipShow,
        on(v = true) { SWITCH.on = !!v; }, reset() { S.term = null; S.priors = 0; S.served = 0; S.informed = []; LOG.length = 0; saveSoon(); } },
};
