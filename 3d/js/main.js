// Bootstrap: make sure this device can run the 3D game (WebGL), then load it.
// If it can't (e.g. the PlayStation's built-in browser), index.html's classic
// fallback script shows a friendly card that links to the 2D game instead.
window.__lulu3dBooted = true;

function webglOK() {
    if (/[?&]nowebgl\b/.test(location.search)) return false;   // test hook
    try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (e) { return false; }
}

function start() {
    // ?failload = test hook: as when a hiccup / a new version loses one of the game's files
    const lost = /[?&]failload\b/.test(location.search);
    // 📦 the same game in ~100 chunks instead of ~1,430 files (scripts/pack.js; index.html says when: never in a test, ?src=1 = the files)
    const game = () => window.__lulu3dPack ? import("../play/app.js") : import("./app.js");
    (lost ? Promise.reject(new Error("failload (test): a file that never arrived")) : game()).catch(e => {
        console.error("Lulu3D failed to load", e);
        // the browser is fine — the files didn't all arrive: one quiet reload, then a "Try again" card (index.html)
        if (window.__lulu3dLoadFailed) window.__lulu3dLoadFailed();
        else if (window.__lulu3dFallback) window.__lulu3dFallback("load");
    });
}

// A PC browser can refuse a WebGL context for a moment (its graphics process is restarting, or other tabs hold every
// context): ask a few more times over ~2 s before saying this browser can't show 3D.
(function tryStart(n) {
    if (webglOK()) return start();
    if (n > 0 && !/[?&]nowebgl\b/.test(location.search)) return setTimeout(() => tryStart(n - 1), 500);
    if (window.__lulu3dFallback) window.__lulu3dFallback("webgl");
})(4);
