// 🔄 A fresh tab on ▶ PLAY (the WEBSITE's version check — the iPhone app has its own: features/native/ota.js).
// The game goes live many times a day and everyone plays in one shared world, so a tab (or an installed PWA window)
// left open for hours must not play old code next to new tabs. When she presses ▶ PLAY, this quietly asks the site
// whether a newer version is live; if this tab is stale it reloads (query string + hash kept) and goes straight on
// into the game as if ▶ PLAY had been pressed. No box, no question.
//   • THE MARKER: GitHub Pages stamps every file of a deploy with the deploy's time (Last-Modified), so 3d/index.html's
//     Last-Modified changes on every push with no file to commit (a committed version file would clash on every merge
//     between agents). The tab's own is document.lastModified; the live one is a HEAD of 3d/index.html, no-store and
//     with a fresh query (past the CDN's copy; `sw=` = the service worker leaves it alone). A server that sends no
//     Last-Modified (the test server, `npm run serve`) → no marker → nothing runs. Pages' servers stamp ONE deploy up
//     to ~20 s apart (measured 2026-12-04: 20:07:29 on some, 20:07:50 on others) and deploys land ≥ ~40 s apart, so
//     only a live version ≥ 45 s newer counts (`skewMs`); a deploy missed that way is caught at the next one.
//   • NEVER IN THE WAY: a hard 1.5 s cap; offline, slow, an error, an odd answer → she just plays. A second press while
//     it asks → she plays at once. Never in the iOS app, never while ▶ PLAY is already waiting on the home street.
//   • NEVER A LOOP: one reload per live version per tab (sessionStorage); no storage → no reload (she just plays). After
//     the reload, still different (the CDN catching up) → she plays.
//   • THE RELOAD GETS NEW CODE: the page is revalidated on a reload; code files this tab fetched in the last 11 minutes
//     (still "fresh" in the browser's cache, max-age=600) are fetched again first (cache: "reload", ≤ 2 s). The service
//     worker is network first for code and only answers from its copy offline — and offline there is no reload.
//   • BACK ON THE TITLE after the tab was hidden ≥ 30 min: the same check; stale → a reload onto the title (never
//     mid-game, never with a text field focused).
// Test mode: on only with ?test&enable=fresh. `?fresh=off` turns it off for a player.
//   ctx.fresh.info() → { on, loaded, last, reloads } (tests)
import { ctx, on } from "../../core/ctx.js";

const QS = new URLSearchParams(location.search);
export const FRESH = { timeoutMs: 1500, skewMs: 45000, hiddenMs: 30 * 60000, warmMs: 2000, youngMs: 11 * 60000, autoMs: 120000 };
const KEY = "luluFreshV1";
// 3d/index.html (built from pieces: scripts/copy-web.js reads a literal path as a file the app bundle must have)
const PAGE = new URL("../../../" + "index" + ".html", import.meta.url).href;
const NATIVE = location.protocol === "capacitor:" || !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
if (ctx.TEST && QS.get("freshMs")) FRESH.timeoutMs = +QS.get("freshMs");
if (ctx.TEST && QS.get("freshHidden")) FRESH.hiddenMs = +QS.get("freshHidden");

/** This tab's version: its page's Last-Modified (ms), or null when the server sent none (the browser then says "now"). */
function loadedVersion() {
    const v = Date.parse(document.lastModified || "");
    if (!isFinite(v) || Math.abs(Date.now() - v) < 3000) return null;
    return v;
}
const LOADED = loadedVersion();
const F = { checking: 0, auto: false, last: "", reloads: 0, hiddenAt: 0, flag: readFlag() };

