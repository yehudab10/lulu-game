// Lulu's Road Trip 3D — the game: renderer, boot + main loop. Loaded by
// main.js once WebGL is known to work. Game rules live in core/ (driving,
// screens, camera…) and features/ (journey, law, garage, on foot, Dina…).
import { readShadows } from "./core/shadowread.js";
import { stepTweens } from "./core/tween.js";
import "./core/anim.js";              // (ctx.anim: one-line prop animation on top of core/tween.js)
import * as THREE from "three";
import { ctx, emit, on, setState, setChromeHandler, trackCamera, syncAllCameras, runHooks } from "./core/ctx.js";
import { save3d, shared, wallet, tab } from "./core/save.js";
import { loadModels, loadHomeModels, titleUp, safeCompileAsync } from "./models.js";
import { World } from "./world.js";
import { PlayerCar, SKINS } from "./car.js";
import { Traffic } from "./traffic.js";
import { input, updateInput, bindTouch, refreshTouchButtons, glyph } from "./input.js";
import * as A from "./audio.js";
import * as H from "./hud.js";
import { cam } from "./core/camera.js";
import { dialogUpdate, setDialogGlyph } from "./core/dialog.js";
import { skipInput, skipping, skipBefore, skipAfter, FF_DT, FF_STEPS } from "./core/skip.js";
import { pause, applyUiSettings, openMenuItem, revealMenuItem, titleLabels, openView, titleView } from "./core/screens.js";
import { resetRun, startRun, endRun, damage, addCoins, KO } from "./core/driving.js";
import { applyTvMode, detectPlatform } from "./core/platform.js";
import { gfx, TIERS, resolveTier, adaptFrame, chipTime } from "./core/quality.js";
import { updateLods, LOD, installShadowProxies } from "./lod.js";
import { installOneDraw } from "./core/onedraw.js";
import { gfxFrame } from "./core/gfx.js";
import { nightlightInstall } from "./core/nightlight.js";
import { vignette } from "./core/sets.js";
import { installWarm, warmPass, mayDraw, warmShadows, shadersIn, holdPicture, pictureHeld, dropPicture, warmStats, nextLevelReady } from "./core/warm.js";
import { installCull } from "./core/instcull.js";
import { holdShaders } from "./core/kept.js";
import { Post } from "./core/post.js";
import { TC, mode as testMode, afterStep as testAfterStep, beforeStep as testBeforeStep, timers as testTimers, idle as testIdle, realNow as testRealNow, due as testDue, runAdd, setGate, gateHit, clearGate } from "./core/testclock.js";
import "./core/player.js";            // ONE player identity (ctx.player): friends + the property registry
import "./features/index.js";

const _rh = {};          // (scratch: the road heading under her, for the world's streaming direction)
let _backT = 0;          // (s of steady travel down the lap)
const MPH = 2.23694;

// ── renderer / scene ────────────────────────────────────────────────────
/** A shader is made for what it draws INTO: the bloom's target (HIGH) wants linear colors without tone mapping, the canvas the finished
 *  ones. renderer.compile() asked "for the canvas" always, so on HIGH everything made ahead was made in vain and built again inside the
 *  first draw (85 of 172 programs from the start to her street, ci/polish-engine). A caller that has set its own target knows best. */
function compileForPicture() {
    const compile = renderer.compile; let stand = null;
    renderer.compile = function (...a) {
        if (!post || this.getRenderTarget()) return compile.apply(this, a);
        this.setRenderTarget(stand || (stand = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })));      // (only "a target or the canvas" counts)
        try { return compile.apply(this, a); } finally { this.setRenderTarget(null); }
    };
}
const canvas = document.getElementById("scene");
let post = null;                    // (HIGH: the bloom, core/post.js — applyGraphics)
const platform = detectPlatform();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !platform.console, powerPreference: "high-performance" });
ctx.renderer = renderer;
// the renderer's own render, before anything wraps it: helper passes (bloom, the reflection map) use it so
// whatever counts renderer.render calls (tests, the perf harness) sees only the game's scene renders
installCull(renderer, () => ctx.scene, () => ctx.lights && ctx.lights.sun);      // (of a thing drawn many times only the copies in the picture — core/instcull.js)
const rawRender = renderer.render;
ctx.rawRender = (s, c) => rawRender.call(renderer, s, c);
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
readShadows(renderer);               // (the sun's shadow read by the chip, four reads a pixel instead of 16 — core/shadowread.js)
installShadowProxies(renderer);      // (MEDIUM / HIGH: a car casts its shadow in one draw — lod.js › shadow proxies)
installOneDraw(renderer);            // (her car's many parts in one draw — core/onedraw.js)
compileForPicture();                 // (shaders made ahead: for the target the picture is drawn into)
safeCompileAsync(renderer);          // (compileAsync that survives a material disposed while it polls — models.js)
// (three asks the driver for its log after every shader and waits for the answer. The game's tests want it — a broken shader is an error there;
//  a player's phone doesn't: a program that didn't link still says so, core/warm.js › finish)
renderer.debug.checkShaderErrors = ctx.TEST ? !/[?&]shaderlog=0\b/.test(location.search) : /[?&]shaderlog=1\b/.test(location.search);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

installWarm();                        // (shaders compiled before first sight — core/warm.js)
const scene = new THREE.Scene();
scene.userData.warm = true;
scene.fog = new THREE.Fog("#d4efff", 160, 640);
const camera = trackCamera(new THREE.PerspectiveCamera(62, 1, 0.1, 2200));
ctx.scene = scene;
ctx.camera = camera;

