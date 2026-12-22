// 🥊 RUCKUS step 3: Pincus's Gym. A shopfront on Avenue J with its own sign; Mrs. Pincus, the ladder, the bag; a bout by the same one button; the
// ropes; the belt; nothing paid, no heart lost, no bet anywhere; closed on Shabbos; gentle = pillows; walked out on = nothing left behind.
module.exports = {
  name: "ruckusring",
  viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,react,moves,storefronts,decor,ruckus",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, U = (e, ...a) => t.until(e.replace(/(^|[^.\w])ctx\./g, "$1__lulu3d.ctx."), ...a), D = "ctx.ruckus.debug", Y = "ctx.ruckus.gym", M = `${Y}.bout`, R = "window.__interiors.room";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await U(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await U(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await U(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), ${D}.FORCE.day = false, true)`);
    await U(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await U(`!!__lulu3d.ctx.ruckus.gym.doors.id`, "the gym takes its front", 30000);
    const fr = await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.id === ${Y}.doors.id); window.__f = f; return [f.name, ctx.storefronts.leasable().some(x => x.id === f.id), ctx.storefronts.fronts().filter(o => o !== f && Math.hypot(o.door.x - f.door.x, o.door.z - f.door.z) < 2).map(o => o.id + o.name)]; })()`);
    t.check("a shopfront of its own, its own sign, not for lease", /PINCUS/.test(fr[0]) && fr[1] === false, JSON.stringify(fr));
    t.check("…and never one a player can rent: the front for rent is still for rent", await g(`ctx.storefronts.fronts().some(f => f.id === "midwood:56" && f.st.state === "lease") && ${Y}.doors.id !== "midwood:56"`));
    await g(`(${D}.FORCE.day = true, true)`);
    t.check("closed on Shabbos", (await g(`${Y}.enter(window.__f)`)) === false && await g(`ctx.state === "footRun"`));
    await g(`(${D}.FORCE.day = false, window.__c0 = ctx.G.coins, window.__h0 = ctx.G.hearts, window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push([e, d.what || "", d.id || ""])), ctx.interiors.ruckusgym.warm(), true)`);
    // through the door
    await g(`(() => { const f = ctx.foot.debug.F, d = window.__f.door; f.pos.x = d.x + (window.__f.nx || 0) * 1.6; f.pos.z = d.z + (window.__f.nz || 0) * 1.6; return true; })()`); await t.frames(3);
    if (await g(`ctx.state !== "interior"`)) t.check("the door opens for her", await g(`${Y}.enter(window.__f)`));
    await U(`${R} && ${R}.ready && ${R}.fadeIn >= 1`, "in the gym", 90000);
    t.check("Mrs. Pincus, a regular, the bag, and a sign that says NO BETTING", await g(`!!${R}.byId.pincus && !!${R}.byId.murray && !!${R}.data.bag`));
    t.check("no bet anywhere: no hotspot, no word of a wager", await g(`!${R}.hots.some(h => /bet|wager|odds/i.test(typeof h.label === "function" ? h.label(${R}) : h.label))`));
    // the bag: the same button
    await g(`(() => { const o = ${R}.lulu.obj; o.position.set(-5, 0, 0.9); o.rotation.y = 0; return true; })()`); await t.frames(3);
    t.check("by the bag the HIT button is up", await g(`(() => { const b = document.getElementById("tx_rk_ring"); return !!b && getComputedStyle(b).display !== "none"; })()`));
    await t.page.keyboard.down("KeyG"); await t.frames(40); await t.page.keyboard.up("KeyG");
    await U(`window.__ev.some(e => e[1] === "bag")`, "THWUMP", 20000);
    await U(`!${R}.lock`, "she's free again", 20000);
    // the ladder: only the next one up
    t.check("the first on the ladder, and only him", await g(`${Y}.ladder().map(f => f.id).join() === "sorry"`));
    const start = id => g(`${Y}.start(${R}, ${Y}.FOES.find(f => f.id === "${id}"), () => ${R}.data.board.redraw(0))`);
    t.check("in she goes", await start("sorry")); await U(`${M}.go`, "the bell", 30000); await t.frames(4);
    t.check("a ROLL and a HIT for one thumb; everything else out of the way", await g(`["tx_rk_roll", "tx_rk_ring"].every(i => { const b = document.getElementById(i); return b && getComputedStyle(b).display !== "none"; }) && ${R}.near === null`));
    // by the real button: a tap lands a quick one
    await g(`(() => { const m = ${M}, o = ${R}.lulu.obj, f = m.foe; f.cool = 99; o.position.set(f.S.x, 0.4, f.S.z - 1.2); return true; })()`); await t.frames(2); await t.page.keyboard.press("KeyG");
    t.check("a tap: a quick one", !!await U(`window.__ev.some(e => e[0] === "ring" && e[1] === "hit") || ${M}.foe.wob > 0`, "it lands", 15000));
    // …and the rest of it by the clock alone (no pictures): she reads him
    const play = (lim = 200) => g(`(() => { const G = ${Y}, m = G.bout, rt = ${R}; let t = 0, held = 0, wait = 0, who = null, out = 0; m.go = true; while (m.on && t < ${lim}) { const P = {}, h = m.her, o = m.foe; t += 1 / 40; wait -= 1 / 40; const L = rt.lulu.obj.position, d = Math.hypot(L.x - o.S.x, L.z - o.S.z), mid = h.b ? h.b.S : L;          // (her middle: in a somersault her feet go round it)
      if (Math.abs(o.S.x - rt.data.ring.x) > 3.1 || Math.abs(o.S.z - rt.data.ring.z) > 3.1 || Math.abs(mid.x - rt.data.ring.x) > 3.1 || Math.abs(mid.z - rt.data.ring.z) > 3.1) out++, who = [o.mode, o.tum && o.tum.ph, h.mode, h.tum && h.tum.ph, +(o.S.x - rt.data.ring.x).toFixed(2), +(o.S.z - rt.data.ring.z).toFixed(2), +(L.x - rt.data.ring.x).toFixed(2), +(L.z - rt.data.ring.z).toFixed(2)];
      if (!h.b && d > 1.2 && o.open > 0) { L.x += (o.S.x - L.x) / d * 0.07; L.z += (o.S.z - L.z) / d * 0.07; }
      if ((o.mode === "wind" && o.w > 0.35 || o.mode === "charge") && wait <= 0) { P.roll = true; wait = 0.5; held = 0; } else if (o.open > 0.35 && !held && !h.mode && !h.b) { P.item = true; held = Math.min(0.75, o.open - 0.15); } if (held > 0) { held -= 1 / 40; if (held <= 0) held = 0; } m.force.held = held > 0; G.tick(rt, 1 / 40, P); } m.force.held = false; return { t: Math.round(t), out, who, on: m.on }; })()`);
    await g(`(${M}.foe.cool = 1, true)`); const a = await play(); await t.frames(4);
    t.check("three times down and it's over; nobody leaves through the ropes", !a.on && a.out === 0 && a.t < 120, JSON.stringify(a));
    t.check("he's on the wall as beaten, the next one is up", await g(`${D}.S.ring.beat.sorry >= 1 && ${Y}.next().id === "carpool"`));
    t.check("she's down the steps on her own feet, gloves off", await g(`(() => { const o = ${R}.lulu.obj; let n = 0; o.traverse(x => { if (x.name === "rkGlove") n++; }); return n === 0 && !${R}.lock && Math.abs(o.rotation.x) < 0.05 && o.position.y < 0.05 && !${R}.byId.foe; })()`));
    // lost: she can lose, and it costs nothing
    await start("zlata"); const lost = await g(`(() => { const G = ${Y}, m = G.bout, rt = ${R}; m.go = true; let t = 0; while (m.on && t < 200) { t += 1 / 40; const o = m.foe, L = rt.lulu.obj.position; if (!m.her.b) { L.x = o.S.x; L.z = o.S.z - 1.1; } G.tick(rt, 1 / 40, {}); } return { on: m.on, beat: !!ctx.ruckus.debug.S.ring.beat.zlata }; })()`); await t.frames(3);
    t.check("standing still, Zlata wins", !lost.on && !lost.beat, JSON.stringify(lost));
    // the belt
    await g(`(() => { for (const f of ${Y}.FOES) if (f.id !== "zlata") ${D}.S.ring.beat[f.id] = 1; return true; })()`); await start("zlata"); await g(`(${M}.foe.falls = 2, ${M}.foe.wob = 0, true)`);
    let won = false; for (let i = 0; i < 6 && !won; i++) { if (i) { await start("zlata"); await g(`(${M}.foe.falls = 2, true)`); } await play(); await t.frames(2); won = await g(`!!${D}.S.ring.belt`); }
    t.check("beat Zlata: the belt, for her wall", won && await g(`JSON.stringify(ctx.decor.debug ? ctx.decor.debug.S || ctx.decor.debug : {}).includes("ruckus_belt")`), JSON.stringify(await g(`${D}.S.ring`)));
    // gentle: pillows, nobody flies
    if (await g(`ctx.dialogOpen`)) { await t.page.keyboard.press("Enter"); await t.frames(6); await t.page.keyboard.press("Enter"); await t.frames(6); }
    await g(`(${D}.S.mode = "gentle", true)`); await start("dance"); const soft = await g(`(() => { const G = ${Y}, m = G.bout, rt = ${R}; m.go = true; let t = 0, fly = 0; while (m.on && t < 25) { t += 1 / 40; const o = m.foe, L = rt.lulu.obj.position; if (!m.her.b) { L.x = o.S.x; L.z = o.S.z - 1.1; } G.tick(rt, 1 / 40, {}); if (m.on) for (const w of [m.foe, m.her]) if (w.tum && w.tum.ph === "fly") fly++; } return fly; })()`);
    t.check("gentle: pillows, nobody flies", soft === 0, String(soft)); await g(`(${D}.S.mode = "full", ${M}.on && ${Y}.end(true), true)`);
    // walked out on
    await start("dance"); await t.frames(20); await g(`(${R}.finishLeave(), true)`); await U(`__lulu3d.state === "footRun"`, "back on Avenue J", 30000); await t.frames(5);
    t.check("walked out in the middle: nothing left behind", await g(`!${M}.on && !${M}.foe && ctx.foot.active`));
    t.check("not a coin, not a heart, either way", await g(`ctx.G.coins <= window.__c0 && ctx.G.hearts === window.__h0`), JSON.stringify(await g(`[window.__c0, ctx.G.coins, window.__h0, ctx.G.hearts]`)));
  },
};
