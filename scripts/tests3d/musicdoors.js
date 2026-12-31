// 🎵 ONE SONG AT A TIME, THROUGH REAL DOORS (owner, on an iPad, 2026-12-31: "music seems to overlap … when I went into a car and when I went into a
// store … sounds that are glitching out and playing on top of the music"). Out of the car → into a room with its own song → out → back into the car with
// a 📻 station on, once at a walk and once in a hurry, on a phone whose play() comes through late (scripts/lib/ear.js hears what really sounds):
//   • never two songs at once, and no song in between that nobody asked for
//   • no loop left running twice: not in the street's sounds, not the air of a room she has left
const EAR = require("../lib/ear.js");
module.exports = {
  name: "musicdoors", query: "&enable=hustle,interiors,cityhall,foot,feel,life,law",
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { best: 1000, settings: { quality: "low", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, AU = `import("./js/audio.js")`, wait = ms => t.L(`new Promise(r => setTimeout(() => r(true), ${ms}))`);
    await t.page.addInitScript(EAR);
    // (what the game's own synth starts, by the file that asked for it: printed, and the loops counted)
    await t.page.addInitScript(`(() => { window.__src = []; const note = (n, loop) => { const l = (new Error().stack || "").split("\\n").slice(3).map(x => (x.match(/js\\/(.+?\\.js)/) || [])[1]).filter(Boolean); __src.push((loop ? "LOOP " : "") + n + " " + [...new Set(l)].slice(0, 3).join(" < ")); };
      for (const C of ["OscillatorNode", "AudioBufferSourceNode"]) { const P = window[C].prototype, own = P.start || AudioScheduledSourceNode.prototype.start; P.start = function (...a) { note(C.slice(0, 5), !!this.loop); return own.apply(this, a); }; } })();`);
    await t.boot();
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");
    await t.L(`${AU}.then(m => (m.unlockAudio(), m.audio.musicOn || m.toggleMusic(), true))`);
    await g(`(ctx.hustle.hold(1e6), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 0, ctx.hustle.radio.tune("country"), true)`);
    await wait(1200);
    const ear = () => t.L(`(__ear.count(), { most: __ear.most, both: Math.round(__ear.both), bad: __ear.bad, log: __ear.log.slice(), src: __src.splice(0) })`);
    const now = () => t.L(`${AU}.then(m => ({ want: m.musicSrc(), on: m.musicPlaying().playing.map(p => p.src) }))`);
    const one = n => n.on.length === 1 && n.on[0] === n.want;
    const leg = async (what, late, act, there, allowed) => {
      await t.L(`(__ear.late = ${late}, __ear.reset(), __src.length = 0, true)`); await act();
      if (!await t.until(there, what, 60000)) return false;
      await t.frames(6); await wait(1500);
      const e = await ear(), n = await now();
      t.check(`${what}: one song at a time`, e.most <= 1 && e.both === 0, JSON.stringify([e.bad, e.both + " ms together", e.log]));
      t.check(`${what}: …the one that belongs here`, one(n) && allowed.test(n.want), JSON.stringify(n));
      t.check(`${what}: …and none in between that nobody asked for`, e.log.every(x => allowed.test(x)), e.log.join(", "));
      const loops = await t.L(`${AU}.then(m => { const seen = {}, bad = []; for (const h of m.spatial.list()) { const k = h.kind + "@" + h.x + "," + h.z; if (/siren|kids|Surf|Crickets|rotor|scrape/i.test(h.kind)) { if (seen[k]) bad.push(k); seen[k] = 1; } } return bad; })`);
      t.check(`${what}: no loop twice`, loops.length === 0, loops.join(" "));
      const by = {}; for (const s of e.src) by[s] = (by[s] || 0) + 1; console.log(`    ${what}: ` + JSON.stringify(by));
      return true;
    };
    const STATION = { test: s => songs.includes(String(s).split("/").pop()) }, songs = (await g(`ctx.hustle.radio.playlist("country")`)).map(s => s.split("/").pop());
    const tone = () => t.L(`import("./js/features/life/roomtone.js").then(m => m.roomToneInfo())`);
    for (const [how, late] of [["at a walk", 0], ["on a slow phone", 300]]) {
      if (!await leg(`${how}: out of the car`, late, () => g(`ctx.foot.start("parked")`), `__lulu3d.state === "footRun"`, /walking/)) return;
      if (!await leg(`${how}: into City Hall`, late, () => g(`ctx.interiors.cityhall.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) })`), `__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, /office|walking/)) return;
      const t1 = await tone(); t.check(`${how}: the air of one room`, t1.made - t1.freed <= 1, JSON.stringify(t1));
      if (!await leg(`${how}: out again`, late, () => g(`(__interiors.room.leave(), true)`), `__lulu3d.state === "footRun"`, /walking/)) return;
      await wait(900); const t2 = await tone(); t.check(`${how}: …gone when she's out`, !t2.on, JSON.stringify(t2));
      if (!await leg(`${how}: back into the car, a station on`, late, () => g(`(ctx.foot.debug.getIn() || L3.setState("playing"), true)`), `__lulu3d.state === "playing"`, STATION)) return;
    }
    // in a hurry: in and out before anything has settled
    await t.L(`(__ear.late = 300, __ear.reset(), true)`);
    for (let i = 0; i < 3; i++) { await g(`ctx.foot.start("parked")`); await t.until(`__lulu3d.state === "footRun"`, "out"); await t.frames(2); await g(`(L3.setState("playing"), true)`); await t.until(`__lulu3d.state === "playing"`, "in"); await t.frames(2); }
    await wait(1800); const e = await ear(), n = await now();
    t.check("in and out of the car three times in a breath: one song at a time", e.most <= 1 && e.both === 0 && one(n), JSON.stringify([e.bad, e.both, e.log, n]));
    t.check("…and never the driving song: her station is on", !e.log.includes("luludriving.mp3"), e.log.join(", "));
  },
};
