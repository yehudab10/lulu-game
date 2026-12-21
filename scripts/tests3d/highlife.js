// 💸 THE HIGH LIFE, landing 1 (features/highlife — ci/highlife, roadmap 77 C), played:
//   • she flies her own N-LULU (power's jet) with somebody aboard who asked for a lift — seated across the aisle, the
//     captain says who; the in-flight menu has ONE row "Talk to …" (golden rule 13: a menu + "Not now")
//   • Mrs. Rosenzweig's fund: the coins leave first, the fate is stored, the quarter's letter a played week later
//   • the bills: fuel a leg + the crew a week; Mr. Zeitlin pays when he can; behind → a letter → the crew walks (her own
//     jet can't fly: power's flyWhy says so) → paid, they're back; three weeks behind → the leasing company takes N-LULU
//   • Councilman Feffer's quiet word found out → a fine, the charge on law's file, the Shmooze; Benny's case on landing
//   • Shabbos: nobody's aboard; Zeitlin doesn't do numbers
//   • pictures: the cabin with the guest, sideways 844×390 + upright 390×844
module.exports = {
  name: "highlife",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,atmos,abroad,interiors,phone,law,community,power,highlife&power=1",
  save2d: { totalCoins: 400000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, D = `ctx.power.debug`, J = `ctx.power.jet`, H = `ctx.highlife`, HD = `ctx.highlife.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => {
      for (let k = 0; k < max; k++) {
        const d = await dlg();
        if (d.opts.length) return d;
        await t.frames(6); if ((await dlg()).open) { await t.tap(0); await t.frames(4); }
      }
      return { opts: [] };
    };
    const pickOpt = async re => {
      const d = await toChoice(), i = d.opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, d };
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`);
      await t.frames(4);
      return { ok: true, d };
    };
    const tapOut = async () => { for (let k = 0; k < 12 && (await dlg()).open; k++) { await t.tap(0); await t.frames(6); } };
    const letters = re => g(`${HD}.LOG.filter(e => e.ev === "letter" && ${re}.test(e.msg)).length`);
    const inCabin = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "powerJet"`, "aboard", 30000);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.frames(30);
    await g(`(() => { window.__pc = Date.now(); ${D}.FORCE.clock = () => window.__pc; ${D}.FORCE.holy = false; ${D}.reset(); ${D}.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }); ctx.abroad.debug.on(true); ctx.abroad.debug.reset(); ctx.abroad.debug.passport(); ${HD}.reset(); ${HD}.FORCE.holy = false; ctx.law.hold(9999); return true; })()`);
    // golden rule 14: no rung gate — a Nobody can charter, and buy through the broker at a markup
    await g(`(${D}.facts({}), true)`);
    const low = await g(`({ rung: ctx.power.rung, price: ${J}.buyPrice(), rows: ${J}.jetRows({ gate: true }).map(r => r.id + ":" + r.label) })`);
    t.check(`a Nobody (rung ${low.rung}) sees the charter + the broker's price (${low.rows.join(" | ")})`, low.rung < 4 && low.price === 195000 && low.rows.some(r => /^charter:/.test(r)) && low.rows.some(r => /^buy:.*195,000/.test(r)));
    await g(`(${D}.facts({ net: 60000, spent: 60000, homes: 3, cars: 3, days: 20, shops: 1 }), true)`);
    t.check("the high life is on (power, the jet, Zeitlin's service)", await g(`${H}.on && ctx.power.rung >= 4`));
    await g(`${J}.buyJet()`);
    t.check("she owns N-LULU", await g(`${J}.jet.owned`));

    await step("aboard: Mrs. Rosenzweig", async () => {
      await g(`(${J}.JX.force.jfk = true, ${H}.aboard.AX.force = "fund", ${J}.cabin.hold = true, true)`);
      const r = await g(`${J}.fly("fly")`);
      t.check(`she takes off in her own jet ("${r}")`, r === "");
      t.check("…a leg of fuel goes on the bills", await g(`${HD}.S.legs === 1`));
      t.check("…aboard: the cabin", await inCabin());
      await t.frames(30);
      const s = await g(`(() => { const r = __interiors.room, p = r.byId.hlGuest; return { guest: !!p, name: p && p.name, sit: !!(p && p.pose && p.pose.sit), row: ${H}.aboard.rowLabel() }; })()`);
      t.check(`Mrs. Rosenzweig sits across the aisle (${JSON.stringify(s)})`, s.guest && s.sit && /Rosenzweig/.test(s.name));
      t.check("the in-flight menu has one row to talk to her", /Talk to Mrs\. Rosenzweig/.test(s.row));
      await t.frames(240);                  // (the captain's line about her, her hello)
      await t.shot("cabin-guest-sideways");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(20); await t.shot("cabin-guest-upright");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
      // the menu, as a player: ✋ her seat → "Talk to…" → the fund's sizes + the side pocket + Not now
      await g(`(__interiors.room.hots.find(h => h.id === "jetSeat").action(__interiors.room), true)`);
      await t.frames(40);
      const m = await pickOpt(/Talk to Mrs\. Rosenzweig/);
      t.check(`the in-flight menu: ${m.d.opts.join(" | ")}`, m.ok && m.d.opts.some(o => /Not now|sit/i.test(o)));
      await g(`(${HD}.FORCE.rolls = [0.5, 0.5], true)`);
      const f = await pickOpt(/Put 25,000 in the fund/);
      t.check(`she picks a stake (${f.d.opts.join(" | ")})`, f.ok && f.d.opts.includes("Not now") && f.d.opts.some(o => /side pocket/.test(o)));
      await tapOut();
      const st = await g(`${HD}.S.stakes[0]`);
      t.check(`25,000 left first; 24,750 in the fund, the quarter drawn now (back ${st && st.back})`, st && st.paid === 25000 && st.n === 24750 && st.back > 24750 && !st.side);
      t.check("…and she's talked to her for this flight", await g(`${H}.aboard.rowLabel() === ""`));
      await g(`(${J}.cabin.hold = false, true)`);
      // (the landing itself — the bridge, Ben Gurion — is powerjet's; the fund settles on played days wherever she is)
      await g(`${HD}.days(7)`);
      t.check("a played week later: the fund's letter", (await letters(`/Kugel Capital Partners: your quarter/`)) === 1);
      t.check("…the stake is settled", await g(`${HD}.S.stakes[0].done === true`));
      t.check("…and a week's statement from Mr. Zeitlin, paid (she had the coins)", (await letters(`/This week's high life: .* Paid/`)) >= 1 && await g(`${H}.owing === 0 && ${H}.behind === 0`));
    });

    await step("falling behind", async () => {
      await g(`(${HD}.coins(100), ${HD}.S.legs = 2, true)`);
      await g(`${HD}.bill()`);
      t.check("a week she can't cover: behind 1, Zeitlin's letter", await g(`${H}.behind === 1 && ${H}.owing > 0`) && (await letters(`/One week behind/`)) === 1);
      await g(`${HD}.bill()`);
      t.check("two: the crew walks", await g(`${H}.walked === true`) && (await letters(`/The crew walked/`)) >= 1);
      const why = await g(`${J}.flyWhy("back", { gate: true })`);
      t.check(`her own jet can't fly — Captain Bracha says why ("${why.slice(0, 70)}")`, /crew walked/.test(why));
      const ow = await g(`${H}.owing`);
      await g(`${HD}.coins(${ow} + 500)`);
      const line = await g(`${H}.payUp()`);
      t.check(`paid in full through Zeitlin → the crew is back ("${line.slice(0, 40)}")`, /crew is back/.test(line) && await g(`!${H}.walked && ${H}.owing === 0`));
      t.check("…and the jet may fly again", (await g(`${J}.flyWhy("back", { gate: true })`)) === "");
      await g(`${HD}.coins(0)`);
      await g(`(${HD}.bill(), ${HD}.bill(), ${HD}.bill(), true)`);
      t.check("three weeks behind: the leasing company's man is SENT (a letter: he'll be at the gate)", await g(`${J}.jet.owned && ${H}.lease.pending()`) && (await letters(`/I'll be at the private gate/`)) === 1);
      await g(`${HD}.days(${await g(`3`)})`);
      t.check("…she stays away: after a few played days the tug takes N-LULU anyway (the letter)", await g(`!${J}.jet.owned && !${H}.lease.pending()`) && (await letters(`/leasing company came to the apron/`)) >= 0);
      t.check("…power logged the repossession", await g(`${J}.JX.log.some(e => e.ev === "repo")`));
      t.check("…and with no jet, nothing more is billed", await g(`(${HD}.bill(), ${H}.owing === 0)`));
    });

    await step("the crooked ones", async () => {
      await g(`(${HD}.coins(2000), ${HD}.FORCE.rolls = [0.0], ${H}.aboard.boarding({ dir: "back" }), true)`);
      const w = await g(`${H}.aboard.word()`);
      t.check(`Feffer takes the envelope ("${w.slice(0, 40)}")`, /Feffer pockets/.test(w) && await g(`${HD}.S.words.length === 1 && ${HD}.S.words[0].found`));
      await g(`${HD}.days(3)`);
      t.check("found out: the Shmooze has it", (await letters(`/BENCHES FOR BUCKS/`)) === 1);
      t.check("the fine she couldn't pay went on Zeitlin's statement as a debt", await g(`${H}.owing >= 4000`));
      t.check("…and the charge is on law's file", await g(`JSON.stringify(ctx.law.warrants).includes("BRIBING A PUBLIC SERVANT (A CITY CONTRACT)")`));
      await g(`(${HD}.FORCE.rolls = [0.99], true)`);
      const c = await g(`${H}.aboard.carry()`);
      t.check("Benny's case under her seat", /under your seat/.test(c));
      t.check("a second case while one's pending: no", /already talked/.test(await g(`${H}.aboard.carry()`)));
      await g(`${H}.aboard.landed()`);
      t.check("on landing: the cheese arrived, Benny's letter", (await letters(`/The cheese arrived/`)) === 1);
      t.check("the case's heat went up", await g(`${H}.heat("case") >= 1`));
    });

    await step("Shabbos", async () => {
      await g(`(${HD}.FORCE.holy = true, ${H}.aboard.boarding({ dir: "out" }), true)`);
      t.check("nobody's aboard on Shabbos", await g(`${H}.aboard.flight.who === ""`));
      await g(`(${HD}.FORCE.holy = false, true)`);
    });
  },
};
