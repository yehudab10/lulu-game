// Saves.
//
//  • `save3d` (localStorage "lulu3dSave") holds 3D-only progress and settings.
//    Each feature keeps its data in its own namespace: store("journey", {...}).
//  • The 2D game's save (localStorage "luluSaveV2") is SHARED for the things
//    that should carry across both versions: the coin wallet, owned/selected car
//    skins, items, horns/decorations, hair, Avigail friendship, lifetime stats…
//    Use shared.get() to read it and shared.update(fn) to change it. Every write
//    is a fresh read-modify-write, so a 2D tab open at the same time keeps its
//    other fields. The 2D game fills any missing keys with its defaults on load,
//    so writing a partial object is safe.
import { emit } from "./ctx.js";

// (🗼 storymode.html, Story Mode, is this same game with a saved game of its own: window.__luluSave names it, and nothing here can reach the regular one)
const NS = typeof window !== "undefined" && window.__luluSave ? ":" + window.__luluSave : "";
const KEY3D = "lulu3dSave" + NS;
const KEY2D = "luluSaveV2" + NS;

// (a phone that doesn't store — cookies blocked, a full storage: what couldn't be written is kept here and read back from here, until a
//  write goes through again. Coins she earned were gone a second later, and what she bought cost nothing.)
const last = {}, held = {};
function textOf(key) {
    if (held[key]) return last[key];
    try { return (last[key] = localStorage.getItem(key)); } catch (e) { return last[key] || null; }
}
function readJSON(key) {
    try {
        const raw = textOf(key);
        if (!raw) return null;
        let o; try { o = JSON.parse(raw); } catch (e) { localStorage.setItem(key + "_bad", raw); return null; }     // (unreadable: kept aside, never just written over)
        return o && typeof o === "object" && !Array.isArray(o) ? o : null;
    } catch (e) { return null; }
}
function writeJSON(key, obj) {
    last[key] = JSON.stringify(obj);
    try { localStorage.setItem(key, last[key]); held[key] = false; return true; } catch (e) { held[key] = true; return false; }
}

// ── 3D save ───────────────────────────────────────────────────────────────
export const save3d = Object.assign({
    best: 0, bestTime: 0, arrivals: 0, cam: 0, music: true, sound: true,
    settings: { quality: "auto", vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "auto", hud: 1, hudMode: "full", chatter: "normal" },
    f: {},            // per-feature namespaces (see store())
}, readJSON(KEY3D) || {});
save3d.settings = Object.assign({ quality: "auto", vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "auto", hud: 1, hudMode: "full", chatter: "normal" }, save3d.settings || {});
save3d.f = save3d.f || {};

// ── one tab owns the save ──
// save3d lives in this tab's memory and is written back whole: a second tab (or yesterday's, still open) would put its own old
// copy over what she did in this one. So the tab she opened last owns it; an older one writes nothing more, and app.js stops it with
// a card ("save:elsewhere"). The 2D save needs none of this: every write there reads it first.
const TAB = "lulu3dTab" + NS, ME = Math.random().toString(36).slice(2) + Date.now().toString(36);
export const tab = { mine: true };
let wake = null;          // loaded out of sight: what makes the save hers once she looks
function lose() { if (!tab.mine) return; tab.mine = false; flushShared(); emit("save:elsewhere"); }
/** Is the save still this tab's? (asked of the storage itself before every write: a sleeping tab hears of nothing) */
export function ownSave() {
    if (wake && !document.hidden) wake();       // (loaded out of sight, and nobody told us it came into view — an app's web view may not: never a tab that saves nothing)
    if (tab.mine) try { const o = localStorage.getItem(TAB); if (o && o !== ME) lose(); } catch (e) { /* no storage: nothing to lose */ }
    return tab.mine;
}
const takeSave = () => { try { localStorage.setItem(TAB, ME); } catch (e) { /* no storage */ } };
window.addEventListener("storage", e => { if (e.key === TAB && e.newValue && e.newValue !== ME) lose(); });
window.addEventListener("pageshow", e => { if (e.persisted) ownSave(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) ownSave(); });
// (opened behind another page, or loaded ahead by the browser: it's hers only once she looks at it — with what is saved by then)
if (document.hidden || document.prerendering) {
    const was = (() => { try { return localStorage.getItem(KEY3D); } catch (e) { return null; } })(); tab.mine = false;
    const seen = wake = () => { if (document.hidden || document.prerendering) return; wake = null; document.removeEventListener("visibilitychange", seen); document.removeEventListener("prerenderingchange", seen);
        let now = was; try { now = localStorage.getItem(KEY3D); } catch (e) { /* no storage */ }
        if (now !== was) location.reload(); else { tab.mine = true; takeSave(); } };
    document.addEventListener("visibilitychange", seen); document.addEventListener("prerenderingchange", seen);
} else takeSave();

