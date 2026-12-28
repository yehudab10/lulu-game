// Story Mode, the next scene's files while this one is played (features/story/ahead.js; the table: jerusalem2/ahead.js, made by scripts/story/ahead.mjs): every file in it is there, the files of the next look are fetched during the scene
// before it, one after another and behind everything else, and when she gets there nothing of it is asked for a second time from the net.
const fs = require("fs"), path = require("path");
module.exports = {
  name: "storyahead", viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), dir = path.resolve(__dirname, "../../3d/assets/story"), T = JSON.parse(await (async () => { await K.open(`&map=jerusalem2&scene=goat`, null); return K.L(`import("/3d/js/features/story/jerusalem2/ahead.js").then(m => JSON.stringify(m.default))`); })());
    const all = [...new Set(Object.values(T).flatMap(x => Object.values(x).flat()))], gone = all.filter(f => !fs.existsSync(path.join(dir, f))); t.check("every file in the table is there (else: node scripts/story/ahead.mjs jerusalem2)", all.length > 50 && !gone.length, gone.join(" ") || String(all.length));
    const want = T.low.goat; t.check("before the mount, the mount is in it", want.some(f => /mount_day/.test(f)) && want.some(f => /crowd_mount/.test(f)), want.join(" ")); await K.until(`__story.at === "jerusalem2/goat" && __story.fade < 0.05`, "the shop", 60);
    for (let i = 0; i < 60; i++) { await K.step(2, -1); if (await K.L(`performance.getEntriesByType("resource").filter(e => /mount_day|crowd_mount/.test(e.name)).length`) >= 2) break; await new Promise(r => setTimeout(r, 200)); }
    const got = JSON.parse(await K.L(`JSON.stringify([__story.at, ${JSON.stringify(want)}.filter(f => !performance.getEntriesByName(new URL("/3d/assets/story/" + f, location.href).href).length)])`)); t.check("while she's still in the shop, the mount has come", got[0] === "jerusalem2/goat" && !got[1].some(f => /mount_day|crowd_mount/.test(f)), JSON.stringify(got));
  },
};
