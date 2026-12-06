// features/native/ota.js — updates of the web game inside the iOS app, from the server ("over the air").
//
// The app carries a copy of the game (www/, the BUNDLED copy — it always works, offline, on first launch).
// This file keeps it in step with the website without an App Store release:
//
//   1. a while after the game is up it reads the STABLE channel's manifest (published by
//      .github/workflows/app-updates.yml for a commit whose "Smoke test" was green): the commit, the lowest app
//      version it needs (`minNative`), the brakes (`paused` / `revert`) and every file's SHA-256 + size;
//   2. if it's new, compatible and small enough, it asks the updater plugin (@capgo/capacitor-updater, fully
//      self-hosted: no Capgo account or server — capacitor.config.json blanks every URL it would call) to
//      download it. The plugin fetches ONLY files whose fingerprint the phone doesn't have yet (the bundled
//      copy's files and earlier downloads are reused), checks every file's SHA-256 natively, keeps finished
//      files so an interrupted download resumes, and accepts HTTPS only;
//   3. the new copy is switched in on Play, before starting the run — never under a running
//      game — or at the NEXT LAUNCH while the loading screen is still up, when it had finished downloading earlier
//      (launch() below) — and calls notifyAppReady() once it reaches its first screen. If it never does, the plugin's
//      native timer (appReadyTimeout, 40 s) throws it away and goes back to the last good copy; this file then
//      remembers that version as bad and never tries it again.
//
// The save is untouched: every copy is served from the same origin (capacitor://localhost) — only the folder
// behind it changes — so localStorage (luluSaveV2, lulu3dSave …) is the same storage before and after.
// On the web (lulu.boats) nothing here runs. IOS_BUILD.md › "Updates from the server" has the whole story.
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { isNative, plugin, call } from "./cap.js";

export const OTA = {
    manifestUrl: "https://raw.githubusercontent.com/yehudab10/lulu-game/ota/stable.json",
    // files may only come from these (every one is SHA-256 checked anyway)
    bases: ["https://raw.githubusercontent.com/yehudab10/lulu-game/", "https://lulu.boats/"],
    firstCheckMs: 1000,       // after the game is up (not during the loading screen)
    everyMs: 30 * 60000,       // then at most this often while the app is open
    anyNetMB: 30,              // download up to this much on any connection
    maxMB: 150,                // more than anyNetMB waits for Wi-Fi; more than this never comes over the air
    fetchMs: 20000,
    soloAfterMs: 10000,        // ▶ PLAY's update box: nothing moved for this long (a slow check, a stalled download) → "Play solo" is offered
    switchMs: 15000,           // …and a switch that never reloads the page stops being the only thing on screen
};
const KEY = "luluOtaV1";
const P = new URLSearchParams(location.search);

// ── test hooks (never in the app: the app's page has no ?test) ──────────────────────────────────────────────
if (ctx.TEST) {
    if (P.get("otaManifest")) OTA.manifestUrl = new URL(P.get("otaManifest"), location.href).href;
    OTA.bases.push(location.origin + "/");
    OTA.firstCheckMs = +(P.get("otaFirst") || 600000);    // a test runs a check by hand unless it asks
    if (P.get("otaSolo")) OTA.soloAfterMs = +P.get("otaSolo");
    if (P.get("otaSwitch")) OTA.switchMs = +P.get("otaSwitch");
}

// ── local state (its own key, next to the save — never inside it) ───────────────────────────────────────────
const S = load();
function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    return Object.assign({ pending: null, trying: null, bad: [], fails: {}, have: "", haveBuild: "", builtin: "", builtinAt: "", revert: false, storeNote: "", good: "", log: [] }, s || {});
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* full storage: try again next time */ } }
function note(msg) {
    S.log.push(new Date().toISOString().slice(0, 19) + " " + msg);
    if (S.log.length > 30) S.log.splice(0, S.log.length - 30);
    save();
}

