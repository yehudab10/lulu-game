// 🗂️ A SECRETARY, played (features/secretary — ci/scandal, roadmap 66, slice 2):
//   • City Hall's own secretary (Mrs. Fein) is the person in the way: she ASKS (rule 13) — the mayor's calendar, how his
//     week's going, the desk while she's on the phone, "Something else" (what the desk did before), "Not now"
//   • 📅 the honest slot (a day or two) → on the day "he'll see me now" → one of power's favours, whoever she is (no rung)
//   • ☕ the scheduling fund: today, a sink, a gamble — when it comes out, a story about HER the next day (power's door)
//   • 🗞️ a leaky secretary gives away dirt (→ features/scandal's 🗞️ notice); then she's said enough for the day
//   • 👀 the desk: a sharp eye catches her (she goes cold for the day, react: crooked), else she reads a solid paper
//   • her own: a boss gets 📱 › My stuff › Your secretary — three from the agency, hire one (a wage a played day), her
//     calendar (the meeting, the charges on file), a raise; a leaky one sells the calendar when there's something crooked
//   • nothing in Dina's mode; Shabbos: nobody's at the desk
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,atmos,react,power,scandal,secretary,community,connect";
module.exports = {
  name: "secretary",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SHOTS = process.argv.includes("--shots");
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SC = `ctx.secretary`, SD = `ctx.secretary.debug`, R = `window.__interiors.room`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const said = [];
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(2); const tx = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); if (tx && said[said.length - 1] !== tx) said.push(tx); const r = await advance(); if (r.txt) said.push(r.txt); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(40); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    await g(`(${SD}.reset(), ${SD}.FORCE.holy = false, ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.holy = false, ctx.scandal.debug.FORCE.month = "2027-2", ctx.power.debug.reset(), ctx.power.debug.facts({ net: 0, homes: 0, shops: 0, cars: 0, days: 1, spent: 0 }), true)`);
    await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.mayor = true; return true; }).catch(() => true)`);
    await g(`(ctx.cityhall.enter(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) return;
    await t.frames(20);

    await step("she asks", async () => {
      t.check("🗂️ the lobby's secretary is wrapped (not replaced)", await g(`!!${R}.hots.find(h => h.id === "secretary")._secretary`));
      await useHot("secretary");
      const o = await opts();
      t.check(`🗂️ rule 13: she ASKS — the calendar, his week, the desk, something else, not now (${JSON.stringify(o)})`, o.some(x => /mayor's calendar/.test(x)) && o.some(x => /week/.test(x)) && o.some(x => /desk/.test(x)) && o.some(x => /Something else/.test(x)) && o.some(x => /Not now/.test(x)));
      await shots("door");
      await pickOpt(/^Not now/); await drain();
    });

    await step("the honest slot", async () => {
      await useHot("secretary"); await pickOpt(/mayor's calendar/);
      const o = await opts();
      t.check(`📅 a slot in a day or two, or the scheduling fund with its odds (${JSON.stringify(o)})`, o.some(x => /Book the slot/.test(x)) && o.some(x => /scheduling fund.*you get caught/.test(x)));
      await pickOpt(/Book the slot/); await drain();
      const m = await g(`${SC}.meetDay()`);
      t.check("📅 written in, in pen", !!m && m.town === "midwood" && m.day > (await g(`${SD}.S.played`)));
      t.check("📅 …and it's on her calendar", await g(`${SC}.calendar().some(x => /sees you/.test(x.text))`));
      await useHot("secretary"); await pickOpt(/mayor's calendar/); await drain();
      t.check("📅 before the day: she says when (no meeting yet)", !(await g(`${SD}.LOG.some(l => l.ev === "meeting")`)) && !!(await g(`${SC}.meetDay()`)));
      await g(`(${SD}.days(3), true)`);
      await useHot("secretary");
      const o2 = await opts();
      t.check("📅 on the day: \"He'll see me now\"", o2.some(x => /see me now/.test(x)), JSON.stringify(o2));
      await pickOpt(/see me now/);
      const o3 = await opts();
      t.check(`🎩 the mayor's own menu — power's favours, though she's a Nobody (${JSON.stringify(o3)})`, o3.some(x => /ribbon/i.test(x)) && (await g(`ctx.power.rung`)) < 3);
      await pickOpt(/ribbon/i); await drain();
      t.check("🎩 the favour went through (a ribbon to cut)", await g(`!!(ctx.power.debug.S.ribbon && ctx.power.debug.S.ribbon.pending)`));
      t.check("📅 the slot is used", !(await g(`${SC}.meetDay()`)));
    });

    await step("the scheduling fund", async () => {
      const c0 = await coins();
      await g(`(${SD}.FORCE.roll = 0.01, true)`);
      await useHot("secretary"); await pickOpt(/mayor's calendar/); await pickOpt(/scheduling fund/);
      await opts(); await pickOpt(/Not now/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check(`☕ the fund took ${c0 - (await coins())} (a sink)`, c0 - (await coins()) === 180);
      t.check("☕ …it came out: tomorrow it's a story", await g(`!!${SD}.S.fundOut`));
      await g(`(${SD}.days(1), true)`);
      t.check("📰 …about HER, through power's door", await g(`ctx.scandal.stories().some(s => s.who === "lulu" && /SCHEDULING FUND/.test(s.head))`));
    });

    await step("a leaky secretary", async () => {
      await g(`(${SD}.FORCE.roll = 0.1, true)`);
      said.length = 0;
      await useHot("secretary"); await pickOpt(/week/); await drain();
      t.check("🗞️ Mrs. Fein talks (a leaky one)", await g(`${SD}.LOG.filter(l => l.ev === "spill").length === 1 && ${SD}.S.spilled.midwood === 1`));
      t.check("🗞️ …and Lulu now knows something about Marxdani (the 🗞️ notice)", await g(`ctx.scandal.held().some(h => h.who === "marxdani" && h.from === "secretary")`) && await g(`ctx.phone.where().notices.includes("scandal")`));
      said.length = 0;
      await useHot("secretary"); await pickOpt(/week/); await drain();
      t.check("🗞️ she's said enough for today (her patience: no second spill)", await g(`${SD}.LOG.filter(l => l.ev === "spill").length === 1`));
      await g(`(${SD}.FORCE.roll = 0.01, true)`);
      said.length = 0;
      await useHot("secretary"); await pickOpt(/desk/); await drain();
      t.check("👀 a sharp enough eye: caught reading the desk", await g(`${SD}.S.cold.midwood === 1 && ${SD}.LOG.some(l => l.ev === "peek" && l.caught)`));
      said.length = 0;
      await useHot("secretary"); await pickOpt(/desk/); await drain();
      t.check("👀 …she's cold for the day (no second look)", await g(`${SD}.LOG.filter(l => l.ev === "peek").length === 1`));
      await g(`(${SD}.FORCE.roll = null, true)`);
    });

    await step("her own", async () => {
      await g(`(${SD}.FORCE.boss = "shop", true)`);
      t.check("🗂️ a boss: 📱 › My stuff › Your secretary", await g(`ctx.phone.where().mine.includes("secretary")`));
      const c = await g(`${SC}.candidates().map(x => x.id)`);
      t.check(`🗂️ three from the agency this week (${c})`, c.length === 3);
      t.check("🗂️ hire one", /starts tomorrow/.test(await g(`${SC}.hire(${JSON.stringify(c[0])})`)) && !!(await g(`${SC}.mine()`)));
      await g(`(ctx.law.addWarrant && ctx.law.addWarrant("JAYWALKING (A TEST)"), true)`);
      t.check("📅 her calendar reads what's due from the features that own it (the charges on file)", await g(`${SC}.calendar().some(x => /charge/.test(x.text))`));
      const w0 = await g(`${SC}.mine().wage`), c0 = await coins();
      await g(`(${SD}.days(1), true)`);
      t.check(`💵 the wage, a played day (${c0 - (await coins())})`, c0 - (await coins()) === w0);
      await g(`(${SC}.raise(), true)`);
      t.check("💵 a raise: more a day, more loyal", (await g(`${SC}.mine().wage`)) > w0);
      // something crooked to tell + a leaky one (forced) → the paper
      await g(`(ctx.react.did("test:envelope", { crooked: 3 }, ["mayor", "teitelbaum", "lefkowitz"], "hall"), ${SD}.S.mine.leak = 0.9, ${SD}.FORCE.roll = 0, true)`);
      const n0 = await g(`ctx.scandal.stories().filter(s => s.who === "lulu").length`);
      await g(`(${SD}.days(1), ${SD}.FORCE.roll = null, true)`);
      t.check("📰 a leaky secretary sold the calendar: a story about her", (await g(`ctx.scandal.stories().filter(s => s.who === "lulu").length`)) > n0 && await g(`ctx.scandal.stories().some(s => /OWN SECRETARY/.test(s.head))`));
      if (SHOTS) {
        await g(`(ctx.interiors && ctx.interiors.exit ? ctx.interiors.exit() : null, true)`); await t.frames(30);
        await g(`(ctx.phone.openPhone("mine", { pin: "secretary" }), true)`); await t.frames(30);
        await shots("own");
        await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(10);
      }
      t.check("🗂️ let her go", /packs her plant/.test(await g(`${SC}.fire()`)) && !(await g(`${SC}.mine()`)));
      await g(`(ctx.G = ctx.G || {}, ctx.G.mode = "dina", true)`);
      t.check("🧸 Dina's mode: nothing", !(await g(`${SC}.on`)));
      await g(`(ctx.G.mode = null, true)`);
    });
  },
};
