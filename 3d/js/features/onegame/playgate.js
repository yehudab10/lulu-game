// ▶ PLAY always starts at home (roadmap 37e follow-up). Measured (scripts/perfstart.js): on a slow phone connection the
// home town's models arrive long after the title is up, and a ▶ PLAY pressed before that silently started a plain
// drive (world/depart.js: no home ready → the plain countdown). Now, when the home start isn't ready yet, ▶ PLAY waits
// on the title and says so on its own tile — "Getting your street ready… 62%" (the home town's models that are in, out
// of the ones it needs; the last step is building the street) — and starts the moment it's ready. Tap it again to stop
// waiting. If a download fails (offline), it says so and the next tap tries again. Nothing waits when no home start
// applies (a party, the world switched off in a test).
//
// THE FIRST START (ci/polish-engine, 2026-12-23): on a slow line the title is up before her street has come down. Its models
// are asked for before anything else (models.js › THE FIRST START), and ▶ PLAY waits for ALL of it: the houses AND the
// people, her parked car, the bus stop, so nothing pops in around her.
// ▶ PLAY is on the loading screen too, from its first second (index.html): pressed there, it's pressed here as soon as the
// title is up (EARLY, below).
//
//   ctx.playGate(start)    core/screens.js' ▶ PLAY calls it: start() now, or once the home start is ready
//   ctx.homeModelKeys()    core/app.js: the town models her start needs, or null when she doesn't start in a town
import { ctx, on } from "../../core/ctx.js";
import { addPlaySub } from "../../core/screens.js";
import { input } from "../../input.js";
import { models, homeModels, loadHomeModels } from "../../models.js";
import { home } from "../world/home.js";
import * as A from "../../audio.js";

const NOGATE = typeof location !== "undefined" && new URLSearchParams(location.search).has("nogate");      // (perfstart.js A / B: main's old ▶ PLAY)
const PG = { msg: "", waiting: false, start: null, failed: false, pct: 0, lastPct: -1, lastMove: 0, raf: 0, inAt: 0, at: 0, fails: 0, since: 0 };      // (since: when she tapped "try again" last)
const UP_MS = 25000, STEPS = 1200;      // (the wait for the street to stand, at most · the slices Midwood takes, about: for the percentage)
const STALL_MS = 60000;            // no progress for this long while waiting → treat it as failed (offline, a stuck fetch)

/** The home town's id (where her house is), or null when home isn't in a town. */
function homeTown() { const h = ctx.town && ctx.town.home; return h && h.town ? h.town : null; }

/** Her mornings start at a house of her own in ANOTHER town (ctx.home.startAt) → { id, exitS } | null. Only the home town was ever waited for:
 *  Lakewood isn't in when ▶ PLAY is pressed on a fresh start, so world/depart.js quietly put her on Ima's porch in Midwood, every day
 *  (ci/polish-connect part 11). */
function awayTown() {
    // (▶ PLAY goes back to where a refresh cut her off — features/pickup: that town's streets, not her own; the road needs none)
    const W = ctx.pickup && ctx.pickup.wanted(); if (W) return W.hw || W.town === homeTown() ? null : { id: W.town, exitS: W.exitS, far: W.far };
    const T = ctx.town, a = ctx.home && ctx.home.startAt, def = a && a.door && T && T.towns && T.towns[a.town];
    if (!def || !def.attach || a.town === homeTown() || !T.exitOf || (ctx.region && ctx.region.abroad)) return null;      // (overseas she starts where she sleeps)
    const exitS = T.exitOf(a.town, 0);
    return exitS == null ? null : { id: a.town, exitS };
}
/** Would ▶ PLAY start her at home right now? (world/depart.js wantsDeparture + enterHomeTown's needs) */
export function homeStartReady() {
    if (!ctx.enabled("world") || (ctx.party && ctx.party.active)) return true;        // (no home start applies: go)
    const A = awayTown();
    if (A && A.far) { const q = ctx.town.far && ctx.town.far(); return ctx.town.loaded(A.id) && !!(q && q.id === A.id && q.ready); }
    if (A) return ctx.town.loaded(A.id) && streetIn() && streetUp(A.id, A.exitS);
    if (!home.ready) return false;
    if (home.site !== "town") return true;
    return !!(ctx.town && ctx.town.loaded && ctx.town.loaded(home.town)) && streetIn() && streetUp();
}
/** …and standing? Built all in one go when she starts, it's a freeze of seconds on a phone; so while she waits it goes up a slice a
 *  frame (tick), the title alive behind the percentage. (never there after a good while: the start builds it, as it always could) */
