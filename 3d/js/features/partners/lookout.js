// features/partners — 👀 THE LOOKOUT (ci/crime-friends; the owner 2026-12-16: town crimes with a friend along — "the friend
// doesn't see it happen, can't be the lookout, isn't in the chase").
//
// On foot in a town with a friend from the group, standing right beside her: ✋ 👀 KEEP WATCH for <name> (a quiet spot —
// anything of hers in reach comes first). From then on, until the two are far apart, either leaves town, it's been a few
// minutes or the law has one of them:
//
//   MY screen (the lookout)   a line on the objective strip "👀 Keeping watch for <name>" (put-away-able) · d.x.lk = her uid
//   HER screen (the crook)    a friend whose d.x.lk names her, fresh, in her town, within TUNE.r = her LOOKOUT:
//                             a cop who would have SEEN her (crime/common.js footCrime) is spotted first — the lookout
//                             whistles ("🫢 Psst — COP!", a bubble over the lookout on both screens) and it doesn't count,
//                             once every TUNE.coverSec; past that the law's own rules (a ⚠️ look, then a chase)
//   IN THE CHASE              her chase starts (her d.x.pz says so) while I'm on foot within TUNE.r → MY OWN foot chase
//                             on my own screen ("KEEPING LOOKOUT"), and both screens ask law/crew.js for the partnership —
//                             one wanted level, caught together → the same cell, court as co-defendants (the crew rules)
//
// Opt-in only: nobody becomes a lookout or a suspect without pressing KEEP WATCH herself; her screen trusts a friend's
// d.x.lk only to SOFTEN her own risk, never to raise it. No coins (golden rule 5): the lookout earns nothing, her crime
// pays her own capped pay. Old copies ignore d.x.lk (the crook just has no lookout); a lookout's chase pairs through the
// crew's ordinary "two chases close together" rule, which an old host already runs.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";

const TM = ctx.TEST ? 3 : 1;
export const LOOK = {
    reach: 2.4,          // (m) ✋ KEEP WATCH: this close beside her
    r: 35,               // (m) a lookout counts (and is in the chase) within this of her
    farSec: 4,           // further than r this long = the watch is over
    maxSec: 300,         // (game s) a watch lasts this long at most
    coverSec: 60,        // (game s) the lookout spots one cop for her this often
    charge: "KEEPING LOOKOUT",
    // 💰 the lookout's cut (the owner 2026-12-18 via the coordinator: "a small share"): CUT of what HER crime paid, taken
    //  out of her capped pay — only for a lookout at her post at least postSec before the pay; the lookout's own daily cap
    //  for that crime applies; what isn't taken (her cap, an old copy, a lost message) goes back to her after waitMs
    cut: 0.2, postSec: 8, waitMs: 12000 * TM, keepMs: 30000 * TM,
};
const W = { since: new Map(), offers: new Map(), held: new Map(), cutLog: [], watch: null, spot: null, chip: null, chipText: "", farT: 0, chased: false, seenBy: new Set(), lastCover: -1e9, covered: 0, log: [] };

const P = () => ctx.party;
const party = () => { const p = P(); return !!(p && p.active && p.activity && (p.activity.k === "roam" || p.activity.k === "trip")); };
const me = () => P().uid;
const nameOf = uid => { try { return P().displayName(uid); } catch (e) { return "your friend"; } };
const zone = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
const chasedMe = () => !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || !!(ctx.foot && ctx.foot.chasing);
function myPos() { const f = ctx.foot && ctx.foot.active && ctx.foot.pos; return f || (ctx.car && ctx.car.pos) || { x: 0, z: 0 }; }
function log(ev, d = {}) { W.log.push(Object.assign({ ev, t: +ctx.time.toFixed(2) }, d)); if (W.log.length > 60) W.log.shift(); emit("partners:" + ev, d); }
/** A friend in my town (fresh): her peer record, or null. */
function friendHere(uid) {
    const pt = P(), p = uid && pt.peer(uid);
    return p && uid !== me() && pt.members().includes(uid) && pt.fresh(p, 6000) && p.x && p.x.z === zone() && zone() ? p : null;
}
/** Her line is gone for a moment, and she's still in the group (it waits ~20 s for anybody). A watch goes on meanwhile: a blink of the line had ended it, her time at
 *  the post and her cut with it. */
