// 🔐 Safes (features/homes/safes.js, owner 2026-11-29): about one house in five has a seeded safe; its code is a family
// fact; she finds pieces of it (inside the house, by talking, outside) or works it out on the dial (a wrong try clicks once
// per digit in the right place — and CLUNKs, which the family hears); the cash is hers only once she's out of the door;
// no day wall (ci/limits: past 4 safes / 1,000 a day the take thins — limitsrules), each once a real week (then they change the code — hers, like the locks); SAFE-CRACKING in court;
// 📱 💬 Messages › 🔐 Notes. SAFES_STEP=<name> runs one step.
module.exports = {
  name: "safes",
  viewport: process.env.PHONE ? { width: 844, height: 390 } : { width: 1280, height: 720 },
  query: `&enable=safes,homes,town,law,foot,atmos,interiors,seasons,memory,phone,houseitems`,
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, X = `ctx.homes.debug.safes`;
    const only = process.env.SAFES_STEP || "";
    const step = async (label, fn) => { if (only && !label.startsWith(only)) return; try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(${X}.SF.force.kind = "keypad", true)`);      // (the little keypad safe — the other kinds: safes4)
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    const stand = (x, z) => g(`(() => { if (window.__qa) window.__qa.cutF = ctx.frames + 4; const f = ctx.foot.pos; f.set(${x}, 0.05, ${z}); ctx.foot.obj.position.copy(f); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    const C = `ctx.homes.debug.VISIT.cur`;
    const enter = async (key, via = "window") => {
      const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
      await stand(h.ap.x, h.ap.z); await t.frames(4);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", ${JSON.stringify(via)})`);
      return t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside", 60000);
    };
    const leave = async (exit = "door", reported = false) => {
      await g(`(() => { const c = ${C}; c.V.exit = ${JSON.stringify(exit)}; if (${reported}) { c.V.reported = true; c.V.spotted = true; } c.rt.leave(); return true; })()`);
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back outside", 60000);
    };
    // (nobody notices her unless a step wants them to: the residents' meters stay at 0)
    const calm = () => g(`(() => { const c = ${C}; if (!c) return false; for (const r of c.V.res) { r.meter = 0; r.state = "routine"; } return true; })()`);
    const hot = id => `${C}.rt.hots.find(h => h.id === ${JSON.stringify(id)})`;
    const dialUp = `(() => { const e = document.querySelector(".safe-card .sd"); return !!e && e.offsetParent !== null; })()`;
    const act = async (id, wait = true) => { await g(`(() => { const c = ${C}; const h = ${hot(id)}; if (!h) return false; c.rt.use(h); return true; })()`); if (wait) await t.until(`!__lulu3d.ctx.homes.debug.VISIT.cur || !__lulu3d.ctx.homes.debug.VISIT.cur.rt.busy`, "the action", 15000); else await t.frames(3); };

    // which houses have one (pure, seeded by the door's stable id)
    const info = await g(`(() => { const hs = ctx.homes.homes().filter(h => h.status === null); const B = ctx.homes.debug.byId; const yes = hs.filter(h => ${X}.safeOf(B(h.key))); return { n: hs.length, yes: yes.map(h => ({ key: h.key, cast: h.cast })) }; })()`);
    await step("seeded", async () => {
      const f = info.yes.length / Math.max(1, info.n);
      t.check(`about one house in three has a safe — not every one (${info.yes.length} of ${info.n})`, info.n > 10 && f > 0.2 && f < 0.5, JSON.stringify({ f }));
      const again = await g(`(() => { const B = ctx.homes.debug.byId; return ctx.homes.homes().filter(h => h.status === null && ${X}.safeOf(B(h.key))).length; })()`);
      t.check("…the same houses every time (pure)", again === info.yes.length);
      const code = await g(`(() => { const h = ctx.homes.debug.byId(${JSON.stringify(info.yes[0] && info.yes[0].key)}); const a = ${X}.codeOf(h), b = ${X}.codeOf(h); return { a: a.code, b: b.code, t: a.t, n: a.n }; })()`);
      t.check("a code is one of the family's facts, 3–4 digits, stable", code.a === code.b && /^[0-9]{3,4}$/.test(code.a) && ["anniv", "bday", "houseno", "year", "phone"].includes(code.t), JSON.stringify(code));
      const cash = await g(`ctx.homes.homes().filter(h => h.status === null).map(h => ${X}.cashOf(ctx.homes.debug.byId(h.key)))`);
      t.check("cash 120–320 a safe", cash.every(c => c >= 120 && c <= 320), JSON.stringify([Math.min(...cash), Math.max(...cash)]));
    });

    // (a house with a grown-up IN right now — someone to hear the dial's CLUNK; more houses have a safe since ci/safefind)
    const homeNow = await g(`(() => { const out = {}; for (const h of ${JSON.stringify(info.yes.map(h => h.key))}) out[h] = ((ctx.homes.sceneAt(h) || {}).here || []); return out; })()`);
    const adultIn = h => (homeNow[h.key] || []).some(k => ["mom", "dad", "bubbe", "zeidy"].includes(k));
    const pick = info.yes.find(h => adultIn(h) && (h.cast.includes("mom") || h.cast.includes("dad"))) || info.yes.find(adultIn) || info.yes.find(h => h.cast.includes("mom") || h.cast.includes("dad")) || info.yes[0];
    if (!pick) { t.check("a house with a safe in Lakewood", false); return; }
    const K = JSON.stringify(pick.key);
    const H = `ctx.homes.debug.byId(${K})`;

    await step("find + clues", async () => {
      if (!await enter(pick.key)) return;
      await calm();
      const st = await g(`(() => { const s = ${C}.V.safe; return s && { where: s.where, obj: !!s.obj, looks: s.looks, sf: !!s.sf }; })()`);
      t.check("the house has its peek spot + look spots", st && st.sf && st.looks.length >= 2 && !!(await g(`!!${hot("safe_peek")}`)), JSON.stringify(st));
      await act("safe_peek");
      await t.shot("found");
      t.check("🖼️ the peek → a SAFE (drawn, in her notes)", await g(`!!${C}.V.safe.obj && ${X}.S.h[${K}].seen === 1`));
      t.check("…📱 💬 Messages › 🔐 Notes shows", await g(`ctx.phone.pins().includes("safes")`));
      for (const L of st.looks) { await calm(); await act("look_" + L.spot); }
      const got = await g(`${C}.V.safe.found.slice()`);
      const want = st.looks.filter(l => l.piece).map(l => l.piece);
      t.check("🔎 the looks give their pieces (two of the code + a decoy)", want.length >= 2 && want.every(p => got.includes(p)), JSON.stringify({ got, want }));
      const kn = await g(`${X}.known(${H})`);
      t.check("…not enough on its own (one piece of each route): no full code yet", !kn.full && kn.lines.length >= 2, JSON.stringify(kn));
    });

    await step("dial", async () => {
      if (!await g(`!!${C}`)) { if (!await enter(pick.key)) return; }
      await calm();
      // (she learns the outside half of one route — stage 2's door talk / the mailbox; here, straight into her notes)
      const plan = await g(`${C}.V.safe.plan`);
      await g(`(${X}.learn(${H}, ${JSON.stringify(plan.outside[0])}), true)`);
      const kn = await g(`${X}.known(${H})`);
      t.check("both pieces of a route → enough to work it out", kn.full && /^[0-9]{3,4}$/.test(kn.code), JSON.stringify(kn));
      const notes = await g(`(${X}.S.h[${K}].notes || []).map(n => n.s)`);
      t.check("📱 Notes keep what she FOUND, in the family's own words (reminders)", notes.length >= 2, JSON.stringify(notes));
      t.check("…never the worked-out code (no ✅, no \"the code =\", the ✋ doesn't say it)", !notes.some(n => /✅|the code =/.test(n)) && !new RegExp(kn.code).test(await g(`${hot("safe_peek")}.label()`)), JSON.stringify(notes));
      // a wrong try first: one digit off → it clicks n−1 times, CLUNKs, and the family hears it
      const code = kn.code, wrong = (code[0] === "9" ? "0" : String(+code[0] + 1)) + code.slice(1);
      await g(`(() => { const r = ${C}.V.res.find(q => !q.K.animal && !q.friendly); if (r) { const o = r.p.obj; ${C}.rt.lulu.obj.position.set(o.position.x + 1.2, 0, o.position.z); } return true; })()`);
      await act("safe_peek", false);
      t.check("✋ the safe → the dial card", await t.until(dialUp, "the dial", 5000));
      const pressAll = s => g(`(() => { const b = [...document.querySelectorAll(".safe-card .sd-k")]; for (const ch of ${JSON.stringify(s)}.split("").concat(["TRY"])) { const k = b.find(x => x.textContent === ch); if (k) k.click(); } return true; })()`);
      // (someone of the family within earshot of the dial — whichever house the seed picked)
      await g(`(() => { const r = ${C}.V.res.find(q => !q.K.animal && !q.friendly), L = ${C}.rt.lulu.obj.position; if (r) { r.p.obj.position.set(L.x + 1.4, 0, L.z + 0.4); r.meter = 0; } return true; })()`);
      await pressAll(wrong);
      await t.frames(3);
      const tr = await g(`${C}.V.safe.tries.slice(-1)[0]`);
      await t.shot("dial");
      t.check("a wrong try clicks once per digit in the right place", tr && tr.s === wrong && tr.k === code.length - 1, JSON.stringify(tr));
      t.check("…and the CLUNK is heard (a resident's meter rose)", await g(`${C}.V.res.some(r => r.meter > 0.3)`), JSON.stringify(await g(`(() => { const L = ${C}.rt.lulu.obj.position; return ${C}.V.res.map(r => ({ k: r.kind, m: +r.meter.toFixed(2), st: r.stun, fr: !!r.friendly, an: !!r.K.animal, d: +Math.hypot(r.p.obj.position.x - L.x, r.p.obj.position.z - L.z).toFixed(2), state: r.state })); })()`)));
      await calm();
      await t.until(`!__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.dial || !(__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.dial.busy > 0)`, "the dial turns back", 5000);
      const c0 = await g(`ctx.G.coins`);
      await pressAll(code);
      t.check("the right code → it swings open (the cash in an envelope)", await t.until(`__lulu3d.ctx.homes.debug.VISIT.cur.V.safe.open && !${dialUp}`, "open", 6000));
      await t.frames(40); await t.shot("open");
      const cash = await g(`${C}.V.safe.cash`);
      t.check("…120–320, not paid yet (only once she's out of the door)", cash >= 120 && cash <= 320 && (await g(`ctx.G.coins`)) === c0, JSON.stringify({ cash }));
      await leave("door");
      await t.frames(10);
      t.check("out of the door → the cash is hers", (await g(`ctx.G.coins`)) === c0 + cash, JSON.stringify({ c0, cash, now: await g(`ctx.G.coins`) }));
      t.check("…one safe today", (await g(`${X}.dayCount()`)) === 1);
    });

    await step("week", async () => {
      if (!await enter(pick.key)) return;
      await calm();
      t.check("the same safe again within 3 real days: empty (and they've changed the code — for her)", (await g(`${hot("safe_peek")}.label()`)).includes("empty") && (await g(`${X}.verOf(${K})`)) >= 1);
      t.check("…her old 'which' / halves are stale; the facts she found still count", !(await g(`${X}.known(${H})`)).full);
      await leave("door");
    });

    await step("cap + court", async () => {
      const other = info.yes.find(h => h.key !== pick.key);
      if (!other) { t.check("a second safe house", false); return; }
      await g(`(${X}.S.day = { d: (() => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); })(), n: 4, cash: 0 }, true)`);
      if (!await enter(other.key)) return;
      await calm();
      await act("safe_peek");
      await act("safe_peek", false);         // (the dial card opens and waits for her — no wall since ci/limits)
      await t.until(dialUp, "the dial", 5000);
      // (ci/limits: no day wall — the fifth safe of a real day opens like any; the town has noticed, so it holds less)
      t.check("a fifth safe in one real day: no wall — the dial comes up (the town notices instead: a thinner take)", !(await g(`${X}.SF.log.slice(-1)[0].ev === "capped"`)) && await g(dialUp));
      // (close the dial card again — the step goes on with the code set by hand)
      await t.L(`(() => { const b = [...document.querySelectorAll("#screenCard .menu button")].find(b => /Leave it/.test(b.textContent)); if (b) b.click(); return true; })()`);
      await t.until(`!(${dialUp})`, "the dial closes", 5000);
      // crack it anyway (the cap lifted for the test) and get reported → SAFE-CRACKING goes to court with BURGLARY
      await g(`(${X}.SF.force.noCap = true, true)`);
      const code = await g(`${X}.codeOf(ctx.homes.debug.byId(${JSON.stringify(other.key)})).code`);
      await g(`(() => { const st = ${C}.V.safe; st.dial = { n: ${code.length}, code: ${JSON.stringify(code)}, entry: "" }; ${X}.tryCode(st, ${JSON.stringify(code)}); return true; })()`);
      await g(`(() => { const st = ${C}.V.safe; st.open = true; st.cracked = true; st.cash = 100; return true; })()`);
      await g(`(() => { const L = ctx.law; window.__ci = []; const o = L.callIn.bind(L); L.callIn = (...a) => { window.__ci.push(a[0]); return o(...a); }; const F = ctx.foot; const o2 = F.startChase.bind(F); F.startChase = (from, opt) => { window.__ci.push(...((opt && opt.charges) || [])); return o2(from, opt); }; return true; })()`);
      await leave("door", true);
      await t.frames(10);
      const ci = await g(`JSON.stringify(window.__ci || null)`);
      t.check("reported after cracking it → SAFE-CRACKING + BURGLARY", /SAFE-CRACKING/.test(ci) && /BURGLARY/.test(ci), ci);
      const court = await g(`import(new URL("js/features/law/data.js", location.href).href).then(L => L.CHARGE_DIALOGUE.findIndex(d => d.key === "SAFE-CRACKING") >= 0 && L.CHARGE_DIALOGUE.findIndex(d => d.key === "SAFE-CRACKING") < L.CHARGE_DIALOGUE.findIndex(d => d.key === "BURGLARY"))`);
      t.check("…court has SAFE-CRACKING's own lines (picked above BURGLARY's)", court);
      await g(`(${X}.SF.force.noCap = false, ctx.law.hold(9999), true)`);
    });
  },
};
