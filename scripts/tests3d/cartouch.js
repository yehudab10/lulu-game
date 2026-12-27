// 👆 IN THE CAR, WITH A FINGER (ci/bugs-touch): a prompt that says ✋ while she drives needs a button on a phone: the party games' cabinet beside the road.
// (double-parking: crime.js; a friend's passenger seat, the steamroller, the parking challenge have had theirs)
module.exports = {
  name: "cartouch", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=town,foot,openworld,party,world",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, SP = "ctx.openworld.debug.spots.SP"; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`/playing|footRun/.test(__lulu3d.state)`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 90000)) return; await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); }
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "playing"`, "driving in Midwood", 60000)) return;
    if (!await t.until(`__lulu3d.${SP}.list.length > 0`, "the games' places stand", 20000)) return;
    const at = await g(`(() => { const s = ${SP}.list[0], c = ctx.car; ctx.law && ctx.law.hold && ctx.law.hold(999); c.pos.x = s.x + s.nx * 5; c.pos.z = s.z + s.nz * 5; c.vx = c.vz = 0; c.speed = 0; return s.kind; })()`);
    if (!t.check(`stopped beside one (${at}): it offers the games`, await t.until(`__lulu3d.${SP}.shown`, "the prompt", 8000))) return;
    const see = await require("../lib/realtap.js")(t, "tx_owGames"); t.check("on a phone there is a button for it, and it opens them", see.on && await t.until(`/Party games/.test((document.getElementById("screenCard") || {}).textContent || "")`, "the card", 5000), JSON.stringify(see));
    // (nine rows: Back lay far under the edge of an upright phone, the games she can't play alone filled the picture)
    for (const [width, height] of [[390, 844], [320, 568], [844, 390]]) { await t.page.setViewportSize({ width, height }); await t.frames(10);
      const b = await t.L(`(() => { const e = document.getElementById("owSpotBack"), r = e.getBoundingClientRect(), o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [r.top > 0 && r.bottom <= innerHeight, !!o && e.contains(o), Math.round(r.bottom)]; })()`); t.check(`${width}×${height}: Back is in view`, b[0] && b[1], b.join()); if (process.env.SHOTS) await t.page.screenshot({ path: process.env.SHOTS + width + ".png" }); }
  },
};