function blinking(uid) { const pt = P(), p = uid && pt && pt.peer(uid); return !!p && pt.members().includes(uid) && (p.left || !pt.fresh(p, 6000)); }
/** Where a friend is on my screen: { x, z, foot, obj } | null. */
function friendAt(uid) {
    const rc = P().remoteCar ? P().remoteCar(uid) : null;
    if (!rc || !rc.shown || !Number.isFinite(rc.x) || !Number.isFinite(rc.z)) return null;
    return { x: rc.x, z: rc.z, foot: !!rc.foot, obj: (rc.walker && rc.walker.obj) || (rc.v && rc.v.root) || null };
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Her trouble as her screen publishes it (law/crew.js): { chased, custody } | null. */
function trouble(uid) { try { return ctx.law && ctx.law.crew && ctx.law.crew.trouble ? ctx.law.crew.trouble(uid) : null; } catch (e) { return null; } }
function say(obj, text) { try { if (obj && ctx.foot && ctx.foot.say) ctx.foot.say(obj, text, 2.4); } catch (e) { /* none */ } }
function partners(uid) { try { if (ctx.law && ctx.law.crew) ctx.law.crew.partners([me(), uid], "LOOKOUT"); } catch (e) { /* no law */ } }

// ── the offer: ✋ 👀 KEEP WATCH beside a friend on foot ──────────────────
/** (tests) why there's no ✋ KEEP WATCH right now. */
function why() {
    if (!party()) return "no group"; if (!onFoot()) return "not on foot"; if (ctx.foot.phase !== "walk") return "phase " + ctx.foot.phase;
    if (W.watch) return "watching"; if (chasedMe()) return "I'm chased"; if (!(ctx.crime && ctx.crime.active)) return "crime off";
    const p0 = myPos();
    return P().members().filter(u => u !== me()).map(u => { const p = friendHere(u), at = friendAt(u), tr = trouble(u);
        return `${u}: here ${!!p} at ${at ? `${at.foot ? "foot" : "car"} ${dist(at, p0).toFixed(1)}m` : "none"} trouble ${tr ? JSON.stringify(tr) : "-"}`; }).join(" · ") || "no friends";
}
function candidate() {
    if (!party() || !onFoot() || ctx.foot.phase !== "walk" || W.watch || chasedMe() || !(ctx.crime && ctx.crime.active)) return null;
    const p0 = myPos();
    let best = null, bd = LOOK.reach + 1.5;
    for (const u of P().members()) {
        if (!friendHere(u)) continue;
        const at = friendAt(u);
        if (!at || !at.foot) continue;
        const tr = trouble(u);
        if (tr && (tr.chased || tr.custody)) continue;
        const d = dist(at, p0);
        if (d < bd) { bd = d; best = { uid: u, at }; }
    }
    return best;
}
function offerTick() {
    const c = candidate();
    W.cand = c;
    if (c && !W.spot && ctx.foot && ctx.foot.addSpot) {
        W.spot = ctx.foot.addSpot({ r: LOOK.reach, ambient: true, short: "KEEP WATCH",
            pos: () => (W.cand ? { x: W.cand.at.x, z: W.cand.at.z } : null),
            label: () => (W.cand ? `👀 KEEP WATCH for ${nameOf(W.cand.uid)}` : ""),
            act: () => { if (W.cand) start(W.cand.uid); } });
    } else if (!c && W.spot) { W.spot(); W.spot = null; }
}

// ── the watch (my screen) ─────────────────────────────────────────────────
export function start(uid) {
    if (!party() || !friendHere(uid) || W.watch) return false;
    W.watch = { uid, t0: ctx.time };
    W.farT = 0; W.chased = false; W.cutTotal = 0;
    try { P().setX("lk", uid); } catch (e) { /* left */ }
    if (W.spot) { W.spot(); W.spot = null; }
    say(ctx.foot && ctx.foot.obj, `👀 I'll keep watch, ${nameOf(uid)}.`);
    log("lookout", { uid, on: true });
    emit("stat", { id: "lookouts", n: 1 });
    return true;
}
export function stop(why = "") {
    if (!W.watch) return false;
    const uid = W.watch.uid;
    W.watch = null;
    try { if (P()) P().setX("lk", null); } catch (e) { /* left */ }
    chip(null);
    log("lookout", { uid, on: false, why });
    return true;
}
function chip(html) {
    const def = ctx.states[ctx.state];
    if (html == null || !def || !def.hud) { if (W.chip) { W.chip.remove(); W.chip = null; W.chipText = ""; } return; }
    if (!W.chip) {
        W.chip = document.createElement("div"); W.chip.className = "earn-chip day-chip lookout-chip"; H.hudSlot("left").appendChild(W.chip);
        H.objective(W.chip, { prio: H.OBJ.errand, id: "lookout", icon: "👀", badge: false, label: "Keeping watch" });
    }
    if (html !== W.chipText) { W.chipText = html; W.chip.innerHTML = html; }
}
function watchTick(dt) {
    const w = W.watch;
    if (!w) return;
    const uid = w.uid, p = friendHere(uid), at = p ? friendAt(uid) : null, tr = trouble(uid);
    const custody = ctx.law && ctx.law.crew && ctx.law.crew.inCustody ? ctx.law.crew.inCustody() : false;
    if (party() && !p && !custody && blinking(uid) && ctx.time - w.t0 <= LOOK.maxSec) { W.farT = 0; return; }
    if (!party() || !p || custody || (tr && tr.custody) || ctx.time - w.t0 > LOOK.maxSec) { stop(!p ? "gone" : custody || (tr && tr.custody) ? "custody" : "time"); return; }
    const far = !at || dist(at, myPos()) > LOOK.r;
    W.farT = far ? W.farT + dt : 0;
    if (W.farT > LOOK.farSec) { stop("far"); return; }
    // her chase began while I'm by her: I'm in it too (my own foot chase, my own charge) — once a watch
    if (tr && tr.chased && !W.chased && !far) {
        W.chased = true;
        if (onFoot() && !chasedMe() && ctx.foot.startChase) {
            const cop = Array.isArray(p.x.cf) && p.x.cf.length >= 2 ? { x: p.x.cf[0] / 10, z: p.x.cf[1] / 10 } : { x: at.x + 12, z: at.z };
            let ok = false;
            try { ok = !!ctx.foot.startChase(cop, { charges: [LOOK.charge] }); } catch (e) { console.error("[lookout] chase", e); }
            if (ok) H.banner(`<b>🚨 The lookout's in it too — RUN!</b><small>with ${nameOf(uid)} · keeping lookout</small>`, 2400, { key: "crime:warn", prio: 3 });
            log("lookoutChase", { uid, ok });
        }
        partners(uid);
    }
    chip(`👀 Keeping watch for <b>${nameOf(uid)}</b>${W.cutTotal ? ` · +${W.cutTotal} your cut` : ""}`);
}

// ── her screen: who's watching out for me ─────────────────────────────────
/** A friend keeping watch for me right now, close enough to count → { uid, at } | null. */
export function myLookout() {
    if (!party() || !zone()) return null;
    const p0 = myPos();
    for (const u of P().members()) {
        const p = friendHere(u);
        if (!p || p.x.lk !== me()) continue;
        const at = friendAt(u);
        if (at && dist(at, p0) <= LOOK.r) return { uid: u, at };
    }
    return null;
}
/** crime/common.js footCrime, when a cop would have seen it: the lookout spots him first? → the lookout's name | "". */
export function cover(kind) {
    const L = myLookout();
    if (!L || ctx.time - W.lastCover < LOOK.coverSec) return "";
    W.lastCover = ctx.time; W.covered++;
    say(L.at.obj, "🫢 Psst — COP!");
    log("lookoutCover", { uid: L.uid, kind });      // (crime/show.js tells the lookout's screen: d.x.cm 5)
    return nameOf(L.uid);
}
function crookTick() {
    // a new lookout: she says so once (a bubble over her, never a toast)
    const L = myLookout(), k = L ? L.uid : "";
    if (k && !W.seenBy.has(k)) { W.seenBy.add(k); say(L.at.obj, "👀 I've got your back."); log("lookoutSeen", { uid: k }); }
    if (!k) W.seenBy.clear();
    // (at her post since when — on MY screen: the cut needs postSec of it)
    if (k && !W.since.has(k)) W.since.set(k, ctx.time);
    for (const u of [...W.since.keys()]) if (u !== k && !blinking(u)) W.since.delete(u);
    cutTick();
    // her chase began with a lookout by her: ask for the partnership from this side too
    const c = chasedMe();
    if (c && !W.crookChased && L) partners(L.uid);
    W.crookChased = c;
}
// ── 💰 THE LOOKOUT'S CUT ────────────────────────────────────────────────────
// Party broadcasts (the existing relay protocol), each sent three times, every handler ignoring a repeat:
//   her screen     pzlo [id, lookout, kind, n]   "my crime paid; n of it is held for you"
//   lookout        pzla [id, her, can]           "I can take `can` (my own cap) — nothing credited yet"
//   her screen     pzlg [id, lookout, give]      "it's yours": she keeps n − give, the lookout credits give
// A lost pzla → after waitMs it all comes back to her; a lost pzlg → the lookout gets nothing (never both). Coins: her
// wallet + the lookout's never get more than her unshared pay; a hacked page can only ever pay ITSELF ≤ its own cap.
const shoutCut = (k, ...a) => { const pt = P(); pt.broadcast(k, ...a); for (const ms of [1500, 4000]) setTimeout(() => { try { if (party()) P().broadcast(k, ...a); } catch (e) { /* left */ } }, ms); };
/** crime/common.js payCapped, on HER screen: hold the lookout's cut of a pay of k? → coins held (0 = no lookout at her post). */
export function shareOut(kind, k) {
    const L = myLookout();
    if (!L || !party()) return 0;
    const t0 = W.since.get(L.uid);
    if (t0 == null || ctx.time - t0 < LOOK.postSec) return 0;
    const n = Math.floor(k * LOOK.cut);
    if (n <= 0) return 0;
    const id = (me() + ":" + Math.round(performance.now())).slice(-24);
    W.held.set(id, { uid: L.uid, kind, n, at: performance.now() });
    shoutCut("pzlo", id, L.uid, kind, n);
    log("cutOffer", { uid: L.uid, kind, n, id });
    return n;
}
function cutTick() {
    const now = performance.now();
    for (const [id, h] of W.held) if (!h.done && now - h.at > LOOK.waitMs) {          // (no answer: it's all hers)
        h.done = true; giveBack(h, h.n, "timeout"); W.held.delete(id);
    }
    for (const [id, o] of W.offers) if (now - o.at > LOOK.keepMs) W.offers.delete(id);
}
function giveBack(h, n, why) {
    try { if (n > 0 && ctx.crime && ctx.crime.share) ctx.crime.share.back(h.kind, n); } catch (e) { /* none */ }
    log("cutBack", { uid: h.uid, kind: h.kind, n, why });
}
function cutLine(text, uid) {
    W.cutLog.push({ text, uid, t: ctx.time }); if (W.cutLog.length > 10) W.cutLog.shift();
    const at = uid ? friendAt(uid) : null;
    say(at ? at.obj : ctx.foot && ctx.foot.obj, text);            // (a bubble — never a toast)
}
on("party:bc", ({ p, k, a }) => {
    if (!party() || !p || !Array.isArray(a) || !/^pzl[oag]$/.test(k)) return;
    const from = p.uid, id = String(a[0] || "").slice(0, 24);
    if (!id || from === me() || !P().members().includes(from)) return;
    if (k === "pzlo") {
        // I'm the lookout she names: say what fits under MY cap (nothing moves yet)
        if (a[1] !== me() || W.offers.has(id) || !W.watch || W.watch.uid !== from) return;
        const kind = String(a[2] || ""), cap = ctx.crime && ctx.crime.share ? ctx.crime.share.CAP[kind] : null;
        if (cap == null) return;
        const can = Math.max(0, Math.min(a[3] | 0, Math.ceil(cap * LOOK.cut), ctx.crime.share.room(kind)));
        W.offers.set(id, { from, kind, can, at: performance.now(), paid: false });
        shoutCut("pzla", id, from, can);
        log("cutCan", { from, kind, can, id });
    } else if (k === "pzla") {
        const h = W.held.get(id);
        if (a[1] !== me() || !h || h.done || h.uid !== from) return;
        h.done = true; W.held.delete(id);
        const give = Math.max(0, Math.min(a[2] | 0, h.n));
        if (h.n - give > 0) giveBack(h, h.n - give, give ? "capped" : "full");
        if (give > 0) { shoutCut("pzlg", id, from, give); cutLine(`👀 +${give} for ${nameOf(from)}, the lookout`, from); }
        log("cutGive", { uid: from, kind: h.kind, give, id });
    } else if (k === "pzlg") {
        const o = W.offers.get(id);
        if (a[1] !== me() || !o || o.paid || o.from !== from) return;
        o.paid = true;
        const got = ctx.crime && ctx.crime.share ? ctx.crime.share.take(o.kind, Math.min(a[2] | 0, o.can)) : 0;
        if (got > 0) { W.cutTotal = (W.cutTotal || 0) + got; cutLine(`👀 +${got} — my cut for keeping watch`); emit("stat", { id: "lookoutCuts", n: got }); }
        log("cutGot", { from, kind: o.kind, got, id });
    }
});

// the lookout's whistle on MY screen (I'm the lookout): her moment 5 → I say it
on("crime:friendMoment", e => { if (e && e.code === 5 && W.watch && W.watch.uid === e.uid) say(ctx.foot && ctx.foot.obj, "🫢 Psst — COP!"); });

// ── the charge (once the law's there) ─────────────────────────────────────
function registerCharge() {
    if (registerCharge.done || !ctx.law || !ctx.law.addCharge) return;
    registerCharge.done = true;
    ctx.law.addCharge({ key: LOOK.charge, name: LOOK.charge, weight: 1, nudge: "help",
        cop: ["And YOU were the lookout. Terrible lookout.", "You whistled at me. I HEARD the whistle."],
        lulu: ["I was just standing here! Watching! ...oh.", "Lookout is a strong word. I was LOOKING."],
        defense: "my client was merely standing on a public sidewalk, your honor, observing. Observing is not a crime. Yet.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "The People call the lookout's whistle, your honor. We have it on tape. It's very loud." },
            { who: "JUDGE", p: "judge", text: "A lookout who whistles at the police. Bold. Wrong, but bold." },
        ] });
}
on("boot", registerCharge);

// (on the game's own per-frame HUD hook — playing / on foot, where it matters — not a frame loop of its own)
hook("hud", dt => {
    try {
        if (ctx.state !== "playing" && ctx.state !== "footRun") { if (W.spot) { W.spot(); W.spot = null; } return; }
        if (!party()) { for (const h of W.held.values()) if (!h.done) { h.done = true; giveBack(h, h.n, "party"); } W.held.clear();      // (the group's over with her cut still held: it's hers)
            if (W.watch) stop("party"); if (W.spot) { W.spot(); W.spot = null; } return; }
        registerCharge();
        offerTick();
        watchTick(Math.max(0, Math.min(0.25, dt || 0)));
        crookTick();
    } catch (e) { W.err = String(e && e.stack || e).slice(0, 300); console.error("[lookout]", e); }
});
// (custody: the watch ends even though the HUD hook doesn't run in the law's scenes)
on("state", ({ to }) => { if (W.watch && /^law|^placesArrive/.test(to || "")) stop("custody"); });
on("town:leave", () => stop("town"));
on("title", () => stop("title"));

export const lookoutDebug = { W, LOOK, start, stop, cover, myLookout, candidate, why, shareOut };
