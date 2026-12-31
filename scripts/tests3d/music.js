// 🎵 Music (audio.js setMusic): ONE song at a time.
//   • a change of track: the old song goes down, then the new one comes up — never two at once, not for a moment (owner, on an
//     iPad, 2026-12-31: "music seems to overlap … when I went into a car and when I went into a store")
//   • a phone's own ways (LATE below): play() comes through late, so a pause() before it is lost; iOS starts a song again by
//     itself; an ad, the app in the background, music off: nothing sounds, whatever is asked for meanwhile
//   • getting into the car with a 📻 station on: not one bar of the game's driving song first
//   • on an iPhone a page can't set a song's volume (a set reads back for a moment, then it's 1 again): there the
//     switch is instant, and the old track STOPS. (The bug this guards: the fade waited for a volume that never came
//     down, so every "faded out" track kept playing under the next — parking, then driving, then walking… a pile-up.)
//   • the real game flow (drive → the Parking Challenge on a rest area's lot → driving → on foot → back in the car) never has two songs
//     sounding once a switch has settled
const AUDIO = `import("./js/audio.js")`;
const EAR = require("../lib/ear.js");
module.exports = {
  name: "music",
  query: "",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const wait = ms => t.L(`new Promise(r => setTimeout(() => r(true), ${ms}))`);
    const now = () => t.L(`${AUDIO}.then(m => m.musicPlaying())`);
    const set = src => t.L(`${AUDIO}.then(m => (m.setMusic(${JSON.stringify(src)}), true))`);
    const only = (st, src) => st.playing.length === 1 && st.playing[0].src === src && st.fading === 0;

    await t.page.addInitScript(EAR); await t.boot();
    const ear = () => t.L(`(__ear.count(), { most: __ear.most, both: Math.round(__ear.both), bad: __ear.bad, log: __ear.log.slice(), late: __ear.late })`), fresh = (late = 0) => t.L(`(__ear.late = ${late}, __ear.reset(), true)`);
    const alone = e => e.most <= 1 && e.both === 0;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");                                           // (a real key press, one the game doesn't use: the browser lets audio play)
    await t.L(`${AUDIO}.then(m => (m.unlockAudio(), m.audio.musicOn || m.toggleMusic(), true))`);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await wait(400);
    let st = await now();
    if (!st.playing.length) { t.check("(this browser won't play audio: nothing to check)", true); return; }
    t.check("driving: one song", only(st, "../luludriving.mp3"), JSON.stringify(st));

    // ── a browser that can set volume: a crossfade, and then ONE song ──
    t.check("this browser can fade", st.canFade === true, JSON.stringify(st));
    let e;
    await fresh();
    await set("../parking.mp3");
    await wait(1200);
    st = await now(); e = await ear();
    t.check("a change of track: the new song, at full level", only(st, "../parking.mp3") && Math.abs(st.playing[0].vol - 0.32) < 0.01, JSON.stringify(st));
    t.check("…and never two songs at once, not for a moment", alone(e), JSON.stringify(e));
    await fresh();
    await set("../luludriving.mp3"); await set("../walking.mp3"); await set("../salon.mp3"); await set("../luludriving.mp3");
    await wait(1200);
    st = await now(); e = await ear();
    t.check("four quick changes: one song at the end", only(st, "../luludriving.mp3") && Math.abs(st.playing[0].vol - 0.32) < 0.01, JSON.stringify(st));
    t.check("…and never two of them together on the way", alone(e), JSON.stringify(e));

    // ── a slow phone: play() comes through 300 ms late, and a pause() before that is lost ──
    for (const [what, songs] of [["one change", ["../walking.mp3"]], ["out of the car, into a shop, out again, all in a breath", ["../parking.mp3", "../court.mp3", "../walking.mp3", "../luludriving.mp3"]]]) {
      await fresh(300);
      for (const src of songs) { await set(src); await wait(250); }
      await wait(1500);
      st = await now(); e = await ear();
      t.check(`late play(), ${what}: only the last song`, only(st, songs[songs.length - 1]) && alone(e), JSON.stringify([st, e]));
    }
    await fresh(300);
    await set("../court.mp3"); await wait(300); await t.L(`${AUDIO}.then(m => (m.setMusic(null), true))`);
    await wait(900); st = await now();
    t.check("late play(), then no music wanted: silence", st.playing.length === 0, JSON.stringify(st));
    await fresh(); await set("../luludriving.mp3"); await wait(900);
    await t.L(`(__ear.byItself("parking.mp3"), true)`); await wait(200); st = await now();
    t.check("a song that starts by itself (iOS, after a call) is stopped", only(st, "../luludriving.mp3"), JSON.stringify(st));

    // ── an ad; the app in the background; music off ──
    const silent = x => x.playing.length === 0;
    await fresh();
    await t.L(`${AUDIO}.then(m => (m.holdAll(true), true))`); await wait(100); await set("../walking.mp3"); await t.L(`${AUDIO}.then(m => (m.unlockAudio(), true))`); await wait(700);
    st = await now(); t.check("under an ad nothing sounds, not after another song was asked for or a tap", silent(st), JSON.stringify(st));
    await t.L(`${AUDIO}.then(m => (m.holdAll(false), true))`); await wait(700);
    st = await now(); e = await ear(); t.check("…after it the one that's wanted now", only(st, "../walking.mp3") && alone(e), JSON.stringify([st, e]));
    await fresh(300);
    const hide = h => t.L(`(Object.defineProperty(document, "hidden", { configurable: true, get: () => ${h} }), document.dispatchEvent(new Event("visibilitychange")), true)`);
    await set("../court.mp3"); await hide(true); await wait(900);
    st = await now(); t.check("the app in the background: silence", silent(st), JSON.stringify(st));
    await hide(false); await t.L(`import("./js/core/screens.js").then(m => (m.resume(), true))`); await wait(1200);       // (the game paused itself: ▶ goes on)
    st = await now(); e = await ear(); t.check("…back again: the wanted song, alone", only(st, "../court.mp3") && alone(e), JSON.stringify([st, e]));
    await fresh(300);
    await set("../walking.mp3"); await wait(250); await t.L(`${AUDIO}.then(m => (m.toggleMusic(), true))`); await wait(900);
    st = await now(); t.check("music switched off in the middle of a change: silence", silent(st), JSON.stringify(st));
    await set("../salon.mp3"); await wait(500); await t.L(`${AUDIO}.then(m => (m.toggleMusic(), true))`); await wait(900);
    st = await now(); t.check("…and on again: one song", only(st, "../salon.mp3"), JSON.stringify(st));
    await fresh(); await set("../luludriving.mp3"); await wait(900);

    // ── the 📻: with a station on she gets in, and the driving song isn't heard first ──
    if (await g(`!!(ctx.hustle && ctx.hustle.radio)`)) {
      await g(`(ctx.hustle.radio.tune("country"), true)`); await wait(700); await fresh();
      await set("../walking.mp3"); await wait(100); await t.L(`${AUDIO}.then(m => (m.setMusic("../luludriving.mp3"), true))`); await t.frames(3); await wait(900);
      st = await now(); e = await ear(); t.check("a station is on: the game's own pick doesn't get a bar in between", st.playing.length === 1 && /assets\/music/.test(st.playing[0].src) && !e.log.includes("luludriving.mp3") && alone(e), JSON.stringify([st, e]));
      await g(`(ctx.hustle.radio.tune("auto"), true)`); await wait(900);
    }

    // ── Apple's browsers: the song stays out of the page's own sound chain (holes and old bits: heard as crackling) ──
    const mf = () => t.L(`${AUDIO}.then(m => m.musicMuffleInfo())`), foot = k => t.L(`${AUDIO}.then(m => (m.setMusicMuffle(${k}), true))`);
    await t.L(`(Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148" }), ${AUDIO}.then(m => (m.debugReprobe(), true)))`);
    await wait(400); await t.L(`(window.__cmes = 0, window.__cme = AudioContext.prototype.createMediaElementSource, AudioContext.prototype.createMediaElementSource = function (el) { window.__cmes++; return window.__cme.call(this, el); }, true)`);
    await set("../salon.mp3"); await wait(700); await g(`(ctx.paused = true, true)`); await foot(0.72);      // (paused: features/feel sets the muffle in every frame she drives) await wait(500);
    st = await now(); t.check("iPad, on foot: a little quieter, not through the page's sound chain", (await t.L(`window.__cmes`)) === 0 && st.playing.length === 1 && st.playing[0].vol < 0.27 && st.playing[0].vol > 0.15, JSON.stringify([st, await mf()]));
    await foot(0); await wait(500); st = await now(); t.check("iPad: …and as it was in the car", Math.abs(st.playing[0].vol - 0.32) < 0.01, JSON.stringify(st));
    await g(`(ctx.paused = false, true)`);
    await t.L(`(AudioContext.prototype.createMediaElementSource = window.__cme, delete navigator.userAgent, ${AUDIO}.then(m => (m.debugReprobe(), true)))`); await wait(400);

    // ── an iPhone: volume can't be set; a set reads back until the next task, then it's 1 again ──
    await t.L(`(() => { const tmp = new WeakMap();
      Object.defineProperty(HTMLMediaElement.prototype, "volume", { configurable: true,
        get() { return tmp.has(this) ? tmp.get(this) : 1; },
        set(v) { tmp.set(this, v); setTimeout(() => tmp.delete(this), 0); } });
      for (const el of __ear.all) __ear.setV(el, 1);
      return true; })()`);
    await t.L(`${AUDIO}.then(m => (m.debugReprobe(), true))`);
    await wait(400);
    st = await now();
    t.check("iPhone: the game notices it can't set a song's volume", st.canFade === false, JSON.stringify(st));
    for (const src of ["../parking.mp3", "../luludriving.mp3", "../walking.mp3", "../luludriving.mp3", "../court.mp3"]) {
      await fresh(); await set(src); await wait(250);
      st = await now(); e = await ear();
      t.check(`iPhone: → ${src.slice(3)} is the only song, at once`, only(st, src) && alone(e), JSON.stringify([st, e]));
    }
    await wait(1200);
    st = await now();
    t.check("iPhone: …and it stays one song", only(st, "../court.mp3"), JSON.stringify(st));
    // even if the game had guessed wrong about this phone, a "fade" still ends (it counts its own steps)
    await t.L(`${AUDIO}.then(m => { m.debugReprobe(); return true; })`);
    await t.L(`(() => { const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "volume"); const tmp = new WeakMap();
      Object.defineProperty(HTMLMediaElement.prototype, "volume", { configurable: true, get() { return tmp.has(this) ? tmp.get(this) : 1; }, set(v) { tmp.set(this, v); } });
      window.__volBack = () => Object.defineProperty(HTMLMediaElement.prototype, "volume", d); return true; })()`);
    await wait(400);                                               // (the probe now believes volume works…)
    await t.L(`(() => { const tmp = new WeakMap(); Object.defineProperty(HTMLMediaElement.prototype, "volume", { configurable: true,
        get() { return tmp.has(this) ? tmp.get(this) : 1; }, set(v) { tmp.set(this, v); setTimeout(() => tmp.delete(this), 0); } }); return true; })()`);
    await set("../parking.mp3"); await set("../luludriving.mp3"); await set("../walking.mp3");
    await wait(1500);
    st = await now();
    t.check("a fade on a phone that can't fade still ENDS: one song", only(st, "../walking.mp3"), JSON.stringify(st));
    await t.L(`${AUDIO}.then(m => (m.debugReprobe(), true))`);
    await wait(400);

    // ── the real flow on that iPhone: the parking lot and back, out of the car and back in ──
    await set("../luludriving.mp3");
    // (the Parking Challenge is played on a rest area's lot: plan one, unlock it, pull into its START box)
    await t.L(`import("./js/core/save.js").then(m => (m.shared.update(s => { s.parkingUnlocked = true; }), true))`);
    await g(`ctx.exits.debug.restAhead(320)`);
    await t.until(`__lulu3d.ctx.parking.debug.courses().length > 0`, "a rest area's 🅿️ course", 20000);
    await g(`ctx.parking.debug.toBox()`);
    await t.until(`__lulu3d.state === "parking"`, "the parking challenge starts", 8000);
    await t.frames(10); await wait(400);
    st = await now();
    t.check("iPhone: the Parking Challenge → only the parking song", only(st, "../parking.mp3"), JSON.stringify(st));
    await g(`ctx.parking.debug.endRun("quit")`);
    await t.until(`__lulu3d.state === "playing"`, "back to driving", 4000);
    await t.frames(4); await wait(400);
    st = await now();
    t.check("iPhone: …and back to driving → only the driving song", only(st, "../luludriving.mp3"), JSON.stringify(st));
  },
};
