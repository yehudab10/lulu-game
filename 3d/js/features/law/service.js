// features/law — ctx.law, the service other features call:
//   ctx.law.startChase(reason, opts)   — borrowed cars on foot, the steamroller, a stopped school bus…
//   ctx.law.arrest(charges[], opts)    — straight to the arrest cinematic (ER bill-skipping, a foot chase lost…)
//   ctx.law.wanted                     — heat 0–5 (chase stars / fugitive stars / 1 with open warrants)
// plus: chasing · fugitive · warrants · addWarrant()/addWanted() · clearHeat() · copNear() · report() · pullOver() · hold() · config
// and resumeDriving(), which every "you're free" exit uses to put Lulu back on the road.
import { handOver, onHighway, ALONGSIDE } from "./tactics.js";
import { ctx, setState, hook } from "../../core/ctx.js";
import { startRun } from "../../core/driving.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { L, config, TUNE, beginChase, endChase, copNear, copSees, startFugitive, endFugitive, prisonClothes, rig, setRig, searchlight, nightness,
    notice, callIn, endBolo, changeLook, escape, spawnTrap, airUnit } from "./cops.js";
import { REASON_CHARGES, CHARGE_DIALOGUE, CHARGE_DEFENSE, CHARGE_WEIGHT } from "./data.js";
import { S, addWanted, clearLockup, fugitiveStars, bump } from "./rules.js";

export const run = { live: false, mode: "cruise", ride: null };   // is a run in progress that an arrest interrupted? (+ her wheels, below)

/**
 * What became of her wheels when she was arrested — every release follows it (she only ever
 * drives out in a car that's really hers and in one piece):
 *   "own"       her own car, intact (driving it, or parked on the shoulder while she walked) → she drives it out
 *   "wrecked"   her own car, totaled (the cop-caused wreck, the wreck she walked away from) → towed: she walks
 *   "stolen"    a jacked / hotwired / hailed ride → it goes back to its owner: she walks
 *   "impounded" no car before the arrest (an earlier impound, a jailbreak on foot)   → she walks
 * Captured as she enters the law's scenes (law/index.js); null = nothing captured (a fresh run).
 */
export function captureRide(from) {
    const f = ctx.foot, G = ctx.G || {};
    let r;
    if (f && (f.borrowed || f.vehicle)) r = "stolen";
    else {
        const own = f && f.ownCar ? f.ownCar : "ok";
        if (own === "ok") r = from === "wrecked" || (G.hearts != null && G.hearts <= 0) ? "wrecked" : "own";
        else r = own === "parked" ? "own" : own === "wrecked" ? "wrecked" : "impounded";
    }
    run.ride = r;
    return r;
}
/** Does she get a car back on release? (No run in progress → a fresh drive in her own car.) */
export function carBack() { return !run.live || !run.ride || run.ride === "own"; }
/** The line that says why she's walking out on foot. */
export function rideNote() {
    return run.ride === "stolen" ? "The “borrowed” ride went back to its owner. 🚶‍♀️"
        : run.ride === "wrecked" ? "Your car got towed to the impound — it's totaled. 🚧"
        : run.ride === "impounded" ? "Your car's still in the impound. Walking it is. 🚶‍♀️" : "";
}
/** Test-only overrides (scripts/tests3d/law.js): bustOutcome, verdict, quietCourt, escapeKind. Empty in the game. */
export const FORCE = {};
/** Courtroom events other features' charges bring (law.addCharge({ court })): [{ key, ev }]. */
export const CHARGE_EVENTS = [];
/** Who takes a JAIL verdict somewhere other than the town jail (features/fedprison: federal charges → the marshals' bus):
 *  fn(charges) → null | { caption, go(data) } — court.js asks once at the verdict (law.onSentence). */
export const SENTENCE_CLAIMS = [];
export function sentenceClaim(charges) {
    for (const fn of SENTENCE_CLAIMS) { try { const c = fn(charges); if (c) return c; } catch (e) { console.error("[law] sentence claim", e); } }
    return null;
}
let pullOverFn = null;
export function setPullOver(fn) { pullOverFn = fn; }

const DRIVING_OK = new Set(["playing", "intro", "wrecked", "arriving"]);