const hemi = new THREE.HemisphereLight("#cfeaff", "#5f8a45", 1.35);
const sun = new THREE.DirectionalLight("#fff1dc", 2.6);
sun.castShadow = true;
const SH = 46;
Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 220 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(hemi, sun, sun.target);
ctx.lights = { hemi, sun, sunOffset: new THREE.Vector3(-38, 70, -26) };
nightlightInstall(scene);            // (🌙 the night's soft key: in from the first draw — core/nightlight.js)

/** The graphics tier (core/quality.js) → renderer, shadows, LOD distance, draw distance. */
function applyGraphics() {
    const T = resolveTier(renderer, platform).T;
    if (pictureHeld()) resizeSoon(); else renderer.setPixelRatio(gfx.pixelRatio * TC.scale);     // (TC.scale: 1, or a test's smaller canvas — core/testclock.js)
    if (renderer.shadowMap.enabled !== T.shadows) {
        renderer.shadowMap.enabled = T.shadows;
        scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });   // (shadow code in / out of the shaders)
    }
    const size = T.shadowSize || 1024;
    if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    const box = T.shadowBox || SH;
    if (sun.shadow.camera.right !== box) { Object.assign(sun.shadow.camera, { left: -box, right: box, top: box, bottom: -box }); sun.shadow.camera.updateProjectionMatrix(); }
    LOD.dist = T.lod;
    if (ctx.world) ctx.world.drawScale = T.draw;
    // HIGH: the bloom (core/post.js). A ?test run opts in with &enable=bloom (gfx, perf): in software WebGL it
    // nearly doubles the frame time, which only slows every other test down
    const wantPost = T.post && Post.supported(renderer) && ctx.enabled("bloom");
    if (wantPost && !post) post = new Post(renderer, rawRender);
    else if (!wantPost && post) { post.dispose(); post = null; }
    gfx.bloom = !!post;
    emit("gfx", { tier: gfx.tier });
}
function applySettings() {
    const S = save3d.settings;
    applyGraphics();
    input.rumbleOn = S.vibration !== false;
    applyTvMode(S.tv === "on" || (S.tv === "auto" && (platform.tv || platform.console)));
    document.documentElement.style.setProperty("--hud-scale", S.hud || 1);
    applyUiSettings();
    A.setMuted(save3d.sound === false);
    A.setMusicOn(save3d.music !== false);
    resize();
    H.refit();
}
ctx.applySettings = applySettings;
ctx.picture = { hold: holdPicture, held: pictureHeld, stats: warmStats };      // (core/warm.js)
ctx.drawTarget = () => (post && post.scene) || null;      // (what a frame's scene is drawn into: a shader made ahead must be made for it)
/** Another camera's picture for somebody who copies the canvas right after (a speed camera): drawn the way the game draws it (the picture as
 *  it is now: ctx.repaint, below). renderer.render() straight to the canvas has no bloom, and on HIGH it needs every shader a second time. drawCorner: a small one into the viewport the caller set (a face in a dialogue). */
ctx.drawPicture = (s, c) => (post || renderer).render(s, c);
ctx.drawCorner = (s, c, px) => (post ? post.corner(s, c, px) : renderer.render(s, c));
ctx.platform = platform;

/** The canvas gets its new size at the top of the first frame that draws again (applyGfxPending): a new size empties it, and while the last picture is held nothing fills it. */
function resizeSoon() { if (gfxPending !== "tier") gfxPending = "res"; }
let sizeW = 0, sizeH = 0;
function resize() {
    // (she picked another graphics level under a held picture: later. She turned the phone: the old picture has the wrong shape, so a new one is drawn now)
    if (pictureHeld()) { if (window.innerWidth === sizeW && window.innerHeight === sizeH) { resizeSoon(); return; } dropPicture(); renderer.setPixelRatio(gfx.pixelRatio * TC.scale); }
    sizeW = window.innerWidth; sizeH = window.innerHeight;
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    syncAllCameras();
}
// (a rotation / window resize empties the canvas too: draw it again at once rather than show it blank until the next frame)
window.addEventListener("resize", () => { resize(); try { if (ctx.world && ctx.car) present(0); } catch (e) { /* next frame draws */ } });

// HUD + touch controls follow the current state
const IN_PLAY = new Set(["playing", "footRun", "arriving", "parking"]);   // free driving / walking (the 🅿️ challenge too: driving on a lot): pop-ups stay off the road
setChromeHandler(def => {
    document.body.classList.toggle("in-play", IN_PLAY.has(ctx.state));
    H.showHud(!!def.hud);
    H.showTouch(!!def.touch && input.device === "touch");
    if (!def.hud) H.padHint("");
});

