// 🔐 Safes, stage 2 (features/homes/safes-talk.js): the code from OUTSIDE — talking at the door after a knock (nosy /
// charming / the gas company / a survey / a long-lost cousin: a hit → a piece slips; a kid whispers half the digits; misses
// → suspicion: they keep it short, then change the code + the Shomrim group chat hears), 🔎 snooping around the front (once
// a real day; someone home might see her), a neighbour's gossip (💬 SAY HI near the house, once a real day). Only for a
// house whose safe she has found — other doors' menus don't change. SAFES2_STEP=<name> runs one step.
module.exports = {
  name: "safes2",
  viewport: { width: 1280, height: 720 },
  query: `&enable=safes,homes,town,law,foot,atmos,interiors,seasons,memory,phone`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, X = `ctx.homes.debug.safes`, T = `ctx.homes.debug.talk`, D = `ctx.homes.debug`;
    const only = process.env.SAFES2_STEP || "";
    const step = async (label, fn) => { if (only && !label.startsWith(only)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(${X}.SF.force.kind = "keypad", true)`);      // (the little keypad safe — the other kinds: safes4)
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("midwood")`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood models", 90000);
    await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Midwood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    const stand = (x, z) => g(`(() => { if (window.__qa) window.__qa.cutF = ctx.frames + 4; const f = ctx.foot.pos; f.set(${x}, 0.05, ${z}); ctx.foot.obj.position.copy(f); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    const houses = await g(`(() => { const B = ${D}.byId; return ctx.homes.homes().filter(h => h.status === null && ${X}.safeOf(B(h.key))).map(h => ({ key: h.key, cast: h.cast, dark: !!B(h.key).dark })); })()`);
    // (a lit house: a "dark" one is out every evening by design — life.js — and the real door step knocks at sunset)
    const H0 = houses.find(h => !h.dark && (h.cast.includes("boy") || h.cast.includes("girl")) && (h.cast.includes("mom") || h.cast.includes("dad"))) || houses.find(h => !h.dark) || houses[0];
    if (!H0) { t.check("a house with a safe in Midwood", false); return; }
    const K = JSON.stringify(H0.key), H = `${D}.byId(${K})`;
    const seen = k => g(`(() => { const r = ${X}.S.h[${JSON.stringify(k)}] || (${X}.S.h[${JSON.stringify(k)}] = { n: "x", t: "midwood", c: {}, at: Date.now() }); r.seen = 1; r.c = r.c || {}; r.sus = null; return true; })()`);
    // a fake dialogue: io for doorChat (the choice index, lines recorded)
    const chat = (kind, choice) => g(`(async () => { const said = []; const r = await ${T}.doorChat(${H}, { say: async (w, l) => { said.push(l); }, choose: async () => ${choice}, who: "x", emoji: "🙂", kind: ${JSON.stringify(kind)}, opinion: "stranger" }); return { r, said }; })()`);

    await step("door chat", async () => {
      t.check("a house whose safe she hasn't found: no chat on offer, nothing to snoop", !(await g(`${T}.canChat(${H})`)) && !(await g(`${T}.canSnoop(${H})`)));
      await seen(H0.key);
      t.check("…found: the chat + the snoop are on offer", await g(`${T}.canChat(${H}) && ${T}.canSnoop(${H})`));
      await g(`(${X}.SF.force.talk = "hit", true)`);
      const a = await chat("mom", 1);          // 😊 charming
      t.check("😊 a hit with an adult → a piece of the code slips (which fact / its value)", a.r && a.r.piece && !a.r.piece.startsWith("half:") && await g(`${X}.has(${H}, ${JSON.stringify(a.r && a.r.piece)})`), JSON.stringify(a));
      const b = await chat("boy", 0);          // 🙃 nosy, a kid
      t.check("🙃 a kid → whispers half the digits", b.r && /^half:/.test(b.r.piece || "") && b.said.some(l => /secret number/.test(l)), JSON.stringify(b));
      await g(`(${X}.SF.force.talk = "miss", true)`);
      const c = await chat("mom", 3);          // 📋 survey (+1)
      t.check("one push is free: after a miss the chat's still on offer", c.r && !c.r.piece && await g(`${T}.canChat(${H})`), JSON.stringify(c));
      const c2 = await chat("mom", 4);         // 🧑‍🤝‍🧑 cousin (+1)
      const c3 = await chat("mom", 0);         // 🙃 nosy (+1) → 3: clam
      t.check("three strikes in a real day → they keep it short (no more chat today)", c2.r && c3.r && !(await g(`${T}.canChat(${H})`)), JSON.stringify([c2, c3]));
      const v0 = await g(`${X}.verOf(${K})`);
      await g(`(${T}.susOf(${H}).n = 2, true)`);
      const d = await chat("dad", 2);          // 🔧 the gas company: +2 → 4 → they change it
      t.check("🔧 a fourth strike → they change the code (hers) + the Shomrim group hears", d.r && d.r.changed && (await g(`${X}.verOf(${K})`)) === v0 + 1, JSON.stringify(d));
      t.check("…'which' / the halves she had are stale; the facts stay", !(await g(`${X}.has(${H}, "half:a") || ${X}.has(${H}, "half:b")`)));
      await g(`(${X}.SF.force.talk = null, true)`);
    });

    await step("snoop", async () => {
      await seen(H0.key);
      const r = await g(`(() => { ${T}.susOf(${H}).snoop = 0; return ${T}.snoop(${H}, false); })()`);
      t.check("🔎 snooping finds a piece (the mailbox / recycling / door frame / brass numbers)", r && r.piece && await g(`${X}.has(${H}, ${JSON.stringify(r && r.piece)})`), JSON.stringify(r));
      t.check("…once a real day", !(await g(`${T}.canSnoop(${H})`)));
      const other = houses.find(h => h.key !== H0.key);
      if (other) {
        await seen(other.key);
        await g(`(${X}.SF.force.snoopSeen = true, true)`);
        const s = await g(`${T}.snoop(${D}.byId(${JSON.stringify(other.key)}), true)`);
        t.check("someone home in daylight might see her: \"Can I HELP you?\" (no find, a strike)", s.seen && !s.piece && (await g(`${T}.susOf(${D}.byId(${JSON.stringify(other.key)})).n`)) === 1, JSON.stringify(s));
        await g(`(${X}.SF.force.snoopSeen = null, true)`);
      }
    });

    await step("neighbour", async () => {
      await seen(H0.key);
      await g(`(${T}.susOf(${H}).neigh = 0, true)`);
      for (const h of houses) if (h.key !== H0.key) await g(`(() => { const r = ${X}.S.h[${JSON.stringify(h.key)}]; if (r) r.seen = 0; return true; })()`);
      const line = await g(`(() => { const h = ${H}; return ${T}.neighbourSlip({ x: h.ap.x + 6, z: h.ap.z + 4 }); })()`);
      t.check("💬 a neighbour near the house gossips a piece (named family)", typeof line === "string" && line.length > 10 && await g(`${X}.SF.log.slice(-3).some(e => e.ev === "neighbour")`), line);
      // (a second SAY HI the same day: not this house's gossip again — at most a lead to ANOTHER safe house, ci/safefind)
      const n1 = await g(`${X}.SF.log.filter(e => e.ev === "neighbour").length`);
      await g(`(() => { const h = ${H}; return ${T}.neighbourSlip({ x: h.ap.x + 6, z: h.ap.z + 4 }); })()`);
      t.check("…once a real day a house", (await g(`${X}.SF.log.filter(e => e.ev === "neighbour").length`)) === n1 && !(await g(`${X}.SF.log.slice(-2).some(e => e.ev === "neighbourLead" && e.key === ${K})`)));
      t.check("…far from it: nothing", (await g(`(() => { const h = ${H}; ${T}.susOf(h).neigh = 0; return ${T}.neighbourSlip({ x: h.ap.x + 400, z: h.ap.z }); })()`)) === null);
    });

    await step("route", async () => {
      // every piece of one route from outside → the whole code in her notes
      await seen(H0.key);
      await g(`(() => { const h = ${H}; const { t } = ${X}.codeOf(h); ${X}.learn(h, "which"); ${X}.learn(h, "val:" + t); return true; })()`);
      const kn = await g(`${X}.known(${H})`);
      t.check("which fact + its value → enough to work it out", kn.full && kn.code === (await g(`${X}.codeOf(${H}).code`)), JSON.stringify(kn));
      const notes = await g(`(${X}.S.h[${K}].notes || []).map(n => n.s)`);
      t.check("…📱 Notes hold what people SAID / what she found (who said it), never the code", notes.some(n => /: "/.test(n)) && !notes.some(n => /✅|the code =/.test(n)), JSON.stringify(notes));
    });

    await step("real door", async () => {
      // the real thing: ✋ at the door → ✊ Knock → someone answers → the chat on offer
      await seen(H0.key);
      await g(`(${T}.susOf(${H}).n = 0, ${T}.susOf(${H}).snoop = 0, ${D}.force.knock = "meal", ${X}.SF.force.talk = "hit", ctx.atmos.debug.time("sunset"), true)`);
      const home = await g(`(ctx.homes.sceneAt(${K}) || {}).here || []`);
      t.check("(someone's home at sunset to answer)", home.some(k => ["mom", "dad", "bubbe", "zeidy"].includes(k)), JSON.stringify(home));
      const h = await g(`ctx.homes.household(${K})`);
      await stand(h.ap.x, h.ap.z); await t.frames(6);
      await g(`${D}.door(${K})`);
      await t.until(`__lulu3d.ctx.dialogOpen`, "the door menu", 10000);
      const labels = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent).join(" | ")`);
      t.check("the door menu: 🔎 Snoop around the front (a house whose safe she found)", /Snoop around the front/.test(labels), labels);
      for (let k = 0; k < 8; k++) { await t.frames(8); const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent)`); if (!ls.some(x => /Knock/.test(x))) break; await t.click(/Knock/); }
      let offered = false; const seenD = [];
      for (let k = 0; k < 40 && !offered; k++) {
        await t.frames(10);
        const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent)`);
        const tx = await t.L(`(document.querySelector("#dialog") || {}).innerText || ""`);
        if (tx && seenD[seenD.length - 1] !== tx.slice(0, 80)) seenD.push(tx.slice(0, 80));
        if (ls.some(x => /Be nosy/.test(x))) { offered = true; break; }
        if (await g(`ctx.dialogOpen`) && ls.length <= 1) await t.tap(0);       // (a line: next — never pick an answer blind)
      }
      t.check("✊ knock → someone answers → the chat is offered (🙃 nosy · 😊 charming · 🔧 · 📋 · 🧑‍🤝‍🧑)", offered, JSON.stringify({ seenD, log: await g(`ctx.homes.debug.HS.log.slice(-3)`), can: await g(`${T}.canChat(${H})`) }));
      if (offered) for (let k = 0; k < 8; k++) { const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent)`); if (!ls.some(x => /charming/.test(x))) break; await t.click(/charming/); await t.frames(8); }
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen || ctx.homes.debug.HS.busy`); k++) { await t.frames(20); if (await g(`ctx.dialogOpen`)) { const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent).join(" | ")`); if (/can't stay/.test(ls)) await t.click(/can't stay/); else await t.tap(0); } }
      await t.until(`!__lulu3d.ctx.homes.debug.HS.busy && !__lulu3d.ctx.dialogOpen`, "the door's done", 20000);
      t.check("…😊 a piece slipped (the log)", await g(`${X}.SF.log.some(e => e.ev === "talk" && e.hit && e.key === ${K})`));
      await g(`(${D}.force.knock = null, ${X}.SF.force.talk = null, true)`);
      const plain = await g(`(() => { const B = ${D}.byId; const h = ctx.homes.homes().find(x => x.status === null && !${X}.safeOf(B(x.key))); return h && h.key; })()`);
      if (plain) {
        const hp = await g(`ctx.homes.household(${JSON.stringify(plain)})`);
        await stand(hp.ap.x, hp.ap.z); await t.frames(6);
        await g(`${D}.door(${JSON.stringify(plain)})`);
        await t.until(`__lulu3d.ctx.dialogOpen`, "the door menu", 10000);
        const l2 = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent).join(" | ")`);
        t.check("…a door without a (found) safe: its menu is unchanged", !/Snoop/.test(l2), l2);
        for (let k = 0; k < 8; k++) { const ls = await t.L(`[...document.querySelectorAll("#dialog button")].map(b => b.textContent)`); if (!ls.some(x => /Leave it/.test(x))) break; await t.click(/Leave it/); await t.frames(8); }
        for (let k = 0; k < 10 && await g(`ctx.dialogOpen || ctx.homes.debug.HS.busy`); k++) { await t.frames(15); if (await g(`ctx.dialogOpen`)) await t.tap(0); }
        t.check("…closed", !(await g(`ctx.homes.debug.HS.busy`)));
      }
    });
  },
};