export const law = {
    /** Start (or escalate) a pursuit. reason: plain-language charge. opts: { msg, charges[], heat } */
    startChase(reason, opts = {}) {
        if (!ctx.car || !DRIVING_OK.has(ctx.state)) return false;
        return beginChase(REASON_CHARGES[reason] || reason || "RECKLESS DRIVING", opts);
    },
    /**
     * A PETTY offense a cop saw (a stop sign, speeding in a zone…): the first is a ⚠️ WARNING that drains while she
     * drives clean; another while it's live — or opts.amount ≥ 1 (reckless) — is a chase. opts: { msg, warn (the
     * warning line), witness (a cop's right there: chase now; else a call-in), src (an object: 4 s cooldown), heat }.
     * → "chase" | "warn" | "".
     */
    notice(charge, opts = {}) { return DRIVING_OK.has(ctx.state) ? notice(charge, opts) : ""; },
    /**
     * A witness phoned it in — no cop saw it: after a delay (opts.delay, else 8–14 s) an unlit cruiser comes up the road
     * looking for the car she's in. Change cars / paint / ditch it, hide, or stay out of its sight and they call it off.
     * → "bolo" | "chase" (one was on: the charge piles on) | "".
     */
    callIn(charge, opts = {}) { return callIn(REASON_CHARGES[charge] || charge, opts); },
    /** A call-in is out (📞 REPORTED / 🚓 LOOKING FOR YOU). */
    get reported() { return !!L.bolo; },
    /** 0–1 the ⚠️ WARNING heat (petty offenses; draining). */
    get suspicion() { return L.sus; },
    /** She changed her look this run (a new car / paint / disguise): the warrant file doesn't know her. */
    get lowKey() { return !!L.lowKey; },
    /** Mid-chase she's tucked away out of sight ("lot" | "town" | "verge" | ""): see cops.js hideInfo() — a town street's travel lane never counts. */
    get hiding() { return L.chase && L.chase.searching ? L.chase.hiding || "" : ""; },
    /** She switched cars / painted / disguised unseen: drop the old description (see cops.js changeLook). how: car | paint | disguise. */
    changeLook(how = "car") { return changeLook(how); },
    /** Mid-chase and unseen: she got away (e.g. she took an exit into a town). → bool */
    lose(how = "lost", msg = "") { if (!L.chase || !L.chase.searching) return false; escape(how, msg); return true; },
    /**
     * Arrest her now: the cinematic → booking → cell → court.
     * opts: { fromBust, onFoot, x, z, h (on-foot position), skipCinematic }
     */
    arrest(charges = [], opts = {}) {
        const go = () => {
            const ch = (charges && charges.length ? charges : ["DISTURBING THE PEACE"]).slice();
            if (opts.onFoot === undefined && ctx.foot && ctx.foot.active) opts.onFoot = true;
            // (whoever has her arrested on foot without saying where — a bribe that was a trap, another player's cuffs, the pills — she
            //  stands where she stood: she sat at the wheel of her car from one moment to the next)
            if (opts.onFoot && opts.x == null && !opts.skipCinematic && ctx.foot && ctx.foot.active && ctx.foot.pos) {
                const p = ctx.foot.pos; Object.assign(opts, { x: p.x, z: p.z, h: ctx.foot.facing || 0 });
                if (ctx.foot.end) ctx.foot.end("arrest");
            }
            if (opts.skipCinematic) { if (ctx.civic && ctx.civic.claim) ctx.civic.claim("law"); setState("lawJail", { charges: ch, sResume: ctx.car.s + 200 }); }
            else setState("lawArrest", Object.assign({ charges: ch }, opts));
        };
        // while driving, never switch state from inside an event handler mid-frame: run it next frame
        if (ctx.state === "playing" || ctx.state === "intro") L.pending = go; else go();
        return true;
    },
    /**
     * She hit someone (a walker, a parade marcher, a hitchhiker…) and a cop SAW it. NEVER an automatic arrest (the
     * owner, 2026-11-27 mid-chase: "cops shouldn't be able to pull a player over automatically if the player hits a
     * person while being chased" — and 2026-11-29 outside one: "when hitting a person it had a cop automatically arrest
     * me? I thought we fixed that?"): a chase she can run from — HIT AND RUN on the sheet, two stars (mid-chase: piled on,
     * a star up). She's caught only the usual ways (boxed in / stopped beside a cruiser / a net / wrecked with a cruiser
     * on her tail). → "chase"
     */
    struck(charges = ["HIT AND RUN"], opts = {}) {
        const ch = (charges && charges.length ? charges : ["HIT AND RUN"]).slice();
        if (L.chase) { beginChase(ch[0], { charges: ch, msg: opts.msg || "🚨 HIT AND RUN — MORE UNITS!" }); return "chase"; }
        if (!DRIVING_OK.has(ctx.state)) { addWanted(ch); return "chase"; }        // (no chase possible right now: a warrant on file)
        beginChase(ch[0], { charges: ch, heat: 2, msg: opts.msg || "🚨 HIT AND RUN — THEY SAW THAT!" });
        return "chase";
    },
    get wanted() {
        if (L.chase) return L.chase.heat;
        if (L.fug) return fugitiveStars(L.fug.t);
        return S.wanted.length && !L.lowKey ? 1 : 0;     // (warrants on file, unless she's changed her look this run)
    },
    get chasing() { return !!L.chase; },
    /** Mid-chase: the cops have lost sight of her and are SEARCHING (the stars flash). */
    get searching() { return !!(L.chase && L.chase.searching); },
    /** 0–1 how close she is to losing them (the "losing them…" meter). */
    get searchProgress() { return L.chase ? L.chase.evade : 0; },
    /** The pursuit tuning table (cop speed / sight / search time by stars). */
    tune: TUNE,
    /** A flashing police light bar for any cop-car Object3D (roadblocks…): { set(on, t) }. */
    lightBar(obj) { const r = rig(obj); return { set: (on, t = ctx.time) => setRig(r, on, t) }; },

    get fugitive() { return !!L.fug; },
    /** Is anybody after her RIGHT NOW (a chase, on the run)? `wanted` is also 1 for as long as an old warrant lies on file, which can be weeks: ask this
     *  one when the question is "is this a bad moment". */
    get hunted() { return !!(L.chase || L.fug); },
    get warrants() { return S.wanted.slice(); },
    // (a NEW warrant is a fresh description: whatever new look she had this run, this one is on file now)
    addWarrant(charges) { addWanted(Array.isArray(charges) ? charges : [charges]); L.lowKey = false; },
    /** alias (cameos uses this name) */
    addWanted(charges) { addWanted(Array.isArray(charges) ? charges : [charges]); L.lowKey = false; },
    /** Shake the heat (a disguise on foot, a long lay-low): ends the fugitive stretch + any chase. */
    clearHeat(msg = "🥸 New look — nobody recognizes you!", { lowKey = true } = {}) {
        if (L.chase) endChase("disguise");
        if (L.fug) { clearLockup(); endFugitive(msg); }
        if (L.bolo) endBolo("cleared");
        L.sus = 0; L.wantedSpot = 0;
        // the warrants stay on file (only a judge clears them) — but nobody out here recognises her this run
        if (lowKey && S.wanted.length) { L.lowKey = L.lowKey || "clear"; L.lowKeyT = ctx.time; }
    },
    /** Is a cop (parked, patrolling or chasing) within r metres of (x, z)? */
    copNear(x, z, r = 40) { return !!copNear(x, z, r); },
    /** Can a cop actually SEE (x, z) — within r, clear line of sight (≤ 15 m always)? */
    copSees(x, z, r = 45) { return !!copSees(x, z, r); },
    /** …which one: the unit / the trap, or null (features/roadster: one cop looks once). */
    whoSees(x, z, r = 45) { return copSees(x, z, r); },
    /** A crime happened at (x, z): a cop who SAW it gives chase (or arrests on the spot). */
    report(charge, { x, z, arrest = false, r = 60 } = {}) {
        if (x == null) { x = ctx.car.pos.x; z = ctx.car.pos.z; }
        if (!copSees(x, z, r)) return false;
        if (arrest) return law.arrest([charge]);
        return law.startChase(charge, { msg: "🚨 PULL OVER!", at: { x, z } });
    },
    /** Lulu is driving a cruiser: pull over the car ahead (the 2D copStop). */
    pullOver() { return pullOverFn ? pullOverFn() : false; },
    /** Keep random cop events away for `sec` seconds (tutorials, cutscenes). */
    hold(sec = 10) { L.hold = Math.max(L.hold, sec); },
    /** 🕴️ A short FED stay (features/phonestore's Bureau of Beeps): straight to serving time — no cell, so no escape try
     *  and no bail —, `total` sentence-days (40 ≈ a minute of play), a conviction like a court's, no release fee, and out
     *  at her front door through ctx.onegame.home (never the precinct's door: her car is never impounded). Refused
     *  mid-chase / as a fugitive (never two arrests at once). → true | false */
    serveFed(total = 40) {
        if (L.chase || L.fug) return false;
        bump("convictions", 1);
        const go = () => { if (ctx.civic && ctx.civic.claim) ctx.civic.claim("law"); setState("lawJail", { serve: { days: 0, total: Math.max(10, total | 0), fed: true }, sResume: ctx.car ? ctx.car.s + 200 : 0 }); };
        if (ctx.state === "playing" || ctx.state === "intro") L.pending = go; else go();
        return true;
    },
    /** The cops back off: any pursuit winds down (no arrest, no new charges) — a 🎉 party game starting, a race. */
    standDown(why = "standDown") { if (!L.chase) return false; endChase(why); return true; },
    /**
     * For a 🎉 party's friends: up to n LIT cruisers near her (chasing / pulling her over / hauling her in),
     * as one flat int array [x×10, z×10, heading×1000, …] in world space (party/presence.js draws them as puppets).
     */
    partyUnits(n = 6) {
        const p = ctx.car && ctx.car.pos;
        if (!p) return null;
        const list = [], add = c => { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 170 && Number.isFinite(c.x) && Number.isFinite(c.h)) list.push({ c, d }); };
        // (…or waiting for her up the road: tactics.js)
        for (const u of L.units) if (u.car && u.siren && (u.mode === "chase" || u.mode === "pull" || u.mode === "haul" || u.mode === "line" || u.post)) add(u.car);          // (line: stopped at the state line, features/feds)
        for (const c of ctx.traffic.cars) if (c.data && (c.data.streetsBlock && L.chase || c.data.fedsLine)) add(c);      // (her roadblock's cruisers: streets/heat.js)
        if (!list.length) return null;
        // (the nearest n, in their own order: a friend's puppet #i stays the same cruiser as long as it can)
        const far = list.length > n ? list.map(q => q.d).sort((a, b) => a - b)[n - 1] : Infinity, out = [];
        for (const { c, d } of list) if (d <= far && out.length < n * 3) out.push(Math.round(c.x * 10), Math.round(c.z * 10), ((Math.round(c.h * 1000) % 6283) + 6283) % 6283);
        return out;
    },
    /** Her roadblock's barricades + spike strips within sight, for a friend beside her (scenery on their screen): [kind 0 barricade · 1 spikes, x×10, z×10, heading×1000, …] or null. */
    partyBlock() {
        const H0 = ctx.streets && ctx.streets.debug && ctx.streets.debug.HEAT, p = ctx.car && ctx.car.pos;
        if (!H0 || !H0.blocks.length || !p) return null;
        const out = [], add = (k, x, z, h) => { if (Math.hypot(x - p.x, z - p.z) < 170 && [x, z, h].every(Number.isFinite)) out.push(k, Math.round(x * 10), Math.round(z * 10), ((Math.round(h * 1000) % 6283) + 6283) % 6283); };
        for (const b of H0.blocks.slice(0, 1)) {
            for (const q of b.barriers) if (q.state === "idle") add(0, q.x, q.z, q.ry);
            for (const st of [b.spikes, b.spikes2]) if (st) add(1, st.x, st.z, st.obj.rotation.y);
        }
        return out.length ? out : null;
    },
    /** …and who is on foot or in the air because of her: [kind 0 a dog · 1 a missile · 2 an officer, x×10, z×10, heading×1000, …] (≤ 6) or null. */
    partyOut() {
        const p = ctx.car && ctx.car.pos, H0 = ctx.streets && ctx.streets.debug && ctx.streets.debug.HEAT, out = [];
        if (!p) return null;
        const add = (k, x, z, h) => { if (out.length < 24 && Math.hypot(x - p.x, z - p.z) < 170 && [x, z, h].every(Number.isFinite)) out.push(k, Math.round(x * 10), Math.round(z * 10), ((Math.round(h * 1000) % 6283) + 6283) % 6283); };
        for (const t of L.threats) if (t.obj) add(t.kind === "missile" ? 1 : 0, t.obj.position.x, t.obj.position.z, t.obj.rotation.y);
        if (H0) for (const b of H0.blocks.slice(0, 1)) for (const c of b.cops) add(2, c.p.obj.position.x, c.p.obj.position.z, c.p.obj.rotation.y);
        for (const o of (ctx.feds && ctx.feds.officers) || []) add(2, o.x, o.z, o.h);
        return out.length ? out : null;
    },
    searchlight, nightness,
    /** The police helicopter over her, for the others' screens (coming, over her, on its way home): [x×10, z×10, heading×1000, height×10] or null. */
    partyChopper() {
        const c = airUnit();
        return c && [c.x, c.z, c.yaw, c.y].every(Number.isFinite) ? [Math.round(c.x * 10), Math.round(c.z * 10), ((Math.round(c.yaw * 1000) % 6283) + 6283) % 6283, Math.round(c.y * 10)] : null;
    },
    /** Other cars that chase her with the cops (community's Shomrim): fn() → traffic cars; they and the cruisers keep out of each other. */
    alongside(fn) { if (typeof fn === "function") ALONGSIDE.push(fn); },
    /** Is she on the highway's own lanes / shoulders (not a lot, a ramp, JFK, a town)? Only there can something stand "up the road". */
    get onHighway() { return onHighway(); },
    /** The pursuit ends here / somebody else takes it over (a line the local cops don't cross): tactics.js. → what they had on her, or null. */
    handOver: (result, opts) => handOver(result, opts),
    /** Every cop car + parked speed trap within r m of (x, z), world (features/phonestore: the 7 Pro's 📱 Map layer — read only):
     *  [{ x, z, h, kind: "unit" | "trap", chase }] */
    near(x, z, r = 400) {
        const out = [];
        for (const u of L.units) { const c = u.car; if (c && !c.hit && Number.isFinite(c.x) && Math.hypot(c.x - x, c.z - z) < r) out.push({ x: c.x, z: c.z, h: c.h || 0, kind: "unit", chase: u.mode === "chase" }); }
        for (const t of L.traps) if (!t.gone && Number.isFinite(t.x) && Math.hypot(t.x - x, t.z - z) < r) out.push({ x: t.x, z: t.z, h: t.h || 0, kind: "trap", chase: false });
        return out;
    },
    config,
    /** Park a hidden speed-trap cruiser `ahead` metres up the road (another feature wants a cop around: underworld's
     *  "lead the bad guy past a cop"). Never mid-chase / in a town. → bool */
    trap(ahead = 300, side, at = null) {
        if (L.chase || !ctx.car || (ctx.town && ctx.town.active)) return false;
        try { return !!spawnTrap(ahead, side === undefined ? (Math.random() < 0.5 ? -1 : 1) : side, at); } catch (e) { console.error("[law] trap", e); return false; }
    },
    /** Wipe a live ⚠️ WARNING (a "donation" made it disappear). → bool (there was one) */
    clearWarning() { const had = L.sus > 0.04; L.sus = 0; return had; },
    /**
     * Another feature's charge gets its own lines: { key (a substring of the charge), name + weight (bounty 1–4),
     * cop: [arrest lines], lulu: [her replies], defense: "the lawyer's argument…", court: [{ who, p, text }…] (a courtroom
     * EVENT that always plays when the charge is on the sheet), nudge: "help" | "hurt" | "none" }. First match wins, so
     * these go before the built-in ones.
     */
    addCharge(def) {
        if (!def || !def.key) return false;
        if (def.cop || def.lulu) CHARGE_DIALOGUE.unshift({ key: def.key, cop: def.cop || ["You're under arrest."], lulu: def.lulu || ["…"] });
        if (def.defense) CHARGE_DEFENSE.unshift({ key: def.key, arg: def.defense });
        if (def.weight && def.name) CHARGE_WEIGHT[def.name] = def.weight;
        if (def.court) CHARGE_EVENTS.push({ key: def.key, ev: { id: "charge:" + def.key, nudge: def.nudge || "none", lines: def.court } });
        return true;
    },
    /** Another feature takes a JAIL verdict (see SENTENCE_CLAIMS above). → true */
    onSentence(fn) { if (typeof fn === "function" && !SENTENCE_CLAIMS.includes(fn)) SENTENCE_CLAIMS.push(fn); return true; },
    /** The courtroom event a charge sheet brings (court.js asks; see addCharge). */
    chargeEvent(charges) {
        for (const c of CHARGE_EVENTS) if ((charges || []).some(x => String(x).includes(c.key))) return c.ev;
        return null;
    },
    /** Someone who isn't a cruiser has eyes on her (a Shomrim radio tip, a chopper-cam…): mid-chase, the cops count
     *  her as SEEN for `sec` seconds (the search meter stops filling). Returns false when there's no chase. */
    spot(sec = 1) {
        if (!L.chase) return false;
        L.chase.tipT = Math.max(L.chase.tipT || 0, ctx.time + sec);
        return true;
    },
};
// test hook: internals + a log of law events (only read by the smoke test)
Object.defineProperty(law, "_dbg", { enumerable: false, value: { L, FORCE, run, log: [] } });