// ── boot ────────────────────────────────────────────────────────────────
async function boot() {
    applySettings();
    emit("lights", ctx);        // (every lamp the world will ever have goes in NOW, dark: a shader is made for a NUMBER of lights, so one that joins later has them all made again)
    H.setLoading(0.05, "Loading Lulu's car…");
    for (let n = 0; ; n++) {
        try { await loadModels(f => H.setLoading(0.05 + f * 0.85, f < 1 ? "Loading the neighborhood…" : "Paving the road…")); break; }
        catch (e) {
            // (the connection went away: what's in stays, the rest is asked for again when it's back — index.html's "Try again" card only after a good while)
            console.warn("[boot] models", e);
            if (n >= 12) { if (window.__lulu3dLoadFailed) window.__lulu3dLoadFailed(); return; }
            H.setLoading(null, "The connection dropped. Trying again…");
            await new Promise(r => { const t = setTimeout(done, 4000); function done() { clearTimeout(t); window.removeEventListener("online", done); r(); } window.addEventListener("online", done); });
        }
    }
    // (her street's models, before anything else: they come in while the world is built — models.js › THE FIRST START)
    try { loadHomeModels(ctx.homeModelKeys ? ctx.homeModelKeys() : null); } catch (e) { console.error("[boot] home models", e); loadHomeModels(null); }
    const s2 = shared.get();
    ctx.world = new World(scene);
    ctx.world.drawScale = gfx.T.draw;
    ctx.car = new PlayerCar(scene, SKINS[s2.selectedSkin] ? s2.selectedSkin : "pink");
    if (s2.luluHair) ctx.car.setHair(s2.luluHair, s2.luluHairStyle);
    ctx.traffic = new Traffic(scene, ctx.world);
    bindTouch();
    setDialogGlyph(a => glyph(a));
    emit("boot", ctx);          // features finish their setup here (they can see world/car/traffic now)
    resetRun();
    warmPass(renderer);                 // (every shader of the world as it stands: asked for now, built while the title comes up)
    warmShadows(renderer);
    await shadersIn(renderer, 2500);    // (her car on the loading screen drives on meanwhile, ▶ PLAY can be tapped: the title's first picture then has nothing to wait for)
    H.setLoading(1, "Ready!");
    setTimeout(() => { H.hideLoading(); setState("title"); titleUp(); }, ctx.TEST ? 0 : 250);
    input.onPadChange = connected => {
        if (ctx.state === "title") setState("title");
        H.toast(connected ? `🎮 ${input.padKind === "ps" ? "PlayStation controller" : "Controller"} connected!` : "Controller disconnected", connected ? "pink" : "");
        if (!connected) pause();
        emit("pad", { connected });
    };
    document.body.classList.toggle("dev-touch", input.device === "touch");
    input.onDeviceChange = d => {
        document.body.classList.toggle("dev-touch", d === "touch");      // menus drop the button-glyph pills for fingers
        H.setBoost(ctx.G.boost || 0, d === "touch" ? "" : glyph("boost"));
        const def = ctx.states[ctx.state];
        if (def) H.showTouch(!!def.touch && d === "touch");
        emit("device", { device: d });
    };
    requestAnimationFrame(loop);
}

// ── main loop ───────────────────────────────────────────────────────────
let last = performance.now();

function loop(now) {
    requestAnimationFrame(loop);
    const t0 = performance.now(), interval = now - last;
    let dt = interval / 1000;
    last = now;
    // An AD is on screen (iOS app — features/native/ads.js sets ctx.hold): the whole game stands still — no game time,
    // no state update (scripts waiting on game time wait), no traffic, no world, no render — and picks up exactly here.
    if (ctx.hold) { if (TC.on) testIdle(); return; }
    if (dt > 0.05) dt = 0.05;           // below 20 fps the game slows down rather than tunnelling
    if (ctx.TEST) dt = 1 / 30;          // smoke test: deterministic game time per frame
    if (dt <= 0) return;
    if (TC.on) { testFrame(dt); return; }   // (?test + the harness's fast clock only — core/testclock.js)

    const P = frameInput(dt);
    if (skipping()) { fastForward(P); return; }
    applyGfxPending();                  // (AUTO graphics: a new resolution / tier, right before this frame is drawn)
    STILL.on = standsStill(interval / 1000);
    step(dt, P);
    if (STILL.on && !STILL.due) return;
    STILL.due = false; STILL.draws++;
    present(STILL.on ? 0 : dt);
    if (!ctx.TEST && !ctx.paused && !document.hidden && !(ctx.view && ctx.view.hold)) adaptQuality(interval, performance.now() - t0);
}

/** ⏸️ PAUSED (the menu, the 📱): the picture behind it stands still, so it isn't drawn 60 times a second — a phone in her hand stays cool, its
 *  battery lasts (ci/polish-engine). Everything is frozen in a pause anyway; what went on by itself (flags, waving arms, the sway of the
 *  trees) now stops with it. Not in a group or with other players about: they go on, so she sees them go on. */
const STILL = ctx.stillInfo = { on: false, t: 0, due: false, draws: 0, after: 1.2 };      // (after: the phone is up in her hand by then · due: something may have changed: one new picture)
function standsStill(dt) {
    if (!ctx.paused || (ctx.party && ctx.party.active) || (ctx.mp && ctx.mp.connected && ctx.mp.riders > 1)) { STILL.t = 0; return false; }
    return (STILL.t += dt) > STILL.after;
}
for (const e of ["gfx", "state", "pause"]) on(e, () => { STILL.due = true; });
for (const e of ["click", "visibilitychange"]) document.addEventListener(e, () => { STILL.due = true; }, true);      // (a button in the menu may change what stands behind it: her car, the graphics)
canvas.addEventListener("webglcontextrestored", () => { STILL.due = true; });

/** The start of every frame: count it, read the controls, the 🎵 key, the ⏭ pill. */
function frameInput(dt) {
    ctx.frames++;
    updateInput(dt);
    const P = input.pressed;
    runHooks("input", dt, P);           // (what the hands do, before anybody sees it: features/fivemin/lap.js)
    if ((P.confirm || P.start || P.honk) && !A.audio.ready) A.unlockAudio();
    if (P.music) { save3d.music = A.toggleMusic(); H.toast(save3d.music ? "🎵 Music on" : "🔇 Music off", "", { key: "music", last: true }); }
    skipInput(dt);                      // the ⏭ pill (hold ○/B, Backspace, or click it)
    return P;
}