function streetUp(town = home.town, exitS = home.exitS) {
    if (!homeModels().on || !ctx.town.buildAt || exitS == null) return true;
    const b = ctx.town.buildAt(town, exitS), now = performance.now();
    if (b && b.ready) return true;
    if (!PG.inAt) PG.inAt = now;
    return now - PG.inAt > UP_MS;
}
/** Everything else of her street in? (what got lost on the way twice over doesn't hold her up for ever: its own feature asks again) */
function streetIn() { const h = homeModels(); return !h.on || h.settled; }
ctx.homeModelKeys = () => { const A = ctx.enabled("world") && ctx.town && ctx.enabled("town") ? awayTown() : null, id = A ? A.id : ctx.enabled("world") && ctx.town && ctx.enabled("town") ? ctx.town.homeId : null; return id && ctx.town.needs ? ctx.town.needs(id) : null; };
/** Does a home start apply at all? (no town engine in this page → the street home builds on its own) */
function gateApplies() { return ctx.enabled("world") && !(ctx.party && ctx.party.active) && !!ctx.town && ctx.enabled("town") && !!homeTown(); }

/** 0–100: the home town's models that are in (≤ 90), then the street being built (100 when ready). */
function progress() {
    const A = awayTown(), id = A ? A.id : homeTown(), at = A ? A.exitS : home.exitS, T = ctx.town;
    const h = homeModels(), needs = h.on && h.keys.length ? h.keys : id && T && T.needs ? T.needs(id) : [];
    const got = needs.filter(k => models[k]).length;
    const m = needs.length ? got / needs.length : 1;
    if (A && A.far) { const q = T.far && T.far(); return homeStartReady() ? 100 : Math.min(99, Math.round(m * 60 + (q && q.id === id ? Math.min(39, q.steps / STEPS * 39) : 0))); }
    const b = m >= 1 && h.on && T.buildAt && at != null ? T.buildAt(id, at) : null, up = b ? Math.min(1, b.steps / STEPS) : 0;
    return homeStartReady() ? 100 : Math.min(99, Math.round(h.on ? m * 80 + up * 19 : m * 90 + (m >= 1 ? 5 : 0)));
}
/** The models of the town her day starts in gave up since she pressed ▶ PLAY (the title goes on asking by itself; she hears that it isn't working). */
const startId = () => { const A = awayTown(); return A ? A.id : homeTown(); };
const lost = () => (ctx.town && ctx.town.lost ? ctx.town.lost(startId()) : { n: 0, began: 0 });
function failed() { return lost().n > PG.fails; }
/** Trying again after a failure: ask for all of it now. */
function askAgain() { PG.fails = lost().n; const id = startId(); loadHomeModels(ctx.homeModelKeys()); if (id && ctx.town.load) ctx.town.load(id); }
/** After "tap to try again" an EARLIER try can still be in the air, and it fails a second later: that isn't this tap's failure, so it asks again
 *  (the tap was told "couldn't load" for it, on a line that was fine by then). A try that began with the tap counts, always. */
function oldTryFailed() { if (!failed() || lost().began >= PG.since) return false; askAgain(); return true; }

