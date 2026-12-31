// Four minutes (season 2, chapter 4: 4.1; features/athome/platzroom.js): a white rectangle on the floor, a drawer, a clock.
// She steps in and stands straight; whoever does neither gets there as well (somebody helps); the hand is on every phone; every line is said, by whoever says it; the clock ends at two minutes past.
const LINES = ["fourminutes4", "signinfront", "whatisitfor", "idontknow4", "itdoesntsay", "youdrive"], W = "__lulu3d.ctx.platzroom.now";
module.exports = {
    name: "homeroom", hasTouch: true, viewport: { width: 390, height: 844 }, save3d: { settings: { quality: "low" } },
    async run(t) {
        const p = t.page, o = new URL(p.url()).origin;
        for (const who of ["her", "nobody"]) {
            await p.setViewportSize({ width: 390, height: 844 }); await p.goto(`${o}/3d/storymode.html?test&storymode=1&try=platzroom`); await t.until(`window.__lulu3d && __lulu3d.ctx.platzroom && ${W} && __lulu3d.state === 'smPlatzRoom'`, "in the room", 180000);
            await t.until(`${W}.want`, "the rectangle", 30000); if (who === "her") { await p.evaluate(async () => { const { input } = await import("/3d/js/input.js"); input.device = "touch"; input.onDeviceChange("touch"); }); await t.frames(4); const R = []; for (const [w, h] of [[320, 640], [360, 740], [390, 844], [844, 390]]) { await p.setViewportSize({ width: w, height: h }); await t.frames(4); R.push(await p.evaluate(() => { const b = document.getElementById("tx_smRect"), r = b && b.getBoundingClientRect(); return !!r && r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })); } t.check("the hand is on every phone, and big enough", R.every(Boolean), JSON.stringify(R)); await p.setViewportSize({ width: 390, height: 844 }); await t.frames(3); await p.tap("#tx_smRect"); }
            await t.until(`!${W}.want`, "in she goes", 30000); await t.until(`${W}.want`, "a little crooked", 30000); const a = await t.L(`Math.abs(Math.sin((${W}.L.at[2] - Math.PI) / 2))`); if (who === "her") await p.tap("#tx_smRect"); await t.until(`${W}.shot === "platz"`, "four minutes", 90000); const s = await t.L(`JSON.stringify([${W}.L.at, ${W}.mine, ${W}.stood])`), [at, mine, stood] = JSON.parse(s);
            t.check(`${who}: crooked first, and then straight, in the middle of it`, a > 0.15 && Math.abs(at[0] - 0.02) < 0.06 && Math.abs(at[1] - 0.66) < 0.06 && Math.abs(Math.sin((at[2] - Math.PI) / 2)) < 0.03, s); t.check(`${who}: ${who === "her" ? "she did both herself" : "somebody helped"}`, who === "her" ? mine && stood : !mine && !stood, s);
            await t.until(`${W}.done`, "out by the door", 120000); const e = JSON.parse(await t.L(`JSON.stringify([${W}.sec, ${W}.t, ${W}.D.pull])`)); t.check(`${who}: it's two minutes past, the drawer's shut, and it didn't take forever`, e[0] >= 119 && e[0] < 200 && e[1] < 90 && !(e[2] > 0.01), JSON.stringify(e)); const log = await p.evaluate(async () => (await import("/3d/js/features/fivemin/talk.js")).log.slice()); t.check(`${who}: every line, once, in its order`, JSON.stringify(log.map(l => l.id || l)) === JSON.stringify(LINES), JSON.stringify(log));
        }
    },
};
