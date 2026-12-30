// Story Mode, chapter 6: the sounds of 6.3 after the ring and of 6.4 (features/fivemin/sound.js › bagelsound, rampsound, soupsound; bagel.js, schlepin.js, landfall.js, soup.js).
// Every file is there, unpacks, is played, and goes away again; and each of them has its moment in the list that the scenes themselves are held against (five/moments.js: fivesea1…, fivesoup1…).
const { WHEN } = require("./five/moments.js"), MINE = ["bagelsound", "rampsound", "soupsound"], SCENES = ["water", "bagel", "schlep", "landfall", "soup"];
module.exports = {
  name: "fivesound6", viewport: { width: 480, height: 270 }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const go = (f, a) => t.page.evaluate(`(async () => { const at = "/3d/js/features/fivemin/", X = await import(at + "sound.js"); await Promise.all(["bigwater", "bagel", "schlepin", "landfall", "soup"].map(n => import(at + n + ".js"))); return await (${f})(X, ${JSON.stringify(a)}); })()`);
    const say = `async (X, get, loaded, [mine]) => { const was = X.io.get, log = X.io.log = X.io.round = []; X.io.get = get; if (loaded) for (const p of mine) await X.load(p); const L = [...new Set(mine.flatMap(p => X.NEEDS[p]))], gone = loaded ? X.files(L).filter(n => !X.has(n)) : [], M = X.mouth();
      for (const n of L) if (X.LOOPS[n]) { M.to(n, 1); M.to(n, 0); } else for (let k = 1; k <= (X.TAKES[n] || 1); k++) M.play(n, { take: k }); M.stop(); const names = new Set(log.map(q => q[1])); X.io.get = was; X.io.log = X.io.round = null; for (const p of mine) X.free(p); return { n: log.length, left: X.mem(), gone, never: X.files(L).filter(n => !names.has(n)) }; }`;
    const mute = await go(`(X, a) => (${say})(X, () => null, false, a)`, [MINE]); t.check("without sound all of it does nothing, and nothing breaks", mute.n === 0, String(mute.n));
    const loud = await go(`(X, a) => { const ac = new OfflineAudioContext(2, 32000, 32000), out = ac.createGain(); out.connect(ac.destination); return (${say})(X, () => ({ ac, out }), true, a); }`, [MINE]); t.check("with sound: every one of its files is there and can be played, and nothing stays behind", !loud.gone.length && !loud.never.length && loud.left === 0, JSON.stringify(loud));
    // (in the scene itself: at least once, in the picture it belongs to)
    const names = await go(`(X, a) => [...new Set(a.flatMap(p => X.NEEDS[p]))]`, MINE), sure = new Set(Object.values(WHEN).flat().filter(q => q[2] > 0).map(q => q[0])), free = names.filter(n => !sure.has(n)); t.check("each of them has its moment in a scene, and a test that waits for it there", names.length > 12 && !free.length, free.join(" "));
    const lists = await go(`(X, a) => a.map(p => { const s = p === "water" || p === "schlep" ? "" : { bagel: "bagelsound", landfall: "rampsound", soup: "soupsound" }[p]; return s ? X.NEEDS[s].filter(n => !X.NEEDS[p].includes(n)) : []; }).flat()`, SCENES); t.check("and the scenes fetch them", !lists.length, lists.join(" "));
    // (a player loads a scene and, meanwhile, the one after it)
    const kb = await go(`async (X, a) => { const size = {}, sum = L => Math.round(X.files([...new Set(L)]).reduce((s, n) => s + size[n], 0)); for (const n of X.files([...new Set(a.flatMap(p => X.NEEDS[p]))])) size[n] = ((await X.io.fetch(n)) || { byteLength: 1e9 }).byteLength / 1024; return { one: a.map(p => [p, sum(X.NEEDS[p])]), two: a.slice(1).map((p, i) => [a[i] + " + " + p, sum([...X.NEEDS[a[i]], ...X.NEEDS[p]])]) }; }`, SCENES);
    t.check("no scene of them fetches more than 900 KB, and none together with the next one more than 1200", kb.one.every(q => q[1] < 900) && kb.two.every(q => q[1] < 1200), JSON.stringify(kb));
    const mem = await go(`async (X, a) => { const o = {}; for (const p of a) { await X.load(p); o[p] = +(X.mem() / 1e6).toFixed(1); X.free(p); } o.left = X.mem(); return o; }`, SCENES); t.check("and none unpacks more than 32 MB", mem.left === 0 && Object.values(mem).every(v => v < 32), JSON.stringify(mem));
  },
};
