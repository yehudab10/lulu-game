// 🔑 HER HAND ON THE LOCK (features/foot/lockplay.js — ci/seenplay): a front door that's locked and a shut shop's side door are
// worked by feel, by the fake controller: ✋ when it glints = a click, ✋ off the glint = a rattle; two rattles and somebody asks who's
// there (a cat is believed, or not); she can step back. Her face and her hand are in the picture, nothing solid before them.
const W = require("../lib/qawatch.js");
module.exports = {
  name: "lockplay",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,law,atmos,world,seasons,react,homes,storefronts,robbery,underworld",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) { try { await this.body(t); } finally { W.dropRelayErrors(t); } },
  async body(t) {
    const g = t.game, HS = `ctx.homes.debug.HS`, vis = `[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden")`;
    const opt = async re => { await t.until(`${vis}.some(b => ${re}.test(b.textContent))`, "the option " + re, 12000); await t.frames(8); await t.L(`${vis}.find(b => ${re}.test(b.textContent)).click()`); await t.frames(6); };
    const cur = `(window.__lk && window.__lk.cur)`, word = `((document.querySelector(".prompt") || {}).textContent || "")`;
    const atDoor = async i => { await g(`(() => { const L = ctx.homes.homes().filter(d => d.status == null), d = L[${i} % L.length], F = ctx.foot.debug.F; F.pos.set(d.ap.x, 0, d.ap.z); F.lulu.obj.position.copy(F.pos); F.phase = "walk"; return true; })()`); await t.frames(10); await t.tap(0); await opt(`/Try the door/`); };
    const work = async () => { await t.L(`import("./js/features/foot/lockplay.js").then(m => { window.__lk = m.lockDebug; return true; })`); return t.until(`!!${cur} && ${cur}.S.phase === "work"`, "at the lock", 12000); };
    const rattle = async () => { await t.until(`/Feel for/.test(${word}) && ${cur}.S.cool <= 0`, "not yet", 6000); const r = await t.L(`${cur}.S.rattles`); await t.tap(0); await t.frames(4); return (await t.L(`${cur}.S.rattles`)) > r; };
    await W.install(t);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`); await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3); await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in", 8000); await t.frames(20); await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    // a locked door: a rattle, a second, a voice; the cat isn't believed → she's back where she stood
    await g(`(${HS}.force.unlocked = false, ${HS}.force.meow = false, true)`); await atDoor(3);
    t.check("🔑 she steps up to a locked door and works the lock", await work());
    const F = await g(`(() => { const c = ctx.camera, L = ctx.foot.obj; c.updateMatrixWorld(); const v = L.position.clone(); v.y += 1.45; v.project(c); const h = window.__lk.cur.S.hand.clone().project(c), S = window.__lk.cur.S.shot; return { h: [+v.x.toFixed(2), +v.y.toFixed(2)], hand: [+h.x.toFixed(2), +h.y.toFixed(2)], clear: S.lim, ok: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9 && Math.abs(h.x) < 0.9 && Math.abs(h.y) < 0.9 }; })()`);
    t.check(`🎥 her head and her hand are in the picture (${JSON.stringify(F)})`, F.ok);
    t.check("a press off the glint rattles", await rattle()); await t.until(`/Feel for/.test(${word}) && ${cur}.S.cool <= 0`, "again", 6000); await t.tap(0); await t.frames(4);
    t.check("🚪 two rattles: somebody asks who's there (or nobody's home)", await t.until(`${vis}.some(b => /Meow/.test(b.textContent)) || (${cur} && !${cur}.S.pause && ${cur}.S.rattles === 1)`, "a voice", 8000));
    if (await t.L(`${vis}.some(b => /Meow/.test(b.textContent))`)) { await opt(`/Meow/`); for (let i = 0; i < 40 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(5); } t.check("🐈 the cat isn't believed: she's back on the path", await t.until(`!${cur} && __lulu3d.ctx.foot.phase === "walk"`, "off the step", 8000)); }
    else { await t.tap(1); t.check("she steps back", await t.until(`!${cur} && __lulu3d.ctx.foot.phase === "walk"`, "off", 8000)); }
    await t.frames(10);
    // done cleanly: in she goes
    await atDoor(8); const r = await W.lock(t);
    t.check(`three clean clicks: she's in the house (${r} rattles)`, r === 0 && await t.until(`__lulu3d.state === "interior"`, "inside", 60000));
    await t.until(`window.__interiors && __interiors.room && __interiors.room.ready`, "the house", 60000); await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(20);
    // a shut shop's side door: stepping back costs nothing; a rattle makes the alarm likelier
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T03:00"), true))`); await g(`(ctx.storefronts.debug.refresh && ctx.storefronts.debug.refresh(), true)`); await t.frames(4);
    const id = await g(`ctx.storefronts.fronts().filter(f => f.state === "closed").map(f => f.id)[0]`), BI = `ctx.storefronts.debug.BI`;
    const back = async () => { await g(`(() => { const b = ctx.storefronts.breakIn.backAt(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(id)})), F = ctx.foot.debug.F; F.pos.set(b.x, 0.05, b.z); F.phase = "walk"; return true; })()`); await t.frames(8); await g(`(ctx.storefronts.debug.backSpot.act(), true)`); return work(); };
    t.check("🚪 a shut shop: at the side door's lock", await back()); const n0 = await g(`${BI}.log.length`); await t.tap(1);
    t.check("…she steps back: nothing happened", await t.until(`!${cur} && __lulu3d.ctx.foot.phase === "walk"`, "off", 6000) && await g(`${BI}.log.length`) === n0);
    await back(); await rattle(); await W.lock(t); await t.until(`__lulu3d.ctx.storefronts.debug.BI.log.length > ${n0}`, "in", 8000);
    const rec = await g(`${BI}.log.slice(-1)[0]`); t.check(`…one rattle and in: the alarm's odds a little up (${JSON.stringify(rec)})`, rec.rattles === 1 && rec.p >= 0.2 && rec.p <= 0.95);
    t.check("…inside the dark shop", await t.until(`__lulu3d.state === "interior"`, "the shop", 60000));
  },
};
