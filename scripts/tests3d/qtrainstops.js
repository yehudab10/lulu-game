// 🚉 ONE MORE STOP ON THE Q (ci/qtrain, for roadmap 85): a second row in the table — here a made-up stop on Gelt St, its stairs turned a
// quarter — and everything follows: its entrance, a ride between the two Manhattan stops, the ✋ that asks which way, "stay on" past a stop
// in both directions, and home from the far one.
const trip = require("../lib/qtrip.js");
module.exports = {
  name: "qtrainstops", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), D = q.D, d = `${D}.CAR.rt.data`;
    if (!await q.midwood()) return;
    await g(`(ctx.qtrain.debug.addStop({ id: "test2", name: "SECOND STOP", wall: ["SECOND", "STOP"], card: ["Second Stop", "Mind the row of data"], where: "Gelt St", time: 20, stair: { x: -52, z: -93.1, h: Math.PI / 2 } }), true)`);
    const near = id => g(`(() => { const p = ctx.foot.pos, w = ctx.qtrain.debug.ENTRANCES["${id}"].at(), l = ctx.manhattan.toLocal(p.x, p.z); return +Math.hypot(l.x - w.x, l.z - w.z).toFixed(2); })()`);
    const offered = re => t.until(`${re}.test(${d}.hot.label())`, "the ✋ in the car: " + re, 60000);
    // out: she stays on past the first stop, to the second
    await q.board("manhattan", "a"); if (!await q.car("manhattan")) return t.check("ride", false, await q.err());
    await q.skip(24); if (!await offered("/STAY ON → SECOND STOP/")) return; await t.frames(4); await t.shot("offer"); await t.tap(0);
    t.check("a press takes it, another gives it back, a third takes it", await g(`${d}.stay`) === true && (await t.tap(0), await g(`${d}.stay`)) === false && (await t.tap(0), await g(`${d}.stay`)) === true);
    await g(`(${d}.t = 35.5, true)`); if (!await t.until(`${d}.to === "test2" && ${D}.Q.to === "test2"`, "on past the first stop", 60000)) return;
    await t.frames(10); await g(`(${d}.t = 19, true)`); if (!await q.there("up at the second stop")) return t.check("second stop", false, await q.err());
    t.check("she comes up at the second stop's own stairs", await near("test2") < 0.6, await near("test2"));
    t.check("both entrances stand", await g(`["manhattan", "test2"].every(i => !!ctx.qtrain.debug.ENTRANCES[i].group)`)); await t.frames(20); await t.shot("second");
    // from the far stop: one way only, to the first one; off there
    t.check("✋ at the end of the line names the next stop", /RIDE THE Q → BROADWAY · GELT ST/.test(await q.label()), await q.label());
    await q.use(); if (!await q.car("manhattan", "on the train between two Manhattan stops")) return t.check("between", false, await q.err());
    await q.skip(19.5); if (!await q.there("up on Broadway from the second stop")) return t.check("between", false, await q.err());
    t.check("…out on Broadway", await near("manhattan") < 0.6, await near("manhattan"));
    // in the middle of the line: the ✋ asks
    t.check("✋ in the middle doesn't promise a way", /RIDE THE Q$/.test(await q.label()), await q.label()); await q.use();
    if (!await t.until(`__lulu3d.ctx.dialogOpen && /To BROOKLYN/.test(document.querySelector("#dialog").textContent)`, "which way?", 10000)) return;
    const pick = async re => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (b) b.click(); })()`); await t.frames(10); } };
    await pick("/not now/i"); t.check("not now → she stays on the street", await g(`ctx.state === "footRun" && !ctx.qtrain.debug.Q.to`));
    await q.use(); await t.until(`__lulu3d.ctx.dialogOpen`, "asked again", 10000); await pick("/SECOND STOP/"); if (!await q.car("test2", "one stop on")) return t.check("one stop on", false, await q.err());
    await q.skip(19.5); if (!await q.there("at the second stop again")) return;
    // home from the far stop, staying on past Broadway
    await q.use(); if (!await q.car("manhattan")) return; await q.skip(14); if (!await offered("/STAY ON → BROOKLYN/")) return; await t.tap(0); await g(`(${d}.t = 19.5, true)`);
    if (!await t.until(`${d}.to === "home"`, "on past Broadway, to Brooklyn", 60000)) return; await t.frames(10); await q.skip(35);
    t.check("home from the far stop", await q.home() && !(await q.err()), await q.err());
  },
};