/** ?test's FAST TEST CLOCK (core/testclock.js). Still ONE fixed 1/30 s step per browser frame (so every rAF, timer and
 *  microtask lands where it always did), but: the picture is drawn only every TC.every-th frame (on a small canvas),
 *  between the harness's waits the game keeps the old clock's pace (one step per TC.idleMs of real time), and a
 *  harness gate that has been hit holds the game still until the harness lets go. */
let stepping = false;
async function testFrame(dt) {
    if (stepping) return;
    const m = testMode();
    if (m === "hold" || !testDue()) return;
    if (m === "idle") { const r = testRealNow(); if (r - TC.idleAt < TC.idleMs) return; TC.idleAt = r; }
    stepping = true;
    try {
        // (a full-size picture drawn for a check: back to the small canvas — but NOT while a screenshot is being taken: the resize
        //  clears the canvas and this frame may not draw, so a shot came out one flat sky-blue in rooms; afterShot() restores)
        if (TC.restore && !TC.shooting && !pictureHeld()) TC.restore();
        testBeforeStep();               // (the page's clock: one frame later)
        const P = frameInput(dt);
        if (skipping()) { await fastForward(P); TC.drawn = ctx.frames; }
        else {
            applyGfxPending();
            step(dt, P);
            const draw = ++TC.k >= TC.every;
            if (draw) { TC.k = 0; TC.drawn = ctx.frames; TC.renders++; }
            present(dt, draw);
        }
        for (let k = 0; k < 8; k++) await null;
        await testTimers();             // (the page's timers that came due this frame)
        testAfterStep();                // (after the scripts' microtasks: the same settled state a poll between frames saw)
    } catch (e) {
        console.error("Lulu3D frame error", e);
    } finally {
        stepping = false;
    }
}
/** Tests: one full-size picture right now (screenshots / visual checks under the fast clock), then back. */
function realFrame() {
    if (!ctx.world || !ctx.car) return false;
    const sc = pictureHeld() ? 1 : TC.scale;          // (the picture held is the one she sees: as it is)
    if (sc !== 1) renderer.setPixelRatio(gfx.pixelRatio);
    present(0);
    if (sc !== 1) TC.restore = () => { renderer.setPixelRatio(gfx.pixelRatio * TC.scale); TC.restore = null; };
    TC.shooting = true;             // (until afterShot: the harness's screenshot reads this picture)
    return true;
}

/** The hooks that keep the street going. 📸 While she takes a picture they run as behind the pause menu (the state she was in, paused):
 *  asked "is she on foot?" and told "playPhoto", a dozen features cleared away what stood around her, out of her picture. */
function worldHooks(name, ...a) {
    const was = ctx.state === "playPhoto" && ctx.prevState !== "title" && ctx.states[ctx.prevState] ? ctx.prevState : "";
    if (!was) { runHooks(name, ...a); return; }
    ctx.state = was; ctx.paused = true;
    runHooks(name, ...a);
    ctx.paused = false;
    if (ctx.state === was) ctx.state = "playPhoto"; else ctx.states.playPhoto.left(ctx.state);      // (one of them took her somewhere else: the camera is put away)
}
/** One step of game time: input → the current state → world + camera → HUD. */
function step(dt, P) {
    ctx.time += dt;
    ctx.stateT += dt;
    const def = ctx.states[ctx.state], card = H.menuLive();
    try {
        // a question / a line takes the controls — except ☰ / Esc, which pause (they used to ADVANCE it: ☰ is "start"
        // too, so it picked the highlighted answer); while paused the pause card has them and the question waits
        // (ci/sweep-logic2: back from another app, ✕ "Resume" answered the question behind the card)
        if (ctx.dialogOpen && !ctx.paused) { const pz = !!P.pause && !!def && (def.pausable || ctx.pauseHatch); dialogUpdate(dt, P); P = pz ? { pause: true } : {}; }
        if (ctx.paused) {
            H.menuInput(P);
        } else if (def) {
            // (Esc on an open card is its "back", as its button says; it opened the pause menu over the card. A pad's ☰ still pauses)
            if (P.pause && P.back && !P.start && card) P = Object.assign({}, P, { pause: false });
            if (P.pause && (def.pausable || ctx.pauseHatch)) pause();     // (pauseHatch: a scene that has hung — features/unstuck)
            else {
                if (P.camera && def.driving && !def.camera) H.toast("🎥 " + cam.cycle(), "", { key: "camera", last: true });   // (a cutscene runs its own camera)
                if (def.update) def.update(dt, P);
            }
        }
    } catch (e) {
        console.error("Lulu3D frame error", e);
    }
    worldHooks("tick", dt);             // (cheap per-frame accumulators: features/unstuck checks every 0.5 s)
    if (!ctx.paused) stepTweens(dt);    // (core/tween.js: every drawer / door / switch — game time, frozen by a pause)

    const cur = ctx.states[ctx.state] || def;
    if (!ctx.view && ctx.world) {
        if (cur && cur.world !== false) {
            // (which way she's travelling along the road — the world streams its chunks that way: ci/twoway, the far
            //  carriageway is drivable both ways; a moment's stop keeps the last direction)
            const w = ctx.world, c = ctx.car;
            // (down the lap only after 2 s of steady travel that way — reversing in a bay, a ramp's bend or a drift never
            //  flips it; any real speed up the lap flips it straight back)
            if (w.road && w.road.at && c && !w.district) {
                const rh = w.road.at(c.s, _rh).h, v = (c.vx || 0) * Math.sin(rh) + (c.vz || 0) * Math.cos(rh);
                const facingDown = Math.sin(c.h) * Math.sin(rh) + Math.cos(c.h) * Math.cos(rh) < -0.3;      // (reversing never counts)
                if (v > 3 && !(facingDown && c.vF < 0)) { _backT = 0; w.dir = 1; }      // (backing up a bit on the far carriageway isn't turning round)
                else if (v < -6 && facingDown && Math.abs(c.d) < 11) { _backT += dt; if (_backT > 2) w.dir = -1; }      // (on the highway's carriageways only: JFK's / a ramp's own roads never flip it)
                else _backT = 0;
            }
            w.update(STILL.on ? 0 : dt, ctx.car.s, camera.position);
        }
        try { cam.update(dt); } catch (e) { console.error("Lulu3D camera error", e); }
        placeSun(ctx.car.pos);
    }
    if (cur && cur.hud) updateHud(dt);
    H.notifyTick(dt);
    if (cur && cur.hud && ctx.state !== "interior") H.aimTick(ctx.camera, ctx.foot && ctx.foot.pos || ctx.car && ctx.car.pos);
}