const short = h => String(h || "").slice(0, 12);
const haveSet = () => new Set(S.have ? S.have.split(",") : []);
function addHave(files) {
    const h = haveSet();
    for (const k in files) h.add(short(files[k][0]));
    S.have = [...h].slice(-4000).join(",");
}
/** -1 / 0 / 1, numeric dotted versions ("2.0.0" < "2.1"). */
export function cmpVersion(a, b) {
    const x = String(a || "0").split(/[.-]/).map(n => parseInt(n, 10) || 0), y = String(b || "0").split(/[.-]/).map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; }
    return 0;
}

/** Is this a manifest we trust the shape of? (the plugin checks every file's hash; this checks the rest) */
export function validManifest(m) {
    if (!m || m.schema !== 1 || typeof m.version !== "string" || !/^[\w.-]{1,64}$/.test(m.version)) return false;
    if (m.revert || m.paused) return true;                     // a brake needs no file list
    if (typeof m.base !== "string" || !OTA.bases.some(b => m.base.startsWith(b))) return false;
    if (!/^https:\/\//.test(m.base) && !ctx.TEST) return false;
    if (!m.files || typeof m.files !== "object") return false;
    const names = Object.keys(m.files);
    // the forwarder, the page the app opens first (capacitor.config.json › server.appStartPath) and the game's code
    const start = String(m.startPath || ["", "3d", "index.html"].join("/")).replace(/^\//, "");
    if (!names.includes("index.html") || !names.includes(start) || !names.some(n => n.startsWith("3d/js/"))) return false;
    return names.every(n => !n.startsWith("/") && !n.split("/").includes("..") && Array.isArray(m.files[n]) && /^[0-9a-f]{64}$/.test(m.files[n][0]) && m.files[n][1] >= 0);
}

const U = () => plugin("CapacitorUpdater");
let cur = { id: "builtin", version: "", status: "" };   // the copy running right now
let readySent = false, flight = null, lastCheck = 0, info = null;
const dbg = { checks: 0, last: "", get state() { return S; }, get current() { return cur; } };

async function fetchJSON(url) {
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    const t = setTimeout(() => ac && ac.abort(), OTA.fetchMs);
    try {
        const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store", signal: ac && ac.signal });
        if (!r.ok) throw new Error("HTTP " + r.status);
        return await r.json();
    } finally { clearTimeout(t); }
}

// ── launch: the outcome of the last switch, the brakes, then switch in a downloaded copy ────────────────────
async function launch() {
    const u = U();
    const c = await call(u, "current");
    if (c && c.bundle) cur = { id: c.bundle.id || "builtin", version: c.bundle.version || "", status: c.bundle.status || "" };
    info = (await call(plugin("App"), "getInfo")) || {};

    // the bundled copy describes itself (its commit + every file's hash): what this phone already has
    if (cur.id === "builtin" && S.haveBuild !== String(info.build || "?")) {
        try {
            const own = await fetchJSON(new URL("../ota-build.json", location.href).href);
            S.have = ""; addHave(own.files || {});
            S.builtin = own.commit || "";
            S.builtinAt = own.committed || "";
            S.haveBuild = String(info.build || "?");
            S.bad = []; S.fails = {}; S.storeNote = "";   // a new app build: start clean
            save();
        } catch (e) { /* an old bundle without the list: estimate from nothing */ }
    }

    if (S.trying) {
        if (cur.id === S.trying.id) { /* we ARE the new copy: ready() below confirms it */ }
        else {
            note(`rolled back: ${S.trying.version} never reached the title`);
            if (!S.bad.includes(S.trying.version)) S.bad.push(S.trying.version);
            S.trying = null; save();
        }
    }
    if (readySent) return;                                   // the game is already up: never switch under it

    if (S.revert && cur.id !== "builtin") {
        note("revert: back to the bundled copy");
        S.pending = null; save();
        await call(u, "reset", { toLastSuccessful: false });  // reloads into the bundled copy
        return;
    }
    // Pending copies are revalidated on Play, including the pause/revert switches — and at launch: launchSwitch() below.
}

// A copy that finished downloading EARLIER (behind a game, or she never pressed ▶ PLAY): switch it in at launch, while
// the loading screen is still up, so the title she lands on — its ✨ What's new, its menus — is already the new one
// (the owner, 2026-12-06: the list "shows up the next app open"). Revalidated first, like ▶ PLAY does: the stable
// channel must still name this exact version (not paused, not reverted, not superseded, not needing a newer app).
// THE DEADLINE IS THE TITLE, not a clock: an answer that comes after the game is up changes nothing here (▶ PLAY
// handles it as before) — never a switch under the title. It runs BESIDE launch (never holds up notifyAppReady).
let early = null;      // the channel's answer, asked for FIRST THING at launch (below) — ahead of everything the game loads
async function launchSwitch() {
    if (readySent || !S.pending || S.trying || cur.id === S.pending.id || S.bad.includes(S.pending.version)) return;
    const want = S.pending.version;
    const m = await (early || fetchJSON(OTA.manifestUrl).catch(() => null));
    const why = readySent ? "the game was already up" : !m || !validManifest(m) ? "no answer from the channel" : m.revert || m.paused ? "the channel is braked"
        : !S.pending || S.pending.version !== want || m.version !== want ? "the channel moved on" : cmpVersion((info && info.version) || "0", m.minNative) < 0 ? "needs a newer app" : "";
    if (why) { note(`launch: ${want} waits for Play (${why})`); return; }
    note(`launch: ${want} was ready`);
    await installPending(false, () => !readySent);
}

async function installPending(play = true, still = null) {
    const u = U();
    if (S.pending && !S.trying && cur.id !== S.pending.id) {
        const p = S.pending;
        const list = await call(u, "list");
        if (still && !still()) { note(`launch: ${p.version} waits for Play (the game came up first)`); return; }
        const b = list && (list.bundles || []).find(x => x.id === p.id);
        if (!b || b.status === "error" || S.bad.includes(p.version)) { note(`dropped pending ${p.version}`); S.pending = null; save(); return; }
        S.trying = { id: p.id, version: p.version, at: Date.now(), play };      // play: go straight on into the game once the new copy is up (▶ PLAY asked); false = the launch switch, onto the title
        S.pending = null;
        note(`switching to ${p.version}`);
        try { await u.set({ id: p.id }); return true; }                    // the page reloads into the new copy
        catch (e) { note(`switch failed: ${e && e.message}`); S.bad.push(p.version); S.trying = null; save(); }
    }
}

/** The game is up (its first real screen): tell the plugin this copy works. */
function ready() {
    if (readySent) return;
    readySent = true;
    const u = U();
    if (!u) return;
    confirmed = launched.then(() => u.notifyAppReady()).then(() => {
        const resume = S.trying?.play && cur.id === S.trying.id && Date.now() - S.trying.at < 120000;
        if (S.trying && cur.id === S.trying.id) { note(`running ${S.trying.version}`); S.good = S.trying.version; S.trying = null; save(); }
        if (resume && ctx.state === "title") setTimeout(() => {
            if (ctx.state === "title" && !panel) ctx.resumeUpdatedPlay?.();
        }, 0);
        return true;
    }).catch(() => false);
    setTimeout(() => check(), OTA.firstCheckMs);
}

// ── the check: read the stable manifest, decide, download in the background ────────────────────────────────
async function check(force) {
    const u = U();
    await launched;
    if (!u) return dbg.last;
    if (flight) return flight;
    if (!force && Date.now() - lastCheck < OTA.everyMs - 1000) return dbg.last;
    lastCheck = Date.now(); dbg.checks++;
    updateView("Checking for updates…");
    flight = decide(u).catch(e => "error: " + (e && e.message || e))
        .then(result => dbg.last = result).finally(() => { flight = null; });
    return flight;
}

/** A newer copy is on its way (downloading, or ready): the title's ✨ What's new learns its notes now, before the
 *  switch (features/whatsnew › incoming) — so the list this copy shows isn't one app-open behind. */
function tellNotes(m) { try { ctx.whatsnew?.incoming?.(m.notes); } catch (e) { /* the list stays as this copy knows it */ } }

async function decide(u) {
    let m;
    try { m = await fetchJSON(OTA.manifestUrl); } catch (e) { return "offline"; }
    if (!validManifest(m)) { note("ignored a manifest that doesn't look right"); return "invalid"; }
    if (m.minNative && S.minNative !== m.minNative) { S.minNative = m.minNative; save(); }

    if (m.revert) {
        S.pending = null;
        if (cur.id !== "builtin" && !S.revert) { S.revert = true; note("server says revert (next launch)"); }
        save(); return "revert";
    }
    if (S.revert) { S.revert = false; save(); }
    if (m.paused) { if (S.pending) { note("paused: dropped the pending copy"); S.pending = null; save(); } return "paused"; }

    if (m.version === cur.version || (cur.id === "builtin" && m.commit && S.builtin && m.commit === S.builtin)) return "up to date";

    // an app built from a NEWER commit than stable keeps its own copy (unless the server pinned this one on purpose)
    if (cur.id === "builtin" && !m.hold && S.builtinAt && m.committed && Date.parse(m.committed) < Date.parse(S.builtinAt)) return "bundled copy is newer";
    if (S.bad.includes(m.version)) return "known bad";
    if (cmpVersion((info && info.version) || "0", m.minNative) < 0) {
        // the web game moved on to native code this app doesn't have: keep the last compatible copy; say so once
        const k = m.minNative + "@" + ((info && info.version) || "?");
        if (S.storeNote !== k) {
            S.storeNote = k; save();
            H.toast("📱 A new version of the app is in the App Store", "", { prio: 2, key: "ota-store" });
        }
        return "needs a newer app";
    }

    if (S.pending && S.pending.version === m.version) {
        tellNotes(m);
        updateView("Update ready", m, 100);
        return "already downloaded";
    }
    const have = haveSet();
    let bytes = 0;
    for (const k in m.files) if (!have.has(short(m.files[k][0]))) bytes += m.files[k][1];
    const mb = bytes / 1048576;
    if (mb > OTA.maxMB) { note(`${m.version}: ${mb.toFixed(0)} MB is too big to download — wait for the App Store`); return "too big"; }
    if (mb > OTA.anyNetMB) {
        const net = await call(plugin("Network"), "getStatus");
        if (!net || net.connectionType !== "wifi") return "waiting for Wi-Fi";
    }

    const manifest = Object.keys(m.files).map(f => ({
        file_name: f, file_hash: m.files[f][0],
        download_url: m.base + f.split("/").map(encodeURIComponent).join("/"),
    }));
    tellNotes(m);
    note(`downloading ${m.version} (~${mb.toFixed(1)} MB new)`);
    let b;
    updateView("Downloading update…", m);
    let listener;
    try {
        listener = await u.addListener("download", event => {
            if (event.bundle?.version === m.version && Number.isFinite(event.percent))
                updateView("Downloading update…", m, Math.min(100, Math.max(0, event.percent)));
        });
    } catch (_) { /* older plugins show an indeterminate bar */ }
    try { b = await u.download({ url: m.base + "index.html", version: m.version, manifest }); }
    catch (e) {
        const n = S.fails[m.version] = (S.fails[m.version] || 0) + 1;
        note(`download of ${m.version} failed (${n}): ${String(e && e.message || e).slice(0, 120)}`);
        // A dropped connection is retryable. Only failed boots blacklist a version.
        save(); return "download failed";
    }
    finally { if (listener) call(listener, "remove"); }
    if (!b || !b.id) { note("download returned nothing"); return "download failed"; }
    if (S.pending && S.pending.id !== b.id) await call(u, "delete", { id: S.pending.id });   // a newer one replaces it
    S.pending = { id: b.id, version: m.version, commit: m.commit || "" };
    addHave(m.files);
    note(`ready for Play: ${m.version}`);
    save();
    return "downloaded";
}

// ── wiring ──────────────────────────────────────────────────────────────────────────────────────────────────
let launched = Promise.resolve(), confirmed, panel, view, solo = false;
function updateView(label, manifest, percent) {
    view = { label, manifest, percent };
    if (!panel) return;
    panel.label.textContent = label + (percent == null ? "" : " " + Math.round(percent) + "%");
    if (percent == null) panel.bar.removeAttribute("value"); else panel.bar.value = percent;
    if (panel.moved) panel.moved();                            // (something moved: the "nothing is happening" clock starts again)
    if (panel.manifest === manifest) return;
    panel.manifest = manifest;
    panel.notes.replaceChildren();
    if (!manifest) return;
    const heading = document.createElement("h3");
    heading.textContent = "What's new";
    panel.notes.append(heading);
    const entries = Array.isArray(manifest.notes) ? manifest.notes.slice(0, 4).filter(n => n && n.kind !== "secret" && typeof n.text === "string") : [];
    if (!entries.length) panel.notes.append("No patch notes for this update.");
    for (const item of entries) {
        const title = document.createElement("strong"), body = document.createElement("p");
        title.textContent = String(item.title || "").slice(0, 80);
        body.textContent = item.text.slice(0, 180);
        panel.notes.append(title, body);
    }
}

// Play owns the switch. A cancelled wait may finish downloading but cannot reload a run.
// The box is never a dead end: a check or a download that stops moving for OTA.soloAfterMs offers "Play solo" (the
// download carries on behind the game and is switched in at the next ▶ PLAY), and a controller / the keyboard answer it
// through the menu's own input (hud.js › setModal) instead of steering the title behind it.
const SOLO_HINT = "Play solo: just you, no other players, until the game is up to date.";
async function play(go) {
    if (!ota.active) return go();
    if (panel) return;
    const box = document.createElement("dialog");
    box.style.cssText = "margin:auto;width:min(86vw,440px);max-height:80vh;overflow:auto;box-sizing:border-box;border:3px solid #ffcf54;border-radius:22px;padding:20px;background:#20204a;color:white;font:16px/1.4 system-ui;touch-action:pan-y";
    box.setAttribute("aria-label", "Game update");
    box.innerHTML = '<style>dialog button:focus{outline:none}dialog button.focus{outline:3px solid #fff;outline-offset:2px}</style><strong role="status"></strong><progress aria-label="Update progress" max="100" style="display:block;width:100%;height:22px;accent-color:#ffcf54"></progress><small style="display:none;margin-top:6px;opacity:.85"></small><section style="max-height:40vh;overflow:auto;touch-action:pan-y"></section><footer></footer>';
    const label = box.querySelector("strong"), bar = box.querySelector("progress"), hint = box.querySelector("small"), notes = box.querySelector("section"), buttons = box.querySelector("footer");
    const ui = panel = { label, bar, notes };
    let stall = 0, waiting = true;
    const button = (name, fn) => {
        const b = document.createElement("button");
        b.style.cssText = "font:inherit;min-height:44px;border:0;border-radius:12px;padding:6px 14px;margin:8px 6px 0 0;background:#ffcf54;color:#20204a";
        b.textContent = name; b.onclick = fn; buttons.append(b);
        return b;
    };
    const close = () => {
        clearTimeout(stall);
        if (panel === ui) { panel = null; H.setModal(null); }
        if (box.open) box.close();
        box.remove();
    };
    const enter = offline => {
        close(); solo = offline;
        if (solo) ctx.mp?.disconnect(false);
        go();
    };
    const offerSolo = () => {
        if (panel !== ui || !waiting || buttons.childElementCount > 1) return;
        hint.textContent = "This is taking a while. " + SOLO_HINT; hint.style.display = "block";
        button("Play solo", () => enter(true));
    };
    // (every result that isn't "go in" or "switch now" — and a switch that never reloaded the page: say why, offer the ways on)
    const choices = result => {
        if (panel !== ui) return;
        waiting = false; clearTimeout(stall);
        bar.style.display = "none";
        label.textContent = ({
            "waiting for Wi-Fi": "Connect to Wi-Fi to download this update.",
            "needs a newer app": "Update the app in the App Store to play online.",
            "too big": "This update needs a newer App Store build.",
            "known bad": "This update couldn't start. Your previous game is safe.",
            offline: "Can't reach the update server."
        })[result] || "Couldn't finish the update.";
        hint.textContent = SOLO_HINT; hint.style.display = "block";
        buttons.replaceChildren();
        button("Retry", () => { close(); play(go); });
        button("Play solo", () => enter(true));
        button("Back", close);
    };
    ui.moved = () => { clearTimeout(stall); if (waiting) stall = setTimeout(offerSolo, OTA.soloAfterMs); };
    button("Back", close);
    box.oncancel = ev => { ev.preventDefault(); if (buttons.childElementCount) close(); };
    // (keys: the game's own input answers the box — H.setModal below — so a key never ALSO presses a focused button)
    for (const type of ["keydown", "keyup"]) box.addEventListener(type, ev => ev.preventDefault());
    document.body.append(box); box.showModal();
    try { document.activeElement?.blur?.(); } catch (_) { /* nothing was focused */ }
    H.setModal({
        list: () => [...buttons.children],
        back: () => { if (buttons.childElementCount) close(); },
        // a wait starts on nothing (a ✕ still held from ▶ PLAY can't press Back); the choices start on the way into the game
        pick: list => list.find(b => /solo/i.test(b.textContent)) || (waiting ? null : list[0]),
    });
    if (flight && view) updateView(view.label, view.manifest, view.percent);
    else updateView("Checking for updates…");
    let result;
    try {
        ready();
        if (await confirmed) result = await check(true);
        // A long background transfer may have been superseded or paused.
        while (result === "downloaded" && panel === ui) result = await check(true);
        if (panel !== ui) return;
        if (ctx.state !== "title") return close();
        if (["up to date", "bundled copy is newer", "paused"].includes(result) || (result === "revert" && cur.id === "builtin")) return enter(false);
        if (result === "downloaded" || result === "already downloaded" || result === "revert") {
            waiting = false; clearTimeout(stall);
            hint.style.display = "none";
            buttons.replaceChildren();
            updateView("Starting updated game…", view.manifest, 100);
            // (the page reloads into the other copy; if it somehow doesn't, this box must not be the last thing she sees)
            stall = setTimeout(() => choices("switch"), OTA.switchMs);
            if (result === "revert") { await U().reset({ toLastSuccessful: false }); return; }
            if (await installPending()) return;
        }
    } catch (_) { /* keep the installed copy playable */ }
    choices(result);
}
if (isNative() && U()) {
    // (a copy is waiting: ask the channel about it before anything else is fetched, so the answer beats the title)
    if (S.pending && !S.trying) early = fetchJSON(OTA.manifestUrl).catch(() => null);
    launched = launch().catch(e => note("launch: " + (e && e.message || e)));
    launched.then(() => launchSwitch()).catch(e => note("launch switch: " + (e && e.message || e)));
    on("state", e => { if (e && e.to && e.to !== "loading") ready(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && readySent) check(); });
}

/** ctx.native.ota — read-only status + a manual check (tests; ⚙️ could show it one day). */
export const ota = {
    play, get solo() { return solo; },
    get active() { return isNative() && !!U(); },
    /** For ⚙️ More: the app's version + build, which game copy runs, and whether the game now needs a newer app. */
    status() {
        const app = info && info.version ? `App ${info.version} (build ${info.build})` : "";
        const copy = cur.id === "builtin" ? "game: built into the app" : `game: ${cur.version} (downloaded)`;
        const needs = S.minNative && info && info.version && cmpVersion(info.version, S.minNative) < 0 ? S.minNative : "";
        return { app, copy, needs, last: dbg.last };
    },
    check: () => check(true),
    debug: dbg,
};
