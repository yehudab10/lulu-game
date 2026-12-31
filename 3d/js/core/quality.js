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
//           session). A steady 30 fps is either a display held there (iOS Low Power Mode) or a chip that misses every second
//           picture (an iPad's many pixels): the two look the same, so it is TRIED once — a smaller picture for three
//           seconds. Quicker: it was the chip, and the resolution finds its place. Not quicker: it is the system, the full
//           picture comes back and stays. What a device held is remembered on that device (HELD_KEY): the next start begins
//           there instead of stuttering its way down again.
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
// (a big screen near her eyes: a tablet of any make)
const tablet = pad || (coarse && !/iPhone|iPod|Mobile/.test((typeof navigator !== "undefined" && navigator.userAgent) || ""));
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
let forced = null, fresh = false, started = false;          // (fresh: AUTO has just stepped down · started: the page has its first resolution)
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
    if (!started) { started = true; gfx.pixelRatio = gfx.prCap; A.play = gfx.setting === "auto" ? startAt(tier) : 0; A.sharp = A.play && held.sharp || 0; A.chip = !!A.sharp; }
    else if (fresh || gfx.setting !== "auto" || gfx.pixelRatio > gfx.prCap || gfx.pixelRatio < gfx.T.prMin) { gfx.pixelRatio = gfx.prCap; if (fresh) A.play = A.sharp = 0; }
    fresh = false;
    return gfx;
}

// ── AUTO: hold 60 fps (resolution first, then the tier) ──────────────────
const HOLD = typeof location !== "undefined" && new URLSearchParams(location.search).get("onedraw") === "ab";      // (a comparison is running: the same pixels both ways)
const A = { t: 0, n: 0, sum: 0, near30: 0, slow: 0, fast: 0, low: 0, ceiling: 9, ceilT: 0, wait: 60, fps: 60, cool: 0, climbed: 0, play: 0, begun: false, title: false, sys: false, free: 0, fails: 0, chip: false, tr: null, sharp: 0, dim: 0, again: 0, agains: 0 };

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
    clearTimeout(heldT); const pr = A.play, sharp = A.sharp;
    heldT = setTimeout(() => { if (ctx.TEST && !window.__heldTest) return; try { localStorage.setItem(HELD_KEY, JSON.stringify({ pr, sharp, shape: shape(), on: gfx.tier, tier: gfx.demoted, low: held && held.low, at: Date.now() })); } catch (e) { /* no room: it learns again */ } }, 1500);
}
/** The first resolution of a session's play: what it held here the last time (0: nothing known, the level's own). */
const startAt = tier => (held && held.pr && held.on === tier && held.shape === shape() ? Math.max(gfx.T.prMin, Math.min(gfx.prCap, held.pr)) : 0);
/**
 * Called once a frame (app.js) with the wall-clock interval and the JS work of that frame (ms).
 * Returns "res" when the pixel ratio changed, "tier" when AUTO stepped down a tier, else null.
 */