/**
 * Out of a REAL building's front door (features/places: she was taken to a town's precinct / court): on foot on the
 * sidewalk, in control, her car at the kerb out front when it's really hers and in one piece, else behind the impound
 * lot's fence. The same bookkeeping as resumeDriving below. door: precinct | court. → false when there's no building
 * to come out of (no town took her: the caller does resumeDriving).
 */
/** Into lawExit — a SOFT cut when she's coming out of a real building (the set on screen melts into the street). */
export function goExit(data) {
    if (ctx.civic && ctx.civic.place && ctx.civic.ready() && ctx.dissolve && !ctx.skipping) ctx.dissolve(() => setState("lawExit", data));
    else setState("lawExit", data);
}
export function walkOutOf(door, { fugitive = false, banner = "", car = carBack(), reason = "copWalk", line = "", side = 0 } = {}) {
    if (!ctx.civic || !ctx.civic.place || !ctx.civic.walkOut) return false;
    if (!run.live) return walkOutFresh(door, { fugitive, banner, car, reason, line, side });
    if (ctx.foot && ctx.foot.dropRide) ctx.foot.dropRide();
    run.ride = null;
    const G = ctx.G;
    G.hearts = Math.max(G.hearts, 1);
    H.setHearts(G.hearts, G.maxHearts);
    L.units.length = 0;
    L.grace = 6; L.wantedSpot = 0; L.apbCool = Math.max(L.apbCool, 8); L.wantedPatrolT = Math.max(L.wantedPatrolT, 5);
    if (fugitive) { if (!L.fug) startFugitive(0); } else if (L.fug) endFugitive();
    if (!ctx.civic.walkOut({ door, car: !!car, reason: fugitive && !car ? "jailbreak" : reason, line, impound: !car, soft: !ctx.civic.dissolving(), side })) return false;
    prisonClothes(!!L.fug);
    G.invT = Math.max(G.invT || 0, 2);
    if (banner) H.toast(banner, "pink");
    return true;
}

