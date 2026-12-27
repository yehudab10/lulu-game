// features/story/close.js — A CLOSE-UP: something held so near that it is a picture of its own (the look's wayin.js: own scene, own camera, own shaders), fetched while the room is still being played, then drawn in its place.
// The other one's renderer settings are kept apart from the room's: both live on one renderer, and making the look changes them at once.
const KEYS = ["outputColorSpace", "autoClear", "toneMapping"], read = r => Object.fromEntries(KEYS.map(k => [k, r[k]]));
/** load() → start; start() → { L: { scene, camera }, frame(dt, dry), dispose() } */
export function makeClose(renderer, load) {
    const room = read(renderer); let theirs = null, w = null, dead = false, on = false, ready = false, owed = 0;
    const as = (S, f) => { const was = read(renderer); Object.assign(renderer, S); try { return f(); } finally { Object.assign(renderer, was); } }, tick = () => new Promise(r => setTimeout(r, 0));
    const C = {
        get ready() { return ready; }, get on() { return on; }, get way() { return w; }, err: null,
        /** From now on it is the picture. */
        show() { if (ready && !dead) on = true; return on; },
        /** Its time goes on with the stage's; the picture catches up when it's drawn (and by itself when it isn't: in the dark, in a test). */
        step(dt) { owed += dt; if (owed > 0.09) { const d = owed; owed = 0; as(theirs, () => w.frame(d, true)); } },
        draw() { const d = owed; owed = 0; as(theirs, () => w.frame(d)); },
        /** She's leaving. While it is still coming it may finish in the dark and clean up after itself (2 s at most). → is there anything of it that only the ledger can free? */
        async quit() { if (ready || C.err) return !!C.err; dead = true; let late = true; await Promise.race([C.done.then(() => late = false), new Promise(r => setTimeout(r, 2000))]); return late || !!C.err; },
        turned(asp) { if (!w) return; w.L.camera.aspect = asp; w.L.camera.updateProjectionMatrix(); if (w.look) w.look(asp); },
        end() { dead = true; on = ready = false; if (w) as(theirs, () => { const x = w; w = null; Promise.resolve(x.dispose()).catch(e => console.error("[story] close-up", e)); }); },
    };
    C.done = (async () => {
        try {
            const start = await load(); if (dead) return; const coming = start(); theirs = read(renderer); Object.assign(renderer, room);      // (it sets them in its first breath, then waits for its files)
            const x = await coming; if (dead) return void await as(theirs, () => x.dispose()); w = x;
            if (w.him) w.him.obj.visible = true; const mats = as(theirs, () => { w.frame(0, true); return renderer.compile(w.L.scene, w.L.camera); }); for (const until = performance.now() + 6000; !dead && performance.now() < until && [...mats].some(m => { const q = renderer.properties.get(m).currentProgram; return q && !q.isReady(); });) await tick();
            if (dead) { const y = w; w = null; if (y) await as(theirs, () => y.dispose()); return; } as(theirs, () => w.frame(0)); ready = true;
        } catch (e) { C.err = e; Object.assign(renderer, room); console.warn("[story] the close-up didn't come:", e && e.message); }
    })();
    return C;
}