let dirty = false;
export function saveNow() {
    if (!ownSave()) return;
    if (held[KEY2D]) writeJSON(KEY2D, readJSON(KEY2D) || {});
    dirty = false; const s = JSON.stringify(save3d);
    try { localStorage.setItem(KEY3D, s); } catch (e) { if (!saveNow.full) { saveNow.full = true; console.error("[save] the 3D save doesn't fit any more:", s.length, String(e && e.name)); } }
}
/** Coalesce frequent writes (called every frame is fine). */
export function saveSoon() { dirty = true; }
setInterval(() => { if (dirty) saveNow(); }, 1000);

/** What each namespace looks like when it's empty: every key's default as its feature first asked for it (features/estate puts a key back to it). */
export const blanks = {};
/** A feature's private save namespace, created with defaults on first use. */
export function store(id, defaults = {}) {
    const cur = save3d.f[id] || {}, b = blanks[id] || (blanks[id] = {});
    for (const k of Object.keys(defaults)) { if (!(k in b)) b[k] = structuredClone(defaults[k]); if (!(k in cur)) cur[k] = structuredClone(defaults[k]); }
    save3d.f[id] = cur;
    return cur;
}

// ── the shared 2D save ────────────────────────────────────────────────────
let seen = null, seenRaw = null;
export const shared = {
    /** A fresh copy of the 2D save (or {} if there is none yet). Don't hold on to it. */
    get() { return readJSON(KEY2D) || {}; },
    /** The same, only to LOOK at, for what is asked every frame: parsed again only when it was written since. Never change it, never keep it. */
    peek() {
        const raw = textOf(KEY2D);
        if (raw !== seenRaw || !seen) { seen = readJSON(KEY2D) || {}; seenRaw = raw; }
        return seen;
    },
    /** Read-modify-write: fn(save2d) mutates it; returns the written object. */
    update(fn) {
        const s = readJSON(KEY2D) || {};
        fn(s);
        if (typeof s.totalCoins === "number" && s.totalCoins < 0) s.totalCoins = 0;
        writeJSON(KEY2D, s);
        emit("shared:changed", s);
        return s;
    },
    /** Lifetime stat counter shared with the 2D scrapbook (save.stats[id] += n). */
    stat(id, n = 1) {
        pendingStats[id] = (pendingStats[id] || 0) + n;
        scheduleFlush();
    },
    /** All-time best shared with the 2D scrapbook (save.stats.best[id] = max). */
    best(id, v) {
        pendingBest[id] = Math.max(pendingBest[id] || 0, v);
        scheduleFlush();
    },
};

// ── the wallet (= the 2D game's totalCoins) ──────────────────────────────
let pendingCoins = 0;
const pendingStats = {};
const pendingBest = {};
let flushTimer = 0;
function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = setTimeout(flushShared, 800);
}
export function flushShared() {
    clearTimeout(flushTimer);
    flushTimer = 0;
    const statKeys = Object.keys(pendingStats), bestKeys = Object.keys(pendingBest);
    if (!pendingCoins && !statKeys.length && !bestKeys.length) return;
    const delta = pendingCoins;
    pendingCoins = 0;
    shared.update(s => {
        s.totalCoins = Math.max(0, (s.totalCoins || 0) + delta);
        if (statKeys.length || bestKeys.length) {
            s.stats = s.stats || {};
            for (const k of statKeys) { s.stats[k] = (s.stats[k] || 0) + pendingStats[k]; delete pendingStats[k]; }
            if (bestKeys.length) {
                s.stats.best = s.stats.best || {};
                for (const k of bestKeys) { s.stats.best[k] = Math.max(s.stats.best[k] || 0, pendingBest[k]); delete pendingBest[k]; }
            }
        }
    });
}

export const wallet = {
    /** Current balance (shared with the 2D game), including not-yet-written coins. */
    get coins() { return Math.max(0, (shared.get().totalCoins || 0) + pendingCoins); },
    /** Add (or remove, with a negative n) coins. Batched; flushed within a second. */
    add(n) {
        // (a NaN / Infinity from a bad sum would poison the shared save's totalCoins for good — both games)
        if (!n || !Number.isFinite(n)) return;
        pendingCoins += n;
        scheduleFlush();
        emit("wallet", { delta: n });
    },
    /** Spend if affordable. Returns true on success. Writes immediately. */
    spend(n) {
        // (a negative "price" would PAY her, a NaN one silently fails — only a real, non-negative amount spends)
        if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return false;
        if (n === 0) return true;
        flushShared();
        let ok = false;
        shared.update(s => {
            const have = s.totalCoins || 0;
            if (have >= n) { s.totalCoins = have - n; ok = true; }
        });
        if (ok) emit("wallet", { delta: -n });
        return ok;
    },
};

window.addEventListener("pagehide", () => { flushShared(); saveNow(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { flushShared(); saveNow(); } });