function readFlag() { try { return JSON.parse(sessionStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } }
function writeFlag(f) {
    try { sessionStorage.setItem(KEY, JSON.stringify(f)); return (JSON.parse(sessionStorage.getItem(KEY) || "null") || {}).tried === f.tried; }
    catch (e) { return false; }
}
// (just reloaded by ▶ PLAY: go straight on into the game once the title is up — one shot)
if (F.flag.play && Date.now() - (F.flag.at || 0) < FRESH.autoMs) { F.auto = true; F.reloads = F.flag.n || 1; writeFlag(Object.assign({}, F.flag, { play: 0 })); }

const active = () => !NATIVE && !ctx.native?.ota?.active && LOADED != null && QS.get("fresh") !== "off" && (!ctx.TEST || ctx.enabled("fresh"));

/** The live version (ms), or null for anything but a clear answer within the cap. */
async function liveVersion() {
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    let timer = 0;
    const cap = new Promise(r => { timer = setTimeout(() => r(null), FRESH.timeoutMs); });
    const ask = (async () => {
        try {
            const r = await fetch(PAGE + "?sw=fresh&t=" + Date.now().toString(36), { method: "HEAD", cache: "no-store", credentials: "same-origin", signal: ac && ac.signal });
            if (!r.ok) return null;
            const v = Date.parse(r.headers.get("last-modified") || "");
            return isFinite(v) && v < Date.now() + 864e5 ? v : null;
        } catch (e) { return null; }
    })();
    try { return await Promise.race([ask, cap]); }
    finally { clearTimeout(timer); try { if (ac) ac.abort(); } catch (e) { /* done */ } }
}
/** Clearly newer than this tab (past the servers' skew), and newer than any version this tab already reloaded for? */
const newer = live => live != null && live - LOADED >= FRESH.skewMs;
const stale = live => newer(live) && live > (F.flag.tried || 0);

/** Code this tab fetched in the last few minutes may still be "fresh" in the browser's cache: fetch it again first. */
async function warm() {
    let urls = [];
    try {
        const t = performance.now();
        urls = performance.getEntriesByType("resource").filter(e => t - e.startTime < FRESH.youngMs).map(e => e.name)
            .filter(u => { try { const x = new URL(u); return x.origin === location.origin && /\.(m?js|css|json|html)$/i.test(x.pathname); } catch (e) { return false; } });
    } catch (e) { return; }
    if (!urls.length) return;
    let timer = 0;
    await Promise.race([Promise.all([...new Set(urls)].map(u => fetch(u, { cache: "reload", credentials: "same-origin" }).catch(() => null))),
        new Promise(r => { timer = setTimeout(r, FRESH.warmMs); })]);
    clearTimeout(timer);
}
/** Reload into the live version (once per version per tab); false when it can't keep that promise (no storage). */
async function reload(live, play) {
    const f = { tried: Math.max(live, F.flag.tried || 0), play: play ? 1 : 0, at: Date.now(), n: F.reloads + 1 };
    if (!writeFlag(f)) return false;
    F.flag = f; F.last = "reload";
    await warm();
    location.reload();
    return true;
}

const inner = ctx.playGate;
/** ▶ PLAY (core/screens.js → ctx.playGate): ask first, then the home-street gate (features/onegame/playgate.js). */
function freshGate(start) {
    const pass = () => (inner ? inner(start) : start());
    if (F.auto) { F.auto = false; F.last = "auto"; return pass(); }
    if (F.checking) { F.checking = 0; F.last = "second press"; return pass(); }       // (a second press while asking: go now)
    if (!active() || ctx.state !== "title" || (ctx.playGateInfo && ctx.playGateInfo().waiting)) return pass();
    const my = F.checking = Date.now() + Math.random();
    liveVersion().then(async live => {
        if (F.checking !== my) return;                         // (pressed again meanwhile: already playing)
        F.checking = 0;
        if (ctx.state !== "title") { F.last = "left the title"; return; }
        if (stale(live) && await reload(live, true)) return;
        F.last = live == null ? "no answer" : newer(live) ? "still different" : "same";
        pass();
    });
}
ctx.playGate = freshGate;

// back on the title after a long time hidden: the same check, a reload onto the title
document.addEventListener("visibilitychange", () => {
    if (document.hidden) { F.hiddenAt = Date.now(); return; }
    const away = F.hiddenAt ? Date.now() - F.hiddenAt : 0;
    F.hiddenAt = 0;
    if (away < FRESH.hiddenMs || !active() || ctx.state !== "title" || F.checking) return;
    liveVersion().then(live => {
        const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        if (stale(live) && ctx.state === "title" && !document.hidden && !typing && !F.checking) reload(live, false);
    });
});

// just reloaded by ▶ PLAY: once the title is up, carry on into the game
on("title", () => {
    if (!F.auto) return;
    setTimeout(() => {
        if (F.auto && ctx.state === "title" && ctx.resumeUpdatedPlay) ctx.resumeUpdatedPlay();
        F.auto = false;
    }, 0);
});

ctx.fresh = { info: () => ({ on: active(), loaded: LOADED, last: F.last, reloads: F.reloads, checking: !!F.checking }) };
