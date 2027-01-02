// features/atmos — ATMOSPHERE: time of day, weather and ambient life.
//
//   🌅 Cruise has a day: morning → noon → golden hour → sunset → night → dawn, one
//      cycle ≈ 30 minutes — a long dusk, a short night: core/daytime.js SPLIT (the clock is saved, so the next drive picks up where you
//      left off). Sun angle + colour, hemi light, sky and fog all follow it, blended
//      OVER the journey's per-leg palette (noon = the leg's own look). At night:
//      headlights (a real spot light on medium/high + a fake beam on the road),
//      glowing head/tail lights on traffic, street lamps with light pools, lit
//      windows, stars and the moon.
//   🌧️ Weather (Cruise): rain with streaks, splashes, spray and a wet road, storms
//      with lightning + thunder, fog banks, snow (around Chanukah, or rarely), a
//      rainbow after the rain; drops + wipers on the windscreen in "Lulu's eyes".
//   🐦 Ambient life (any run): bird flocks that scatter when you honk, a banner
//      plane with family messages, hot-air balloons, autumn leaves behind the car.
//   📖 Story mode keeps the journey's lighting: we only add night touches (stars,
//      moon, car lights, windows) where the leg itself is dark (the Vegas Strip).
//
// Files: common.js (state S, helpers) · sky.js (time of day, sky shell, stars,
// clouds, rainbow) · lights.js (glows, pools, headlights, lamps, windows) ·
// weather.js (rain/snow/fog/lightning, windscreen) · life.js (birds, plane,
// balloons, leaves) · sfx.js (synth sounds).
//
// Everything is gated by ctx.enabled("atmos"): tests opt in with ?test&enable=atmos.
// Service: ctx.atmos { info(), night, debug: { time(nameOrT), freeze(on), weather(kind, strength, instant), strike(), flock(kind), plane(text), balloon(), clearLife(), leaves() } }
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { autoDrive } from "../../core/driving.js";
import { S, quality, QMUL, worldVisible, say, said, smooth, clamp } from "./common.js";
import { skyTick, skyVisuals, skyHide, skyRestore, skyKeep, skyInfo, TIMES, phaseName, skyShell, skyParts } from "./sky.js";
import { lightsBoot, lightsFirst, lightsLevel, lightsTick, lightsHide, lightsInfo, syncLamps, addLamps } from "./lights.js";
import { weatherBoot, weatherTick, weatherVisuals, weatherHide, weatherInfo, weatherReset, startWeather, strike, W, weatherParts } from "./weather.js";
import { lifeTick, lifeClear, lifeHide, lifeShow, lifeInfo, spawnFlock, spawnPlane, spawnBalloon } from "./life.js";
import * as sfx from "./sfx.js";
import { advance as dayAdvance, clockFor } from "../../core/daytime.js";
import { snapshotLook, look, dress, undress } from "./dress.js";

const saved = store("atmos", { clock: TIMES.morning });
S.clock = typeof saved.clock === "number" ? ((saved.clock % 1) + 1) % 1 : TIMES.morning;

let lastT = -1, shown = false, offDone = true, frozen = false, phase = "", saveT = 0, lightsSaid = false, ownClock = null;

function hideAll() {
    skyRestore();
    if (!shown) return;
    shown = false;
    skyHide(); lightsHide(); weatherHide(); lifeHide();
    sfx.hush();
}