/** The sun's shadow box follows Lulu, snapped to whole shadow-map texels (no shimmering edges as she drives). */
const _ld = new THREE.Vector3(), _lr = new THREE.Vector3(), _lu = new THREE.Vector3(), _sp = new THREE.Vector3(), _UPV = new THREE.Vector3(0, 1, 0);
function placeSun(p) {
    const off = ctx.lights.sunOffset;
    _ld.copy(off).normalize();
    _lr.crossVectors(_ld, _UPV);
    if (_lr.lengthSq() < 1e-6) _lr.set(1, 0, 0);
    _lr.normalize();
    _lu.crossVectors(_lr, _ld).normalize();
    const texel = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x;
    const a = p.dot(_lr), b = p.dot(_lu);
    _sp.copy(p).addScaledVector(_lr, Math.round(a / texel) * texel - a).addScaledVector(_lu, Math.round(b / texel) * texel - b);
    sun.position.copy(_sp).add(off);
    sun.target.position.copy(_sp);
}

/** The world, drawn as every frame draws it. LOW pulls the fog in to match its shorter draw distance (whoever set the fog this frame keeps their numbers). */
function paintWorld() {
    const fog = scene.fog, k = gfx.T.draw, fn = fog ? fog.near : 0, ff = fog ? fog.far : 0, pull = fog && k < 1;
    if (pull) { fog.near = fn * k; fog.far = ff * k; }
    (post || renderer).render(scene, camera);
    if (pull) { fog.near = fn; fog.far = ff; }
}
/** The picture as it is now once more, onto the canvas (core/transition.js holds it): with the glow of HIGH and the nearer fog of LOW,
 *  or the held picture is another one than the frame before it. */
let cornered = false;         // (a face was drawn into the canvas and nothing has painted over it: the next frame draws, whatever else would let it stand — a paused picture, shaders on their way. It was one sky-blue screen)
ctx.uncorner = () => { if (performance.now() - paintedAt < 5 && !pictureHeld()) ctx.repaint(); else cornered = STILL.due = true; };      // (a face drawn into the corner AFTER this frame's draw — a line said when a promise lands: it stood there, big, for one frame)
let paintedAt = -1e9;
ctx.repaint = () => { const v = ctx.view; if (!v) paintWorld(); else if (!v.hold) (post || renderer).render(v.scene, v.camera); };

/** Draw the frame. `draw` false (only ?test's fast clock, core/testclock.js): everything a frame does but the draw
 *  call itself — the LODs, the prerender hooks, gfx, audio, the touch buttons. */
function present(dt, draw = true) {
    refreshTouchButtons();
    warmPass(renderer);                 // (what was added since the last frame: its shaders, before it is drawn — core/warm.js)
    if (!mayDraw(renderer)) draw = false;          // (a race's first picture waits for its shaders: the last one stays — core/warm.js)
    if (cornered) { cornered = false; draw = true; }
    const v = ctx.view;
    vignette(!!(v && v.frame && v.scene && v.scene.userData.vignette));
    if (v) {
        if (v.frame) { try { v.frame(dt); } catch (e) { console.error("[set frame]", e); } }
        // (a room / a set has its own scene + camera: the world's prerender hooks stay out of it — but the people in it
        //  still need their poses handed to their drawn figures right before the draw: features/lulu. Without this every
        //  townsperson indoors stood stiff in their rest pose — never sat, never raised a hand)
        if (!v.hold) runHooks("prerenderView", dt, v.camera);
        // (hold: a room being made behind the door's picture — features/interiors/slices.js: nothing to draw yet)
        if (draw && !v.hold) (post || renderer).render(v.scene, v.camera);
    }
    else {
        updateLods(camera);
        worldHooks("prerender", dt, camera); // (features that pack what's in view right before the draw: atmos' street lamps)
        gfxFrame(dt, camera);           // contact shadows, wind, reflections, exposure (core/gfx.js)
        if (draw) paintWorld();
    }
    paintedAt = performance.now();
    holdShaders(renderer);              // (a compiled shader outlives the room it was made for — core/kept.js)
    // positional audio follows the camera that just rendered (silent behind a set, paused or skipping)
    A.spatial.update(dt, camera, ctx.car ? ctx.car.pos : null, !v && !ctx.paused && !ctx.skipping);
}

/** ⏭ Skipping a cutscene: many game-time steps this frame, letting the scene's async
 *  scripts take their next beat between steps (they continue on microtasks). */
