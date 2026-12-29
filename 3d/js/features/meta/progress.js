// features/meta — lifetime stats, WEEKLY QUESTS, lifetime-score banking and
// the daily streak. A straight port of src/06b-quests.js + the streak in
// src/04-parking-logic.js, reading/writing the SHARED 2D save so both versions
// keep one set of numbers:
//   save.stats[id] / save.stats.best[id]  lifetime counters (keyed by the quest ids)
//   save.quests = { week, prog, best, claimed, notified }  (same week maths + same
//                  seeded pick, so the same 3 quests are live in 2D and 3D)
//   save.lifetimeScore (200,000 unlocks quests) · save.dayNum / save.streak
//
// Distances are stored in 2D units (px; 11.7 px ≈ 1 m) so a 3D drive and a 2D
// drive compare fairly; the 3D screens show them in miles / metres.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { shared, wallet, flushShared } from "../../core/save.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { input } from "../../input.js";
import { now, PX_PER_M, fmt, note, chime, tone, distStr } from "./util.js";

// ci/freedom (golden rule 14; the coordinator, 2026-12-20: "weekly quests from day one, rewards unchanged"): the old 200,000
// lifetime-score lock is gone in 2.0 — the quests are there from her first run (the lock screen below stays for a 0 here).
// (The legacy 2D game keeps its own lock; it is not touched.)
export const QUEST_UNLOCK = 0;

// { id, icon, title, desc, target, reward, scope } — ids, targets and rewards exactly as 2D.
//   scope "run"  → the BEST single-run value (questBest)
//   scope "week" → accumulates across every run this week (questAdd)
// desc3d / unit: how the 3D screen words & counts it (distances in mi / m).
export const QUEST_POOL = [
    { id: "chain6",      icon: "😤", title: "Daredevil",           desc: "Get 6 close calls in a row in one run",    target: 6,     reward: 150, scope: "run" },
    { id: "runCoins250", icon: "🪙", title: "Coin Vacuum",         desc: "Collect 250 coins in a single run",      target: 250,   reward: 150, scope: "run" },
    { id: "dist25k",     icon: "🛣️", title: "Road Warrior",        desc: "Drive 25,000 distance in one run",       target: 25000, reward: 125, scope: "run", unit: "dist",
      desc3d: `Drive ${distStr(25000)} in one run` },
    { id: "escapes2",    icon: "🚓", title: "Catch Me If You Can", desc: "Escape 2 cop chases this week",          target: 2,     reward: 200, scope: "week" },
    { id: "parks3",      icon: "🅿️", title: "Parallel Pro",        desc: "Complete 3 pull-over parks this week",   target: 3,     reward: 150, scope: "week",
      desc3d: "Park 3 times at a rest area's 🅿️ Parking Challenge this week" },
    { id: "uncles3",     icon: "👨", title: "Family Reunion",      desc: "Greet 3 uncles this week",               target: 3,     reward: 175, scope: "week" },
    { id: "missiles8",   icon: "🚀", title: "Demolition Diva",     desc: "Destroy 8 cars with missiles this week", target: 8,     reward: 150, scope: "week" },
    { id: "honks10",     icon: "📣", title: "Make Some Noise",     desc: "Scare 10 cars with your horn this week",           target: 10,    reward: 100, scope: "week" },
    { id: "heshy2",      icon: "🏊", title: "Pool Patrol",         desc: "Find Heshy 2 times this week",           target: 2,     reward: 125, scope: "week" },
    { id: "tolls4",      icon: "🎫", title: "Toll Collector",      desc: "Pass 4 toll booths this week",           target: 4,     reward: 100, scope: "week" },
    { id: "avigail3",    icon: "💜", title: "Frenemies",           desc: "Catch up with Avigail on the road 3 times",    target: 3,     reward: 125, scope: "week" },
    { id: "footDist",    icon: "🚶", title: "Stretch Those Legs",  desc: "Walk 3,000 on foot this week",           target: 3000,  reward: 125, scope: "week", unit: "dist",
      desc3d: `Walk ${distStr(3000, false)} on foot this week` },
];
const DEF = Object.fromEntries(QUEST_POOL.map(q => [q.id, q]));
export const questDef = id => DEF[id] || null;