function tick(dt) {
    if (!ctx.world || !ctx.car || !ctx.camera) return;
    if (ctx.time === lastT) return;            // once per game step, whichever hook gets here first
    lastT = ctx.time;
    if (!ctx.enabled("atmos")) return;
    const st = ctx.state;
    // a party (features/party) gets the Cruise day + weather too, but driven by the shared
    // party clock + seed so every friend sees the same sky (see ctx.party.atmos*)
    // (🌍 with friends on her OWN run too — ctx.party.inWorld: one sky for the group; her own Cruise day waits in ownClock)
    const party = !!(ctx.party && ctx.party.active && (ctx.G.mode === "party" || ctx.party.inWorld) && ctx.party.atmosClock);
    // 🌍 online in a Cruise (not a group): ONE sky for everyone, from the world clock (multiplayer's ctx.mp.worldSky)
    const WS = ctx.mp && ctx.mp.worldSky;
    const world = !party && ctx.G.mode === "cruise" && st !== "title" && st !== "loading" && !!WS && WS.on();
    const sky = party ? { clock: ctx.party.atmosClock, weather: ctx.party.atmosWeather } : world ? WS : null;
    // the world feature's live home street keeps the day + weather on the title (on the device's clock)
    let titleClock = null;
    if (st === "title" && typeof ctx.atmos.titleClock === "function") { try { titleClock = ctx.atmos.titleClock(); } catch (e) { titleClock = null; } }
    // a feature may drive the Cruise-style day itself: G.atmosClock() → 0..1 (shabbos: the sunset IS
    // the deadline); G.atmosClear keeps the sky clear. The Cruise clock is put back afterwards.
    const own = typeof ctx.G.atmosClock === "function" && st !== "title" && st !== "loading";
    if (own) {
        if (ownClock === null) ownClock = S.clock;
        try { S.clock = ((ctx.G.atmosClock() % 1) + 1) % 1; } catch (e) { /* keep the last clock */ }
    } else if (ownClock !== null) { S.clock = ownClock; ownClock = null; }
    const mode = st === "loading" || (st === "title" && titleClock == null) ? "off" : ctx.G.mode === "cruise" || party || own || titleClock != null ? "cruise" : "base";
    if (titleClock != null && !frozen) S.clock = ((titleClock % 1) + 1) % 1;      // (a debug freeze holds on the title too: the device's hour isn't the test's noon)
    S.mode = mode;
    if (mode === "off") {
        if (!offDone) {
            offDone = true;
            hideAll();
            lifeClear();
            weatherReset();
            S.night = S.lightsOn = 0;
        }
        S.active = false;
        return;
    }
    offDone = false;
    S.dt = ctx.paused ? 0 : Math.min(dt, 0.1);
    S.time += S.dt;
    S.quality = quality();
    S.q = QMUL[S.quality] || 1;
    S.camPos.copy(ctx.camera.position);
    const def = ctx.states[st] || {};
    S.fp = !!(ctx.cam && ctx.cam.mode === 2 && def.driving && !def.camera && !(ctx.foot && ctx.foot.active));
    try { S.biome = (ctx.world.biomeAt(ctx.car.s) || {}).name || ""; } catch (e) { S.biome = ""; }

    // 🇮🇱 (ci/il-street) abroad the sky is that country's own: ctx.region.weather() → { kind, strength, fair, cover } | null (features/ilstreet/sky.js: off the
    //  shared clock, so friends there are under the same one); the hour, the wind and the stars stay the world's
    const away = !own && mode === "cruise" && ctx.region && ctx.region.abroad && typeof ctx.region.weather === "function" ? ctx.region.weather() : null;
    // the clock runs while you drive (or walk) in Cruise
    if (sky && !own) {
        if (ctx.G.mode !== "party" && ownClock === null) ownClock = S.clock;
        // (a test's / dev's debug pin — debug.freeze(), debug.weather(kind) — wins over the shared sky: sweepcamera's
        //  "a clear noon" walked into the world clock's night + rain online, a dark street the watchdog read as 'flat')
        if (!frozen) S.clock = sky.clock();
        const pw = W.pinned || away ? null : sky.weather();
        if (pw && (pw.kind !== W.kind || !W.forced)) { W.forced = true; W.party = true; startWeather(pw.kind, pw.strength, false, 9999); }
        // 🌍 the world's sky details (multiplayer's worldSky: the rainbow, the wind, the clouds, the lightning — weather.js)
        W.sky = world ? sky : null;
        if (world) {
            if (!away && sky.rainbow && sky.rainbow()) W.rainbowT = Math.max(W.rainbowT, 1);
            if (sky.wind) { const [wx, wz] = sky.wind(); S.wind.set(wx || 0.01, 0, wz); }
            if (sky.fair && !away) W.fairCloud = sky.fair();
        }
    } else if (W.party && !away) { W.party = false; W.forced = false; W.sky = null; }
    W.away = away && !W.pinned ? away : null;
    if (W.away) { W.fairCloud = away.fair; if (away.kind !== W.kind || !W.forced || Math.abs(away.strength - W.strength) > 0.04) { W.forced = true; W.party = true; startWeather(away.kind, away.strength, false, 9999); } }
    if (own && ctx.G.atmosClear) { if (W.kind !== "clear" && !W.forced) startWeather("clear"); W.t = Math.max(W.t, 30); }
    if (!sky && !own && mode === "cruise" && S.dt && !frozen && (st === "playing" || st === "footRun" || st === "intro" || st === "wrecked")) {
        S.clock = dayAdvance(S.clock, S.dt);        // (core/daytime.js: ~30 real minutes a day, a short night)
        saveT += S.dt;
        if (saveT > 5) { saveT = 0; saved.clock = S.clock; saveSoon(); }
    }

    // the title's LOOK (ci/icons): the title is always shown at its best light — ctx.atmos.titleLook() → a clock to DRAW,
    // the real clock stays underneath (put back at the end of this tick: the game, saves, Shabbos, seasons never see the
    // look). Leaving the title the drawn sky eases to the real time over LOOK_EASE s — a tiny time-lapse, never a snap.
    const real = S.clock;
    let lk = null;
    if (st === "title" && !frozen && typeof ctx.atmos.titleLook === "function") { try { lk = ctx.atmos.titleLook(); } catch (e) { lk = null; } }
    if (lk != null) { titleLk.from = lk; titleLk.t = 0; S.clock = lk; }
    else if (titleLk.from != null) {
        titleLk.t += Math.min(dt, 0.1);
        const k = Math.min(1, titleLk.t / LOOK_EASE), e = k * k * (3 - 2 * k);
        let d = real - titleLk.from; d -= Math.round(d);              // (the short way round the day)
        S.clock = (((titleLk.from + d * e) % 1) + 1) % 1;
        if (k >= 1) titleLk.from = null;
    }
    const looking = S.clock !== real;
    try { lookedTick(st, mode, own, looking, real); } finally { S.clock = real; }
}
/** What the sky and the weather are drawn with: made by now, none of it to be seen by that (fivemin/ahead.js: Story Mode's first page shows none of it, and its first button waited for all ten shaders). */
export const skyAndWeather = () => [...skyParts(), ...weatherParts()];
const LOOK_EASE = 2.4;      // (lookpass6: the look is ≤ 1.5 h off the real hour now — a slow, small ease as the camera pushes in)
const titleLk = { from: null, t: 0 };
function lookedTick(st, mode, own, looking, real) {
    const vis = worldVisible();
    S.active = vis;
    if (!vis) { hideAll(); return; }     // an interior set / a menu-only scene: freeze, keep quiet
    weatherTick(S.dt);
    skyTick();
    S.lightsOn = clamp(Math.max(smooth(0.18, 0.55, S.night), S.rain * 0.8, S.fog * 0.9, S.snow * 0.55, S.indoor * 1.2)) * S.beams;
    if (!shown) { shown = true; lifeShow(); }
    skyVisuals(S.dt);
    lightsTick(S.dt);
    weatherVisuals(S.dt);
    lifeTick(S.dt);
    if (looking) phase = phaseName(real);      // (the look's golden hour → the real night: no "night falls" toast)
    else if (mode === "cruise" && !own) announcePhase();
    snapshotLook();          // what a cutscene set should look like if one opens now (dress.js)
}

