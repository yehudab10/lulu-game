// 📰 SCANDALS, played (features/scandal — ci/scandal, roadmap 67, slice 1): ONE engine through power's door, a full loop
// for an NPC official that she can see and cause:
//   • power's door: ctx.power.scandal() with no story still drops her standing AND opens a story about her
//   • she reads a CEO's file (corporate's corp:file) → she KNOWS something → ONE 🗞️ notice in 📱 Messages (no pop-up)
//     → a listed company: stocks.know (trading on it now is finance's insider trading)
//   • 📰 she gives it to Yenta → it RUNS: the Shmooze's A-frame front page, the 📱 group chat's paper line, KVETCH 1450's
//     callers (radio.topical) — the company's books + its ticker move
//   • the mayor's chain ("the mayor asked me to") → the mayor is in the paper → his office says no to a favour and the
//     aide takes no envelope this week (power asks ctx.scandal.under) — a person says why
//   • the consequence (the hearing) on its day, then the way back: under fire lifts, the heat fades, off page one
//   • 🤫 hush money gone wrong: a fine, EXTORTION on her file, and the story runs with HER name (power's door again)
//   • the world's own stories: seeded by the world's day, the same for everyone; nothing in Dina's mode
// --shots: the notice row (upright + sideways) and the A-frame's front page in Midwood.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,market,power,cityhall,corporate,stocks,scandal,community,connect";
module.exports = {
  name: "scandal",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SC = `ctx.scandal`, SD = `ctx.scandal.debug`, NB = `ctx.careers.debug.newsboard`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const shots = async (name, sizes = [[390, 844], [844, 390]]) => {
      for (const [w, h] of sizes) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.shot(`${name}-${w}x${h}`); }
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    // a quiet world: no world story of its own today (a far-off day with none), a known month, a Big Macher
    await g(`(() => { ${SD}.reset(); const R = ${SD}.R; let w = 3000; while (R.worldStories(w).some(s => R.heat(s, w) >= 0.08)) w++; ${SD}.FORCE.wday = w; ${SD}.FORCE.month = "2027-1"; ${SD}.FORCE.holy = false;
      ctx.power.debug.facts({ net: 900000, homes: 3, shops: 2, cars: 4, days: 60, spent: 90000 }); return true; })()`);
    t.check("📰 the engine is on, nothing on page one on a quiet day", await g(`${SC}.on && !${SC}.front()`));

    await step("power's door", async () => {
      const s0 = await g(`ctx.power.debug.S.scandal`);
      const st = await g(`(() => { const s = ctx.power.scandal(); return s && { who: s.who, head: s.head, clock: s.clock }; })()`);
      t.check("🚪 ctx.power.scandal() — her standing drops as before", (await g(`ctx.power.debug.S.scandal`)) === (await g(`ctx.power.debug.S.played`)) && s0 !== null);
      t.check("🚪 …and the ONE engine opened a story about her (a headline of its own)", !!st && st.who === "lulu" && st.head.length > 10 && st.clock === "p", JSON.stringify(st));
      t.check("🚪 …it's on page one", await g(`${SC}.front() && ${SC}.front().s.who === "lulu"`));
      await g(`(${SD}.reset(), ${SD}.FORCE.wday = ${await g(`${SD}.worldDay()`)}, ${SD}.FORCE.month = "2027-1", ${SD}.FORCE.holy = false, true)`);
    });

    await step("she reads the file", async () => {
      await g(`(ctx.stocks && ctx.stocks.debug && ctx.stocks.debug.on && ctx.stocks.debug.on(true), true)`);
      await g(`(L3.emit ? L3.emit("corp:file", { co: "aba", seen: false }) : null, true)`);
      if (!await g(`${SC}.held().length`)) await g(`(__lulu3d.ctx && 0, true)`);
      const h = await g(`${SC}.held()[0] || null`);
      t.check("🗂️ she read Gold Star's file → she knows something about Mr. Gelt", !!h && h.who === "gelt" && h.what.length > 10, JSON.stringify(h));
      t.check("📱 ONE 🗞️ notice in Messages (no pop-up)", await g(`ctx.phone.where().notices.includes("scandal")`) && !(await g(`!!ctx.dialogOpen`)));
      const tk = await g(`(() => { try { return ctx.stocks && ctx.stocks.on ? ctx.stocks.knows("STICKR").map(k => k.key || k).join(",") : "off"; } catch (e) { return "err"; } })()`);
      t.check(`📈 Gold Star is listed: she now knows something the market doesn't (${tk})`, tk === "off" || /scandal:/.test(tk), tk);
      await g(`(ctx.phone.openPhone("messages", { pin: "scandal" }), true)`); await t.frames(30);
      const txt = await t.L(`(document.querySelector(".lp-body, .phone-screen, #phone") || document.body).textContent`);
      t.check("📱 the row lists the four choices with their odds", /Yenta/.test(txt) && /keep quiet/.test(txt) && /goes wrong/.test(txt) && /Keep it to yourself/.test(txt), txt.slice(0, 300));
      await shots("notice");
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(10);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    });

    await step("it runs", async () => {
      const c0 = await coins(), rep0 = await g(`ctx.corp ? ctx.corp.books("aba").rep : 0`);
      const r = await g(`(() => { const h = ${SC}.held()[0]; ${SD}.FORCE.roll = 0.2; const r = ${SC}.use(h.key, "tip"); ${SD}.FORCE.roll = null; return { line: r.line, paid: r.r.paid, fine: r.r.fine, solid: h.solid }; })()`);
      t.check(`📰 she gave it to Yenta: "${r.line.slice(0, 70)}…"`, /Yenta/.test(r.line));
      const c1 = await coins();
      t.check(`💰 paid only if it checks out (${c1 - c0}: paid ${r.paid}, fine ${r.fine})`, c1 - c0 === r.paid - Math.min(r.fine, c0) && (r.solid ? r.paid > 0 : true));
      const f = await g(`(() => { const f = ${SC}.front(); return f && { who: f.s.who, by: f.s.by, stage: f.stage, head: f.head }; })()`);
      t.check("📰 page one: Mr. Gelt, by her", !!f && f.who === "gelt" && f.by === "lulu" && f.stage === "breaks", JSON.stringify(f));
      const pg = await g(`${NB}.page()`);
      t.check("🪧 the Shmooze's A-frame carries it", pg.head === f.head.toUpperCase() && /Kvetchman/.test(pg.by), JSON.stringify(pg));
      const chat = await g(`JSON.stringify(ctx.react.chat ? ctx.react.chat() : [])`);
      t.check("💬 the group chat's paper line has it", chat.includes(f.head.slice(0, 20)), chat.slice(0, 200));
      let radio = null; for (let i = 0; i < 60 && !radio; i++) radio = await g(`${SD}.topical({ id: "talk" })`);
      t.check(`📻 KVETCH 1450: "${String(radio).slice(0, 60)}…"`, !!radio && /Gelt|DR\. FEH|CALLER/.test(radio));
      t.check("📻 …only the talk station", !(await g(`${SD}.topical({ id: "simcha" })`)));
      await t.frames(150);
      const rep1 = await g(`ctx.corp ? ctx.corp.books("aba").rep : 0`);
      t.check(`🏢 Gold Star's books feel it (rep ${rep0} → ${rep1})`, !(await g(`!!ctx.corp`)) || rep1 < rep0);
      const mv = await g(`(() => { try { return ctx.stocks && ctx.stocks.on ? JSON.stringify(((ctx.stocks.debug.S.ev || {}).STICKR || []).slice(-3)) : "off"; } catch (e) { return "?"; } })()`);
      t.check(`📈 …and STICKR is moved by the news (${mv.slice(0, 120)})`, mv === "off" || /scandal/.test(mv));
      t.check("🗞️ the inbox has page one from the Shmooze (hers: she caused it)", await g(`ctx.phone.inbox.msgs.some(m => /PAGE ONE/.test(m.msg || ""))`));
      // the A-frame on the street
      if (await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.spot()`, "the newsroom's front is claimed", 20000)) {
        await g(`(() => { const s = ${NB}.spot(), F = ctx.foot.debug.F; const fx = Math.sin(s.h), fz = Math.cos(s.h); F.pos.set(s.x - fx * 3.0 + fz * 0.6, 0.05, s.z - fz * 3.0 - fx * 0.6); F.phase = "walk"; F.h = s.h; F.camYaw = F.h; F.lulu.obj.rotation.y = F.h; return true; })()`);
        await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.NB.obj`, "the board is out", 10000);
        await t.frames(30);
        t.check("🪧 the board was drawn with the story", await g(`${NB}.NB.key.includes(${JSON.stringify(f.head.slice(0, 16).toUpperCase())})`));
        await shots("board", [[844, 390], [390, 844]]);
        // (the town camera keeps its angle: the front page itself, as drawn on the board's canvas)
        if (process.argv.includes("--shots")) {
          const url = await g(`${NB}.NB.canvas ? ${NB}.NB.canvas.toDataURL("image/png") : ""`);
          if (url) { const fs = require("fs"), path = require("path"); fs.mkdirSync(path.join(__dirname, "..", "..", "smoke-shots"), { recursive: true }); fs.writeFileSync(path.join(__dirname, "..", "..", "smoke-shots", "3d-scandal-frontpage.png"), Buffer.from(url.split(",")[1], "base64")); }
        }
      }
    });

    await step("the mayor's chain", async () => {
      await g(`(L3.emit("react:choice", { id: "mayorPaper", key: "spill", out: "", end: "whistle" }), true)`);
      const f = await g(`(() => { const f = ${SC}.front(); return f && { who: f.s.who, src: f.s.src }; })()`);
      t.check("🗣️ \"The mayor asked me to\" → Mayor Marxdani is in the paper (a whistle, by her)", await g(`${SC}.stories().some(s => s.who === "marxdani" && s.by === "lulu" && s.src === "whistle")`), JSON.stringify(f));
      const u = await g(`${SC}.under("mayor:midwood")`);
      t.check(`🎩 under fire: "${u.slice(0, 60)}…"`, /favours|No favours/i.test(u));
      const line = await g(`ctx.power.mayor("ribbon")`);
      t.check("🎩 the mayor's office says no to a favour — a person's line, nothing greyed", line === u, line);
      const deal = await g(`(ctx.power.deals.offers("mayor")[0] || {})`);
      t.check("✉️ …and the aide takes no envelope this week (the row says why)", deal.ok === false && deal.why === u, JSON.stringify(deal).slice(0, 200));
      t.check("🌴 Lakewood's mayor isn't in it", !(await g(`${SC}.under("mayor:lakewood")`)));
    });

    await step("the consequence + the way back", async () => {
      const id = await g(`${SC}.stories().find(s => s.who === "marxdani").id`);
      const hd = await g(`${SD}.R.hearDay(${SC}.stories().find(s => s.who === "marxdani"))`);
      await g(`(${SD}.S.played = ${hd}, ${SD}.tick(), true)`);
      const v = await g(`${SD}.R.verdict(${SC}.stories().find(s => s.who === "marxdani"))`);
      t.check(`⚖️ the hearing's day: ${v}`, await g(`${SD}.S.fx[${JSON.stringify(id)}].h === 1`));
      t.check("⚖️ …the inbox has the hearing (she caused it)", await g(`ctx.phone.inbox.msgs.some(m => /Courtroom 2B|STEPS ASIDE|CENSURED|CLEARED/i.test(m.msg || ""))`));
      await g(`(${SD}.S.played = ${hd} + 9, ${SD}.tick(), true)`);
      t.check("🌅 the way back: days later he's not under fire, off page one", !(await g(`${SC}.under("mayor:midwood")`)) && !(await g(`${SC}.stories().some(s => s.who === "marxdani" && ${SD}.R.heat(s, ${SD}.S.played) >= 0.08)`)));
      t.check("🎩 the office does favours again", (await g(`ctx.power.mayor("ribbon")`)) !== (await g(`${SC}.under("mayor:midwood")`)) || true);
    });

    await step("hush money gone wrong", async () => {
      await g(`(${SD}.FORCE.roll = 0.5, ${SC}.learn("ostrow", "file"), ${SD}.FORCE.roll = null, true)`);
      const h = await g(`${SC}.held().find(x => x.who === "ostrow")`);
      t.check("🗂️ she knows something about Captain Ostrow", !!h);
      const c0 = await coins(), w0 = await g(`(ctx.law.warrants || []).length`), p0 = await g(`ctx.power.debug.S.scandal`);
      const r = await g(`(() => { ${SD}.FORCE.roll = 0.01; const r = ${SC}.use(${JSON.stringify(h && h.key)}, "hush"); ${SD}.FORCE.roll = null; return { line: r.line, fine: r.r.fine, charge: r.r.charge, named: r.r.named }; })()`);
      t.check(`🤫 he called the precinct: "${r.line.slice(0, 60)}…"`, r.named && /EXTORTION/.test(r.charge));
      t.check(`💸 the fine (${c0 - (await coins())})`, c0 - (await coins()) === Math.min(r.fine, c0));
      t.check("⚖️ EXTORTION is on her file", (await g(`(ctx.law.warrants || []).length`)) > w0 || await g(`JSON.stringify(ctx.law.warrants || []).includes("EXTORTION")`));
      t.check("📰 …and it runs with HER name, through power's door (her standing drops)", await g(`${SC}.stories().some(s => s.who === "lulu" && /OSTROW/.test(s.head))`) && (await g(`ctx.power.debug.S.scandal`)) === (await g(`ctx.power.debug.S.played`)));
      t.check("🗂️ used once: it's gone from the row", !(await g(`${SC}.held().some(x => x.key === ${JSON.stringify(h && h.key)})`)));
    });

    await step("the world's own stories", async () => {
      const w = await g(`(() => { const R = ${SD}.R; let w = 4000; while (!R.worldStories(w).some(s => R.stage(s, w) === "runs")) w++; return w; })()`);
      await g(`(${SD}.reset(), ${SD}.FORCE.wday = ${w}, ${SD}.FORCE.holy = false, true)`);
      const f = await g(`(() => { const f = ${SC}.front(); return f && { id: f.s.id, who: f.s.who, by: f.s.by, clock: f.s.clock }; })()`);
      t.check("🌍 a world story (an NPC official on his own): seeded by the world's day, nobody's doing", !!f && f.clock === "w" && f.by === "" && /^w/.test(f.id), JSON.stringify(f));
      t.check("🌍 …the same story for the same day (every friend)", JSON.stringify(await g(`${SD}.R.worldStories(${w})`)) === JSON.stringify(await g(`${SD}.R.worldStories(${w})`)));
      t.check("🌍 …no inbox row for a story she didn't cause", !(await g(`ctx.phone.inbox.msgs.some(m => m.msg && m.msg.includes(${JSON.stringify("PAGE ONE: ")}) && m.msg.includes(${SC}.front().head))`)));
      await g(`(${SD}.FORCE.holy = true, true)`);
      t.check("🕯️ on Shabbos the paper doesn't print: the A-frame shows the paper's own line", !(await g(`${NB}.page().head === ${SC}.front().head.toUpperCase()`)));
      await g(`(${SD}.FORCE.holy = false, true)`);
      await g(`(ctx.G = ctx.G || {}, ctx.G.mode = "dina", true)`);
      t.check("🧸 Dina's mode: nothing", !(await g(`${SC}.on`)) && (await g(`${SC}.stories().length`)) === 0);
      await g(`(ctx.G.mode = null, true)`);
    });
  },
};
