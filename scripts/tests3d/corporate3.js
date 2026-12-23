// 🏢 THE CORPORATE WORLD, landing 3 (features/corporate — ci/corporate): MORE COMPANIES + THE CONNECTIONS.
//   • the Kugelman Building: Midwood's second "offices upstairs" front, its own sign, one 📍 Map entry; its ✋ asks which
//     floor (golden rule 13) — Nebech Mutual (2), Shtark Holdings (3), Feldstein Paving & Sons (4)
//   • each floor is its own company in the office room: its people by the hour, its logo, its own wall board (the claims
//     queue / the rent roll / the potholes), its own ladder names
//   • THE LINK: at Nebech Mutual's claims desk she decides Gold Star's March — BOTH companies' books move
//   • City Hall's Permits window offers her company's business from manager up (an offer: rule 13), once a week
//   • the Shmooze's group chat has a line about the company she works for
//   • ctx.corp.contract (the mayor's road contracts → Feldstein): the paving company's books move, nothing paid to her
// --shots: the Kugelman Building's door, each floor.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,atmos,corporate,storefronts,pins,react";
module.exports = {
  name: "corporate3",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.corp`, CD = `ctx.corp.debug`, D = `ctx.careers.debug`;
    const SHOTS = !!process.env.SMOKE3D_SHOTS || process.argv.includes("--shots");
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844], [1280, 720]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    const room = `window.__interiors.room`;
    const hotAct = id => `${room}.hots.find(h => h.id === ${JSON.stringify(id)}).action(${room})`;
    const drive = async (expr, label, max = 400) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const leave = async () => {
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
      await g(`(${room}.leave(), true)`);
      for (let i = 0; i < 120 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      await t.until(`__lulu3d.state === "footRun"`, "back out", 60000);
    };
    const floor = async (k, co) => {
      await g(`(${CD}.CF.force.floor = ${k}, ${CD}.pickFloor(${CD}.towerHere()), true)`);
      return t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.data.co === ${JSON.stringify(co)}`, `up to ${co}`, 60000);
    };

    await step("the Kugelman Building's door", async () => {
      for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed2`)); i++) { await g(`(${CD}.claimTower(), true)`); await t.frames(20); }
      const f = await g(`(() => { const f = ${CD}.towerHere(); return f ? { id: f.id, res: f.st.reserved, lines: f.st.lines } : null; })()`);
      t.check("🏢 a second 'offices upstairs' front is the Kugelman Building, with its own sign", !!f && f.res === "corporate2" && /KUGELMAN/.test((f.lines || [])[0] || ""), JSON.stringify(f));
      t.check("🏢 …a different door from Gold Star's", f && f.id !== (await g(`${CD}.CF.claimed`)));
      t.check("📍 its own Map entry", await g(`${CD}.CF.pinned2`));
      t.check("🛗 its ✋ asks which floor (no walking straight in)", await g(`ctx.storefronts.fronts().find(x => x.id === ${CD}.CF.claimed2).state === "claimed"`));
      if (SHOTS) {
        await g(`(() => { const f = ${CD}.towerHere(), F = ctx.foot.debug.F; const n = Math.hypot(f.nx || 0, f.nz || 0) || 1, nx = (f.nx || 0) / n, nz = (f.nz || 0) / n; F.pos.set(f.door.x + nx * 5.5, 0.05, f.door.z + nz * 5.5); F.phase = "walk"; return true; })()`);
        await t.frames(30); await shots("tower-door");
      }
    });

    for (const [k, co, title, boss] of [[0, "nebech", "CLAIMS QUEUE", "Mr. Plotkin"], [1, "shtark", "RENT ROLL · MIDWOOD", "Mrs. Shtark"], [2, "paving", "POTHOLES · MIDWOOD", "Old Feldstein"]]) {
      await step(`floor ${k + 2}: ${co}`, async () => {
        if (!await floor(k, co)) return;
        await t.frames(10);
        t.check(`🏢 ${co}: its own people are in (5, the boss ${boss})`, await g(`Object.keys(${CD}.ST.people).length === 5 && ${CD}.ST.people.boss.def.name === ${JSON.stringify(boss)} && ${CD}.ST.people.boss.rec.p.obj.visible`));
        t.check(`📋 ${co}: its own wall board (${title})`, await g(`${room}.data.board.title === ${JSON.stringify(title)} && ${room}.data.board.rows.length === 5`));
        t.check(`🎨 ${co}: the room is dressed as it (the title)`, await g(`/${title.split(" ")[0] === "CLAIMS" ? "NEBECH" : title.split(" ")[0] === "RENT" ? "SHTARK" : "FELDSTEIN"}/.test(${room}.def.title)`));
        if (SHOTS) { await g(`(() => { const o = ${room}.lulu.obj; o.position.set(-2.0, 0, -5.0); o.rotation.y = 0.55; return true; })()`); await shots(`floor-${co}`); }
        await leave();
      });
    }

    await step("the link: Nebech decides Gold Star's March", async () => {
      if (!await floor(0, "nebech")) return;
      await g(`(() => { const s = ${D}.S(); s.past = {}; if (s.roles.corp) ${D}.quit("corp"); return true; })()`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.again = true, ${CD}.CF.force.iv = 1, true)`);
      await drive(hotAct("front"), "hired at Nebech");
      const j = await g(`${C}.job()`);
      t.check("☂️ hired at Nebech Mutual as a Claims clerk", !!j && j.co === "nebech" && j.title === "Claims clerk", JSON.stringify(j));
      // only the claims call, at rung 2
      await g(`(() => { const s = ${D}.S(); s.roles.corp.rank = 2; ${D}.ledger().by = {}; ${CD}.CALLS.nebech_keep = ${CD}.CALLS.nebech; ${CD}.CALLS.nebech = ${CD}.CALLS.nebech.filter(c => c.id === "nb_claim_goldstar"); return true; })()`);
      const aba0 = await g(`${C}.books("aba").income`), nb0 = await g(`${C}.books("nebech").costs`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = "well", ${CD}.WK.force.fast = true, true)`);
      await drive(hotAct("front"), "a claims shift");
      await g(`(${CD}.CALLS.nebech = ${CD}.CALLS.nebech_keep, ${CD}.WK.force.pick = null, ${CD}.WK.force.fast = false, true)`);
      t.check("🔗 approved: Gold Star's income is up AND Nebech's costs are up", (await g(`${C}.books("aba").income`)) > aba0 && (await g(`${C}.books("nebech").costs`)) > nb0);
      await leave();
    });

    await step("City Hall's Permits window + the Shmooze + the mayor's contracts", async () => {
      t.check("🏛️ as a clerk (rung 2): no company business at the window", !(await g(`${CD}.links.offer()`)));
      await g(`(${D}.S().roles.corp.rank = 3, true)`);
      const off = await g(`${CD}.links.offer()`);
      t.check("🏛️ as a manager: the Permits window offers her company's business (one labelled row)", /Nebech Mutual's license renewal/i.test(off || ""), off);
      const owes0 = await g(`${C}.books("nebech").owes`);
      await g(`(${CD}.LK.force.pick = "well", true)`);
      const fake = `({ choose: async () => 0, say: async () => 0 })`;
      await g(`${CD}.links.permits(${fake}, null, "Mr. Stempler", { picked: true })`);
      t.check("🏛️ done well: what the company owes the town goes down", (await g(`${C}.books("nebech").owes`)) < owes0);
      t.check("🏛️ …and it's once a week (no second offer)", !(await g(`${CD}.links.offer()`)));
      const chat = await g(`${CD}.links.chatFor(30)`);
      t.check("🗞️ the Shmooze's group chat has a line about her company", chat.length === 1 && /Nebech Mutual/.test(chat[0].text), JSON.stringify(chat));
      const pv0 = await g(`${C}.books("paving").income`), coins0 = await g(`ctx.wallet ? 0 : 0`);
      const r = await g(`${C}.contract({ town: "midwood", by: "mayor", kind: "road", kick: 40, crooked: true })`);
      t.check("🚧 the mayor's road contract → Feldstein's books move (a flag for a later audit)", r.ok && (await g(`${C}.books("paving").income`)) > pv0 && (await g(`${CD}.SAVE.n.kicked`)) >= 1);
      const pv1 = await g(`${C}.books("paving").income`);
      await g(`(L3.emit("careers:contract", { town: "midwood", by: "mayor", kind: "road", kick: 0, crooked: false }), true)`);
      t.check("🚧 …and through careers' own event (careers:contract)", (await g(`${C}.books("paving").income`)) > pv1);
      t.check("🚧 the contractor's name for the mayor's lines", (await g(`${C}.contractor("midwood").name`)) === "Feldstein Paving & Sons");
      await g(`(window.__promo = null, L3.on("corp:promote", e => { window.__promo = e; }), L3.emit("careers:role", { role: "corp", rank: 4, how: "promoted" }), true)`);
      t.check("📣 a promotion in the office job → corp:promote { co, rung }", JSON.stringify(await g(`window.__promo`)) === JSON.stringify({ co: "nebech", rung: 4 }));
      await g(`(${C}.company("nebech").at = () => true, true)`);
      t.check("🛣️ a company's own place off the town grid counts for a shift (row.at)", await g(`ctx.careers.debug.K.placeOk() === true`));
      await g(`(delete ${C}.company("nebech").at, true)`);
    });
  },
};
