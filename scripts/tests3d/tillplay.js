// 🫳 THE TILL, PLAYED (features/robbery/tillplay.js — ci/seenplay): the fake controller really does it, in the pizza shop and
// the bakery: fistfuls while he's at his oven, hands off while he looks, walking off when SHE has had enough; caught by the wrist
// and the three ways out of it; the inspector's question with its answer on the wall; the note, the ladle and a duck. And she's
// IN THE PICTURE for all of it: her head and the register on screen, her face turned to the lens' side.
// TILL_PICS=<dir> saves pictures (both phone shapes); TILL_ONLY=pizza|bakery|dark plays one part.
const W = require("../lib/qawatch.js"), path = require("path");
const PICS = process.env.TILL_PICS || "", ONLY = process.env.TILL_ONLY || "";
module.exports = {
  name: "tillplay",
  viewport: { width: 844, height: 390 },
  ...(PICS ? { fast: false } : {}),
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) { try { await this.body(t); } finally { W.dropRelayErrors(t); } },
  async body(t) {
    const g = t.game, RB = `ctx.rob.debug`, RT = `__interiors.room`, D = `__lulu3d.ctx.rob.debug`;
    const seen = `[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden")`;
    const pickOpt = re => t.L(`(() => { const b = ${seen}.find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const waitOpt = (re, what) => t.until(`${seen}.some(b => ${re}.test(b.textContent))`, what, 12000);
    const log = ev => g(`(${RB}.RB.log.filter(l => l.ev === ${JSON.stringify(ev)}).slice(-1)[0] || null)`);
    const snap = async n => { if (!PICS) return; for (const [w, h, s] of [[844, 390, "side"], [390, 844, "up"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(5); await t.page.screenshot({ type: "jpeg", quality: 82, path: path.join(PICS, `till-${n}-${s}.jpg`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); };
    // her head + the register on screen, and the lens on the side she's facing (never her back)
    const framed = (up = 0.15) => g(`(() => { const rt = ${RT}, c = rt.set.camera, L = rt.lulu.obj; c.updateMatrixWorld(); const at = (o, y) => { const v = o.position.clone(); v.y += y; return v.project(c); }, h = at(L, 1.45), T = at(rt.data.robTill.g, 0.1); const f = Math.sin(L.rotation.y) * (c.position.x - L.position.x) + Math.cos(L.rotation.y) * (c.position.z - L.position.z), d = Math.hypot(c.position.x - L.position.x, c.position.z - L.position.z); return { ok: Math.abs(h.x) < 0.95 && Math.abs(h.y) < 0.95 && Math.abs(T.x) < 1 && Math.abs(T.y) < 1 && f / d > ${up}, h: [+h.x.toFixed(2), +h.y.toFixed(2)], T: [+T.x.toFixed(2), +T.y.toFixed(2)], face: +(f / d).toFixed(2) }; })()`);
    await W.install(t);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000); await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    await g(`(${RB}.RB.force.hour = 23, ${RB}.RB.force.kidsLeave = 0, true)`);
    const enter = async place => {
      await W.pause(t, false);
      await g(`(ctx.foot.dropChase && ctx.foot.dropChase(), ${RB}.RB.outside = null, ${RB}.S.robbed = {}, ${RB}.S.places = {}, true)`); await t.until(`!__lulu3d.ctx.foot.chasing`, "no chase", 12000);
      await g(`(() => { const sp = ctx.town.spot("${place}"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`); await t.frames(4);
      await g(`ctx.shops.enterShop("${place}")`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors && ${RT} && ${RT}.ready && !!${RT}.data.robTill && (!${RT}.data.robFamily || ${RT}.data.robFamily.done)`, "in the " + place, 60000); await t.frames(30);
    };
    const way = async re => {
      await g(`(() => { const rt = ${RT}, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.3); return true; })()`); await t.frames(5);
      const near = await g(`${RT}.near && ${RT}.near.id`); await t.tap(0); await waitOpt(`/Look at the till/`, "the till's menu"); if (PICS) await snap("menu"); await pickOpt(re); return near;
    };
    const force = (o) => g(`(Object.assign(${RB}.RB.force, ${JSON.stringify(o)}), true)`);
    const bub = re => t.L(`[...document.querySelectorAll("[class*=bub]")].some(b => ${re}.test(b.textContent))`);

    for (const place of ["pizza", "bakery"]) {
      if (ONLY && ONLY !== place) continue;
      const P = n => `${place}: ${n}`;
      await enter(place); await force({ roll: false });
      // 1 ── four fistfuls and she walks off by herself
      const h0 = await g(`ctx.rob.hot`);
      t.check(P("✋ at the register is the till"), await way(`/back to turn/`) === "robTill");
      t.check(P("the drawer is open and it's hers to play"), await t.until(`${RT}.mode && ${RT}.data.robTill.want === 1`, "the play", 8000));
      await t.frames(80);
      t.check(P("he went to his work, his back to her"), await t.until(`(q => Math.abs(q.p.obj.position.x - q.home.x) > 0.5 && Math.cos(q.p.obj.rotation.y) < 0.5)(${RT}.byId.server)`, "at his work", 9000));
      let peeked = false, F = null;
      for (let i = 0; i < 900 && !(await g(`!!window.__got4`)); i++) {
        const s = await t.L(`(document.querySelector(".prompt") || {}).textContent || ""`);
        const wait = /Hands off/.test(s) || await bub(`/^(Hm\\?|…huh\\?|Who's there\\?)$/`);
        if (/Hands off/.test(s) && !peeked) { peeked = true; await t.frames(8); await snap(place + "-peek"); }
        if (wait) { await t.frames(4); continue; }
        await t.tap(0); await t.frames(3);
        if (!F) { F = await framed(); await snap(place + "-grab"); }
        const m = /(\d+) so far/.exec(await t.L(`(document.querySelector(".prompt") || {}).textContent || ""`)); if (m) await g(`(window.__n = (window.__last !== ${m[1]} ? (window.__n || 0) + 1 : window.__n), window.__last = ${m[1]}, window.__got4 = window.__n >= 4, true)`);
        await t.frames(16);
      }
      await g(`(window.__got4 = false, window.__n = 0, window.__last = 0, true)`);
      t.check(P(`she's in the picture with her hand in it (${JSON.stringify(F)})`), !!F && F.ok);
      await t.tap(1);
      t.check(P("she walks off when SHE wants: the money's hot"), await t.until(`${D}.S.hot > ${h0} && !${D}.RB.job`, "the take", 9000));
      const G = await log("grab"); t.check(P(`four fistfuls in ${G && G.secs} s, nobody saw`), G && G.n >= 4 && !G.bust && G.secs < 25);
      t.check(P("the room's own camera is back"), await g(`!${RT}.camFn && !${RT}.staged`));
      t.check(P("he goes back to his counter"), await t.until(`Math.abs(${RT}.byId.server.p.obj.position.x - ${RT}.byId.server.home.x) < 0.1`, "home", 12000));

      // 2 ── a hand in the drawer while he looks = the wrist; she knocks something over and is gone with a part of it
      await g(`(${RB}.S.robbed = {}, true)`); await way(`/back to turn/`);
      await t.until(`${RT}.mode && ${RT}.data.robTill.want === 1`, "the play", 8000); await t.frames(50); await t.tap(0); await t.frames(12);
      await t.until(`/Hands off/.test(((document.querySelector(".prompt") || {}).textContent || ""))`, "he looks", 12000); await t.tap(0);
      t.check(P("a hand in the drawer while he looks: caught by the wrist, three ways on"), await waitOpt(`/Knock something over/`, "the wrist") && await t.L(`${seen}.length`) === 3);
      F = await framed(-0.2); t.check(P(`…and both of them are in the picture (${JSON.stringify(F)})`), F.ok); await snap(place + "-wrist");
      const h1 = await g(`ctx.rob.hot`), y0 = await g(`${RT}.data.robTill.loose[2].position.y`);
      await pickOpt(`/Knock something over/`); await t.frames(50); await snap(place + "-mess");
      t.check(P("the loose things went over the edge"), await g(`${RT} ? ${RT}.data.robTill.loose[2].position.y < ${y0} - 0.3 : true`));
      t.check(P("she's out of the door, a part of it in her bag, a cop on the way"), await t.until(`__lulu3d.state === "footRun"`, "out", 15000) && await g(`ctx.rob.hot`) > h1 && await g(`ctx.law.warrants.includes("THEFT FROM A TILL")`));

      // 3 ── the inspector: the answer is on the wall
      await enter(place); await force({ roll: false, ask: 0 }); const h2 = await g(`ctx.rob.hot`);
      await way(`/inspector/i`); await waitOpt(place === "pizza" ? `/1979/` : `/Every morning/`, "his question"); await t.frames(30); await snap(place + "-ask");
      await pickOpt(place === "pizza" ? `/1979/` : `/Every morning/`);
      t.check(P("the right answer: he pays the inspector"), await t.until(`${D}.S.hot > ${h2} && !${D}.RB.job`, "paid", 12000) && (await log("ask")).right);

      // 4 ── the note: he pays (and always a warrant) · or the ladle, and she ducks
      await g(`(${RB}.S.robbed = {}, true)`); await force({ roll: true }); await t.frames(60);
      await way(`/note/`); await t.until(`${RT}.byId.server.p.acting === "give"`, "he reads", 14000); await t.frames(12); await snap(place + "-note");
      t.check(P("the ladle comes, and there's time to duck"), await t.until(`/DUCK/.test(((document.querySelector(".prompt") || {}).textContent || ""))`, "DUCK!", 12000)); await t.frames(3); await t.tap(0); await t.frames(14); await snap(place + "-duck");
      t.check(P("she was under it"), await t.until(`${D}.RB.log.some(l => l.ev === "ladle" && l.ducked)`, "ducked", 6000));
      t.check(P("…and out, with nothing"), await t.until(`__lulu3d.state === "footRun"`, "out", 15000));
      t.check(P("she stands straight again"), await g(`ctx.foot.obj.scale.y > 0.98`));
    }
    if (ONLY && ONLY !== "dark") return;
    // 5 ── 🌙 a shut shop at 3 am: the drawer a few bills at a time, down when headlights cross the room; she may stop with half
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T03:00"), true))`);
    await g(`(ctx.foot.dropChase && ctx.foot.dropChase(), ${RB}.RB.outside = null, ctx.storefronts.debug.refresh && ctx.storefronts.debug.refresh(), true)`); await force({ roll: false, hour: 3 }); await t.until(`!__lulu3d.ctx.foot.chasing`, "no chase", 12000); await t.frames(4);
    const id = await g(`ctx.storefronts.fronts().filter(f => f.state === "closed").map(f => f.id)[0]`);
    await g(`(() => { const b = ctx.storefronts.breakIn.backAt(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(id)})), F = ctx.foot.debug.F; F.pos.set(b.x, 0.05, b.z); F.phase = "walk"; return true; })()`); await t.frames(6);
    await g(`(ctx.storefronts.debug.BI.force = false, ctx.storefronts.debug.backSpot.act(), true)`); await W.lock(t);
    t.check("dark: in through the back", await t.until(`__lulu3d.state === "interior" && window.__interiors && ${RT} && ${RT}.ready && !!${RT}.hots.find(h => h.id === "robDrawer")`, "inside", 60000));
    const h3 = await g(`ctx.rob.hot`); await t.frames(20);
    await g(`(() => { const rt = ${RT}, h = rt.hots.find(x => x.id === "robDrawer"); rt.lulu.obj.position.set(h.x, 0, h.z - 0.3); rt.use(h); return true; })()`);
    await waitOpt(`/quietly/`, "the drawer's menu"); await pickOpt(`/quietly/`); await t.until(`!!${RT}.mode`, "the play", 8000); await t.frames(20); await t.tap(0); await t.frames(16);
    const F5 = await framed(); t.check(`dark: her face and the drawer in the picture (${JSON.stringify(F5)})`, F5.ok); await snap("dark-grab");
    t.check("dark: headlights: she's down behind the counter", await t.until(`/Down!/.test(((document.querySelector(".prompt") || {}).textContent || "")) && ${RT}.lulu.obj.scale.y < 0.8`, "headlights", 15000)); await snap("dark-lights");
    await t.until(`!/Down!/.test(((document.querySelector(".prompt") || {}).textContent || ""))`, "dark again", 6000); await t.tap(0); await t.frames(16); await t.tap(1);
    t.check("dark: she stops with a part of it", await t.until(`${D}.S.hot > ${h3} && !${D}.RB.job`, "the take", 9000));
    const K = await log("dark"); t.check(`dark: two handfuls, no alarm (${JSON.stringify(K)})`, K && K.n === 2 && !K.rang && !(await g(`!!ctx.storefronts.breakIn.inside().alarm`)));
  },
};
