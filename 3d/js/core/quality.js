// The graphics tiers — ⚙️ Settings → 🖼️ Graphics: AUTO / HIGH / MEDIUM / LOW (save3d.settings.quality).
//
//   LOW     no real shadows (soft blob shadows under the cars instead), chunks drawn to 65 % of the
//           fog distance (the fog comes in to match), far-LOD cars from 40 m, a third of the
//           particles, no headlight spot light, no wind sway, no post FX, pixel ratio 1.
//   MEDIUM  a 1024 shadow map over a tighter box, 85 % draw distance, LOD from 55 m, 60 % particles,
//           the headlight spot, wind sway; no post FX; pixel ratio ≤ 1.5.
//   HIGH    everything: a 2048 shadow map, full draw distance, LOD from 70 m, all the particles,
//           wind sway, the bloom on lights / neon / nitro; pixel ratio ≤ 2.
//   AUTO    picks a tier from the GPU (software renderers, integrated GPUs, phones, consoles / TVs)
//           and then watches the frame rate: the resolution slides between the tier's floor and
//           cap to hold 60 fps, and when the floor still can't, it steps down a tier (for this
//           session). A display capped at 30 fps (iOS Low Power Mode) is not mistaken for a slow GPU, nor a slow GPU for
//           a capped display: a steady 33 ms looks the same for both, so the chip is timed (chipTime). What a device held
//           is remembered on that device (HELD_KEY): the next start begins there instead of stuttering its way down again.
//
// ctx.gfx = { setting, tier, T (the tier's numbers), pixelRatio, gpu, reason, info() }. Features read
// ctx.gfx.tier (atmos particles, interiors' optional lights…) instead of the raw setting.
import { ctx, emit } from "./ctx.js";
import { save3d } from "./save.js";

export const TIERS = {
    low: { pr: 1, prMin: 0.6, shadows: false, shadowSize: 0, shadowBox: 0, draw: 0.65, lod: 40, particles: 0.3, spot: false, sway: false, post: false, blob: 0.55 },
    medium: { pr: 1.5, prMin: 0.7, shadows: true, shadowSize: 1024, shadowBox: 38, draw: 0.85, lod: 55, particles: 0.6, spot: true, sway: true, post: false, blob: 0.3 },
    high: { pr: 2, prMin: 0.8, shadows: true, shadowSize: 2048, shadowBox: 46, draw: 1, lod: 70, particles: 1, spot: true, sway: true, post: true, blob: 0.3 },
};
const ORDER = ["low", "medium", "high"];

const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
// (an iPad calls itself a Mac, and with a trackpad its first pointer is a fine one: no Mac has a touch screen)
const pad = typeof navigator !== "undefined" && navigator.maxTouchPoints > 1 && /iPad|Macintosh/.test(navigator.userAgent || "");
const phone = coarse && Math.min(screen.width || 9999, screen.height || 9999) <= 900;

export const gfx = {
    setting: "auto",
    tier: "high",
    T: TIERS.high,
    pixelRatio: 1,
    prCap: 1,
    gpu: "",
    reason: "",
    demoted: null,          // AUTO stepped down from this tier this session
    capped30: false,
    ask: false,             // AUTO wants the graphics chip timed (chipTime): is it slow, or is the display held at 30?
    still: 0,               // until when (performance.now) a feature is timing frames and needs the same pixels (features/artblock/device.js: seconds)
    bloom: false,           // HIGH's bloom is running (core/post.js; needs half-float render targets)
    info() { return { setting: this.setting, tier: this.tier, pixelRatio: +this.pixelRatio.toFixed(2), prCap: this.prCap, gpu: this.gpu, reason: this.reason, bloom: !!this.bloom, demoted: this.demoted, capped30: this.capped30, fps: +A.fps.toFixed(1) }; },
};
ctx.gfx = gfx;

/** The GPU's name (WEBGL_debug_renderer_info where the browser still gives it). */
export function gpuName(renderer) {
    try {
        const gl = renderer.getContext();
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || "";
    } catch (e) { return ""; }
}