// ── ci/arrestfix: out of the door with no run to go back to (a reload in the cell) ──────────────────────────────
// The owner, 2026-11-29: "after getting arrested in midwood, I went to court and after my case was dismissed it put me in
// the highway? … I thought the highway is one loop rather then having a start and end point?" — a cell that came back
// after a reload had no run and no place: the release started a brand-new run at the highway's first metre (the 3-2-1, a
// fresh trip bar). Now the run that starts here starts AT the door: the same building (the lockup remembers it —
// places' record / restore), on foot, her car at the kerb if it's hers. Only with no building at all: the old way.
const FRESH = { out: null };
function walkOutFresh(door, o) {
    const rec = ctx.civic.record ? ctx.civic.record() : null;
    if (!rec) return false;
    FRESH.out = { rec, door, o, ok: false };
    // (a run "a lap's start away" from home: wantsDeparture never takes it for the home start; the town builds where it is)
    const P = ctx.civic.place;
    startRun({ mode: run.mode || "cruise", s: P && Number.isFinite(P.exitS) ? Math.max(80, P.exitS - 200) : P && Number.isFinite(P.s) ? Math.max(80, P.s - 60) : 80, fromLockup: true });
    const ok = FRESH.out ? FRESH.out.ok : false;
    FRESH.out = null;
    return ok;
}
hook("runStart", (G, opts) => {
    const F = FRESH.out;
    if (!F || !opts || !opts.fromLockup) return;
    G.introStart = () => {
        // (run:start cleared the place: the same one again)
        if (!ctx.civic.restore(F.rec)) { console.warn("[law] walk out after a reload: no place", F.rec); return false; }
        if (ctx.civic.tick) for (let i = 0; i < 400 && !ctx.civic.ready(); i++) ctx.civic.tick();     // (finish its build now — under the courtroom's last frame)
        if (!ctx.civic.ready()) { console.warn("[law] walk out after a reload: the town isn't built", F.rec); }
        const o = F.o;
        G.hearts = Math.max(G.hearts, 1);
        L.units.length = 0;
        L.grace = 6; L.wantedSpot = 0; L.apbCool = Math.max(L.apbCool, 8); L.wantedPatrolT = Math.max(L.wantedPatrolT, 5);
        if (o.fugitive) { if (!L.fug) startFugitive(0); } else if (L.fug) endFugitive();
        F.ok = !!ctx.civic.walkOut({ door: F.door, car: !!o.car, reason: o.fugitive && !o.car ? "jailbreak" : o.reason, line: o.line, impound: !o.car, soft: false, side: o.side });
        if (!F.ok) { console.warn("[law] walk out after a reload failed", F.rec, F.door); return false; }
        prisonClothes(!!L.fug);
        G.invT = Math.max(G.invT || 0, 2);
        if (o.banner) H.toast(o.banner, "pink");
        return true;
    };
}, -130);

