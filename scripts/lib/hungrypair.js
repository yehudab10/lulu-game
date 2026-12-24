// 🍽️👯 Two real pages at one table of Seconds (features/hungry/table.js), in one party on the LOCAL relay: both in Midwood on foot, A asks Mr. Swain for a table for all of them, B says yes, both go in.
const { startRelay, guestPage, hostPage, setWallCap } = require("./party3d.js"), { base } = require("./vanish.js");
const M0 = base("midwood", { viewport: { width: 640, height: 360 }, hasTouch: false }), D = "ctx.hungry.debug", HG = `${D}.HG`, B_ = `${HG}.rt.data.hg`;
exports.D = D; exports.HG = HG; exports.B = B_;
/** name, port offset, run({ t, A, B, both, … }) → a test */
exports.pair = (name, off, play) => {
  const PORT = 29000 + ((process.pid + off) % 20000), Q = M0.query.replace("enable=", "enable=party,openworld,friends,together,hungry,hands,lulu,ruckus,broadway,") + `&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
  return Object.assign({}, M0, {
    name, fast: "real", query: Q, save2d: Object.assign({}, M0.save2d, { mpName: "Soupy" }),
    async run(t) {
      const relay = await startRelay(PORT); setWallCap(8 * 60000); let B = null;
      try {
        const g = t.game, A = hostPage(t); await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "A plays", 120000); await g(`(ctx.party.hostRoam(), true)`); if (!await A.until(`ctx.state === "playing" && ctx.party.activity && ctx.party.activity.k === "roam"`, "A: Free Roam", 120000)) return;
        const code = await g(`ctx.party.code`), uid = await g(`ctx.party.uid`); B = await guestPage(t, "B", Object.assign({}, M0.save2d, { mpName: "Forky" }), `${Q}&party=${code}&with=${uid}`, undefined, M0.save3d); if (!await B.until(`ctx.party.connected && ctx.party.activity && ctx.party.activity.k === "roam" && ctx.state === "playing"`, "B joins", 240000)) return;
        const uidB = await B.game(`ctx.party.uid`), both = [A, B], log = (p, k) => p.game(`${D}.LOG.filter(l => l.k === "${k}").pop() || null`), has = k => `ctx.hungry.debug.LOG.some(l => l.k === "${k}")`, coins = p => p.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
        await Promise.all(both.map(async p => { await p.game(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.load("midwood"), true)`); await p.until(`ctx.town.loaded("midwood")`, "Midwood", 60000); await p.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await p.until(`ctx.town.active && !ctx.town.transitioning`, "in Midwood", 60000); await p.game(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true, drivable: true }), ${D}.reset(), ${D}.F.holy = false, ${HG}.fast = true, true)`); await p.until(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 60000); await p.game(`(() => { const s = ctx.town.spot("pizza"), w = ${D}.street.at || { x: s.x + (s.nx || 0) * 2.5, z: s.z + (s.nz || 0) * 2.5 }; ctx.foot.debug.teleport ? ctx.foot.debug.teleport(w.x, w.z) : (ctx.foot.pos.x = w.x, ctx.foot.pos.z = w.z); return 1; })()`); await p.until(`!!${D}.street.p`, "Mr. Swain", 30000); }));
        const answer = (p, re) => p.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return false; if (!m.isChoiceOpen()) { m.dialogFastForward(); return false; } const b = [...document.querySelectorAll("#dialog button.opt")].find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })`), tillAnswer = async (p, re, n = 80) => { let hit = false; for (let i = 0; i < n; i++) { const y = await answer(p, re); if (y) hit = true; else if (hit) return true; await p.frames(4); } return false; };
        /** A asks him, B joins, both walk in. */
        const table = async (test = {}) => { await Promise.all(both.map(p => p.game(`(${HG}.test = ${JSON.stringify(test)}, ${D}.LOG.length = 0, 1)`))); await g(`(${D}.talk(), 1)`); t.check("Mr. Swain sees there's more than one of her", await tillAnswer(A, "/We're all hungry/")); if (!await B.until(`!!ctx.group.offerNow()`, "B is asked", 20000)) { t.check("why not", false, String(await g(`[${D}.Friends.ask(), ${D}.Friends.can()].join()`))); return false; } await B.game(`(ctx.group.joinOffer(), 1)`); await A.frames(6); await A.L(`import("./js/core/dialog.js").then(m => { if (m.isOpen()) m.closeDialog(); return 1; })`); await g(`(ctx.group.goNow(), 1)`);
          for (const p of both) if (!await p.until(`!!${D}.Friends.FR.t`, "a table's being laid", 20000)) return false; await Promise.all(both.map(p => p.game(`(${D}.sit(), 1)`))); for (const p of both) if (!await p.until(`ctx.state === "interior" && ${HG}.rt && ${HG}.rt.data.hg`, "in the house", 60000)) return false; return true; };
        const errs = async () => { for (const p of both) if (!p.closed) t.check(`${p.label}: nothing broke`, !(await p.game(`${D}.err()`)), await p.game(`${D}.err()`)); };
        await play({ t, g, A, B, both, uid, uidB, log, has, coins, table, answer, tillAnswer, errs }); await errs();
      } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 500)); }
      finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 3).join(" | ").slice(0, 400)); if (!B.closed) try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
    },
  });
};
