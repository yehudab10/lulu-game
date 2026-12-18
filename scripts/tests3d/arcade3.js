// 🕹️ Dovid & Bubbe's (features/arcade), STAGE 3: the last three games, the jackpot, the party, the top shelf, the
// seasonal prizes and the attendant job.
//   • the rules, pure: the stacker (a perfect stop climbs, a miss topples, the rows narrow), the squirt (on target fills
//     fastest, off target not at all), the pinball (a launched ball leaves the lane, a flipper sends it back up the table,
//     three drains end the game); stage 3's tickets: a pure function of the result, never less for better
//   • 🍰 Tower of Babka through Space presses timed to the sliding row → all twelve rows → THE JACKPOT: the room's show
//     (the neon + lights cycle, the bell) + 300 tickets; nothing pays coins
//   • 💦 Seltzer Squirt: the arrows move her aim; the race ends with a popped balloon; tickets
//   • 🎱 Pinbalabusta: hold Space, let go → the ball leaves the plunger lane; ← lifts the left flipper; ○ steps away → tickets
//   • 🎂 a party: kids at the table; ✋ "happy birthday" → a slice of cake ONCE a day (features/perks' "fed")
//   • 🏆 the top shelf (10,000 tickets) → features/decor's earned mini cabinet; ITS ✋ plays a little Tower of Babka on its own
//     screen (pays nothing); the season's specials on the counter only in season
//   • 💼 the attendant: Bubbe's menu has "Work here (an attendant)" (rule 13) → the test → a shift behind the prize counter:
//     people walk up one at a time with a trouble, she answers → paid by careers (inside its cap); the arcade's card + tickets
//     untouched
//   • the room's draw budget with every machine: ≤ 50 without the people
module.exports = {
  name: "arcade3",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,world,day,foot,homes,openworld,interiors,decor,clothes,pets,perks,careers,earn,phone,storefronts",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("arcade3 threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, D = `ctx.arcade.debug`, R3 = `import("./js/features/arcade/rules3.js")`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const inArcade = `__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "arcade"`;
    // ── the rules, pure ──
    t.check("the stacker: perfect stops climb all 12 rows; a miss topples; the rows narrow (3 → 2 → 1)", await t.L(`${R3}.then(R => { let b = null, w = 3, n = 0, ws = []; for (let r = 0; r < 12; r++) { const s = R.stackStop(b, b ? b.x : 2, w, r); if (!s.w) break; b = s; w = s.w; ws.push(w); n++; } const miss = R.stackStop({ x: 0, w: 2 }, 4, 2, 3); return n === 12 && miss.w === 0 && ws[0] === 3 && ws[4] === 2 && ws[9] === 1; })`));
    t.check("the stacker's row slides one column a step and bounces", await t.L(`${R3}.then(R => { const s = R.stackStep(0); return R.stackX(0, 3, 0) === 0 && R.stackX(0, 3, s * 1.01) === 1 && R.stackX(0, 3, s * 4.01) === 4 && R.stackX(0, 3, s * 5.01) === 3; })`));
    t.check("the squirt: on target fills fastest, near it slower, off it not at all", await t.L(`${R3}.then(R => R.squirtFill(0) > R.squirtFill(0.08) && R.squirtFill(0.08) > 0 && R.squirtFill(0.3) === 0)`));
    t.check("pinball: a launched ball leaves the lane; three drains end the game", await t.L(`${R3}.then(R => { const s = R.pinNew(); R.pinServe(s); R.pinLaunch(s, 0.7); let left = false; for (let i = 0; i < 480 * 3; i++) { R.pinStep(s, {}, 1 / 480); if (s.ball && !s.ball.inLane) left = true; } let g2 = 0; while (!s.over && g2++ < 480 * 600) { if (!s.ball) { R.pinServe(s); R.pinLaunch(s, 0.6); } R.pinStep(s, {}, 1 / 480); } return left && s.over && s.balls === 0; })`));
    t.check("pinball: a flipper swung under the ball sends it back up the table", await t.L(`${R3}.then(R => { const s = R.pinNew(); s.ball = { x: -0.07, y: 0.14, vx: 0, vy: -0.6, inLane: false }; let up = false; for (let i = 0; i < 240; i++) { R.pinStep(s, { left: i > 10 }, 1 / 480); if (s.ball && s.ball.vy > 1) up = true; } return up; })`));
    t.check("stage 3's tickets: pure, never less for better; the jackpot row pays 300", await t.L(`import("./js/features/arcade/data.js").then(D => { let ok = true, last = 0; for (let r = 0; r <= 12; r++) { const n = D.TICKETS3.stacker(r); if (n < last) ok = false; last = n; } last = 0; for (let s = 0; s < 9000; s += 50) { const n = D.TICKETS3.pinball(s); if (n < last) ok = false; last = n; } return ok && D.TICKETS3.stacker(12) === 300 && D.TICKETS3.squirt(true, 1) > D.TICKETS3.squirt(false, 0.9); })`));
    t.check("the season's specials: winter brings the snowman + the scarf, summer the beach rug (never both)", await t.L(`import("./js/features/arcade/prizes.js").then(P => { const w = P.allPrizes(new Date(2026, 11, 20)).map(p => p.id), s = P.allPrizes(new Date(2026, 6, 10)).map(p => p.id); return w.includes("snowman") && w.includes("scarf") && !w.includes("beachball") && s.includes("beachball") && !s.includes("snowman") && w.includes("minicab") && s.includes("minicab"); })`));
    t.check("every prize (the season's + the top shelf too) has a home in its feature", await t.L(`Promise.all([import("./js/features/arcade/data.js"), import("./js/features/decor/data.js"), import("./js/features/clothes/data.js"), import("./js/features/pets/data.js")]).then(([A, De, Cl, Pe]) => A.PRIZES.concat(A.SEASONAL, [A.TOP_SHELF]).every(p => p.kind === "decor" ? De.SLOTS.some(s => s.id === p.slot && s.opts.some(o => o.id === p.opt && o.earned)) : p.kind === "clothes" ? Cl.PIECES.some(c => c.id === p.piece && c.prize) : p.kind === "pet" ? !!(Pe.ITEMS[p.item] && Pe.ITEMS[p.item].prize) : false))`));

    // ── in, with a party today ──
    await g(`(${D}.A.force.open = true, ${D}.A.force.party = { name: "Chaya", age: 8 }, true)`);
    await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(inArcade, "inside", 60000)) return;
    await t.frames(10);
    await g(`(${D}.loadCard(2), ${D}.S.credits = 120, true)`);
    const c0 = await coins();
    const calls = await g(`(() => { const rt = __interiors.room, skip = new Set([rt.lulu.obj, ...rt.people.map(q => q.p.obj)]); let n = 0; const walk = o => { if (skip.has(o) || !o.visible) return; if (o.isMesh || o.isSprite) n++; for (const c of o.children) walk(c); }; walk(rt.set.scene); return n; })()`);
    t.check(`perf: every machine of all three stages + the party: ≤ 55 draws without the people (${calls})`, calls <= 55, String(calls));
    await t.shot("room3");
    t.check("🎂 the party: the birthday kids at their table", await g(`!!__interiors.room.byId.pkid0 && !!__interiors.room.byId.pmom && !!__interiors.room.hots.find(h => h.id === "party")`));
    const fed0 = await g(`!!(ctx.perks && ctx.perks.has && ctx.perks.has("fed"))`);
    await g(`(${D}.use("party"), true)`); await t.frames(30);
    t.check("✋ happy birthday → a slice of cake (features/perks: fed)", !fed0 && await g(`!!(ctx.perks && ctx.perks.has && ctx.perks.has("fed"))`));
    await g(`(${D}.use("party"), true)`); await t.frames(10);
    t.check("…once a day (the second wish is just a wish)", await g(`ctx.perks.debug.S.day["arcade:cake"] != null`));

    // ── 🍰 Tower of Babka: Space timed to the sliding row, all the way up ──
    await g(`(${D}.use("stacker0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.stacker0.game`, "at the Tower of Babka", 20000)) {
      const l0 = await g(`${D}.S.tickets`);
      await t.frames(10);
      for (let r = 0; r < 12; r++) {
        // wait for the frame where the sliding block sits right over the row below (row 0: anywhere in the middle)
        let ok = false;
        for (let k = 0; k < 400 && !ok; k++) {
          ok = await t.L(`import("./js/features/arcade/rules3.js").then(R => { const G = __lulu3d.ctx.arcade.debug.V.cabs.stacker0.game; if (!G || G.over) return true; const r = G.rows.length, b = G.rows[r - 1], x = R.stackX(r, G.w, G.t), nx = R.stackX(r, G.w, G.t + 1 / 30); return b ? x === b.x && nx === b.x : x === 2 && nx === 2; })`);
          if (!ok) await t.frames(1);
        }
        await t.page.keyboard.press("Space"); await t.frames(2);
        if (await g(`!${D}.V.cabs.stacker0.game || ${D}.V.cabs.stacker0.game.over`)) break;
      }
      const rows = await g(`${D}.V.cabs.stacker0.game ? ${D}.V.cabs.stacker0.game.rows.length : -1`);
      t.check(`Space at the right moments climbs the tower (${rows} rows)`, rows === 12);
      t.check("THE JACKPOT: the room's show goes on (the neon + the lights cycle, the bell)", await t.until(`__lulu3d.ctx.arcade.debug.JK.until > __interiors.room.t && __lulu3d.ctx.arcade.debug.JK.showing`, "the jackpot show", 20000));
      await t.frames(8);
      await t.shot("jackpot");
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the jackpot's tickets", 60000);
      t.check("…300 tickets (+ none of it coins)", await g(`${D}.S.tickets`) === l0 + 300 && await coins() === c0);
    }

    // ── 💦 the squirt race ──
    await g(`(${D}.use("squirt0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.squirt0.race`, "at the Seltzer Squirt", 20000)) {
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.squirt0.race.go`, "GO", 20000);
      const a0 = await g(`${D}.V.cabs.squirt0.aims[1].x`);
      await t.page.keyboard.down("ArrowRight"); await t.frames(10); await t.page.keyboard.up("ArrowRight");
      const a1 = await g(`${D}.V.cabs.squirt0.aims[1].x`);
      t.check(`→ moves her aim (${a0.toFixed(3)} → ${a1.toFixed(3)})`, a1 > a0 + 0.05);
      await t.shot("squirt");
      const l0 = await g(`${D}.S.tickets`);
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the race ends (a balloon pops)", 90000);
      t.check("the race paid its tickets (not coins)", await g(`${D}.S.tickets`) > l0 && await coins() === c0);
    }

    // ── 🎱 pinball ──
    await g(`(${D}.use("pinball0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.pinball0.st`, "at the pinball table", 20000)) {
      await t.frames(10);
      await t.page.keyboard.down("Space"); await t.frames(20); await t.page.keyboard.up("Space"); await t.frames(20);
      t.check("hold Space, let go: the plunger launches the ball out of its lane", await g(`(() => { const s = ${D}.V.cabs.pinball0.st; return !!s && (!s.ball || !s.ball.inLane || s.ball.y > 0.3); })()`));
      const a0 = await g(`${D}.V.cabs.pinball0.st.ang[0]`);
      await t.page.keyboard.down("ArrowLeft"); await t.frames(4);
      const a1 = await g(`${D}.V.cabs.pinball0.st.ang[0]`);
      await t.page.keyboard.up("ArrowLeft");
      t.check(`← lifts the left flipper (${a0.toFixed(2)} → ${a1.toFixed(2)})`, a1 > a0 + 0.3);
      await t.frames(60);
      await t.shot("pinball");
      const l0 = await g(`${D}.S.tickets`);
      await t.page.keyboard.press("Backspace");
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "stepped away from the table", 40000);
      t.check("stepping away: a few tickets, never coins", await g(`${D}.S.tickets`) >= l0 + 1 && await coins() === c0);
    }

    // ── 🏆 the top shelf → the mini cabinet; its own little Tower of Babka ──
    await g(`(${D}.S.tickets = 10500, true)`);
    t.check("10,000 tickets: the top shelf's mini cabinet is hers (features/decor)", await g(`${D}.redeem("minicab") === "ok" && ctx.decor.owns("shelf", "arcade_minicab") && ${D}.S.tickets === 500`));
    await g(`(() => { const rt = __interiors.room, p = rt.lulu.obj.position; ctx.arcade.miniCab(rt, { x: p.x, z: p.z + 0.5, screen: { x: p.x, y: 1.0, z: p.z - 0.8 } }); return true; })()`);
    await g(`(${D}.use("minicab"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__interiors.room.data.miniCab && !!__interiors.room.data.miniCab.game`, "playing the mini cabinet", 20000)) {
      const l0 = await g(`${D}.S.loose`), tk0 = await g(`${D}.S.tickets`);
      await t.frames(8); await t.page.keyboard.press("Space"); await t.frames(4);
      t.check("✋ the mini cabinet: Space stops its row (its own tower)", await g(`__interiors.room.data.miniCab.game && __interiors.room.data.miniCab.game.rows.length === 1`));
      await t.page.keyboard.press("Backspace");
      await t.until(`!__interiors.room.mode`, "done with the mini cabinet", 20000);
      t.check("…a toy: it pays nothing", await g(`${D}.S.loose`) === l0 && await g(`${D}.S.tickets`) === tk0 && await coins() === c0);
    }

    // ── 💼 the attendant: Bubbe hires ──
    const C = `ctx.careers`, CD = `ctx.careers.debug`, R = `window.__interiors.room`;
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { if (await t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`)) break; if (await g(`ctx.dialogOpen`)) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); } await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { await opts(); return t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    if (await g(`!!(ctx.careers && ${C}.stage && ${C}.stage("attendant"))`)) {
      // (a shift is worked in a town — she walks in from Avenue M, as in the game)
      await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 20000);
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(5);
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
      await g(`(ctx.foot.start("parked", { noIntro: true }), ${CD}.K.force.shabbos = false, ${CD}.K.force.abroad = false, true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
      await g(`(() => { const d = ctx.arcade.debug.doorWorld(); if (d && ctx.foot.pos) { ctx.foot.pos.x = d.x; ctx.foot.pos.z = d.z; } return true; })()`); await t.frames(3);   // (at the Avenue M door)
      await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
      if (!await t.until(inArcade, "back inside (from Midwood)", 60000)) return;
      await t.frames(10);
      t.check("inside the arcade, Midwood is still out there (an in-town interior, like the lanes)", await g(`!!(ctx.town.active && ctx.town.id === "midwood")`));
      await useHot("bubbe");
      const o = await opts();
      t.check(`rule 13: Bubbe's menu has "Work here (an attendant)" among her own (${JSON.stringify(o)})`, o.some(x => /Work here \(an attendant\)/.test(x)) && o.some(x => /Something else/.test(x)));
      await pickOpt(/Work here \(an attendant\)/);
      await g(`(${CD}.K.force.exam = "pass", true)`);
      const cc = await coins();
      await pickOpt(/Take the test/);
      for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`)) await pickOpt(/Not now|That's all|Something else/); else await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), m.isOpen() && !m.isChoiceOpen() && m.closeDialog(), true))`); await t.frames(4); }
      t.check(`hired after Bubbe's test (−20: ${cc} → ${await coins()}): a Ticket Runner, the visor in her closet`, await g(`${C}.has("attendant") && ${C}.rank("attendant") === 1 && ctx.clothes.owns("at_visor")`) && await coins() === cc - 20);
      await g(`(${CD}.K.force.exam = null, true)`);
      const tk = await g(`${D}.S.tickets`), cr = await g(`${D}.S.credits`);
      await useHot("bubbe");
      await pickOpt(/My shift/);
      await pickOpt(/Start my shift/);
      await opts(120);
      const st = await g(`(() => { const rt = ${R}, me = rt.lulu.obj.position, cur = ${CD}.attendant.AT.cur; return { on: ${C}.onShift(), lock: !!rt.lock, behind: me.x < -5.6, who: cur && cur.rec ? Math.hypot(cur.rec.p.obj.position.x - (-4.72), cur.rec.p.obj.position.z - 3.4) : 99 }; })()`);
      t.check(`on shift: behind the prize counter, held there, somebody at the counter with a trouble (${JSON.stringify(st)})`, st.on === "attendant" && st.lock && st.behind && st.who < 0.4);
      await t.shot("attendant");
      await g(`(${CD}.attendant.AT.force.pick = "well", true)`);
      await t.L(`(() => { const b = document.querySelector("#dialog .opt"); if (b) { b.click(); b.click(); } return true; })()`);
      for (let i = 0; i < 200 && await g(`!!ctx.careers.onShift()`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), m.isOpen() && !m.isChoiceOpen() && m.closeDialog(), true))`); await t.frames(6); }
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift ends", 60000);
      await g(`(${CD}.attendant.AT.force.pick = null, true)`);
      t.check("the shift paid by careers, inside its cap; the arcade's tickets + card untouched", await g(`${CD}.ledger().coins > 0 && ${CD}.ledger().coins <= 500`) && await g(`${D}.S.tickets`) === tk && await g(`${D}.S.credits`) === cr);
      // ── out the door: back on Avenue M, Midwood still standing around her ──
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out on the street", 20000);
      await t.frames(10);
      const out = await g(`JSON.stringify((() => { const d = ctx.arcade.debug.doorWorld && ctx.arcade.debug.doorWorld(), p = ctx.foot.active && ctx.foot.pos || null; return { town: !!(ctx.town.active && ctx.town.id === "midwood"), built: !!ctx.town.loaded("midwood"), d: d && p ? Math.hypot(p.x - d.x, p.z - d.z) : null }; })())`);
      const O = JSON.parse(out);
      t.check(`leaving the arcade: back on Avenue M by the door, Midwood still there (${out})`, O.town && O.built && (O.d == null || O.d < 6));
    } else t.check("careers' attendant stage is on in this test", false);
  },
};