async function fastForward(P) {
    const t0 = performance.now();
    try {
        for (let i = 0; i < FF_STEPS; i++) {
            if (!skipBefore()) break;
            step(FF_DT, i ? {} : P);
            for (let k = 0; k < 8; k++) await null;
            if (!skipAfter(FF_DT)) break;
            if (!ctx.TEST && performance.now() - t0 > 14) break;
        }
    } catch (e) {
        console.error("Lulu3D skip error", e);
    }
    present(FF_DT);
}

// The trip bar on the open highway (no story / town trip): the next place on the lap and how far — in plain words
// (ci/hud: it said "CRUISE · 0.0 mi" on a full bar). The bar fills from the last place to the next one.
const NP = { t: -1, v: null };
function nextPlace(s) {
    if (NP.v && Math.abs(ctx.time - NP.t) < 0.25) return NP.v;
    const LAP = 16000, mod = x => ((x % LAP) + LAP) % LAP, here = mod(s), pts = [];
    try { const T = ctx.town; if (T && T.exits) for (const e of T.exits) { const k = mod(e.s); const p = pts.find(q => Math.abs(q.s - k) < 5);
        if (p) { if (!p.names.includes(e.name)) { p.names.push(e.name); p.nos.push(e.no); p.labels.push(e.label || e.name); } } else pts.push({ s: k, names: [e.name], nos: [e.no], labels: [e.label || e.name], kind: "exit" }); } } catch (e) { /* no towns */ }
    try { if (ctx.exits && ctx.exits.rests) for (const r of ctx.exits.rests) pts.push({ s: mod(r.s), kind: "rest" }); } catch (e) { /* no rest areas */ }
    // ✈ the JFK exit (features/airport — its own EXIT 12 boards count down to it: the trip bar used to skip it)
    try { const ap = ctx.airport && ctx.airport.on && ctx.airport.planned; if (ap) pts.push({ s: mod(ap.s), names: [ap.name], nos: [ap.no], labels: [ap.name], kind: "exit", air: true }); } catch (e) { /* no airport */ }
    let v;
    if (!pts.length) v = { frac: here / LAP, label: "On the highway" };
    else {
        // (heading DOWN the lap — the far carriageway, ci/twoway: the next place is the one behind in lap terms, and its
        //  exit is on the other side of the road for now)
        const down = ctx.world && ctx.world.dir === -1;
        const fwd = p => (down ? mod(here - p.s) : mod(p.s - here)), bwd = p => (down ? mod(p.s - here) : mod(here - p.s));
        const ahead = p => { const a = fwd(p); return a < 60 ? a + LAP : a; };      // (one she's passing now: the next lap's)
        pts.sort((a, b) => ahead(a) - ahead(b));
        const nx = pts[0], a = ahead(nx), back = pts.reduce((m, p) => Math.min(m, bwd(p)), LAP), gap = Math.max(1, a + back);
        const mi = a / 1609, far = mi < 0.1 ? "now" : `in ${mi.toFixed(1)} mi`;
        const name = nx.kind === "rest" ? "Rest area" : nx.names.join(" & ");
        v = { frac: Math.max(0, Math.min(1, 1 - a / gap)), label: down ? `${nx.kind === "rest" ? "🅿️" : "🛣️"} ${name} ${far} · exit on the other side`
            : nx.kind === "rest" ? `🅿️ Rest area ${far}` : `🛣️ ${name} exit ${far}` };
        // (the sign's pieces: ci/exitsign)
        const nos = (nx.nos || []).filter(Boolean);
        v.kind = nx.kind === "rest" ? "rest" : "hw"; v.a = a; v.down = down; v.glyph = nx.kind === "rest" ? "rest" : nx.air ? "plane" : null;
        // (the name the green boards out there use — Midwood's exit says BROOKLYN — with the town small under it)
        const labels = nx.kind === "rest" ? [] : [...new Set((nx.labels || nx.names || []).map(x => String(x).toUpperCase()))];
        v.name = nx.kind === "rest" ? "Rest Area" : H.signCase(labels.join(" & "));
        v.town = nx.kind === "rest" || labels.join() === nx.names.join().toUpperCase() ? null : nx.names.join(" & ");
        v.tab = nx.kind === "rest" || !nos.length ? null : (nos.length > 1 ? "EXITS " + nos.join("·") : "EXIT " + nos[0]);
    }
    NP.t = ctx.time; NP.v = v;
    return v;
}

/** The open road's sign (ci/exitsign): the next exit as a green guide sign — [EXIT 9] MIDWOOD 1.8 mi — loud for a few
 *  seconds at a new exit, at 1 mi, ½ mi and the ramp (↗), quiet in between; JFK's / a rest area's own sign while she's in
 *  it. The distance is rounded to 0.1 mi, so the DOM changes a few times a mile. */
const NEAR_M = 320;
let rampWas = false;
function roadSign(s) {
    try { if (ctx.airport && ctx.airport.inside) return { kind: "place", glyph: "plane", name: "JFK International", sub: "Terminal 4½", frac: null }; } catch (e) { /* no airport */ }
    try { const r = ctx.exits && ctx.exits.inside; if (r) return { kind: "rest", glyph: "rest", name: String(r), sub: "Rest Area", frac: null }; } catch (e) { /* no rest areas */ }
    try { const f = ctx.farm, p = f && f.on && ((ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos)); if (p && f.inside(p.x, p.z)) return { kind: "rest", glyph: "rest", name: "Kugel Acres", sub: "The farm", frac: null }; } catch (e) { /* no farm */ }
    const n = nextPlace(s);
    if (!n.kind) return { kind: "hw", name: "Highway", frac: null };
    const near = n.a < NEAR_M && !n.down, mi = n.a / 1609;
    const dist = near ? "↗" : mi < 0.1 ? "NOW" : mi.toFixed(1) + " mi";
    const stage = near ? "ramp" : mi <= 0.55 ? "half" : mi <= 1.05 ? "one" : "far";
    const quietNow = rampWas && !near;          // (past the ramp the next exit's sign comes up quiet)
    rampWas = near;
    const sub = [n.town, n.down ? "other side" : null].filter(Boolean).join(" · ") || null;
    return { kind: n.kind, tab: n.tab, name: n.name, glyph: n.glyph, dist, sub, near, quietNow, frac: null, loud: n.name + "|" + stage };
}

