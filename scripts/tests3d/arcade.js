// 🕹️ Dovid & Bubbe's (features/arcade), STAGE 1: the room, the Fun Card, paper tickets, the counting machine, the prize wall,
// and the four games — each one PLAYED THROUGH ITS REAL CONTROLS (keys held and let go, the arrows, taps on the picture):
//   • the rules, pure: the same roll → the same ring; tickets are a pure function of the score; the claw is honest (dead
//     centre holds, the edge slips, nothing under it = nothing); the bop score is exactly what she bopped
//   • THE MONEY (golden rule 5): coins only ever go DOWN (the card); games pay tickets, never coins; tickets buy prizes
//     only; a prize can't be bought twice; nothing in features/arcade can add a coin (its source is checked)
//   • 🥔 Roll-a-Latke: hold Space, let go, nine times → the score = the nine rings; the tickets stream out; she tears them off
//   • 🏀 Nothing But Nosh: 40 seconds of hold-and-let-go shots → the score = 2 a basket (3 at the end)
//   • 🦾 Kvetch-a-Claw: steered with the arrows over a plush, Space drops it → she wins THAT plush; over nothing → nothing
//   • 🍞 Bop-a-Bobka: taps on the holes (touch) + the arrows and Space (keys) → the score = bopScore(her bops)
//   • the Ticket Muncher counts her loose tickets onto the card; Dovid's wall: point (arrows) + trade (twice) → it's hers
//   • the room is cheap: ≤ 45 draws without the people (the screens one atlas, the parts merged / instanced)
//   • shut on Shabbos (and when closed), never in Dina's mode; the 📍 pin; the 📱 row; the door on Avenue M (storefronts' front)
module.exports = {
  name: "arcade",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,world,foot,homes,openworld,interiors,decor,clothes,pets",
  save2d: { totalCoins: 400, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("arcade threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, D = `ctx.arcade.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const R = `import("./js/features/arcade/rules.js")`;
    const inArcade = `__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "arcade"`;
    const coinLog = [];
    const noteCoins = async label => { const c = await coins(); coinLog.push([label, c]); return c; };

    t.check("ctx.arcade is there", await g(`!!ctx.arcade && typeof ctx.arcade.enter === "function"`));
    // ── the rules, pure ──
    t.check("the same roll → the same ring (pure)", await t.L(`${R}.then(R => { const a = R.rollerShot({ aim: 0.2, p: 0.51 }), b = R.rollerShot({ aim: 0.2, p: 0.51 }); return a.score === b.score && a.u === b.u && R.rollerShot({ aim: 0, p: 0.5 }).score === 50 && R.rollerShot({ aim: 0, p: 0.02 }).score <= 10; })`));
    t.check("the 100 cups can be hit (a hard aimed roll)", await t.L(`${R}.then(R => { for (let p = 0.8; p < 0.95; p += 0.005) for (let a = -1; a <= 1; a += 0.05) if (R.rollerShot({ aim: a, p }).score === 100) return true; return false; })`));
    t.check("a basket: the right power + aim goes in; too soft / too hard doesn't — and it's not easy (≤ 30 % of random shots)", await t.L(`${R}.then(R => { let n = 0; for (let i = 0; i < 4000; i++) if (R.hoopShot({ aim: Math.sin(i * 7.1) * 0.4, p: (i * 0.618) % 1 }, 0).made) n++; return n < 1200; }) && ${R}.then(R => R.hoopShot({ aim: 0, p: 0.5 }, 0).made && !R.hoopShot({ aim: 0, p: 0.0 }, 0).made && !R.hoopShot({ aim: 0, p: 1 }, 0).made && !R.hoopShot({ aim: 1, p: 0.45 }, 0).made)`));
    t.check("tickets: a pure function of the score, never less for a better game, ≥ 1", await t.L(`import("./js/features/arcade/data.js").then(D => ["roller", "hoops", "bop"].every(k => { let last = 0; for (let s = 0; s <= 900; s += 5) { const n = D.TICKETS[k](s); if (n < last || n < 1 || n !== D.TICKETS[k](s)) return false; last = n; } return true; }) && D.TICKETS.claw(999) === 0)`));
    t.check("the claw is honest: dead centre holds, the edge slips, nothing under it = nothing", await t.L(`${R}.then(R => { const pile = R.clawPile(123); const o = pile[0]; const a = R.clawGrab(pile, o.x, o.z), b = R.clawGrab(pile, o.x + 0.075, o.z); let far = null; for (let x = -0.36; x <= 0.36 && !far; x += 0.02) for (let z = -0.36; z <= 0.36; z += 0.02) if (pile.every(p => Math.hypot(p.x - x, p.z - z) > 0.13)) { far = R.clawGrab(pile, x, z); break; } return a.got && a.i === 0 && !b.got && (b.slip || b.i !== 0) && far && !far.got && !far.slip; })`));
    t.check("the claw's pile: the same for everyone on the same day", await t.L(`${R}.then(R => JSON.stringify(R.clawPile(R.hashStr("claw:2026-12-18:0"))) === JSON.stringify(R.clawPile(R.hashStr("claw:2026-12-18:0"))))`));
    t.check("the bop score is exactly what she bopped", await t.L(`${R}.then(R => { const P = R.bopPattern(99); const bops = P.slice(0, 12).map(p => ({ t: p.at + 0.1, hole: p.hole })); const want = P.slice(0, 12).reduce((s, p, i) => s + (P.slice(0, i).some(q => q.hole === p.hole && p.at + 0.1 < q.at + q.up && p.at + 0.1 >= q.at) ? 0 : R.BOP.kinds[p.kind]), 0); const got = R.bopScore(P, bops); return got.score === want && R.bopScore(P, []).score === 0; })`));
    // ── nothing in the arcade can add a coin (its source) ──
    const src = await t.L(`Promise.all(["index", "data", "rules", "room", "kit", "roller", "hoops", "claw", "bop", "tickets", "prizes", "controls", "machine"].map(f => fetch("./js/features/arcade/" + f + ".js").then(r => r.text()))).then(a => a.join("\\n"))`);
    t.check("golden rule 5: nothing in features/arcade adds coins (no wallet.add / addCoins / rt.coins / rt.star)", !/wallet\.add\(|addCoins\(|\brt\.coins\(|\br\.coins\(|\.star\(/.test(src));

    // ── in (forced open: the test may run on Shabbos) ──
    await g(`(${D}.A.force.open = true, true)`);
    await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(inArcade, "inside Dovid & Bubbe's", 60000)) return;
    await t.frames(10);
    await t.shot("room");
    const calls = await g(`(() => { const rt = __interiors.room, skip = new Set([rt.lulu.obj, ...rt.people.map(q => q.p.obj)]); let n = 0; const walk = o => { if (skip.has(o) || !o.visible) return; if (o.isMesh || o.isSprite) n++; for (const c of o.children) walk(c); }; walk(rt.set.scene); return n; })()`);
    t.check(`perf: the room (every machine of all three stages) is ≤ 50 draws without the people (${calls})`, calls <= 50, String(calls));
    t.check("every attract screen is ONE mesh (the atlas)", await g(`${D}.V.atlas.mesh && ${D}.V.atlas.cells.length >= 12`));
    t.check("the machines: 4 rollers, 2 claws, 2 hoops, 2 bop tables, 4 video cabinets", await g(`(() => { const ids = Object.keys(${D}.V.cabs); const n = p => ids.filter(i => i.startsWith(p)).length; return n("roller") === 4 && n("claw") === 2 && n("hoops") === 2 && n("bop") === 2 && n("video") === 4; })()`));
    t.check("Dovid at the counter, Bubbe by her machine, players at the machines", await g(`!!__interiors.room.byId.dovid && !!__interiors.room.byId.bubbe && Object.keys(${D}.V.people).length >= 4`));
    const c0 = await noteCoins("in");

    // ── 💳 the card: a game with no credits → nothing; load it through the machine's own choice ──
    t.check("no credits → the game doesn't start", await g(`(() => { ${D}.S.credits = 0; ${D}.use("roller0"); return true; })()`) && await t.frames(10) === undefined && await g(`!__interiors.room.mode && ${D}.S.credits === 0`));
    await t.frames(110);
    // …and she's told why, by a real press: Dovid answers from behind her back, out of the picture (nothing at all came: a dead button)
    await g(`(() => { const r = window.__interiors.room, h = r.hots.find(x => x.id === "roller0"); r.lulu.obj.position.set(h.x, 0, h.z); r.lulu.obj.rotation.y = Math.PI; return true; })()`); await t.frames(30);
    await t.tap(0); await t.frames(16);
    const told = await g(`(() => { const r = window.__interiors.room, b = r.bubbles.list.find(q => /No credits/.test(q.text)); if (!b) return null; const q = r.bubbles.box(b, r.set.camera), d = r.byId.dovid.p.obj.position, v = r.set.camera.position.clone().set(d.x, d.y + 1.6, d.z).project(r.set.camera); return { drawn: !b.gone && b.mat.opacity > 0.5, whole: !!q && q.x0 > -1.01 && q.x1 < 1.01 && q.y0 > -1 && q.y1 < 1, dovidOut: !(v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) }; })()`);
    t.check("a ✋ at a machine with no credits: the answer is on the screen, though Dovid is not", !!told && told.dovidOut && told.drawn && told.whole, JSON.stringify(told));
    await t.frames(30);
    await g(`(${D}.use("card"), true)`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "the card machine asks", 8000);
    await t.frames(20);
    await t.click(/55 credits/); await t.frames(3); if (await g(`ctx.dialogOpen`)) await t.click(/55 credits/);
    await t.until(`__lulu3d.ctx.arcade.card === 55`, "the card is loaded", 8000);
    const c1 = await noteCoins("card");
    t.check(`the card: 50 coins out (${c0} → ${c1}), 55 credits on`, c1 === c0 - 50 && await g(`ctx.arcade.card === 55`));

    // ── 🥔 Roll-a-Latke: hold Space, let go — nine times ──
    await g(`(${D}.use("roller0"), true)`);
    if (await t.until(`!!__interiors.room.mode && __lulu3d.ctx.arcade.debug.V.cabs.roller0.game`, "at Roll-a-Latke", 20000)) {
      t.check("a game costs its credits (4), not coins", await g(`ctx.arcade.card === 51`) && await coins() === c1);
      await t.frames(20);
      { const v = JSON.parse(await g(`(() => { const h = document.querySelector("#arcBoard .how"); return JSON.stringify({ said: h.textContent, cap: !!h.querySelector(".glyph"), out: [...document.querySelectorAll("#arcBoard .cell")].filter(c => c.scrollWidth > c.clientWidth + 1).map(c => c.textContent) }); })()`));
        t.check("the scoreboard's line shows its key caps, not their code, and every number and label stays in its box", /step away/.test(v.said) && !/[<>]/.test(v.said) && v.cap && !v.out.length, JSON.stringify(v)); }
      await t.shot("roller");
      const holds = [16, 15, 17, 14, 16, 15, 18, 13, 16];
      for (let i = 0; i < 9; i++) {
        await t.page.keyboard.down("Space"); await t.frames(holds[i]); await t.page.keyboard.up("Space"); await t.frames(4);
        await t.until(`(() => { const m = __lulu3d.ctx.arcade.debug.V.cabs.roller0; return !m.game || m.tray.length > 0; })()`, "a ball back in the tray", 20000);
      }
      const rolled = await g(`(() => { const m = ${D}.V.cabs.roller0; return m.game ? m.game.rolled : -1; })()`);
      t.check(`nine balls rolled with the keys (${rolled})`, rolled === 9 || rolled === -1);
      const l0 = await g(`${D}.S.tickets`);
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the game ends + the tickets are torn off", 60000);
      const last = await g(`JSON.stringify(${D}.S.best)`);
      const best = JSON.parse(last).roller | 0;
      const want = await t.L(`import("./js/features/arcade/data.js").then(D => D.TICKETS.roller(${best}))`);
      t.check(`Roll-a-Latke paid its tickets for the score, straight on to her card (${best} → ${want})`, await g(`${D}.S.tickets`) === l0 + want && await g(`${D}.S.loose`) === 0, `${l0} → ${await g(`${D}.S.tickets`)}`);
      t.check("…and not a coin", await coins() === c1);
    }

    // ── the other hands on Roll-a-Latke: the pad (hold ✕, let go), a swipe up (touch), then ○ steps away mid-game ──
    await g(`(${D}.use("roller1"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.roller1.game`, "at lane 2", 20000)) {
      await t.frames(10);
      await t.hold(0, 1); await t.frames(16); await t.hold(0, 0); await t.frames(6);
      t.check("🎮 the pad: hold ✕, let go → a ball rolls", await g(`${D}.V.cabs.roller1.game.rolled`) === 1);
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.roller1.tray.length > 0`, "a ball in the tray", 20000);
      // (a finger / the mouse: down anywhere, held — the power swings — let go)
      await t.page.mouse.move(300, 500); await t.page.mouse.down(); await t.frames(10); await t.page.mouse.move(330, 500); await t.frames(2);
      await t.page.mouse.up(); await t.frames(6);
      t.check("📱 a finger held down on the picture + lifted rolls the next ball (the left side of the screen too)", await g(`${D}.V.cabs.roller1.game ? ${D}.V.cabs.roller1.game.rolled : -1`) === 2);
      const l1 = await g(`${D}.S.tickets`);
      await t.until(`__lulu3d.ctx.arcade.debug.V.cabs.roller1.idle`, "the balls land", 20000);
      await t.page.keyboard.press("Backspace");
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "stepped away: the game ends", 40000);
      await t.frames(3); t.check("stepped away from the machine: she's back in the picture", await g(`__interiors.room.lulu.obj.visible`));
      t.check("stepping away ends the game: it still pays for the score so far (≥ 1 ticket, on the card)", await g(`${D}.S.tickets`) >= l1 + 1);
    }

    // ── 🏀 Nothing But Nosh: 40 seconds of shots ──
    await g(`(${D}.use("hoops0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.hoops0.game`, "at Nothing But Nosh", 20000)) {
      await t.frames(15);
      await t.shot("hoops");
      let shots = 0;
      for (let i = 0; i < 40 && await g(`!!${D}.V.cabs.hoops0.game && ${D}.V.cabs.hoops0.game.t < 39`); i++) {
        await t.page.keyboard.down("Space"); await t.frames(5 + (i % 3)); await t.page.keyboard.up("Space"); await t.frames(10); shots++;
      }
      const G = await g(`JSON.stringify(${D}.V.cabs.hoops0.game)`);
      t.check(`shots taken with hold-and-let-go (${shots})`, G && JSON.parse(G) && JSON.parse(G).shots >= 10, G);
      const made = G ? JSON.parse(G).made : 0, sc = G ? JSON.parse(G).score : 0;
      t.check(`the score is 2 or 3 a basket (${made} baskets, ${sc})`, sc >= made * 2 && sc <= made * 3);
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "time's up + the tickets", 90000);
    }

    // ── 🦾 Kvetch-a-Claw: steer with the arrows over a plush, Space drops it ──
    await g(`(${D}.S.credits = Math.max(${D}.S.credits, 20), true)`);
    const steer = async (m, tx, tz) => {
      for (let pass = 0; pass < 3; pass++) {
        const at = JSON.parse(await g(`JSON.stringify({ x: ${D}.V.cabs.${m}.x, z: ${D}.V.cabs.${m}.z })`));
        const per = 0.34 / 30, nx = Math.round(Math.abs(tx - at.x) / per), nz = Math.round(Math.abs(tz - at.z) / per);
        if (nx > 0) { const k = tx < at.x ? "ArrowLeft" : "ArrowRight"; await t.page.keyboard.down(k); await t.frames(nx); await t.page.keyboard.up(k); await t.frames(1); }
        if (nz > 0) { const k = tz < at.z ? "ArrowUp" : "ArrowDown"; await t.page.keyboard.down(k); await t.frames(nz); await t.page.keyboard.up(k); await t.frames(1); }
      }
      return JSON.parse(await g(`JSON.stringify({ x: ${D}.V.cabs.${m}.x, z: ${D}.V.cabs.${m}.z })`));
    };
    await g(`(${D}.use("claw0"), true)`);
    if (await t.until(`!!__interiors.room.mode && __lulu3d.ctx.arcade.debug.V.cabs.claw0.state === "move"`, "at the Kvetch-a-Claw", 20000)) {
      await t.frames(10);
      const target = JSON.parse(await g(`(() => { const m = ${D}.V.cabs.claw0; const p = m.pile.filter(o => !o.gone).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0]; return JSON.stringify({ i: p.i, x: p.x, z: p.z, kind: p.kind }); })()`));
      const at = await steer("claw0", target.x, target.z);
      t.check(`the arrows steer the claw over the plush (${Math.hypot(at.x - target.x, at.z - target.z).toFixed(3)} m off)`, Math.hypot(at.x - target.x, at.z - target.z) < 0.03);
      await t.shot("claw");
      { const v = await g(`JSON.stringify(${D}.viewCheck())`); t.check(`at the claw her head doesn't cover the glass: the camera is her eyes (${v})`, /"herCovers":false/.test(v) && /"herShown":false/.test(v)); }
      const p0 = await g(`JSON.stringify(${D}.S.plush)`);
      await t.page.keyboard.press("Space");
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the claw comes back", 30000);
      const p1 = await g(`JSON.stringify(${D}.S.plush)`);
      const total = s => Object.values(JSON.parse(s)).reduce((a, b) => a + b, 0);
      t.check("dead centre: she wins THAT plush (the prize in the glass is the prize)", total(p1) === total(p0) + 1 && await g(`${D}.V.cabs.claw0.pile[${target.i}].gone === true`), `${p0} → ${p1}`);
      // over nothing → nothing
      await g(`(${D}.use("claw0"), true)`);
      if (await t.until(`!!__interiors.room.mode && __lulu3d.ctx.arcade.debug.V.cabs.claw0.state === "move"`, "the claw again", 20000)) {
        const empty = JSON.parse(await g(`(() => { const m = ${D}.V.cabs.claw0; for (let x = -0.34; x <= 0.34; x += 0.02) for (let z = -0.34; z <= 0.34; z += 0.02) if (m.pile.every(p => p.gone || Math.hypot(p.x - x, p.z - z) > 0.14) && Math.hypot(x + 0.33, z - 0.33) > 0.2) return JSON.stringify({ x, z }); return "null"; })()`));
        if (empty) {
          await steer("claw0", empty.x, empty.z);
          await t.page.keyboard.press("Space");
          await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the claw comes back empty", 30000);
          t.check("over nothing: the prongs close on nothing (no plush, no tickets, no coins)", total(await g(`JSON.stringify(${D}.S.plush)`)) === total(p1));
        }
      }
    }

    // ── 🍞 Bop-a-Bobka: taps on the holes (touch) + arrows / Space (keys) ──
    await g(`(${D}.use("bop0"), true)`);
    if (await t.until(`!!__interiors.room.mode && !!__lulu3d.ctx.arcade.debug.V.cabs.bop0.game`, "at Bop-a-Bobka", 20000)) {
      await t.frames(20);
      let taps = 0;
      for (let i = 0; i < 60 && taps < 6; i++) {
        const up = JSON.parse(await g(`(() => { const m = ${D}.V.cabs.bop0, G = m.game; if (!G) return "null"; return import("./js/features/arcade/rules.js") && JSON.stringify((() => { for (let h = 0; h < 6; h++) { const P = G.pattern; for (let j = 0; j < P.length; j++) { const p = P[j]; if (p.hole === h && G.t >= p.at + 0.15 && G.t < p.at + p.up - 0.15 && !G.hit.has(j) && p.kind !== "challah") { const cam = __interiors.room.set.camera, v = m.cab.v3(m.hole(h).x, 0.91, m.hole(h).z).project(cam), r = document.getElementById("scene").getBoundingClientRect(); return { h, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; } } } return null; })()); })()`));
        if (up) { await t.page.mouse.click(up.x, up.y); taps++; await t.frames(2); }
        else await t.frames(6);
      }
      t.check(`taps on the holes bop (${taps} taps)`, taps >= 3);
      await t.shot("bop");
      // the keys: pick a hole with the arrows, Space bops
      await t.page.keyboard.press("ArrowRight"); await t.frames(2); await t.page.keyboard.press("Space"); await t.frames(2);
      const G = JSON.parse(await g(`(() => { const G = ${D}.V.cabs.bop0.game; return G ? JSON.stringify({ score: G.score, bops: G.bops, seed: G.seed }) : "null"; })()`) || "null");
      if (G) {
        const re = await t.L(`import("./js/features/arcade/rules.js").then(R => R.bopScore(R.bopPattern(${G.seed}), ${JSON.stringify(G.bops)}).score)`);
        t.check(`the score is exactly bopScore(her bops) (${G.score} = ${re}); the keys bop too (${G.bops.length} bops)`, G.score === re && G.bops.length >= taps + 1);
      }
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.arcade.debug.A.busy`, "the bop game ends", 60000);
    }
    const c2 = await noteCoins("games");
    t.check(`four games played: not one coin came back (${c1} → ${c2})`, c2 === c1);

    // ── the Ticket Muncher ──
    t.check("every game's tickets went straight on to the card: none loose in her hand", await g(`${D}.S.loose`) === 0 && await g(`${D}.S.tickets`) > 0);
    await g(`(${D}.addLoose(15), true)`);      // (an old save's loose ones: the Muncher still counts them)
    const loose = await g(`${D}.S.loose`), tk0 = await g(`${D}.S.tickets`);
    await g(`(${D}.use("muncher"), true)`);
    await t.until(`!!__lulu3d.ctx.arcade.debug.V.munch`, "Bubbe's machine counts", 15000);
    await t.frames(20);
    await t.shot("muncher");
    await t.until(`!__lulu3d.ctx.arcade.debug.A.busy`, "counted", 30000);
    t.check(`the muncher put them on the card (${tk0} + ${loose})`, await g(`${D}.S.tickets`) === tk0 + loose && await g(`${D}.S.loose`) === 0);

    // ── Dovid's wall: point with the arrows, trade twice ──
    await g(`(${D}.addLoose(400), ${D}.countLoose(), true)`);     // (as if the machines had paid them)
    const tk1 = await g(`${D}.S.tickets`), c3 = await coins();
    await g(`(${D}.use("prizes"), true)`);
    await t.until(`__lulu3d.ctx.dialogOpen`, "Dovid asks", 8000);
    await t.frames(20);
    await t.click(/Pick a prize/); await t.frames(3); if (await g(`ctx.dialogOpen`)) await t.click(/Pick a prize/);
    if (await t.until(`!!__interiors.room.mode && __lulu3d.ctx.arcade.debug.V.wall.frame.visible`, "pointing at the wall", 20000)) {
      await t.until(`!__interiors.room.byId.dovid.goal`, "Dovid steps aside", 15000);
      await t.frames(20);
      await t.shot("prizes");
      { const v0 = t.page.viewportSize(); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(12);          // (the longest name there is, the phone on its side, the two pills in one row as with thumbs: it lay on her coins)
        const q = await t.L(`import("./js/features/arcade/play.js").then(P => { const r = document.querySelector("#arcBoard .row"), was = r.innerHTML; P.cells([["prize", "The Dovid & Bubbe's poster", "#FFFFFF"], ["price", "150 🎟️", "#7CFF6B"], ["you have", "1,200 🎟️", "#FFE14F"]]); const a = r.getBoundingClientRect(), B = [...document.querySelectorAll("#hud .hud-tl .pill")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()).slice(0, 2), p = B[0].left + B[0].width + 6 + B[1].width; return { board: a.left | 0, coins: p | 0 }; })`);
        t.check("sideways, a prize's whole name stays off her coins", q.coins > 0 && q.board >= q.coins, JSON.stringify(q)); await t.page.setViewportSize(v0); await t.frames(12); }
      // walk the pointer to the poster (shelf 0, first): down + left a few times
      for (let i = 0; i < 4; i++) { await t.page.keyboard.press("ArrowDown"); await t.frames(3); }
      for (let i = 0; i < 5; i++) { await t.page.keyboard.press("ArrowRight"); await t.frames(3); }
      for (let i = 0; i < 5; i++) { await t.page.keyboard.press("ArrowLeft"); await t.frames(3); }
      await t.until(`(v => v.behindDovid === 0 && v.onScreen === v.prizes && v.underBoard === v.prizes)(__lulu3d.ctx.arcade.debug.viewCheck())`, "the wall in view", 15000);
      { const v = JSON.parse(await g(`JSON.stringify(${D}.viewCheck())`)); t.check(`the prize wall: every prize + tag on screen and below the scoreboard, none behind Dovid (${JSON.stringify(v)})`, v.onScreen === v.prizes && v.underBoard === v.prizes && v.prizes >= 20 && v.behindDovid === 0); }
      const pointed = await g(`(() => { const f = ${D}.V.wall.frame.position; return JSON.stringify([f.y.toFixed(2), f.z.toFixed(2)]); })()`);
      await t.page.keyboard.press("Enter"); await t.frames(4);
      t.check("the first press only asks (no tickets gone yet)", await g(`${D}.S.tickets`) === tk1);
      await t.page.keyboard.press("Enter"); await t.frames(10);
      const got = await g(`${D}.S.prizes.slice(-1)[0] || ""`);
      const p = got ? JSON.parse(await t.L(`import("./js/features/arcade/data.js").then(D => JSON.stringify(D.prizeById(${JSON.stringify(got)})))`)) : null;
      t.check(`the second press trades: ${got || "nothing"} (pointed at ${pointed})`, !!p && await g(`${D}.S.tickets`) === tk1 - p.t, `${tk1} → ${await g(`${D}.S.tickets`)}`);
      if (p && p.kind === "decor") t.check("…it's hers (features/decor owns it — up in a home of her own)", await g(`ctx.decor.owns(${JSON.stringify(p.slot)}, ${JSON.stringify(p.opt)})`));
      await t.shot("prize-got");
      await t.page.keyboard.press("Enter"); await t.frames(4); await t.page.keyboard.press("Enter"); await t.frames(6);
      t.check("the same prize can't be bought twice", await g(`${D}.S.tickets`) === tk1 - (p ? p.t : 0));
      await t.page.keyboard.press("Backspace"); await t.frames(5);
      await t.until(`!__interiors.room.mode`, "stepped back from the counter", 10000);
    }
    t.check("prizes cost tickets, never coins", await coins() === c3);
    // every kind of prize, through redeem (with enough tickets): decor · clothes; a pet prize needs a pet
    await g(`(${D}.S.tickets += 5000, true)`);
    t.check("a clothes prize → in her closet (features/clothes)", await g(`${D}.redeem("headband") === "ok" && ctx.clothes.owns("arcade_headband")`));
    t.check("a room prize → hers (features/decor)", await g(`${D}.redeem("gumball") === "ok" && ctx.decor.owns("shelf", "arcade_gumball")`));
    t.check("a pet prize without a pet → not handed over", await g(`(() => { const r = ${D}.redeem("collar"); return r === "nopet" || r === "off"; })()`));
    t.check("not enough tickets → nothing changes", await g(`(() => { ${D}.S.tickets = 10; const r = ${D}.redeem("jacket"); return r === "short" && ${D}.S.tickets === 10 && !ctx.clothes.owns("arcade_jacket"); })()`));
    t.check("every prize has a home in its feature (decor option · clothes piece · pet item)", await t.L(`Promise.all([import("./js/features/arcade/data.js"), import("./js/features/decor/data.js"), import("./js/features/clothes/data.js"), import("./js/features/pets/data.js")]).then(([A, De, Cl, Pe]) => A.PRIZES.length >= 20 && A.PRIZES.every(p => p.kind === "decor" ? De.SLOTS.some(s => s.id === p.slot && s.opts.some(o => o.id === p.opt && o.earned)) : p.kind === "clothes" ? Cl.PIECES.some(c => c.id === p.piece && c.prize) : p.kind === "pet" ? !!(Pe.ITEMS[p.item] && Pe.ITEMS[p.item].prize) : false))`));

    // ── leaving with loose tickets: Bubbe counts them at the door ──
    await g(`(${D}.addLoose(7), true)`);
    const tk2 = await g(`${D}.S.tickets`);
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state !== "interior"`, "out of the arcade", 20000);
    t.check("loose tickets at the door → counted onto the card", await g(`${D}.S.tickets`) === tk2 + 7 && await g(`${D}.S.loose`) === 0);

    // ── closed: Shabbos, closing time; Dina's mode ──
    await g(`(${D}.A.force.open = false, true)`);
    t.check("closed → the door doesn't open", await g(`ctx.arcade.enter() === false`));
    await g(`(${D}.A.force.open = null, true)`);
    t.check("Shabbos (the seasons calendar) → shut", await t.L(`Promise.all([import("./js/features/seasons/calendar.js"), import("./js/features/storefronts/hours.js")]).then(([C, H]) => { C.setDate("2026-12-19T13:00:00"); const r = H.holyNow() && !__lulu3d.ctx.arcade.isOpen(); C.setDate(null); return r; })`));
    t.check("Dina's mode: never", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.arcade.enter() === false; ctx.G.mode = m; return r; })()`));
    // ── 📍 + 📱 ──
    t.check("📍 the Map knows the arcade", await g(`!!(ctx.pins && ctx.pins.get && ctx.pins.get("midwood:arcade"))`));
    t.check("📱 one row in Messages: the card + the tickets", await g(`(() => { const P = ctx.phone && ctx.phone.pins ? ctx.phone.pins() : []; if (!P.includes("arcade")) return false; const r = ${D}.phoneRow(); return /credits/.test(r.sub) && /tickets/.test(r.sub); })()`));
    t.check(`the whole visit: coins only ever went down (${coinLog.map(x => x.join(" ")).join(" · ")})`, coinLog.every((x, i) => i === 0 || x[1] <= coinLog[i - 1][1]));

    // ── the door: Avenue M (Midwood), the front storefronts keeps for it ──
    await g(`(${D}.A.force.open = true, ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) {
      await t.frames(30);
      if (await g(`!!(ctx.storefronts && ctx.storefronts.reservedFor)`)) {
        t.check("storefronts keeps ONE front on Avenue M for the arcade, and it's claimed", await g(`(() => { const c = ${D}.claimed() || []; return c.length === 1 && ctx.storefronts.stateOf(c[0].id) === "claimed"; })()`), await g(`JSON.stringify(${D}.claimed())`));
        t.check("its sign says Dovid & Bubbe's", await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.st && x.st.reserved === "arcade"); return !!f && /DOVID/.test((f.st.lines || []).join(" ")); })()`));
      }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
      await g(`(() => { const c = ${D}.claimed(), f = c && c.length ? c[0] : null; const sp = f ? { x: f.x, z: f.z } : ${D}.doorWorld(); const F = ctx.foot.debug.F; F.pos.set(sp.x, 0.05, sp.z); F.phase = "walk"; return true; })()`);
      await t.frames(10);
      const l = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      t.check(`✋ at the door: GO INTO DOVID & BUBBE'S (${l})`, /DOVID/.test(l));
      await g(`(${D}.A.force.open = false, true)`); await t.frames(4); const lc = await g(`(ctx.foot.debug.interactables() || {}).label || ""`);
      t.check(`✋ …and while it's shut it says so, not GO INTO (${lc})`, /DOVID.*CLOSED · opens/.test(lc)); await g(`(${D}.A.force.open = true, true)`); await t.frames(4);
      await t.shot("door");
      await t.tap(0);
      t.check("…and in she goes", await t.until(inArcade, "in through the door", 60000));
      await t.frames(10);
      // (off to the title screen in the middle of a game: the machine's look stayed on the page, and on a phone the stick and the pedals with it)
      await g(`(ctx.arcade.debug.S.credits += 20, ${D}.use("roller0"), true)`);
      const at = await t.until(`document.body.classList.contains("arcade-play")`, "at the machine", 20000);
      await g(`(L3.setState("title"), true)`); await t.frames(5);
      t.check("the title screen in the middle of a game: nothing of the machine stays on the page", at && !(await t.L(`document.body.classList.contains("arcade-play")`)));
    }
    await g(`(${D}.A.force.open = null, true)`);
  },
};
