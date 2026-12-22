// 🌪️ RUCKUS: the bar brawl (features/ruckus/brawl.js): it starts, pulls people in, she pulls one out / jumps in and flies out, Schlomo ends it,
// everybody is back on their own stool; no hearts, nothing paid to her; leaving in the middle leaves nothing behind; not on Shabbos.
module.exports = {
  name: "ruckusbar",
  viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=interiors,foot,homes,town,ruckus",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, R = "window.__interiors.room", B = `${R}.data.brawl`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.ruckus.debug.FORCE.day = false, true)`);
    const enter = async () => { await g(`(ctx.interiors.bar.enter({ exit() { L3.setState("playing"); } }), true)`); return t.until(`${R} && ${R}.ready && ${R}.fadeIn >= 1`, "in the bar", 60000); };
    if (!await enter()) return;
    const where = () => g(`JSON.stringify(["drunkA", "drunkB", "patron2", "patron3"].map(i => { const q = ${R}.byId[i], o = q.p.obj; return [i, +o.position.x.toFixed(2), +o.position.z.toFixed(2), o.visible, !!q.stunt, q.collide]; }))`);
    const was = await where(), money = () => g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`), c0 = await money(), h0 = await g(`ctx.G.hearts`);
    await g(`(ctx.ruckus.debug.FORCE.day = true, true)`);
    t.check("on Shabbos nobody starts anything", (await g(`ctx.ruckus.brawl.start(${R})`)) === false);
    await g(`(ctx.ruckus.debug.FORCE.day = false, true)`);
    t.check("two regulars, one round", (await g(`ctx.ruckus.brawl.start(${R})`)) === true);
    await t.until(`${B} && ${B}.ph === "cloud" && ${B}.inside.length >= 3`, "a cloud, and a third one in it", 40000);
    // ✋ pull one out
    const put = () => g(`(() => { const r = ${R}, D = r.data.brawl, o = r.lulu.obj; o.position.set(D.x + 1.4, 0, D.z); o.rotation.y = -Math.PI / 2; return true; })()`);
    await put(); await t.frames(3); await put(); await t.frames(1);
    const n = await g(`${B}.inside.length`), near = await g(`${R}.near && ${R}.near.id`); await t.page.keyboard.press("KeyE"); await t.frames(2);
    t.check("✋ PULL SOMEBODY OUT: he's out, over the tables", near === "brawl" && await g(`${B}.pulled === 1 && ${B}.fly.length === 1`), JSON.stringify([n, near]));
    // in she goes
    await put(); await t.frames(2);
    t.check("the JUMP IN button is there for a thumb", await g(`(() => { const b = document.getElementById("tx_rk_in"); return !!b && ctx.ruckus.brawl.BR.near === true; })()`));
    await t.page.keyboard.down("KeyG"); await t.frames(4); await t.page.keyboard.up("KeyG");
    t.check("the item button: in she goes", await g(`!!${B}.her && ${R}.lulu.obj.visible === false`));
    await t.until(`!${B}.her`, "out she flies, up she gets", 40000);
    t.check("…on her feet, hers to walk again", await g(`${R}.lulu.obj.visible && !${R}.lock && Math.abs(${R}.lulu.obj.rotation.x) < 0.05 && ${R}.lulu.obj.position.y < 0.1`));
    await t.until(`!${B}`, "Schlomo's had enough; everybody sits down", 90000);
    t.check("everybody's back on his own stool", (await where()) === was, await where());
    const c1 = await money();
    t.check("she was in it: she pays for the glasses; no heart lost, nothing earned", c1 === c0 - 18 && (await g(`ctx.G.hearts`)) === h0, `${c0} → ${c1}`);
    // left in the middle of it
    await g(`ctx.ruckus.brawl.start(${R})`); await t.until(`${B} && ${B}.ph === "cloud"`, "another one", 30000);
    await g(`(ctx.ruckus.brawl.end(${R}), true)`); await t.frames(3);
    t.check("stopped in the middle: nobody's missing", (await where()) === was && await g(`!${B} && !${R}.hots.some(h => h.id === "brawl")`));
  },
};
