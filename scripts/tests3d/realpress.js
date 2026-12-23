// ✋ PRESSED FOR REAL (ci/polish-away, playing the far places through): things that looked fine in tests calling the function behind them, and did
// nothing — or the wrong thing — when a player walked up and pressed. Every step here uses the room's own ✋ (rt.use → busy → the action).
const RT = `window.__interiors.room`, BACK = `{ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }`;
module.exports = {
  name: "realpress", viewport: { width: 390, height: 844 },
  query: "&randomCalls=0&enable=town,foot,interiors,casino,manhattan,timessq,broadway,comedy,together,lulu,wallst,corporate,perks,airport,abroad,community,talkcam",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low", calm: true } },
  async run(t) {
    const g = t.game, coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const press = id => g(`(() => { const r = ${RT}, h = r.hots.find(h => h.id === "${id}"); if (!h || (h.enabled && !h.enabled(r))) return false; r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
    const pick = async re => { for (let i = 0; i < 60; i++) { const k = await t.L(`(() => { const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden"), k = o.find(b => ${re}.test(b.textContent)); if (k) k.click(); return !!k; })()`); if (k) return true; if (await g(`ctx.dialogOpen`)) await t.L(`(document.querySelector("#dialog").click(), true)`); await t.frames(3); } return false; };
    const shut = async () => { for (let i = 0; i < 40 && await g(`!!ctx.dialogOpen`); i++) { await t.L(`(document.querySelector("#dialog").click(), true)`); await t.frames(4); } };
    const into = async (go, id) => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8);
      await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot");
      await g(`(${go}, true)`); return t.until(`__lulu3d.state === "interior" && ${RT} && ${RT}.def.id === "${id}" && ${RT}.ready`, "in the room " + id, 60000);
    };

    // ── a frame without a place: whatever is sent for "near her" in it gets a real place ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(10);
    const s0 = await g(`ctx.car.s`);
    await g(`(ctx.car.pos.x = NaN, ctx.car.pos.z = NaN, true)`); await t.L(`import("./js/core/driving.js").then(m => (window.__rp = m.roadPos(), true))`);
    const rp = await g(`[ctx.car.s, ctx.car.d, window.__rp.s, window.__rp.h].every(Number.isFinite) && Math.abs(ctx.car.s - ${s0}) < 60`);
    t.check("her car without a place for a frame: her place on the road stays a number", rp === true);
    await g(`(ctx.car.place(ctx.world.road.point(ctx.car.s, 5.25, {}).x, ctx.world.road.point(ctx.car.s, 5.25, {}).z, 0), true)`); await t.frames(4);

    // ── the casino: the buffet, the cage ──
    if (await into(`ctx.interiors.casino.enter(${BACK})`, "casino")) {
      const c0 = await coins();
      t.check("the buffet: a ✋ that sells a plate", await press("buffet") && await pick("/Kugel/")); await t.frames(6); await shut(); await t.frames(10);
      t.check("…18 coins, and she's fed", await coins() === c0 - 18 && await g(`ctx.perks.has("fed")`), String(await coins() - c0));
      const c1 = await coins(); await press("buffet"); await t.frames(20); t.check("…not twice in a minute: she's told, nothing is taken", !await g(`!!ctx.dialogOpen`) && await coins() === c1);
      await t.L(`import("./js/features/casino/purse.js").then(m => (m.take(40), m.give(10), window.__tn = m.tonight(), true))`);
      t.check("the cage knows how her night is going (down 30)", await t.L(`window.__tn`) === -30, String(await t.L(`window.__tn`)));
      t.check("…a walk past the counter: the aisle is open", await g(`(() => { const p = { x: 7.4, z: -5.9 }, q = { x: 7.4, z: -5.9 }; ${RT}.collide(p, 0.32); return Math.hypot(p.x - q.x, p.z - q.z) < 0.05; })()`));
    }

    // ── the comedy cellar: the chair, the man who runs it ──
    if (await into(`(ctx.comedy.debug.F.shut = false, ctx.interiors.potatoCellar.enter({ exit: () => 0, door: "potatoCellar", from: "foot" }))`, "potatoCellar")) {
      await g(`(${RT}.data.cm.drank = true, true)`); await t.frames(10); await shut();
      t.check("the comedy club: ✋ Sit down", await press("sit")); await t.frames(40);
      t.check("…and she sits", await g(`!!${RT}.data.cm.seat`));
      await t.tap(1); await t.until(`!${RT}.busy && !${RT}.data.cm.seat`, "she gets up", 20000); await t.frames(10);
      await press("mc"); t.check("…✋ the man who runs it answers", await t.until(`!!__lulu3d.ctx.dialogOpen`, "Shlomo", 9000));
      await pick("/rather sit/"); await shut();
    }

    // ── the Grill's booth for a girl who's been on Broadway ──
    await g(`(ctx.broadway.debug.Stage.car().f = 80, true)`);
    if (await into(`ctx.interiors.wallstGrill.enter(${BACK})`, "wallstGrill")) {
      await t.frames(20); await shut();
      if (await g(`ctx.broadway.fame() >= 65`)) { t.check("the Grill: ✋ her booth", await press("bwTable")); t.check("…and the maître d' answers", await t.until(`!!__lulu3d.ctx.dialogOpen`, "the maître d'", 9000)); await pick("/Another time/"); await shut(); }
      else t.check("the Grill: she's known (the test's own set-up)", false, String(await g(`ctx.broadway.fame()`)));
    }

    // ── the dark cut of a conversation never stays (something else took the camera) ──
    await t.L(`(() => { const e = [...document.querySelectorAll("body > div")].find(e => e.style.background === "rgb(18, 13, 20)"); window.__veil = e || null; return true; })()`);
    await t.frames(60);
    t.check("no dark veil left over the picture", await t.L(`!window.__veil || +window.__veil.style.opacity === 0`));

    // ── the airport's one-line status doesn't say where she already is ──
    const held = await t.L(`import("./js/features/abroad/tickets.js").then(TK => { const S = window.__abroad.debug.S, A = window.__abroad.debug, f = TK.onSale("out")[0]; A.passport(); TK.buy(f.k, "economy"); TK.advance("passport"); const late = f.dep - 5, a = TK.status(late).phase; TK.HOLD && (TK.HOLD.k = f.k); const b = TK.status(late).phase; TK.markMissed(late); TK.advance("boarded"); const c = TK.status(late).phase; S.ticket = null; return [a, b, c]; })`);
    t.check("the gate closes on the late, never on a girl being scanned — and she's aboard", held[0] === "missed" && held[1] === "passport" && held[2] === "boarded", String(held));
    const lab = await t.L(`import("./js/features/abroad/jfk.js").then(m => { const S = window.__abroad.debug, TK = S.TK; S.passport(); const f = TK.onSale ? TK.onSale()[0] : null; if (f) TK.buy && TK.buy(f.k, "economy"); return m.statusLine(undefined, "gate"); })`).catch(e => "ERR " + e);
    t.check("the gate's label says a thing once", (String(lab).match(/Gate 18/g) || []).length <= 1 && !/^ERR/.test(lab), String(lab));
  },
};