/** The tile's sub-line: kept in PG.msg (the title redraws itself; addPlaySub puts it back) and written now. */
function line(text) {
    PG.msg = text;
    const sub = document.querySelector("#screenCard #play .t-s");
    if (sub) sub.textContent = text;
}
addPlaySub(() => (PG.msg && ctx.state === "title" ? PG.msg : ""), 1000);
function stop(msg = null) {
    PG.waiting = false; PG.start = null;
    cancelAnimationFrame(PG.raf);
    document.body.classList.remove("play-wait");
    if (msg != null) line(msg); else PG.msg = "";
}
function tick() {
    if (!PG.waiting) return;
    if (ctx.state !== "title") { stop(); return; }
    PG.raf = requestAnimationFrame(tick);
    const now = performance.now(), dt = now - PG.at; PG.at = now;
    const A = awayTown();
    if (A && A.far) ctx.town.prebuildFar(A.id, Math.max(14, Math.min(100, dt)));
    else if (A) { if (homeModels().on && ctx.town.loaded(A.id)) ctx.town.prebuild(A.id, A.exitS, Math.max(14, Math.min(100, dt))); }
    else if (homeModels().on && home.site === "town" && home.exitS != null && ctx.town.loaded(home.town)) ctx.town.prebuild(home.town, home.exitS, Math.max(14, Math.min(100, dt)));      // (about half of every frame)
    if (homeStartReady() && !naming()) { const go = PG.start; stop(); if (go) go(); return; }
    if (naming()) PG.lastMove = now;          // (she's picking her name: that's no lost connection)
    PG.pct = progress();
    if (PG.pct !== PG.lastPct) { PG.lastPct = PG.pct; PG.lastMove = now; }
    if (oldTryFailed()) PG.lastMove = now;
    if (failed() || now - PG.lastMove > STALL_MS) {
        PG.failed = true;
        stop("Couldn't load your street. Check your connection, then tap ▶ PLAY to try again.");
        return;
    }
    line(`⏳ Getting your street ready… ${PG.pct}% · tap again to stop`);
}

ctx.playGate = start => {
    PG.msg = "";
    if (PG.waiting) { stop("Stopped. Tap ▶ PLAY when you're ready."); return; }          // (a second tap: stop waiting)
    if (NOGATE || !gateApplies() || (homeStartReady() && !naming())) { start(); return; }
    // (a retry after a failed download: ask the town again — its last load gave up)
    if (PG.failed || failed()) { PG.failed = false; PG.since = performance.now(); askAgain(); }
    { const A = awayTown(); if (A && !ctx.town.loaded(A.id)) ctx.town.load(A.id); }      // (nobody else asks for it before she's on the road)
    PG.waiting = true; PG.start = start; PG.lastPct = -1; PG.lastMove = performance.now();
    document.body.classList.add("play-wait");
    tick();
};
ctx.playGateInfo = () => ({ waiting: PG.waiting, pct: PG.pct, failed: PG.failed, ready: homeStartReady(), applies: gateApplies() });
on("run:start", () => { if (PG.waiting) stop(); });

// ── ▶ PLAY pressed on the loading screen (index.html › earlyPlay) ────────
const EARLY = typeof window !== "undefined" && window.__lulu3dEarly || null;
const NAME_MS = 3500;              // a new player's "Pick your name" card comes up over the title by itself, once the server answers: this long for that
let early = null;                  // since when an early press waits on the title (ms)
/** An early press and the name card: she's asked first, then she plays. */
function naming() {
    if (early == null) return false;
    const a = ctx.nameAsk ? ctx.nameAsk() : null;
    if (a && (a.open || (!a.done && performance.now() - early < NAME_MS))) return true;
    early = null;
    return false;
}
on("title", () => {
    // (a finger on the loading screen came before input.js listened: on a phone it's touch from the first second, stick and all)
    if (EARLY && EARLY.touch) { EARLY.touch = false; if (input.device === "keyboard") { input.device = "touch"; if (input.onDeviceChange) input.onDeviceChange("touch"); } }
    if (!EARLY || !EARLY.pressed) return;
    EARLY.pressed = false; if (EARLY.done) EARLY.done();
    if (ctx.party && ctx.party.active) return;
    early = performance.now();
    setTimeout(() => {          // (after the title's other listeners; the tile itself: the same way in as a tap — an update check, then this gate)
        const b = ctx.state === "title" && document.querySelector("#screenCard #play");
        if (b) { if (A.audio && EARLY.sound) A.unlockAudio(); b.click(); } else early = null;
    }, 0);
});
