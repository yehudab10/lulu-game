// Story Mode, 6.10 (features/fivemin/townlights.js): the town puts its lights on, by itself. Straight up, all of it, down again; the light is where it should be when it should be there, few draws, and nothing stays behind.
const PIC = [0.6, 2.4, 4, 5.6, 7.2, 8.8, 9.9, 10.7, 12.7];
module.exports = {
  name: "fivelights", save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1&try=door&from=kerb"); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smCome'", "the kerb", 170000)) return;
    await t.page.evaluate(() => import("/3d/js/features/fivemin/comein.js").then(M => { window.__cm = M; })); if (!await t.until("__cm.now() && __cm.now().phase === 'town'", "the town", 60000)) return;
    const get = e => t.L(`(() => { const N = window.__cm.now(), T = N && N.town; return T ? (${e}) : null; })()`); console.log("    houses, trees: " + await get("[T.homes, T.trees].join()"));
    let n = 0, most = 0; for (const at of PIC) { if (!await t.until(`!__cm.now() || __cm.now().phase !== 'town' || __cm.now().town.t >= ${at}`, `${at} s`, 30000, true)) return; if (await t.L("__cm.now().phase !== 'town'")) break; await t.frames(2); await t.shot(`up-${n++}`); most = Math.max(most, await t.L("__lulu3d.ctx.renderer.info.render.calls")); }
    t.check("few draws", most > 5 && most < 40, most); t.check("the first house after a second, the last street before it goes down again", await get("T.lit(15) > 0.8 && T.lit(15) < 2 && T.lit(640) < T.first + T.up + 0.6"), await get("[T.lit(15), T.lit(640)].map(v => v.toFixed(1)).join()")); await t.until("__cm.now().phase === 'kerb' && __cm.now().shot === 'sit'", "and down again", 20000); await t.shot("gold");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.page.goto(origin + "/3d/storymode.html?test&storymode=1&try=door&from=kerb"); await t.until("window.__lulu3d && __lulu3d.state === 'smCome'", "sideways", 170000); await t.page.evaluate(() => import("/3d/js/features/fivemin/comein.js").then(M => { window.__cm = M; })); await t.until("__cm.now() && __cm.now().phase === 'town'", "the town, sideways", 60000);
    n = 0; for (const at of [0.8, 4, 7, 10.4, 12.7]) { if (!await t.until(`__cm.now().phase !== 'town' || __cm.now().town.t >= ${at}`, `${at} s`, 30000, true)) return; await t.frames(2); await t.shot(`wide-${n++}`); }
    await t.until("__cm.now().phase === 'kerb' && __cm.now().shot === 'sit'", "down again", 20000); await t.shot("wide-gold");
  },
};