/** AUTO's first guess: { tier, reason }. */
export function guessTier(gpu, platform = {}) {
    if (platform.console || platform.tv) return { tier: "low", reason: "console / TV" };
    // (?test runs in software WebGL on purpose: they keep the desktop's tier, so every feature test sees the whole game)
    if (ctx.TEST) gpu = "";
    if (/SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(gpu)) return { tier: "low", reason: "software renderer" };
    if (/Mali-[GT]?[1-7]\d\b|Adreno \(TM\) [1-5]\d\d|PowerVR|Intel\(R\) (HD|UHD) Graphics [1-5]\d\d\b|GMA/i.test(gpu)) return { tier: "low", reason: "older GPU" };
    if (coarse || pad) return { tier: "medium", reason: phone ? "phone" : "tablet / touch" };
    if (/Intel|Iris|UHD|HD Graphics|Mali|Adreno/i.test(gpu)) return { tier: "medium", reason: "integrated GPU" };
    return { tier: "high", reason: gpu ? "desktop GPU" : "desktop" };
}

/** Resolve the setting (+ AUTO's guess / demotion) into gfx.tier / gfx.T and the pixel-ratio range. */
// A graphics level forced for this page only (features/looktest: ?look=2&tier=low, the 🎨 panel) — never saved.
let forced = null, fresh = false;          // (fresh: AUTO has just stepped down)
export function forceTier(t) { forced = TIERS[t] ? t : null; }

export function resolveTier(renderer, platform) {
    const S = save3d.settings;
    gfx.setting = forced || S.quality || "auto";
    if (!gfx.gpu) gfx.gpu = gpuName(renderer);
    let tier;
    if (gfx.setting !== "auto" && TIERS[gfx.setting]) { tier = gfx.setting; gfx.reason = "chosen"; gfx.demoted = null; if (held && held.tier) { held = {}; try { localStorage.removeItem(HELD_KEY); } catch (e) { /* none */ } } }
    else {
        const g = guessTier(gfx.gpu, platform);
        tier = g.tier; gfx.reason = g.reason;
        if (!held) { held = readHeld(); if (held.tier && ORDER.indexOf(held.tier) < ORDER.indexOf(tier)) gfx.demoted = held.tier; }
        if (gfx.demoted && ORDER.indexOf(gfx.demoted) < ORDER.indexOf(tier)) { tier = gfx.demoted; gfx.reason += " · stepped down (frame rate)"; }
    }
    gfx.tier = tier;
    gfx.T = TIERS[tier];
    const dpr = window.devicePixelRatio || 1;
    // (the caps are main's old ones — MEDIUM ≤ 1.5 on a phone too: AUTO must never start a phone at more pixels than before)
    const cap = tier === "low" ? 1 : gfx.T.pr;
    gfx.prCap = Math.min(dpr, cap);
    if (fresh || gfx.setting !== "auto" || !gfx.pixelRatio || gfx.pixelRatio > gfx.prCap || gfx.pixelRatio < gfx.T.prMin) { const first = !gfx.pixelRatio; gfx.pixelRatio = gfx.prCap; if (gfx.setting === "auto" && first) A.play = startAt(tier); else if (fresh) A.play = 0; }
    fresh = false;
    return gfx;
}

// ── AUTO: hold 60 fps (resolution first, then the tier) ──────────────────
const HOLD = typeof location !== "undefined" && new URLSearchParams(location.search).get("onedraw") === "ab";      // (a comparison is running: the same pixels both ways)
const A = { t: 0, n: 0, sum: 0, near30: 0, slow: 0, fast: 0, low: 0, ceiling: 9, ceilT: 0, wait: 60, fps: 60, cool: 0, climbed: 0, play: 0, begun: false, title: false, cap30: false, from: 0, chip: [] };