// The coin counter on screen is her WALLET — every coin she has, the same number the shops and the title show — not
// "coins picked up this drive" (G.coins, which restarts at 0 and made a player think the game forgot her coins).
// Reading the wallet parses the save, so it's cached and re-read only when it changes (+ once a second as a net).
let walletShown = -1, walletAt = -1e9;
on("wallet", () => { walletShown = -1; });
on("shared:changed", () => { walletShown = -1; });
function walletCoins() {
    const now = performance.now();
    if (walletShown < 0 || now - walletAt > 1000) { walletShown = Math.floor(wallet.coins); walletAt = now; }
    return walletShown;
}

function updateHud(dt) {
    const G = ctx.G, car = ctx.car;
    H.setSpeed(car.speed * MPH);
    H.setCoins(walletCoins());
    H.setScore(G.score);
    H.setBoost(G.boost);
    // (a trip label of null = the open road: the next exit + how far; ctx.trip.prio = how much it matters on a phone's
    // objective line — a town's street name least of all, a story leg / the Shabbos countdown more)
    // The sign at the top (ci/exitsign): a town's street blade, JFK / a rest area's own sign, a trip leg / countdown, or
    // the open road's next-exit guide sign — one element, drawn like the real thing (hud.js › setSign).
    const tr = ctx.trip, tl = tr ? tr.label() : null;
    if (tr && tr.blade) { const b = tr.blade(); H.tripPrio(tr.prio != null ? tr.prio : H.OBJ.trip); H.setSign({ kind: "blade", name: b.street, sub: b.town, frac: null }, dt); }
    else if (tl == null) { H.tripPrio(0); let sg; try { sg = roadSign(car.s); } catch (e) { sg = { kind: "hw", name: "Highway", frac: null }; } H.setSign(sg, dt); }
    else { H.tripPrio(tr.prio != null ? tr.prio : H.OBJ.trip); H.setSign({ kind: "route", name: tl, frac: tr.progress(), loud: 0 }, dt); }
    // (a room's plaque — hud.js › roomSign — holds the top band for its few seconds, even over a phone's objective line)
    if (H.roomSignUp()) H.tripPrio(99);
    let hint = "";
    if (ctx.state === "playing" && !ctx.TEST) {
        // Browsers don't count controller buttons as a "user gesture", so sound
        // can't start until there's one click / tap / key press.
        if (!A.audio.ready && input.device === "gamepad") hint = "🔇 Click or tap the screen once to turn the sound on";
        else if (G.runTime < 9 && input.device === "gamepad") {
            hint = `${glyph("gas")} gas · ${glyph("brake")} brake · ${glyph("handbrake")} drift · ${glyph("boost")} nitro · ${glyph("honk")} horn · ${glyph("camera")} camera`;
        } else if (G.runTime < 9 && input.device === "keyboard") {
            hint = `${glyph("gas")} gas · ${glyph("brake")} brake · ${glyph("steer")} steer · ${glyph("boost")} nitro · ${glyph("honk")} horn · ${glyph("camera")} camera`;
        }
    }
    if (G.hint) hint = G.hint;
    H.padHint(hint);
    runHooks("hud", dt);
}

// AUTO graphics: slide the resolution to hold 60 fps, and step down a tier if that isn't enough (core/quality.js).
// The change itself waits for the START of the next frame, so the frame is drawn right after it, in the same task:
// resizing a WebGL canvas empties it, and a canvas resized AFTER its frame was drawn is shown empty until the next
// one — on an iPhone that is a white flash, every time AUTO slid the resolution.
let gfxPending = null;
function adaptQuality(intervalMs, workMs) {
    if (ctx.skipping || gfxPending === "tier") return;          // (a step is on its way: nothing more is asked for until it's taken)
    const r = adaptFrame(intervalMs, workMs);
    if (gfx.ask) timeChip();
    if (r) gfxPending = r === "tier" || gfxPending === "tier" ? "tier" : "res";
}
/** From the end of our work to the moment the chip is done with this picture (a fence behind the frame's last draw, looked at every few ms).
 *  Only while AUTO asks: a steady 30 fps is either a display held there or a chip that can't do more (core/quality.js). */
let fence = null;
function timeChip() {
    const gl = renderer.getContext(); if (fence || !gl.fenceSync || gl.isContextLost()) return;
    const f = fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); if (!f) return;
    gl.flush();
    const look = () => { if (gl.isContextLost()) { fence = null; return; } const ms = performance.now() - t0, done = gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED;
        if (!done && ms < 100) { setTimeout(look, 2); return; } gl.deleteSync(f); fence = null; chipTime(gfx.chipMs = ms); };
    setTimeout(look, 2);
}
function applyGfxPending() {
    const r = gfxPending;
    if (!r || pictureHeld()) return;          // (a new size empties the canvas, and while the last picture is held nothing draws it again: plain sky blue under a race's countdown)
    if (r === "tier" && !nextLevelReady(renderer, [ctx.scene, ctx.view && ctx.view.scene], underNext)) return;      // (its shaders first, a few a frame: core/warm.js › 4)
    gfxPending = null;
    if (r === "res") { renderer.setPixelRatio(gfx.pixelRatio * TC.scale); resize(); }
    else { applySettings(); if (asCanvas) { asCanvas.dispose(); asCanvas = null; } }
}
/** Run fn as if the level AUTO is stepping down to were on already: drawn the way the canvas is (below HIGH there is no bloom in between), shadows and the
 *  headlight as it has them. Into a tiny picture of its own that three takes for the canvas (its "XR" target): the canvas itself is never touched. */