function announcePhase() {
    const p = phaseName(S.clock);
    if (p === phase) return;
    const prev = phase;
    phase = p;
    if (!prev) return;
    if (p === "golden") say("🌇 Golden hour — Avigail would want a selfie", "gold");
    else if (p === "night" && !lightsSaid) lightsSaid = say("🌙 Night falls — headlights on!", "", 6);
    else if (p === "morning" && prev === "dawn") say("🌅 Good morning, Lulu! Ima says eat breakfast", "pink");
    if (p !== "night") lightsSaid = false;
}

// ── tick sources: HUD states (after the world + camera moved), driving cutscenes,
//    menus over the road (game over), and — for anything else that still shows the
//    road — right before the scene renders.
hook("hud", dt => tick(dt));
hook("update", dt => { const def = ctx.states[ctx.state]; if (!def || !def.hud) tick(dt); }, -50);
hook("titleCamera", dt => { tick(dt); return false; }, 40);
const driver = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
driver.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
driver.geometry.setDrawRange(0, 0);
driver.frustumCulled = false;
const late = () => { if (lastT !== ctx.time && lastT >= 0) tick(Math.max(0, Math.min(0.05, ctx.time - lastT))); else if (shown) skyKeep(); };
// (the world's own picture: before the draw, never in the middle of it. LOW pulls the fog in while it draws (app.js › paintWorld): a tick in
//  there took that, its own rain and all, for a new daylight to start from — every shop visited in the rain made the town darker, till it was black)
hook("prerender", late, 60);
driver.onBeforeRender = () => { if (ctx.view) late(); };

// test-only cruise control (ctx.atmos.debug.cruise): keeps screenshots on the road
let autoSpeed = 0;
hook("controls", (ctl, dt) => { if (autoSpeed > 0 && ctx.TEST) Object.assign(ctl, autoDrive(dt, 1.75, autoSpeed)); }, -100);

on("lights", () => { lightsFirst(); on("gfx", lightsLevel); });
on("boot", () => {
    if (!ctx.enabled("atmos")) return;
    lightsBoot();
    weatherBoot();
    ctx.scene.add(driver);
});
on("run:start", () => {
    if (!ctx.enabled("atmos")) return;
    lifeClear();
    syncLamps();
    phase = ""; lightsSaid = false;
});
on("run:end", ({ G } = {}) => { if (G && G.mode === "party") return; saved.clock = ownClock !== null ? ownClock : S.clock; saveSoon(); });   // (a party's sky is the party's, not my Cruise day)