// ── what this device held the last time (this browser only: her save goes from device to device) ──
const HELD_KEY = "lulu3dPicture", HELD_DAYS = 14, LEVEL_DAYS = 2;       // (a level lower is tried again after two days: a hot afternoon isn't for ever)
let held = null;           // { pr, shape, on (the level it held it on), tier (stepped down to), low (when), at }
const shape = () => { const a = [Math.round(window.innerWidth / 50), Math.round(window.innerHeight / 50)].sort((x, y) => x - y); return a.join("x") + "@" + (window.devicePixelRatio || 1); };
function readHeld() {
    if (ctx.TEST && !window.__heldTest) return {};
    try { const h = JSON.parse(localStorage.getItem(HELD_KEY)) || {}, days = (Date.now() - h.at) / 864e5; return !(days >= 0 && days < HELD_DAYS) ? {} : (Date.now() - (h.low || 0)) / 864e5 < LEVEL_DAYS ? h : { ...h, tier: null, pr: h.tier ? 0 : h.pr }; } catch (e) { return {}; }
}
let heldT = 0;
function writeHeld() {
    clearTimeout(heldT);
    heldT = setTimeout(() => { if (ctx.TEST && !window.__heldTest) return; try { localStorage.setItem(HELD_KEY, JSON.stringify({ pr: A.play, shape: shape(), on: gfx.tier, tier: gfx.demoted, low: held && held.low, at: Date.now() })); } catch (e) { /* no room: it learns again */ } }, 1500);
}
/** The first resolution of a session's play: what it held here the last time, else a picture of at most ~2 million pixels to begin with
 *  (a big iPad has four times a phone's: AUTO climbs from there when the chip has room). */
const BEGIN_PX = 2e6;
function startAt(tier) {
    if (held && held.pr && held.on === tier && held.shape === shape()) return Math.max(gfx.T.prMin, Math.min(gfx.prCap, held.pr));
    if (!coarse && !pad) return 0;
    return Math.min(gfx.prCap, Math.max(1, Math.floor(10 * Math.sqrt(BEGIN_PX / Math.max(1, window.innerWidth * window.innerHeight))) / 10));
}
/** How long the graphics chip was at the last frame, ms, or null. Asked for only while a steady 30 fps has to be told apart (gfx.ask): app.js times it. */
export function chipTime(ms) { A.chip.push(ms); if (A.chip.length > 30) A.chip.shift(); }
const chipMs = () => (A.chip.length < 5 ? null : A.chip.slice().sort((a, b) => a - b)[A.chip.length >> 1]);
/**
 * Called once a frame (app.js) with the wall-clock interval and the JS work of that frame (ms).
 * Returns "res" when the pixel ratio changed, "tier" when AUTO stepped down a tier, else null.
 */
