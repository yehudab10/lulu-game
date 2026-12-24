// 🔧 LENDING THE CREW A HAND, BY HAND (features/earn/crewhand.js — ci/seenplay): a crew at work, ✋, she takes a shovel by the hole:
// ✋ on the shout ×4 = the pay; off the shout it lands on somebody's boots and pays the lower half; walking off pays nothing and
// they'd have her back. Her face, turned to the lens, and the hole are in the picture; the shovel is gone afterwards.
const W = require("../lib/qawatch.js");
module.exports = {
  name: "crewhand",
  viewport: { width: 844, height: 390 },
  query: "&enable=earn,repairs,streets,town,atmos,world",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) { try { await this.body(t); } finally { W.dropRelayErrors(t); } },
  async body(t) {
    const g = t.game, word = `((document.querySelector(".prompt") || {}).textContent || "")`, HAND = `(window.__ch && window.__ch.HAND.on)`;
    await W.install(t); await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3); await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in", 8000); await t.frames(20); await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    await t.L(`import("./js/features/earn/crewhand.js").then(m => { window.__ch = m; return true; })`); await g(`(ctx.repairs.debug.R.clock = () => 1e12 + ctx.time * 1000, true)`);
    const crew = async k => {
      await g(`(() => { ctx.repairs.clearAll(); const f = ctx.foot.pos, h = ctx.foot.debug.F.h || 0, r = ctx.repairs.damage("prop", "prop:t${k}", { x: f.x + Math.sin(h) * 4, z: f.z + Math.cos(h) * 4, h }, {}); r.until = ctx.repairs.now() + 60000; return true; })()`);
      await t.until(`(() => { const R = __lulu3d.ctx.repairs, s = R.scene; return s && s.crew.some(c => c[3]) && R.phaseOf(R.get("prop:t${k}")) === "work"; })()`, "the crew at work", 40000); await t.frames(240);
      await g(`(() => { const s = ctx.repairs.debug.R.scene.spot, F = ctx.foot.debug.F; F.pos.set(s.x + 1.6, 0, s.z + 1.2); F.phase = "walk"; return true; })()`); await t.frames(8);
      const l = await t.L(word); await t.tap(0); return /LEND A HAND/.test(l) && t.until(`!!${HAND}`, "the shovel", 6000);
    };
    const beat = async on => { const h = await t.L(`${HAND} ? ${HAND}.hit : 99`); await t.until(on ? `/HEAVE/.test(${word}) && ${HAND}.hit !== ${HAND}.beat` : `${HAND} && ${HAND}.beat >= 0 && ${HAND}.hit !== ${HAND}.beat && /With the crew/.test(${word})`, on ? "the shout" : "too early", 8000); await t.tap(0); await t.frames(3); return h; };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), idle = `!${HAND} && __lulu3d.ctx.foot.phase === "walk"`;
    t.check("🔧 ✋ at the crew: she has a shovel in her hand", await crew(1) && await g(`!!ctx.foot.debug.F.lulu.limbs.Arm_R.children.find(c => c.type === "Group" && c.children.length === 3)`));
    const c0 = await coins(); await beat(true);
    const F = await g(`(() => { const c = ctx.camera, L = ctx.foot.obj; c.updateMatrixWorld(); const v = L.position.clone(); v.y += 1.45; v.project(c); const S = ctx.repairs.debug.R.scene.spot, h = L.position.clone().set(S.x, 0.3, S.z).project(c), f = Math.sin(L.rotation.y) * (c.position.x - L.position.x) + Math.cos(L.rotation.y) * (c.position.z - L.position.z); return { h: [+v.x.toFixed(2), +v.y.toFixed(2)], hole: [+h.x.toFixed(2), +h.y.toFixed(2)], face: +f.toFixed(2), ok: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.95 && Math.abs(h.x) < 1 && f > -1 }; })()`);
    t.check(`🎥 her head and the hole are in the picture (${JSON.stringify(F)})`, F.ok); await t.shot("crewhand");
    for (let i = 0; i < 3; i++) await beat(true);
    t.check("four on the shout: paid", await t.until(idle, "done", 8000) && await coins() - c0 >= 50);
    t.check("…the shovel is put down", await g(`!ctx.foot.debug.F.lulu.limbs.Arm_R.children.some(c => c.type === "Group" && c.children.length === 3)`)); await t.frames(60);
    await crew(2); const c1 = await coins(); await beat(false); await t.tap(1);
    t.check("she walks off: no pay", await t.until(idle, "off", 6000) && await coins() === c1); await t.frames(10);
    t.check("…and they'd have her back", await (async () => { await g(`(() => { const s = ctx.repairs.debug.R.scene.spot, F = ctx.foot.debug.F; F.pos.set(s.x + 1.6, 0, s.z + 1.2); return true; })()`); return t.until(`/LEND A HAND/.test(${word})`, "again", 8000); })());
  },
};