export function adaptFrame(intervalMs, workMs) {
    if (gfx.setting !== "auto" || HOLD || gfx.still > performance.now()) return null;
    // the title is a still picture: shown at the full pixel ratio (ci/icons, 2026-12-05) — AUTO doesn't trade its
    // sharpness for frames there, and back from a run it climbs straight to the cap; play picks up from there as usual
    if (ctx.state === "title") {
        A.t = 0; A.n = 0; A.sum = 0; A.near30 = 0; A.slow = 0; A.title = true; A.tr = null;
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
    const avg = A.t / A.n, work = A.sum / A.n, near30 = A.near30 / A.n;
    A.fps = 1000 / avg;
    A.t = 0; A.n = 0; A.sum = 0; A.near30 = 0;
    // (on a tablet's big screen under a dot a point is mushy, and a steady 30 with a sharp picture is no bad game: from there it looks for 60 no further
    // down than SHARP. Who is uneven, or under 30, goes as far down as ever)
    const soft = tablet ? Math.max(gfx.T.prMin, Math.min(SHARP, gfx.prCap)) : gfx.T.prMin, floor = A.sharp && avg < 36 ? Math.max(gfx.T.prMin, Math.min(soft, gfx.pixelRatio)) : gfx.T.prMin;
    const step = 0.1, cap = Math.min(gfx.prCap, A.ceiling), at30 = near30 > 0.85;
    const size = pr => { gfx.pixelRatio = pr; A.t = 0; A.slow = 0; A.fast = 0; return "res"; };
    // (a display held at 30 never shows a picture sooner than 33 ms: three seconds of sooner ones and nothing holds it any more. One more try is
    // allowed then, and no third in a session)
    if (!A.sys || avg > 31.5) A.free = 0; else if (++A.free >= 3) A.sys = false;
    if (A.again > 0 && --A.again <= 0) { A.sys = false; A.fails = 0; }
    // the sharp picture at 30, as it was; a chip that did run quicker with less gets another chance in a few minutes, four a session at the most
    const back = pr => { A.sys = true; A.fails++; A.tr = null; A.dim = 0; gfx.capped30 = true; A.cool = 1; A.play = pr; if (A.sharp && A.agains < 4) A.again = 120 * 2 ** A.agains++; A.sharp = 0; writeHeld(); return Math.abs(pr - gfx.pixelRatio) > 0.01 ? size(pr) : null; };
    const pace = A.sys ? 2 : 1;                // (held at 30: 30 is what it has to keep)
    gfx.capped30 = at30 && work < 9 && (A.sys || A.fails > 1 || (!A.sharp && gfx.pixelRatio <= floor * 1.1));
    if (A.cool > 0) return null;
    if (A.tr) {
        if (at30 || (tablet && avg >= 25 && avg < 36)) {          // (a tablet: "quicker" is 40 a second and more, or the sharp picture was worth more)
            if (++A.tr.n < 2) return null;
            const deep = Math.max(soft, A.tr.from * TRY);
            if (gfx.pixelRatio > deep + 0.01) { A.tr.n = 0; A.cool = 1; return size(deep); }        // (a small step first where the chip is known to be the slow one)
            if (A.sharp) { A.tr = null; A.slow = 0; return null; }          // (it did run quicker before: a heavy corner? below)
            return back(A.tr.from);
        }
        if (avg < 31.5) { A.chip = true; if (tablet) A.sharp = Math.max(A.sharp, A.tr.from); A.ceiling = A.tr.from - step; A.ceilT = A.wait; A.play = gfx.pixelRatio; writeHeld(); }
        A.tr = null;
    }
    if (gfx.capped30) return null;
    if (at30 && work < 9) {
        if (++A.slow < 2) return null;
        // (nothing left to try on a tablet. A heavy corner passes: eight seconds of it, then the sharp picture is back)
        if (tablet && gfx.pixelRatio <= soft + 0.01) return A.sharp && ++A.dim < 4 ? (A.slow = 0, null) : back(Math.max(A.sharp, gfx.pixelRatio));
        const up = A.climbed > 0; if (up) { A.climbed = 0; A.wait = Math.min(960, A.wait * 2); }          // (one step too far up: the one before held)
        A.tr = { from: gfx.pixelRatio, n: 0 }; A.cool = 1;
        return size(Math.max(soft, A.chip ? gfx.pixelRatio - (up ? step : 2 * step) : gfx.pixelRatio * TRY));
    }
    if (avg < 25) A.dim = 0;
    if (avg > 19 * pace) { A.slow++; A.fast = 0; } else if (avg < 17.6 * pace) { A.fast++; A.slow = 0; } else { A.slow = 0; A.fast = 0; }
    if (A.slow >= 2) {
        A.slow = 0;
        if (gfx.pixelRatio > floor + 0.01) {
            // (each time it climbed back up and couldn't hold it, it waits twice as long before the next try: every try is two seconds of stutter)
            if (A.climbed > 0) { A.climbed = 0; A.wait = Math.min(960, A.wait * 2); }
            A.ceiling = gfx.pixelRatio - step; A.ceilT = A.wait;            // don't climb straight back up for a minute
            gfx.pixelRatio = Math.max(floor, gfx.pixelRatio - (avg > 28 * pace ? 2 * step : step));
            A.play = gfx.pixelRatio; A.cool = 1.5; writeHeld();
            return "res";
        }
        if (floor > gfx.T.prMin) return null;          // (40 to 60 a second at SHARP: that is what it holds)
        // at the floor and still slow → one tier down (this session, and the next ones for two days)
        if (avg > 22 * pace && ++A.low >= 3 && gfx.tier !== "low") {
            A.low = 0;
            gfx.demoted = ORDER[ORDER.indexOf(gfx.tier) - 1];
            fresh = true;            // (resolveTier picks the new tier's cap — when the step is taken: its shaders are made first, app.js › applyGfxPending)
            A.cool = 3;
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
const SHARP = 1;           // (dots a point; an iPhone's MEDIUM goes down to 0.7, on glass a third the size)
const TRY = 0.68;          // (under half the pixels: whatever took 17…33 ms for its pixels is under 17 with these)
export function adaptReset() { Object.assign(A, { t: 0, n: 0, sum: 0, near30: 0, slow: 0, fast: 0, low: 0, cool: 1, sys: false, free: 0, fails: 0, chip: false, tr: null, wait: 60, climbed: 0, ceiling: 9, play: 0, title: false, begun: true, sharp: 0, dim: 0, again: 0, agains: 0 }); }