export function adaptFrame(intervalMs, workMs) {
    if (gfx.setting !== "auto" || HOLD || gfx.still > performance.now()) return null;
    // the title is a still picture: shown at the full pixel ratio (ci/icons, 2026-12-05) — AUTO doesn't trade its
    // sharpness for frames there, and back from a run it climbs straight to the cap; play picks up from there as usual
    if (ctx.state === "title") {
        A.t = 0; A.n = 0; A.sum = 0; A.near30 = 0; A.slow = 0; A.title = true; gfx.ask = false;
        if (gfx.pixelRatio < gfx.prCap - 0.01) { gfx.pixelRatio = gfx.prCap; A.cool = 1.5; return "res"; }
        return null;
    }
    // …into the world: at once at what play held before the title (the picture changes altogether here; it used to stutter its way down again)
    if (A.title || (A.play && !A.begun)) { A.title = false; A.begun = true; if (A.play && A.play < gfx.pixelRatio - 0.01) { gfx.pixelRatio = Math.max(gfx.T.prMin, A.play); A.cool = 1; return "res"; } }
    if (A.climbed > 0) A.climbed -= intervalMs;
    if (!(intervalMs > 0) || intervalMs > 120) return null;          // a hitch (loading, a tab switch): not a trend
    A.t += intervalMs; A.n++; A.sum += workMs || 0;
    if (intervalMs > 31.5 && intervalMs < 35.5) A.near30++;
    A.ceilT = Math.max(0, A.ceilT - intervalMs / 1000);
    if (A.ceilT <= 0) A.ceiling = 9;
    if (A.cool > 0) A.cool -= intervalMs / 1000;
    if (A.t < 1000) return null;
    const avg = A.t / A.n, work = A.sum / A.n, near30 = A.near30 / A.n, chip = chipMs(), timed = gfx.ask;
    A.fps = 1000 / avg;
    A.t = 0; A.n = 0; A.sum = 0; A.near30 = 0;
    if (avg < 28) A.cap30 = false;             // (faster than 30: nothing holds it there)
    // A steady 33 ms with little work of ours: a display / power mode that holds every page at 30 — or a graphics chip that needs 17…33 ms and so
    // misses every second picture (an iPad's many pixels: it stayed at 30 fps for good, AUTO took it for the first). The chip itself is timed: done
    // in a third of the time, it is the display; else it is slow, and the resolution comes down like anywhere else.
    const steady = near30 > 0.85 && work < 9; let back = 0;
    gfx.ask = steady && !A.cap30;
    if (!gfx.ask) A.chip.length = 0;
    else if (!timed) { A.chip.length = 0; gfx.capped30 = true; return null; }       // (from now on the frames are timed)
    else if (chip == null || chip <= CAP_MS) { gfx.capped30 = true; if (chip != null) { A.cap30 = true; gfx.ask = false; back = A.from; A.from = 0; } if (back > gfx.pixelRatio + 0.01) { A.play = gfx.pixelRatio = Math.min(gfx.prCap, back); A.ceiling = 9; writeHeld(); return "res"; } return null; }
    gfx.capped30 = steady && A.cap30;
    if (gfx.capped30 || A.cool > 0) return null;
    const step = 0.1, floor = gfx.T.prMin, cap = Math.min(gfx.prCap, A.ceiling), pace = A.cap30 ? 2 : 1;      // (held at 30: 30 is what it has to keep)
    if (avg > 19 * pace) { A.slow++; A.fast = 0; } else if (avg < 17.6 * pace) { A.fast++; A.slow = 0; } else { A.slow = 0; A.fast = 0; }
    if (A.slow >= 2) {
        A.slow = 0;
        if (gfx.pixelRatio > floor + 0.01) {
            // (each time it climbed back up and couldn't hold it, it waits twice as long before the next try: every try is two seconds of stutter)
            if (A.climbed > 0) { A.climbed = 0; A.wait = Math.min(960, A.wait * 2); }
            if (steady && !A.from) A.from = gfx.pixelRatio;
            A.ceiling = gfx.pixelRatio - step; A.ceilT = A.wait;            // don't climb straight back up for a minute
            gfx.pixelRatio = Math.max(floor, gfx.pixelRatio - (avg > 28 * pace ? 2 * step : step));
            A.play = gfx.pixelRatio; A.cool = 1.5; A.chip.length = 0; writeHeld();
            return "res";
        }
        // at the floor and still slow → one tier down (this session, and the next ones for two days)
        if (avg > 22 * pace && ++A.low >= 3 && gfx.tier !== "low") {
            A.low = 0;
            gfx.demoted = ORDER[ORDER.indexOf(gfx.tier) - 1];
            fresh = true;            // (resolveTier picks the new tier's cap — when the step is taken: its shaders are made first, app.js › applyGfxPending)
            A.cool = 3; A.from = 0;
            held = Object.assign(held || {}, { low: Date.now() }); A.play = 0; setTimeout(writeHeld, 3000);
            emit("gfx", { tier: gfx.demoted, why: "frame rate" });
            return "tier";
        }
    } else if (A.fast >= 4 && gfx.pixelRatio < cap - 0.01) {
        A.fast = 0; A.low = 0; A.climbed = 10000;
        gfx.pixelRatio = Math.min(cap, gfx.pixelRatio + step);
        A.play = gfx.pixelRatio; A.cool = 2; writeHeld();
        return "res";
    }
    return null;
}
const CAP_MS = 11;
export function adaptReset() { Object.assign(A, { t: 0, n: 0, sum: 0, near30: 0, slow: 0, fast: 0, low: 0, cool: 1, cap30: false, from: 0, wait: 60, climbed: 0, play: 0, title: false, begun: true }); A.chip.length = 0; gfx.ask = false; }