let asCanvas = null;
function underNext(fn) {
    const T = TIERS[gfx.demoted] || gfx.T, S = renderer.shadowMap, was = S.enabled, auto = S.autoUpdate, rt = renderer.getRenderTarget(), lamp = ctx.lights.spot, lit = lamp && lamp.visible;
    if (!asCanvas) { asCanvas = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true, colorSpace: THREE.SRGBColorSpace, internalFormat: "RGBA8" }); asCanvas.isXRRenderTarget = true; }
    S.enabled = T.shadows; S.autoUpdate = false; if (lamp && !T.spot) lamp.visible = false;
    renderer.setRenderTarget(asCanvas);
    try { fn(); } finally { renderer.setRenderTarget(rt); S.enabled = was; S.autoUpdate = auto; if (lamp) lamp.visible = lit; }
}
/** Tests: AUTO asked for a change ("res" / "tier") — it lands at the top of the next frame. */
ctx.gfxDebug = { queue(r) { gfxPending = r; return true; }, get pending() { return gfxPending; }, timeChip };

document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
// 🗂️ She opened the game in another tab / window: that one has the save now (core/save.js), this one stands still and says so.
on("save:elsewhere", () => {
    if (document.getElementById("elsewhere")) return;
    ctx.hold = true; A.holdAll(true); if (document.pointerLockElement) document.exitPointerLock();
    const box = document.createElement("div"); box.id = "elsewhere"; box.className = "screen"; box.setAttribute("role", "dialog");
    box.innerHTML = `<div class="card loading-card"><div class="logo"><span class="l1">LULU'S</span><span class="l2">ROAD TRIP</span></div><p><b>Lulu is driving in another tab.</b></p><div class="menu"><button class="btn pink focus">Play here instead</button></div></div>`;
    document.body.appendChild(box);
    const here = () => { box.querySelector("button").disabled = true; location.reload(); }, b = box.querySelector("button");
    b.addEventListener("click", e => { e.stopPropagation(); here(); }); b.focus();
    // (the game's own loop stands still: a controller's ✕ / A is read here — a new press, not the one still held down)
    let was = true; const pad = () => { let now = false; try { for (const p of navigator.getGamepads()) if (p && p.buttons[0] && p.buttons[0].pressed) now = true; } catch (e) { /* none */ } if (now && !was && !document.hidden) return here(); was = now; requestAnimationFrame(pad); }; pad();
});
if (!tab.mine && !document.hidden) emit("save:elsewhere");
document.getElementById("pauseBtn").addEventListener("click", () => { A.unlockAudio(); pause(); });
// (capture: before the features' own listeners, whose synths share the context it makes — audio.js › sharedAudio)
window.addEventListener("pointerdown", () => A.unlockAudio(), { passive: true, capture: true });
window.addEventListener("keydown", () => A.unlockAudio(), { passive: true, capture: true });
// iOS (Safari + the app's WKWebView) only counts touchend / click as the gesture that may
// start audio — and after a phone call, an ad or the app going to the background its
// AudioContext comes back "interrupted": the next touch resumes it.
window.addEventListener("touchend", () => A.unlockAudio(), { passive: true, capture: true });
window.addEventListener("click", () => A.unlockAudio(), { passive: true, capture: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden && A.audio.started) A.unlockAudio(); });

// test hook for scripts/smoke3d.js
window.__lulu3d = {
    ctx, setState, startRun, resetRun, endRun, damage, addCoins, emit, on, input, wallet, KO,
    get state() { return ctx.state; },
    get car() { return ctx.car; }, get world() { return ctx.world; }, get traffic() { return ctx.traffic; },
    get game() { return ctx.G; }, get frames() { return ctx.frames; },
    start: (mode = "story") => startRun({ mode }),
    // menus: reach any title / pause item, even one tucked into a sub-menu
    openMenuItem, revealMenuItem, titleLabels, openView, get titleView() { return titleView(); }, H,
    renderer, gfx,
    // the fast test clock (core/testclock.js): is it on · gates · one real frame for a screenshot (then restore)
    get fast() { return TC.on; }, TC, setGate, gateHit, clearGate, runAdd, realFrame,
    /** fast clock: draw the frame now, for a check that reads the picture right after (always: a frame drawn in an
     *  earlier browser frame has been shown, and a shown WebGL picture is gone from the canvas's buffer) */
    drawNow() {
        if (!ctx.world || !ctx.car) return true;
        // (at FULL size: on the small canvas a close wall loses its texture and reads as one flat colour — qa7's flat
        //  check. Back to the small canvas on the next frame)
        if (TC.scale !== 1 && !TC.restore && !pictureHeld()) { renderer.setPixelRatio(gfx.pixelRatio); TC.restore = () => { renderer.setPixelRatio(gfx.pixelRatio * TC.scale); TC.restore = null; }; }
        present(0, true); TC.drawn = ctx.frames;
        return true;
    },
    get drawnFrame() { return TC.drawn; },
    afterShot() { TC.shooting = false; if (TC.restore && !pictureHeld()) TC.restore(); return true; },
};

boot();