// ── the service (+ test / debug hooks) ────────────────────────────────────
ctx.atmos = {
    get night() { return S.night; },
    get clock() { return S.clock; },
    /** "cruise" (the day cycle runs: the sky's hour is the world's — storefronts/hours.js worldNow) | "base" | "off". */
    get mode() { return S.mode; },
    get weather() { return W.kind; },
    /** 😴 She slept: her own sky goes on to hour h (the next time it comes round). Online + in a party the sky is everybody's: false, it stays. */
    sleepTill(h) { const WS = ctx.mp && ctx.mp.worldSky; if (S.mode !== "cruise" || (WS && WS.on()) || (ctx.party && ctx.party.active)) return false; S.clock = clockFor(h); return true; },
    /** Under a roof out of doors (a booth's counter): the rain / snow in front of the camera goes; on = false when she steps out. */
    roof(on) { S.roof = !!on; },
    /** A roof out of doors that stands there for good (the shuk's lane, a barn, a tunnel): fn(the lens's position) → is it under it?
     *  Asked only while something falls. */
    shelter(fn) { S.shelters.push(fn); },
    /** The sun, the moon + the evening's glow as drawn (uniforms, only to read; null before the first sky). */
    get shell() { return skyShell(); },
    /** How wet the road is 0..1 (core/gfx.js puts the sky in a wet road). */
    get wet() { return S.wet; }, get snowCover() { return S.snowCover; },
    /** Inside a road tunnel 0..1 (features/landmarks): the sun dims, the headlights come on. */
    headlights(k = 1, pool = 1) { S.beams = clamp(k); S.pool = pool; },      // (0 = switched off: Story Mode, chapter 2; 1 = as the hour and the weather want them)
    indoorDim(k) { S.indoor = Math.max(0, Math.min(1, k || 0)); },
    /** 💡 A place's own lamps: a flare + a pool of light each after dark, no draw call of their own (lights.js › addLamps). */
    addLamps,
    /** The world's current sky + light + weather (what the driving scene last showed) — see dress.js. */
    look,
    /** Dress an outdoor cutscene set in that sky: dress(set, { lamps: [[x, y, z]…], sky, stars, fog, lights, weather }). */
    dress, undress,
    info() {
        return Object.assign({ mode: S.mode, active: S.active, clock: S.clock, phase: phaseName(S.clock), w: S.w, night: S.night, lightsOn: S.lightsOn,
            day: S.day, baseNight: S.baseNight, quality: S.quality, fp: S.fp, biome: S.biome, cloud: S.cloud, said: said.slice() },
        { sky: skyInfo(), lights: lightsInfo(), weather: weatherInfo(), life: lifeInfo() });
    },
    debug: {
        /** Jump the clock: a name (morning, noon, afternoon, golden, sunset, dusk, night, dawn) or 0..1. */
        /** The sky as it is at this hour at once: no easing on from the title's look (Story Mode sets a scene up behind black). */
        settle() { titleLk.from = null; lastT = -1; tick(0); return S.night; },
        time(t) { S.clock = typeof t === "string" ? TIMES[t] : ((t % 1) + 1) % 1; phase = phaseName(S.clock); return S.clock; },
        freeze(on = true) { frozen = !!on; return frozen; },
        /** weather("rain" | "fog" | "snow" | "clear", strength, instant) — pins it until weather(null). */
        weather(kind, strength = 1, instant = true) {
            if (kind == null) { W.forced = false; W.pinned = null; return "auto"; }
            W.forced = true; W.pinned = { kind, strength };     // (over the shared sky; a reset — the title / the loading screen — clears it, like forced)
            startWeather(kind, strength, instant, 9999);
            return kind;
        },
        rainbow(sec = 40, instant = true) { W.rainbowT = sec; if (instant) S.rainbow = 1; return true; },
        strike() { strike(); return true; },
        flock(kind = "ground", opts) { const f = spawnFlock(kind, opts || {}); return f ? f.birds.length : 0; },
        plane(text) { const p = spawnPlane(text); return p ? p.text : ""; },
        balloon(opts) { spawnBalloon(opts || {}); return true; },
        /** Tests: clear the random sky life now (a banner plane, balloons, flocks) — perf measurements compare like with like. */
        clearLife() { lifeClear(); return true; },
        /** Tests: hold Lulu in the inside lane at `speed` m/s (0 / null = hands back to the player). */
        cruise(speed) { autoSpeed = speed || 0; return autoSpeed; },
    },
};