// ── the same deterministic weekly pick as the 2D game (mpHashStr + mpMulberry) ──
function hashStr(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h >>> 0;
}
export function mulberry(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/** 7-day buckets since the epoch (same as 2D). */
export const questWeek = () => Math.floor(Math.floor(now() / 86400000) / 7);
let activeCache = null, activeWk = -1;
export function questActiveIds() {
    const wk = questWeek();
    if (activeCache && activeWk === wk) return activeCache;
    const rng = mulberry(hashStr("luluQuestsWk" + wk));
    const pool = QUEST_POOL.map(q => q.id), ids = [];
    for (let p = 0; p < 3 && pool.length; p++) ids.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    activeCache = ids; activeWk = wk;
    return ids;
}
export const questIsActive = id => questActiveIds().includes(id);

// ── lifetime score (cached from the shared save; refreshed on every write) ──
let lifeCache = null;
const lifeOf = s => (s.lifetimeScore || 0) || ((s.highScore || 0) > 0 ? s.highScore : 0);
on("shared:changed", s => { if (s) lifeCache = lifeOf(s); });
export function lifetimeScore() { if (lifeCache == null) lifeCache = lifeOf(shared.get()); return lifeCache; }
export const questsUnlocked = () => lifetimeScore() >= QUEST_UNLOCK;
/** Re-read the shared save (a 2D tab may have played meanwhile) — after writing ours. */
export function refreshFromSave() {
    if (qTimer || qDirty) persistQuests();
    lifeCache = lifeOf(shared.get());
    QS = null;
}

// ── the live weekly state, auto-rolled-over (cached; written back batched) ──
let QS = null, qTimer = 0, qDirty = false;
function normQ(q, wk) {
    if (!q || typeof q !== "object" || q.week !== wk) q = { week: wk, prog: {}, best: {}, claimed: {}, notified: {} };
    for (const k of ["prog", "best", "claimed", "notified"]) if (!q[k] || typeof q[k] !== "object") q[k] = {};
    return q;
}
export function questState() {
    const wk = questWeek();
    if (!QS || QS.week !== wk) {
        const s = shared.get();
        const fresh = !s.quests || s.quests.week !== wk;
        QS = normQ(s.quests ? structuredClone(s.quests) : null, wk);
        if (fresh && questsUnlocked()) persistSoon(0);   // a weekly rollover persists (like the 2D menu)
    }
    return QS;
}
function persistSoon(ms = 900) {
    if (qTimer) return;
    qTimer = setTimeout(persistQuests, ms);
}
/** Merge our quest progress into the shared save (max / OR, so a 2D tab never loses progress). */
export function persistQuests() {
    clearTimeout(qTimer); qTimer = 0; qDirty = false;
    const mine = QS;
    if (!mine) return;
    if (mine.week !== questWeek()) { QS = null; return; }
    shared.update(s => {
        const q = normQ(s.quests, mine.week);
        for (const k of ["prog", "best"]) for (const id in mine[k]) q[k][id] = Math.max(q[k][id] || 0, mine[k][id] || 0);
        for (const k of ["claimed", "notified"]) for (const id in mine[k]) if (mine[k][id]) q[k][id] = true;
        s.quests = q;
        QS = structuredClone(q);
    });
}

export function questValue(id) {
    const def = questDef(id);
    if (!def) return 0;
    const q = questState();
    return def.scope === "run" ? (q.best[id] || 0) : (q.prog[id] || 0);
}
export const questComplete = id => { const d = questDef(id); return !!d && questValue(id) >= d.target; };
export const questClaimed = id => !!questState().claimed[id];
export function questAnyClaimable() {
    if (!questsUnlocked()) return false;
    return questActiveIds().some(id => questComplete(id) && !questClaimed(id));
}
/** "Xd Yh" until the next weekly reset. */
export function questCountdown() {
    const ms = Math.max(0, (questWeek() + 1) * 7 * 86400000 - now());
    if (ms < 3600000) return `${Math.max(1, Math.ceil(ms / 60000))}m`;
    return `${Math.floor(ms / 86400000)}d ${Math.floor((ms % 86400000) / 3600000)}h`;
}

// Completion celebration — once per quest per week (the notified flag).
function fireComplete(id) {
    const q = questState();
    if (q.notified[id]) return;
    q.notified[id] = true;
    note("📜 QUEST COMPLETE — collect it in the Scrapbook!", "gold");
    chime([659, 880, 1175], 0.11, 0.22);
    emit("quest:complete", { id, def: questDef(id) });
    persistSoon(0);
}

/** WEEK-scope progress + the scrapbook's lifetime counter (ticks even while quests are locked). */
export function questAdd(id, n = 1) {
    if (!id || !(n > 0)) return;
    shared.stat(id, n);
    if (!questIsActive(id) || !questsUnlocked()) return;
    const def = questDef(id);
    if (!def || def.scope !== "week") return;
    const q = questState();
    if (q.claimed[id]) return;
    const before = q.prog[id] || 0;
    if (before >= def.target) return;
    q.prog[id] = before + n;
    if (q.prog[id] >= def.target) fireComplete(id);
    persistSoon();
}
/** RUN-scope best + the scrapbook's all-time best. */
export function questBest(id, v) {
    if (!id || !(v > 0)) return;
    shared.best(id, v);
    if (!questIsActive(id) || !questsUnlocked()) return;
    const def = questDef(id);
    if (!def || def.scope !== "run") return;
    const q = questState();
    const before = q.best[id] || 0;
    if (v <= before) return;
    q.best[id] = v;
    qDirty = true;
    if (v >= def.target && before < def.target) fireComplete(id);
}

/** Claim a finished quest: coins into the shared wallet, marked claimed (one atomic write). */
export function claimQuest(id) {
    const def = questDef(id);
    if (!def || !questsUnlocked() || !questComplete(id) || questClaimed(id)) return false;
    persistQuests();
    flushShared();
    let ok = false;
    const wk = questWeek();
    shared.update(s => {
        const q = normQ(s.quests, wk);
        if (q.claimed[id]) return;
        q.claimed[id] = true;
        s.quests = q;
        s.totalCoins = Math.max(0, s.totalCoins || 0) + def.reward;
        ok = true;
        QS = structuredClone(q);
    });
    if (ok) { emit("wallet", { delta: def.reward }); emit("quest:claim", { id, reward: def.reward }); }
    return ok;
}

// ══ feeding the stats from the game ════════════════════════════════════════
// Every feature reports lifetime things with emit("stat", { id, n }) using the
// 2D ids (escapes2, parks3, uncles3, missiles8, tolls4, heshy2, avigail3,
// footDist, imaCalls, imaDeclines, weddings, salon, dismissed…). Pass
// { id, best: v } for an all-time best instead of a counter. footDist is in
// METRES walked (we convert to 2D units) unless the payload says { px: true }.
let footAcc = 0;
on("stat", e => {
    if (!e || !e.id) return;
    if (e.best != null) { questBest(e.id, +e.best || 0); return; }
    let n = e.n == null ? 1 : +e.n;
    if (!(n > 0)) return;
    if (e.id === "footDist" && !e.px) {
        footAcc += n * PX_PER_M;
        n = Math.floor(footAcc);
        footAcc -= n;
        if (n < 1) return;
    }
    questAdd(e.id, n);
});

// ── core events → the 2D ids ──────────────────────────────────────────────
on("closeCall", e => { if (e && e.combo) questBest("chain6", e.combo); });   // 😤 Daredevil (nearChain)
on("boost", () => questAdd("boosts3d", 1));
on("speedTrap", e => { if (e && !e.ticketed && e.mph > 5) questAdd("legalTraps3d", 1); });
on("heart", e => questAdd("hearts3d", (e && e.n) || 1));

// 📣 honk-scares arrive as emit("stat", {id: "honks10"}) (above): garage's honkScare counts the cars
// it scares, roadevents' checkHonkMoves counts the car core traffic moves over for the honk.

// ── run end: bank lifetime score (unlock progress) + the run-scope quests ──
on("run:end", ({ score = 0, G = ctx.G } = {}) => {
    questBest("runCoins250", G.coins || 0);
    questBest("dist25k", Math.floor(Math.max(0, G.distance || 0) * PX_PER_M));
    const wasLocked = !questsUnlocked();
    shared.update(s => { s.lifetimeScore = lifeOf(s) + Math.max(0, Math.floor(score)); });
    if (questsUnlocked()) persistQuests();
    if (wasLocked && questsUnlocked()) {
        note("📜 WEEKLY QUESTS UNLOCKED! Find 📜 Quests in the pause menu.", "gold");
        chime([523, 659, 784, 1047], 0.12, 0.2);
    }
    emit("meta:banked", { score });
});

// a knock-out banks the score so far (core's bankScore — the run goes on, the score starts over): lifetime score too
on("score:bank", ({ score = 0 } = {}) => {
    if (!(score > 0)) return;
    const wasLocked = !questsUnlocked();
    shared.update(s => { s.lifetimeScore = lifeOf(s) + Math.floor(score); });
    if (wasLocked && questsUnlocked()) { note("📜 WEEKLY QUESTS UNLOCKED! Find 📜 Quests in the pause menu.", "gold"); chime([523, 659, 784, 1047], 0.12, 0.2); }
});

// ── daily streak: the FIRST run of each day pays 25 × streak (capped ×7) ──
let streakEl = null, streakUntil = 0;
/** Our HUD stack on touch screens (core's centre slot sits under the touch speed pill / trip bar there). */
export function metaHudBox() {
    let box = document.getElementById("metaTutBox");
    if (!box) { box = document.createElement("div"); box.id = "metaTutBox"; document.getElementById("hud").appendChild(box); }
    return box;
}
export function showStreak(streak, pay) {
    // (touch: in the HUD's own corner — under the hearts + coins it adds to, and under the goal line when that's there;
    //  it sat mid-picture on top of her car / the street sign as she pulled out: lookpass6 item 10. dockStreak below)
    const tl = input.device === "touch" && streakBox();
    const slot = tl || (input.device === "touch" ? metaHudBox() : H.hudSlot("center"));
    if (streakEl) streakEl.remove();
    streakEl = document.createElement("div");
    streakEl.className = "meta-streak" + (tl ? " in-tl" : "");
    // (ci/cardui2: shown — a flame on a disc, the day big, this week's days as pips, the pay a coin chip; the words stay hidden)
    const wk = ((streak - 1) % 7) + 1;
    streakEl.innerHTML = `<span class="ms-fl">${icon("flame")}</span><span class="ms-tx"><b><span class="ic-vh">🔥 </span>Day ${streak}<span class="ic-vh"> streak!</span>`
        + `<span class="ms-pay"><span class="ic-vh"> +${pay} </span>${icon("coin")}+${pay}</span></b><span class="ms-pips" aria-hidden="true">`
        + Array.from({ length: 7 }, (_, i) => `<i class="${i < wk ? "on" : ""}${i === wk - 1 ? " now" : ""}"></i>`).join("") + `</span>`
        + `<small class="ic-vh">${streak >= 2 ? "come back tomorrow for more!" : "play again tomorrow to grow it!"}</small></span>`;
    slot.prepend(streakEl);
    if (tl) dockStreak();
    streakUntil = ctx.time + 6.5;   // game time: covers the 3-2-1 and the first seconds of driving
}
// (a run that starts at home ON FOOT: the card waits for the drive — the first seconds at the porch already have Ima's
//  line + the walk hint, and the card sat on top of Ima's speech bubble; ci/sweep-phone. The coins are hers at once.)
let streakPending = null;
/** Touch: the streak chip's own little box in the HUD corner (fixed; placed by dockStreak). */
function streakBox() {
    let b = document.getElementById("metaStreakBox");
    if (!b) { b = document.createElement("div"); b.id = "metaStreakBox"; document.getElementById("hud").appendChild(b); }
    return b;
}
/** Put the touch chip under the hearts + coins (and under the goal line if it reaches over that corner) — a few rect
 *  reads, only while the chip is up. */
export function dockStreak() {
    const b = document.getElementById("metaStreakBox"), tl = document.querySelector("#hud .hud-tl");
    if (!b || !tl || !streakEl || !b.contains(streakEl)) return;
    let top = 0, left = Infinity;
    for (const p of tl.querySelectorAll(".pill")) { if (p.offsetParent === null) continue; const r = p.getBoundingClientRect(); if (r.width) { top = Math.max(top, r.bottom); left = Math.min(left, r.left); } }
    if (!Number.isFinite(left)) left = 12;
    const w = streakEl.getBoundingClientRect().width || 160;
    for (const sel of ["#objLine:not(.empty)", "#hud .hud-top", "#ptBoard"]) {        // (#ptBoard: a party's own board — the chip sat on its title and first name)
        const o = document.querySelector(sel); if (!o || o.offsetParent === null) continue;
        const r = o.getBoundingClientRect();
        if (r.width && r.height && r.left < left + w && r.right > left && r.top < top + 60) top = Math.max(top, r.bottom);
    }
    b.style.left = Math.round(left) + "px";
    b.style.top = Math.round(top + 6) + "px";
}
const driveNow = () => !!(ctx.states[ctx.state] || {}).driving && !(ctx.foot && ctx.foot.active);
hook("hud", () => {
    if (streakPending && driveNow()) { const [s, p] = streakPending; streakPending = null; showStreak(s, p); }
    if (streakEl && ctx.time < streakUntil) dockStreak();
    if (!streakEl || ctx.time < streakUntil) return;
    const el = streakEl;
    streakEl = null;
    el.classList.add("out");
    setTimeout(() => el.remove(), 500);
});
on("state", ({ to }) => { if (streakEl && !(ctx.states[to] || {}).hud) { streakEl.remove(); streakEl = null; } if (to === "title") streakPending = null; });
/** Her own day (it turns at HER midnight: by the world's clock it turned at 7 in the evening in New York, and whoever played one
 *  day before supper and the next one after it lost the streak without missing a day). */
export function dayNum(ms = now(), tz = new Date(ms).getTimezoneOffset()) { return Math.floor((ms - tz * 60000) / 86400000); }
/** The streak on `day` after a save that says { dayNum, streak } → the new streak | 0 (that day has been counted; also a save written
 *  by the world's clock, which was a day ahead in the evening, or a flight west). */
export const streakOn = (s, day) => (s.dayNum === day || s.dayNum === day + 1 ? 0 : s.dayNum === day - 1 ? (s.streak || 0) + 1 : 1);
on("run:start", () => {
    if (!ctx.enabled("meta")) return;   // a surprise payout: off in scripted test runs
    const day = dayNum();
    if (!streakOn(shared.get(), day)) return;
    let streak = 0, pay = 0;
    shared.update(s => {
        const n = streakOn(s, day);
        if (!n) return;
        s.streak = n;
        s.dayNum = day;
        streak = s.streak;
        pay = 25 * Math.min(streak, 7);
    });
    if (!pay) return;
    wallet.add(pay);
    streakPending = [streak, pay];          // (shown on the next HUD frame — or, on foot at home, once she drives)
    tone(784, 0.1, "triangle", 0.16, 0.3); tone(1046, 0.14, "triangle", 0.16, 0.42);
    emit("streak", { streak, pay });
});

export { fmt };
