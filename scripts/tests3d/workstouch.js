// 🏗️📱 What she builds (features/works) BY FINGER on an upright phone: the plans, a word changed, bought, the ribbon, the ride and
// its buttons, the box. The test only stands her at the door, moves the building clock and looks. `workstouchwide`: a sideways phone.
const { lib } = require("./works.js");
function make(UP) {
  const name = UP ? "workstouch" : "workstouchwide";
  return {
    name, hasTouch: true, viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 }, query: lib.query + ",coneypark",
    save2d: { totalCoins: 9000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, D = `__lulu3d.ctx.works.debug`, S = `${D}.plot.S`, cdp = await t.page.context().newCDPSession(t.page), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
      const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
      const poke = async (x, y) => { await finger("touchStart", [[x, y]]); await t.frames(2); await finger("touchEnd", []); await t.frames(3); };
      // the middle of a control, only if it's really there: seen, on the screen, on top
      const rect = js => t.L(`(() => { const e = ${js}; if (!e) return null; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.05) return null; } const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, on: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, top: !!q && (e.contains(q) || q.contains(e)) }; })()`);
      const el = id => `document.querySelector("#tx_${id}")`, good = r => r && r.on && r.top && r.w >= 40 && r.h >= 40;
      const tap = async (id, what) => { const r = await rect(el(id)); t.check(`${what}: its button is on the screen, on top, big enough`, good(r), JSON.stringify(r)); if (good(r)) await poke(r.x, r.y); };
      const opt = async (re, what) => {
        const js = `[...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent))`;
        if (!await t.until(`!!(${js})`, "asked " + re, 15000)) return false; await t.frames(24); for (let i = 0; i < 40 && !await rect(js); i++) await t.frames(4); await t.frames(26);          /* (the choices show once he has said it, and a finger in their first 0.3 s doesn't count: core/dialog.js) */
        await t.L(`(${js}).scrollIntoView({ block: "center" })`);          /* ("nearest" stops with it behind "Not today", which stays in view at the foot of a long list since 566af2d28) */ await t.frames(3); const r = await rect(js); t.check(`${what}: a finger can press it`, !!r && r.on && r.top && r.h >= 28, JSON.stringify(r)); if (r) await poke(r.x, r.y); await t.frames(8); return true;
      };
      const onCard = async () => { const r = await rect(`document.querySelector("#dialog")`); if (r) await poke(r.x, r.y); await t.frames(16); };       // a tap on the card someone's talking in
      if (!await lib.there(t)) return; const c0 = await coins();
      await poke(30, 300); await t.frames(6);
      await lib.near(t, 1.6, 16.6); await tap("foot_hand", "the plans"); if (!await t.until(`${S}.ui && ${S}.B`, "Fink unrolls the plan", 15000)) return; await t.frames(110);
      const far = await g(`(c => { const p = ctx.coney.plot("extra"), w = ctx.coney.toWorld(p.x, p.z); return Math.round(Math.hypot(c.position.x - w.x, c.position.z - w.z)); })(ctx.camera)`); t.check("the plan is seen from outside the fence, whatever she picked", far > 20, [far, await g(`${S}.B.r.move`)]);
      const all = await t.L(`[...document.querySelectorAll("#dialog .opt")].length`); t.check("nine things to say to Mr. Fink, the last one within reach of a finger", all === 9 && await t.L(`(b => { b.scrollIntoView({ block: "nearest" }); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.height >= 40; })([...document.querySelectorAll("#dialog .opt")].pop())`), all); await t.shot(name + "-plan");
      const last = `[...document.querySelectorAll("#dialog .opt")].at(-1)`; await t.L(`${last}.scrollIntoView({ block: "nearest" })`); await t.frames(3); const l = await rect(last); t.check("the last one (Not today) can be reached", !!l && l.on && l.top, JSON.stringify(l));
      const size = await g(`${S}.B.r.size`); await opt(/^Size/, "the size"); await opt(size === 2 ? /^Small/ : /^Enormous/, "another size"); t.check("the ride changes with the word, nothing paid", await g(`${S}.B.r.size`) !== size && await coins() === c0);
      await opt(/^Build it/, "build it"); t.check("bought: the hoarding goes up and the coins are gone", await t.until(`${S}.mode === "site"`, "the site", 15000) && await coins() < c0, await coins());
      await g(`(${D}.D().lots["coney:extra"].t0 -= 36e6, true)`); if (!await t.until(`${S}.mode === "ready"`, "finished", 20000)) return;
      await lib.near(t, -7.4, 17.6); await tap("foot_hand", "the ribbon"); for (let i = 0; i < 8 && await g(`${S}.mode`) !== "open"; i++) await onCard(); t.check("the ribbon is cut by finger", await g(`${S}.mode`) === "open");
      // riding: her buttons
      await t.frames(30); await lib.near(t, -7.4, 16.6); await tap("foot_hand", "the ride"); if (!await t.until(`${S}.riding && ${S}.riding.phase === "sit" && ${S}.riding.out`, "aboard", 90000)) return; await t.frames(20); await t.shot(name + "-ride");
      const v = await g(`${S}.riding && ${S}.riding.view`); await tap("cpview", "another view"); t.check("the view changes", await g(`${S}.riding && ${S}.riding.view`) !== v);
      await tap("cpscream", "scream"); await tap("cphands", "hands up");
      t.check("she's let out on her own feet", await t.until(`!${S}.riding && __lulu3d.ctx.foot.phase === "walk"`, "out", 120000));
      // the box
      await g(`(${D}.earn(9000), true)`); const c1 = await coins(); await lib.near(t, -1, 17); await tap("foot_hand", "the nephew"); await opt(/^Empty the box/, "the box"); await t.frames(20); for (let i = 0; i < 4 && await g(`!!ctx.dialogOpen && !document.querySelector("#dialog .opt")`); i++) await onCard();
      t.check("the box goes into her wallet", await coins() > c1, [c1, await coins()]); const er = await g(`ctx.coney.debug.C.err || ""`); t.check("nothing threw", !er, er);
    },
  };
}
module.exports = make(true); module.exports.make = make;
