// Story Mode, chapter 1: its sounds (features/fivemin/sound.js). Every file a place asks for is there, each of its words can be said, with sound and without, and nothing stays behind when a place is over.
module.exports = {
  name: "fivesound", viewport: { width: 480, height: 270 }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const go = f => t.page.evaluate(`(async () => { const X = await import("/3d/js/features/fivemin/sound.js"); return await (${f})(X); })()`);
    const all = await go(`async X => { const L = X.files([...new Set(Object.values(X.NEEDS).flat())]), miss = []; let kb = 0; for (const n of L) { const b = await X.io.fetch(n); if (!b) miss.push(n); else kb += b.byteLength / 1024; } return { n: L.length, miss, kb: Math.round(kb) }; }`);
    t.check("every file is there, and all of them together are small", !all.miss.length && all.n > 100 && all.kb < 6 * 1024, JSON.stringify(all));
    const mem = await go(`async X => { const o = {}; for (const p of Object.keys(X.NEEDS)) { await X.load(p); o[p] = +(X.mem() / 1e6).toFixed(1); X.free(p); } o.left = X.mem(); return o; }`);
    t.check("no place unpacks more than 32 MB, and it lets go of it", mem.left === 0 && Object.values(mem).every(v => v < 32), JSON.stringify(mem));
    const say = `async (X, get, loaded) => { const was = X.io.get, log = X.io.log = []; X.io.get = get; if (loaded) for (const p of Object.keys(X.NEEDS)) await X.load(p); const S = { t: 0, wind: 0.4, windZ: 0.2, calm: 1, near: 0, v: 20, gust: null }, w = X.storm("road"), r = X.rope(w.M), l = X.lamp(w), u = X.tune(w.M), d = X.day(), h = X.home();
      const step = () => { S.t += 0.05; w.update(S); r.update(0.05, { vx: Math.sin(S.t * 9), win: 0.5, ember: 0.5, dark: 1 }); l.round(0.05, 0.4); l.turning(0.05, 0.5); d.update(20, 0.5, 0.3); h.update(0.05); };
      w.nearer(0.5); step(); S.gust = {}; step(); for (const p of ["yard", "rope", "lamp", "round", "ground", "road"]) { w.at(p); for (let i = 0; i < 20; i++) step(); } const late = w.thunder(0.5, 0, 250); w.thunder(1, 0, 0); w.breaker(); w.door(true); w.door(false); w.wipe(); w.hush();
      r.strap(); r.hook(); for (let i = 0; i < 40; i++) r.pull(i % 2 ? 1 : -1, 2); r.slip(); r.kick(); r.knock(2); r.glass(); for (const g of ["in", "sits", "call", "off"]) r.gull(g); r.wave(); r.horn(); r.lit(); r.end(); l.old(); l.down(); l.seat(); l.pushed(); l.wrong(); l.click(); l.lit(); l.first(); for (let i = 0; i < 26; i++) u.window(); u.her(); u.her(); l.van(); l.motor(); l.below();
      for (let i = 0; i < 16; i++) d.coin(i, 1 + i % 2); d.row(); d.ring(); d.talk(); d.hangup(); d.van(); d.radio(0); for (const p of ["dish", "room", "stairs", "street", "garage"]) { h.at(p); step(); } h.foil(); const g = h.ring(); if (g) g.end(); h.line(true); step(); h.line(false); h.window(1); for (let i = 1; i < 5; i++) h.stair(i); h.slippers(); h.door(); h.carDoor(); h.umbrella(true); h.slide(); h.strap(); h.thunder(); step();
      for (const q of [w, d, h]) q.stop(); step(); const names = [...new Set(log.map(q => q[1].replace(/-\\d$/, "")))]; X.io.get = was; X.io.log = null; for (const p of Object.keys(X.NEEDS)) X.free(p); const want = Object.values(X.NEEDS).flat().filter(n => !X.LOOPS[n]); return { late, tune: u.at, n: log.length, never: [...new Set(want)].filter(n => !names.includes(n)) }; }`;
    const mute = await go(`X => (${say})(X, () => null, false)`); t.check("without sound all of it does nothing, and nothing breaks", mute.n === 0, String(mute.n));
    const loud = await go(`X => { const ac = new OfflineAudioContext(2, 32000, 32000), out = ac.createGain(); out.connect(ac.destination); return (${say})(X, () => ({ ac, out }), true); }`);
    t.check("with sound: thunder 250 m off on the road comes late, by its metres", loud.late > 1.2 && loud.late < 3.5, String(loud.late)); t.check("every file that's fetched is also played somewhere", !loud.never.length, JSON.stringify(loud));
  },
};
