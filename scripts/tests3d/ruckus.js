// 💥 RUCKUS, step 1 (roadmap 90, ci/ruckus): the lines that hold, and that a hit does what it should.
//   the never list: the engine asked about every kind of person of every town that has a crowd · where nothing starts · hundreds of ✋ presses and
//   item taps beside people start nothing · hold = a hit, everyone gets up, every nature answers · somebody hits back: a roll saves her,
//   a big one costs a heart · nothing pays · the switch off = not there
module.exports = {
  name: "ruckus",
  viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,react,moves,roll,ruckus",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, D = "ctx.ruckus.debug";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await t.until(`__lulu3d.ctx.ruckus.debug.peds().length > 20`, "people on the street", 60000);
    await g(`(${D}.FORCE.day = false, true)`);

    // ── who can never be hit ──
    const who = await g(`(() => { const D = ${D}, out = {}; for (const p of D.peds()) { const k = p.kind + "/" + p.type + "/" + p.look + (p.buddy ? "+" : ""); out[k] = D.never(p) || "CAN"; } return out; })()`);
    console.log("      " + JSON.stringify(who));
    const bad = Object.entries(who).filter(([k, v]) => v === "CAN" && /kid|stroller|scooter|dog|bike|porch|\+/.test(k));
    t.check("no child, animal, porch, bike or pair on the street can be hit", bad.length === 0 && Object.values(who).includes("CAN"), JSON.stringify(bad));
    const forced = await g(`(() => { const D = ${D}, W = D.WEAPONS.pan, from = { x: 0, z: 0 }; let n = 0, got = 0; for (const p of D.peds()) if (D.never(p)) { n++; if (D.hitPed(p, W, 1, from)) got++; } return { n, got, act: D.ACT.length }; })()`);
    t.check("…even when the engine is told to hit them", forced.n > 5 && forced.got === 0 && forced.act === 0, JSON.stringify(forced));
    const unk = await g(`(() => { const N = ${D}.never; return [{ kind: "walker", type: "kid", look: "kid" }, { kind: "walker", type: "man", look: "man", pray: true }, { kind: "walker", type: "soldier", look: "man" }, { kind: "friend", type: "player", look: "woman" }, { kind: "walker", type: "man", look: "man", quiet: true }, { kind: "family", type: "fayge", look: "woman" }, null].map(p => N(p)); })()`);
    t.check("a child / somebody praying / a soldier / another player / family / a kind nobody listed: never", unk.every(Boolean), JSON.stringify(unk));

    // ── where nothing starts ──
    const places = await g(`(() => { const D = ${D}, q = D.quietPlaces(); return { q: q.map(s => s.k), says: q.map(s => D.placeSays(s.x, s.z)) }; })()`);
    t.check("a shul and a school are among the quiet places, and each says no", places.q.some(k => /shul/.test(k)) && places.q.some(k => /school|yeshiva/.test(k)) && places.says.every(x => x === "holy"), JSON.stringify(places));
    t.check("a child near: no; Shabbos: no", await g(`(() => { const D = ${D}, kid = D.peds().find(p => p.look === "kid"); if (!kid) return false; kid.out = true; const a = D.childNear(kid.x + 2, kid.z); D.FORCE.day = true; const b = D.placeSays(ctx.foot.pos.x, ctx.foot.pos.z); D.FORCE.day = false; return a && b === "day"; })()`));

    // she stands with somebody on open road
    const meet = async (nature, d = 1.5) => { await t.until(`__lulu3d.ctx.foot.phase === "walk" && !__lulu3d.ctx.dialogOpen`, "she's free", 30000); return meet1(nature, d); };
    const meet1 = async (nature, d) => g(`(() => { const D = ${D}; D.clear(); D.R.force.place = ""; D.R.dukes = 0; ctx.G.invT = 0; ctx.G.hearts = 3; const f = ctx.foot.debug.F;
      const p = D.offers(f.pos.x, f.pos.z, 400).map(o => o.p).find(p => ${JSON.stringify(nature)} !== "bubbe" || p.look === "woman"); if (!p) return null; p.rkNature = ${JSON.stringify(nature)}; window.__p = p;
      const c = window.__spot || (window.__spot = { x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h }), h = c.h; /* (one fixed spot: on foot ctx.car goes where she goes) */ p.x = c.x + Math.sin(h) * 16; p.z = c.z + Math.cos(h) * 16; p.chatT = 12; f.pos.x = p.x + Math.sin(h) * ${d}; f.pos.z = p.z + Math.cos(h) * ${d}; f.vel.set(0, 0, 0); f.lulu.obj.rotation.y = h + Math.PI; D.R.near = null; D.R.nearT = 0; return p.look; })()`);
    const hits = () => g(`${D}.S.hits`);

    await g(`(window.__last = [], ${D}.ON.push((e, d) => { window.__last.push(e + (d.why || "")); if (window.__last.length > 4) window.__last.shift(); }), true)`);
    // (Midwood's own patrol goes where the traffic lets it: one that turned the corner on a punch arrested her in the middle of the
    //  list below. Here nobody is watching, as in the crime tests)
    await t.L(`import("./js/features/crime/common.js").then(m => { m.CR.force.cop = false; return 1; })`);
    // ── nothing by accident ──
    await meet("runner");
    const h0 = await hits(), c0 = await g(`ctx.G.coins`);
    await g(`(ctx.houseitems.debug.clear(), true)`);
    await g(`(ctx.houseitems.add("kugel", null, false), true)`);
    for (let i = 0; i < 12; i++) { await meet("runner"); await t.page.keyboard.press("KeyG"); await t.frames(14); }
    t.check("item taps with a kugel in hand: the usual thing happens, nobody hit", (await hits()) === h0);
    await g(`(ctx.houseitems.debug.clear(), true)`);
    await meet("runner"); await t.frames(6); await t.page.keyboard.press("KeyG"); await t.frames(6);
    t.check("empty-handed, one tap: fists up, nobody hit", (await hits()) === h0 && await g(`${D}.R.dukes > 0`), JSON.stringify(await g(`[${D}.R.dukes, ${D}.S.hits]`)));
    await g(`(${D}.lower(), true)`);
    await meet("runner"); await t.frames(6); await t.page.keyboard.down("KeyG"); await t.frames(16);          // (exact frames: a poll can step right over the 3 s she may hold it)
    const wound = await g(`${D}.R.mode`), why = await g(`(() => { const D = ${D}, R = D.R, f = ctx.foot.debug.F; return { down: R.down, near: !!R.near, aim: !!D.aim(), pend: !!R.pend, dukes: R.dukes, cool: R.cool, held: D.input.itemHeld, ph: ctx.foot.phase, dlg: ctx.dialogOpen, d: Math.hypot(window.__p.x - f.pos.x, window.__p.z - f.pos.z), last: window.__last }; })()`);
    await t.page.keyboard.press("KeyC"); await t.frames(4); await t.page.keyboard.up("KeyG"); await t.frames(20);
    t.check("winding up, then roll: called off", wound === "wind" && (await hits()) === h0, wound + " " + JSON.stringify(why));

    // ── a hit, for every nature: they fly, they get up, they answer ──
    await g(`(window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push([e, d.nature || d.how || ""])), true)`);
    for (const n of await g(`Object.keys(${D}.NATURES)`)) {
      await meet(n); await g(`(window.__ev.length = 0, ${D}.played.whistle = 0, true)`); await t.frames(6);
      await t.page.keyboard.down("KeyG"); await t.frames(34); await t.page.keyboard.up("KeyG");
      await t.until(`window.__ev.some(e => e[0] === "answer" || e[0] === "squares")`, n + " answers", 30000);
      if (await g(`${D}.fighting !== undefined && ${D}.ACT.some(a => a.mode === "fight")`)) await g(`(() => { for (const a of ${D}.ACT) a.t = 99; return true; })()`);
      const up = await t.until(`__lulu3d.ctx.ruckus.debug.ACT.length === 0 || (__lulu3d.ctx.ruckus.debug.ACT.forEach(a => { if (a.mode === "fight") a.t = 99; }), false)`, n + " is back on the street", 60000);
      const flew = await g(`${D}.played.whistle > 0`);
      const s = await g(`[!window.__p.stunt, window.__ev.map(e => e[0]).join(" ")]`);
      t.check(`${n}: hit → up in the air → up on their feet → an answer → the street's again`, !!flew && !!up && s[0], s[1]);
    }
    t.check("nothing of it paid a coin", (await g(`ctx.G.coins`)) <= c0, `${c0} → ${await g(`ctx.G.coins`)}`);

    // ── somebody hits back ── (landed = -9: one hit is all a bubbe wants, then she walks off as the winner; that was now and then quicker than the
    //    line below that makes her stay for the roll, and the file was red for it)
    await meet("bubbe"); await t.frames(4);
    const one = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, a = D.join(window.__p, D.NATURES.bubbe); a.cool = 0; a.landed = -9; ctx.G.invT = 0; return !!a; })()`);
    await t.until(`window.__ev.some(e => e[0] === "hurt")`, "her handbag lands", 30000);
    t.check("standing there: over she goes, one heart", one && (await g(`ctx.G.hearts`)) === 2, String(await g(`ctx.G.hearts`)));
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "she's up", 30000);
    await g(`(ctx.G.invT = 0, window.__ev.length = 0, ${D}.ACT.forEach(a => { a.landed = 0; a.cool = 0; }), true)`);
    await t.until(`__lulu3d.ctx.ruckus.debug.ACT.some(a => a.ph === "wind" && a.w > 0.35)`, "she winds up again", 30000);
    await t.page.keyboard.press("KeyC");
    await t.until(`window.__ev.some(e => e[0] === "dodged" || e[0] === "hurt")`, "the blow", 20000);
    t.check("a roll at the wind-up: it goes past her", await g(`window.__ev.some(e => e[0] === "dodged") && ctx.G.hearts === 2`), JSON.stringify(await g(`window.__ev`)));

    // ── ✋ is for talking (last: ✋ may also sit her on a bench close by, and standing up again moves her) ──
    await g(`(${D}.clear(), ctx.houseitems.debug.clear(), true)`);
    await meet("runner"); await t.frames(6); await t.page.keyboard.press("KeyG"); await t.frames(6);
    await t.page.keyboard.press("KeyE"); await t.frames(3);
    t.check("…and ✋ puts them down again", await g(`${D}.R.dukes <= 0`));
    const h1 = await hits();
    for (let i = 0; i < 200; i++) { if (i % 40 === 0) await meet("runner"); await t.page.keyboard.press("KeyE"); if (i % 4 === 0) await t.frames(2); }
    t.check("200 ✋ presses beside somebody: nobody hit, her hands stay down", (await hits()) === h1 && await g(`${D}.R.dukes <= 0 && ${D}.ACT.length === 0`));
    // ── another player's hit, seen here: the person in front of THEM goes over, nothing of it is hers ──
    await t.frames(60); await g(`(${D}.clear(), true)`); await meet("bubbe"); const h9 = await hits();
    const st = await g(`import("/3d/js/core/people.js").then(m => { const p = window.__p, o = m.spawnPerson("npcMan", {}); o.obj.position.set(p.x + 1.3, 0, p.z); o.obj.rotation.y = -Math.PI / 2; ctx.scene.add(o.obj); o.obj.updateMatrixWorld(true); const r = ctx.ruckus.playOther(o, "RK:pan:1"); ctx.scene.remove(o.obj); const a = ${D}.actorOf(p); return { r, theirs: !!(a && a.theirs), hearts: ctx.G.hearts }; })`);
    t.check("another player's pan: the bubbe in front of them flies…", st.r && st.theirs, JSON.stringify(st));
    await t.until(`__lulu3d.ctx.ruckus.debug.ACT.length === 0`, "she's up and on her way", 60000);
    t.check("…and never comes for Lulu: no hit counted, no heart", (await hits()) === h9 && (await g(`ctx.G.hearts`)) === st.hearts);

    // ── pepper in her pocket keeps the tap ──
    await t.frames(120); await g(`(${D}.clear(), ${D}.lower(), import("/3d/js/core/save.js").then(m => { m.shared.update(s => { s.pepperSpray = 2; }); return true; }))`); await meet("runner"); await t.frames(6);
    const h2 = await hits(); await t.page.keyboard.press("KeyG"); await t.frames(8);
    t.check("pepper spray: a tap still sprays, no hit", (await hits()) === h2 && (await g(`${D}.R.dukes`)) <= 0 && (await g(`ctx.foot.person.acting`)) === "spray", String(await g(`ctx.foot.person.acting`)));

    // ── the settings, the switch ──
    await t.frames(120); await g(`(${D}.clear(), ${D}.S.mode = "gentle", true)`); await meet("runner"); await t.frames(6);
    await t.page.keyboard.down("KeyG"); await t.frames(34); await t.page.keyboard.up("KeyG"); await t.until(`!!__lulu3d.ctx.ruckus.debug.actorOf(window.__p)`, "it lands", 15000);
    t.check("gentle: a shove, nobody flies", await g(`(() => { const a = ${D}.actorOf(window.__p); return !!a && a.pw < 0.3; })()`));
    await g(`(${D}.S.mode = "full", ${D}.clear(), true)`);
    t.check("not in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.ruckus.on; ctx.G.mode = m; return r === false && ctx.ruckus.on === true; })()`));
  },
};