/**
 * Back on the road after the station / court / a jailbreak. Continues the run
 * that was interrupted (score, coins, the trip) a little further down the road,
 * or starts a fresh one when there is none (a lockup resumed after a refresh).
 */
export function resumeDriving({ s = null, fugitive = false, banner = "", onPlaced = null } = {}) {
    // a stolen ride is never handed back (it was evidence, then its owner's again)
    if (ctx.foot && ctx.foot.dropRide) ctx.foot.dropRide();
    run.ride = null;
    if (!run.live) {
        startRun({ mode: run.mode || "cruise" });
        if (fugitive && !L.fug) startFugitive(0);
        if (banner) H.toast(banner, "pink");
        return;
    }
    const G = ctx.G, car = ctx.car, road = ctx.world.road;
    const s0 = Math.max(12, Number.isFinite(s) ? s : Number.isFinite(car.s) ? car.s + 120 : 12);
    const p = road.point(s0, 1.75, {});
    ctx.traffic.clear();
    L.units.length = 0;
    car.place(p.x, p.z, p.h);
    car.s = s0; car.d = 1.75;
    car.vx = Math.sin(p.h) * 12; car.vz = Math.cos(p.h) * 12;
    car.showDriver(true);
    car.obj.visible = true;
    ctx.world.prebuild(s0);
    G.lastS = Math.max(G.lastS || 0, s0);
    G.hearts = Math.max(G.hearts, 1);
    H.setHearts(G.hearts, G.maxHearts);
    G.invT = Math.max(G.invT, 6);
    L.grace = 6; L.wantedSpot = 0; L.apbCool = Math.max(L.apbCool, 8); L.wantedPatrolT = Math.max(L.wantedPatrolT, 5);
    if (fugitive) { if (!L.fug) startFugitive(0); } else if (L.fug) endFugitive();
    prisonClothes(!!L.fug);
    ctx.cam.snap();
    if (onPlaced) { G.goText = banner || G.goText; setState("playing"); onPlaced(); return; }
    // a ROLLING start: she's already moving and shielded for 6 s — the 3-2-1 is for a fresh run, not for getting
    // back on the road after a scene
    if (banner) H.toast(banner, "pink");
    if (!G.musicSet) A.setMusic("../luludriving.mp3");
    setState("playing");
}
