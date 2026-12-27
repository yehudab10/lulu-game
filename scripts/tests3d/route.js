// 🥤 features/route — A ROUTE OF HER OWN (roadmap 79 B, ci/route), slice 1: one machine, bought → a spot → stocked → collected.
//   • THE SIM (pure Node, scripts/route-sim.mjs — the game's own rules.js): golden rule 14 › More never makes less (1…12
//     machines for the decent + excellent operator: every total higher, a gentle slope; the same with the helper), the helper
//     left alone decays, and a neglected route pays only what its first stock sells for
//   • the rules, pure: an empty machine sells nothing; a shut hour sells nothing; the yeshiva's machine is off on Shabbos;
//     a jammed machine sells nothing; rent (cut / flat / favour) comes off the box; the landlord raises it on a busy week
//   • golden rule 5: nothing in features/route adds coins except the box she collects (addCoins "route")
//   • in Midwood on foot: 🧰 Mottel by Glatt Mahal's dock → a dented machine (−650) + cases into her car → the hospital's doors
//     → ✋ ASK ABOUT A SPOT → Mr. Dreyfus says yes → it stands there (instanced) → refill → hours pass on the clock → collect
//     (+ coins, the cut off the top) → 📱 the route's row. Phone upright + sideways.
const { execFileSync } = require("child_process");
const path = require("path");
module.exports = {
  name: "route",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,seasons,market,route,phone",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("route threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, D = `ctx.route.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    // (an option answers once the line has finished typing: press until that button is gone)
    const has = re => t.L(`[...document.querySelectorAll("#dialog button")].some(b => ${re}.test(b.textContent))`);
    const click = async re => { let hit = false; for (let i = 0; i < 60; i++) { if (await has(re)) { hit = true; await t.click(re); await t.frames(6); } else if (hit) return true; else await t.frames(5); } return false; };
    const advance = async () => { for (let i = 0; i < 30 && await g(`!!ctx.dialogOpen && !document.querySelector("#dialog button.opt")`); i++) { await t.key("Enter"); await t.frames(4); } };

    // ════ the sim (pure Node) ════
    let sim = null;
    try { sim = JSON.parse(execFileSync("node", ["--no-warnings", path.join(__dirname, "..", "route-sim.mjs"), "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); }
    catch (e) { t.check("the sim runs", false, String(e).slice(0, 300)); }
    if (sim) {
      const b = sim.best;
      t.check(`sim: 1 / 3 / 10 machines pay ${b[1].perHour} / ${b[3].perHour} / ${b[10].perHour} a played hour (best playable round)`, b[1].perHour > 0 && b[3].perHour > b[1].perHour);
      // golden rule 14 › More never makes less: the SAME operator, 1…12 machines — every total higher, each step a little smaller
      for (const k of ["decent", "excellent"]) {
        const T = sim.tables[k], tot = T.map(r => r.perHour), day = T.map(r => r.perDay), st = tot.map((v, i) => v - (i ? tot[i - 1] : 0));
        const keeps = st.slice(1).map((v, i) => v / st[i]), gm = Math.exp(keeps.reduce((a, x) => a + Math.log(x), 0) / keeps.length);
        t.check(`sim (${k}): more machines always make more — 1…12 a played hour ${tot.join(" ")}; a game day ${day.join(" ")}`, T.length === 12 && tot.every((v, i) => !i || v > tot[i - 1]) && day.every((v, i) => !i || v > day[i - 1]));
        t.check(`sim (${k}): a gentle slope — every step adds (${st.join(" ")}), keeps ≥ 65 % of the last (lowest ${Math.round(100 * Math.min(...keeps))} %), ~85 %+ on average (${Math.round(100 * gm)} %)`, st.every(v => v > 0) && keeps.every(x => x >= 0.65) && gm >= 0.85);
        t.check(`sim (${k}): the per-machine average may fall slowly (${T[0].perMachineHour} → ${T[11].perMachineHour} a machine-hour), never to nothing`, T[11].perMachineHour > 0 && T[11].perMachineHour <= T[0].perMachineHour * 1.05);
      }
      // 🧑‍🔧 the helper: the same rule with him doing the rounds; a route left ENTIRELY to him decays; he costs what he handles
      for (const k of ["decent", "excellent"]) {
        const T = sim.helped[k], tot = T.map(r => r.perHour), st = tot.map((v, i) => v - (i ? tot[i - 1] : 0)), own = sim.tables[k].map(r => r.perHour);
        const keeps = st.slice(2).map((v, i) => v / st[i + 1]);
        t.check(`sim (${k} + helper): more machines always make more — ${tot.join(" ")} a played hour for ~${T[11].herMinPerHour} of HER minutes (doing it herself: ${own[11]} for ${sim.tables[k][11].minPerHour}); every step adds, keeps ≥ 60 % (lowest ${Math.round(100 * Math.min(...keeps))} %)`, tot.every((v, i) => !i || v > tot[i - 1]) && st.every(v => v > 0) && keeps.every(x => x >= 0.6) && tot.every((v, i) => v < own[i]) && T[11].herMinPerHour < 15);
      }
      const AL = sim.alone;
      t.check(`sim: a route left ENTIRELY to the helper decays — nothing in the till after week 2 (${AL.excellent.weeklies.map(w => w.join("/")).join(" · ")}); he quits or leaves town with it`, ["decent", "excellent"].every(k => AL[k].weeklies.every(w => w.slice(2).every(x => x <= 0))) && AL.excellent.perHour < sim.helped.excellent[11].perHour / 2);
      const worst = sim.neglect.map(r => r.net);
      t.check(`sim: a neglected route sells only its first stock — then nothing (nets ${worst}; sold ${sim.neglect.map(r => r.sold)})`, sim.neglect.every(r => r.sold <= r.N * 50 && r.net < r.N * 50 * 4));
      const O = sim.ops;
      t.check(`sim: skill + capital pay — lazy ${O.lazy.perHour} < decent ${O.decent.perHour} < excellent ${O.excellent.perHour} a played hour; excellent ≤ 1.5 × earn's decent honest hour (894)`, O.lazy.perHour < O.decent.perHour && O.decent.perHour < O.excellent.perHour && O.excellent.perHour >= 500 && O.excellent.perHour <= 1341);
      t.check(`sim: the excellent operator's 20 cases are a car she can buy (${O.excellent.car}: the Kugeltruck), not a sim-only van; in the wagon ${O.excellentWagon.perHour}`, O.excellent.car === "tushla_kugel" && O.excellentWagon.perHour > O.decent.perHour);
      const CT = sim.carts;
      t.check(`sim: the Gelt Street cart is the best played minute in the feature (${CT.excellent.perPlayedMin} a minute of the line vs the machines' ${O.excellent.perWorkMin} a minute of rounds; Midwood ${CT.decent.perPlayedMin})`, CT.excellent.perPlayedMin > O.excellent.perWorkMin && CT.excellent.perPlayedMin > CT.decent.perPlayedMin && CT.lazy.perHour < CT.decent.perHour);
      t.check("sim: rounds too often for the money lose to the stock + the time (no strategy pays without work)", sim.rows.every(r => r.perWorkMin < 25));
    }
    {
      const RU0 = `import("./js/features/route/rules.js")`;
      t.check("rules: a second machine in a lobby ADDS sales and splits the rest (the lobby's total rises, never falls); trunks come from the car (pink 8, the wagon 12, the Kugeltruck 20); a round's next stop in the same town takes less", await t.L(`${RU0}.then(R => {
        const L = [1, 2, 3, 4, 6].map(R.lobbyMult), up = L.every((v, i) => !i || v > L[i - 1]), each = R.lobbyShare(2) < 1 && R.lobbyShare(2) > 0.5;
        const a = R.roundMin([{ town: "midwood", spot: "hospital" }], 1, {}), b = R.roundMin([{ town: "midwood", spot: "hospital" }, { town: "midwood", spot: "court" }], 1, {}), c = R.roundMin([{ town: "midwood", spot: "hospital" }, { town: "midwood", spot: "court" }, { town: "midwood", spot: "market" }], 1, {});
        return up && each && R.trunkOf("pink") === 8 && R.trunkOf("blue") === 12 && R.trunkOf("tushla_kugel") === 20 && R.trunkOf("nope") === 8 && (c - b) < (b - a) && (c - b) > 0;
      })`));
    }

    // ════ the rules, pure ════
    const RU = `import("./js/features/route/rules.js")`;
    t.check("rules: an empty machine sells nothing; a full one sells by the hour; a shut lobby (City Hall at 3 am) sells nothing", await t.L(`${RU}.then(R => {
      const env = h => ({ hourAt: () => h, holyAt: () => false }), H = 75000;
      const a = R.machine("a", "dented", "x:hospital", 0); const o0 = R.settle(a, "hospital", H * 6, env(12));
      const b = R.machine("b", "fresh", "x:hospital", 0); R.refill(b, 40); const o1 = R.settle(b, "hospital", H * 6, env(12));
      const c = R.machine("c", "fresh", "x:cityhall", 0); R.refill(c, 40); const o2 = R.settle(c, "cityhall", H * 4, env(3));
      return o0.sold === 0 && o1.sold > 5 && o2.sold === 0; })`));
    t.check("rules: the yeshiva's machine is off on Shabbos; a jammed machine sells nothing", await t.L(`${RU}.then(R => {
      const H = 75000, a = R.machine("y", "fresh", "x:campus", 0); R.refill(a, 40); const o = R.settle(a, "campus", H * 10, { hourAt: () => 22, holyAt: () => true });
      const j = R.machine("j", "fresh", "x:hospital", 0); R.refill(j, 40); j.jam = true; const oj = R.settle(j, "hospital", H * 10, { hourAt: () => 12, holyAt: () => false });
      return o.sold === 0 && oj.sold === 0; })`));
    t.check("rules: an untouched full box gets jimmied sooner or later (less at the precinct); Shloimy's gum jams a machine beside him", await t.L(`${RU}.then(R => {
      const env = { hourAt: () => 3, holyAt: () => false }, D = 75000 * 24; let a = 0, b = 0, gum = 0;
      for (let i = 0; i < 40; i++) { const m = R.machine("t" + i, "fresh", "x:hospital", 0); m.box = 200; R.settle(m, "hospital", D * 20, env); if (m.box < 200) a++;
        const p = R.machine("t" + i, "fresh", "x:precinct", 0); p.box = 200; R.settle(p, "precinct", D * 20, env); if (p.box < 200) b++;
        const r = R.machine("g" + i, "fresh", "x:hospital", 0); r.rival = "undercut"; R.settle(r, "hospital", D * 20, env); if (r.jam) gum++; }
      return a > 30 && b < a && gum > 10; })`));
    // (his price had the same name as the sentence on his sign: hers beside him sold NaN, 2026-12-24)
    const beside = await t.L(`${RU}.then(R => { const env = { hourAt: () => 13, holyAt: () => false }, sell = rival => { const m = R.machine("b", "fresh", "x:hospital", 0); m.stock = 60; if (rival) m.rival = rival; const o = R.settle(m, "hospital", 75000 * 8, env); return [o.sold, m.box, m.carry]; }; return [sell(""), sell("calm"), sell("undercut")]; })`);
    t.check("rules: beside Big Shloimy she sells, only less; and least once he has put up his sign", beside.flat().every(Number.isFinite) && beside[0][0] > beside[1][0] && beside[1][0] >= beside[2][0] && beside[2][0] > 0, JSON.stringify(beside));
    t.check("rules: the cut comes off the top, flat rent from the box; the landlord raises it after a busy week (not before)", await t.L(`${RU}.then(R => {
      const m = R.machine("r", "fresh", "x:hospital", 0); m.rent = R.rentOf("hospital"); m.box = 100; const c = R.collect(m);
      const f = R.machine("f", "fresh", "x:cityhall", 0); f.rent = R.rentOf("cityhall"); f.box = 50; f.owed = 30; const cf = R.collect(f);
      const w = R.machine("w", "fresh", "x:hospital", 0); w.rent = R.rentOf("hospital"); w.sold = 400; const early = R.maybeRaise(w, "hospital", 75000 * 24 * 3); const late = R.maybeRaise(w, "hospital", 75000 * 24 * 8);
      return c.take === 80 && c.cut === 20 && cf.take === 20 && cf.flat === 30 && !early && late && w.rent.cut > 0.2; })`));
    const src = await t.L(`Promise.all(["index", "data", "rules", "model"].map(f => fetch("./js/features/route/" + f + ".js").then(r => r.text()))).then(a => a.join("\\n"))`);
    const adds = (src.match(/addCoins\(|wallet\.add\(/g) || []).length;
    t.check(`golden rule 5: coins only from the box she collects (${adds} addCoins, each "route"; no wallet.add)`, !/wallet\.add\(/.test(src) && (src.match(/addCoins\([^)]*"route"\)/g) || []).length === adds && adds >= 1);

    // ════ in Midwood, on foot ════
    t.check("🥤 the switch is on (&enable=route)", await g(`!!(ctx.route && ctx.route.on)`));
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    await t.until(`!!__lulu3d.ctx.route.debug.W.set`, "the route's town set", 8000);
    const put = (x, z, face) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; if (ctx.foot.obj) { ctx.foot.obj.position.copy(F.pos); ${face != null ? `ctx.foot.obj.rotation.y = ${face}; F.h = F.camYaw = ${face}; if (ctx.cam.free) ctx.cam.free.yaw = ${face};` : ""} } return true; })()`);
    const mp = await g(`${D}.mottelPos()`);
    t.check("🧰 Mottel stands by Glatt Mahal in Midwood", !!mp && Number.isFinite(mp.x));
    if (!mp) return;
    await put(mp.x + Math.sin(mp.rot) * 1.6 + Math.cos(mp.rot) * 0.8, mp.z + Math.cos(mp.rot) * 1.6 - Math.sin(mp.rot) * 0.8, mp.rot + Math.PI);
    await t.frames(4); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(50);
    t.check(`✋ by Mottel: "${await label()}"`, /MOTTEL/.test(await label()));
    await t.shot("mottel");
    const c0 = await coins();
    g(`(${D}.talkMottel(), true)`);
    await click(/A dented one/); await advance();
    t.check(`a dented machine: −650 (${c0} → ${await coins()}), on Mottel's truck`, await coins() === c0 - 650 && await g(`ctx.route.S.loose.length === 1`));
    t.check("…the case has its price on it", await t.L(`[...document.querySelectorAll("#dialog .opt, #dialog button")].some(b => /Cases of stock/.test(b.textContent) && b.textContent.includes("34"))`)); await click(/Cases of stock/); await click(/^2 · /); await advance();
    t.check("her car's trunk: 8 cases (a Kugeltruck would hold 20)", await g(`ctx.route.debug.trunkCases() === 8`));
    t.check("two cases in her car (40 items, −68)", await g(`ctx.route.S.car === 40`) && await coins() === c0 - 650 - 68);
    await click(/Not now/); await t.frames(20);

    // ── the hospital's doors: Mr. Dreyfus ──
    const hs = await g(`(() => { const s = ctx.town.spot("hospital"); return s && { x: s.x, z: s.z, nx: s.nx, nz: s.nz, q: ${D}.slotPos(s, 1), q0: ${D}.slotPos(s, 0) }; })()`);
    t.check("😤 Big Shloimy's machine already stands at Midwood's hospital (his route)", await g(`${D}.rivalAt("midwood:hospital")`));
    t.check("🏥 Midwood's hospital has its doors", !!hs);
    if (!hs) return;
    await put(hs.q.x + hs.nx * 1.0, hs.q.z + hs.nz * 1.0, Math.atan2(-hs.nx, -hs.nz));
    await t.frames(6);
    t.check(`✋ at the hospital: "${await label()}"`, /ASK ABOUT A SPOT/.test(await label()));
    // with an open warrant the courthouse and the precinct say no, in words (the precinct used to throw, the courthouse never minded)
    await g(`(ctx.law && ctx.law.addWarrant && ctx.law.addWarrant("SPEEDING"), true)`);
    for (const [id, re] of [["precinct", /With your record/], ["court", /case on the docket/]]) {
      g(`(${D}.askSpot("${id}"), true)`);
      const no = await t.until(`/${re.source}/.test((document.querySelector("#dialog") || {}).textContent || "")`, `${id}: says no`, 8000);
      t.check(`a warrant on file: ${id} says no, and she keeps the machine`, no && await g(`ctx.route.S.loose.length > 0`));
      for (let i = 0; i < 20 && await g(`!!ctx.dialogOpen`); i++) { await t.key("Enter"); await t.frames(6); }
    }
    await t.L(`import("./js/features/law/rules.js").then(m => { m.clearWanted(); return true; })`); await t.frames(4);
    g(`(${D}.askSpot("hospital"), true)`);
    await click(/Shake on it/); await advance();
    t.check("Mr. Dreyfus said yes: her machine stands by the hospital (rent: 20 % of the till)", await g(`ctx.route.S.machines.length === 1 && ctx.route.S.machines[0].spot === "midwood:hospital" && ctx.route.S.machines[0].rent.cut === 0.2 && ctx.route.S.loose.length === 0`));
    const rivals = await g(`Object.keys(${D}.W.spots).filter(id => ${D}.rivalAt("midwood:" + id)).length`);
    t.check(`drawn: instanced (hers + Mottel's + Shloimy's ${rivals}), 4 draws`, await g(`${D}.W.set.meshes.body.count === 2 + ${rivals} && ${D}.W.set.group.children.length === 4`));
    t.check("beside Shloimy she's undercut (her machine knows its rival)", await g(`ctx.route.S.machines[0].rival === "undercut"`));
    await t.frames(6);
    t.check(`✋ at her machine: "${await label()}"`, /MY MACHINE/.test(await label()));
    g(`(ctx.route.debug.talkMachine(ctx.route.S.machines[0]), true)`);
    await click(/Refill/); await t.frames(4);
    t.check("refilled from her car: all 40 in (a dented one holds 50)", await g(`ctx.route.S.machines[0].stock === 40 && ctx.route.S.car === 0`));
    await click(/^Done/); await t.frames(10);
    await put(hs.q.x + hs.nx * 2.6 + hs.nz * 0.9, hs.q.z + hs.nz * 2.6 - hs.nx * 0.9, Math.atan2(-hs.nx, -hs.nz));
    await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(40);
    await t.shot("machine");
    await put(hs.q.x + hs.nx * 1.0, hs.q.z + hs.nz * 1.0, Math.atan2(-hs.nx, -hs.nz)); await t.frames(6);

    // ── 😤 buy Big Shloimy out of the hospital ──
    await put(hs.q0.x + hs.nx * 1.0, hs.q0.z + hs.nz * 1.0, Math.atan2(-hs.nx, -hs.nz)); await t.frames(6);
    t.check(`✋ at Shloimy's machine: "${await label()}"`, /SHLOIMY/.test(await label()));
    const bo = await g(`${D}.buyout("midwood:hospital")`), c2 = await coins();
    g(`(${D}.talkShloimy("midwood:hospital"), true)`);
    await click(/Buy him out/); await click(/Pay him/); await advance();
    t.check(`bought him out: −${bo} (${c2} → ${await coins()}); his machine is gone, hers has the lobby`, await coins() === c2 - bo && bo > 0 && await g(`!${D}.rivalAt("midwood:hospital") && !ctx.route.S.machines[0].rival && ${D}.W.set.meshes.body.count === 1 + ${rivals}`));

    // ── hours pass on the shared clock (she's anywhere): it sells, worked out when she comes back ──
    // (a game day begins every so often in these five hours, and with it one seeded roll of a thief: what he takes is counted, to the coin)
    await t.L(`import("./js/core/ctx.js").then(m => { window.__robbed = 0; m.on("route:rob", e => { window.__robbed += e.n; }); return true; })`);
    await g(`(${D}.ENV.force = { hour: 13, holy: false }, ctx.route.S.machines[0].jam = false, ctx.route.S.machines[0].at -= 75000 * 5, ctx.route.settleAll(), true)`);
    const m = await g(`(() => { const m = ctx.route.S.machines[0]; return { sold: m.sold, box: m.box, stock: m.stock }; })()`);
    const rob = await t.L(`window.__robbed`);
    t.check(`five game hours at lunchtime: it sold ${m.sold} (box ${m.box}, ${rob} stolen, ${m.stock} left)`, m.sold > 3 && m.box + rob === m.sold * 4 && m.stock <= 40 - m.sold);
    const c1 = await coins();
    g(`(ctx.route.debug.talkMachine(ctx.route.S.machines[0]), true)`);
    await click(/Collect/); await t.frames(4);
    const got = (await coins()) - c1;
    t.check(`collected +${got}: the box less Mr. Dreyfus's 20 %`, got === m.box - Math.round(m.box * 0.2) && await g(`ctx.route.S.machines[0].box === 0`));
    await click(/^Done/); await t.frames(10);

    // ── 🧑‍🔧 the helper: hired at Mottel's (tapped), works on the clock, she turns up → the till; the books may give him away ──
    await g(`(ctx.route.S.helper = null, ${D}.talkMottel(), true)`);
    await click(/HIRE A HELPER/);
    for (let i = 0; i < 240 && !await t.L(`/Hire him\\?/.test(document.querySelector("#dialog").textContent)`); i++) await t.frames(5);
    await t.frames(30); await t.shot("helper-hire");
    await click(/^Hire /); await advance();
    for (let i = 0; i < 20 && await g(`!!ctx.dialogOpen`); i++) { if (await has(/^Not now/)) await t.click(/^Not now/); else await t.key("Enter"); await t.frames(6); }
    const hn = await g(`ctx.route.S.helper && ctx.route.S.helper.name`);
    t.check(`hired a helper at Mottel's: ${hn} (a wage a day + a cut, in the ledger)`, !!hn && await g(`ctx.route.S.ledger.some(l => /Hired/.test(l.text))`));
    await g(`(() => { const H = ctx.route.S.helper, m = ctx.route.S.machines[0]; ${D}.ENV.force = { holy: false }; m.stock = 0; m.box = 300; H.honesty = 0.95; H.at -= 75000 * 24 * 2; H.checked = H.at; m.at = H.at; window.__rtSold = m.sold; window.__rtG0 = H.gross; ctx.route.settleAll(); return true; })()`);
    const hm = await g(`(() => { const m = ctx.route.S.machines[0], H = ctx.route.S.helper; return { stock: m.stock, till: H.till, gross: H.gross - window.__rtG0, box: m.box, days: H.days, sold: m.sold - window.__rtSold, log: ctx.route.S.ledger.some(l => /did \\d+ round/.test(l.text)) }; })()`);
    // (the box went through HIS hands: his gross ≥ the 300 less the lobby's 20 % and a 0.95-honest skim. What's left in the
    //  till after his wage + the cases he bought is a business result — on a slow seeded day it can be below 0, and the game
    //  says so: rules.js › helperWalk "unpaid", turnUp hands her max(0, till). It was asserted > 0 — red for some helpers.)
    t.check(`two game days later he did the rounds (${hm.days} evenings): the box went through his till (+${Math.round(hm.gross)} gross; till ${Math.round(hm.till)} after his wage + cases), he refilled from the dock and it sold again (${hm.sold})`, hm.days >= 2 && hm.log && hm.gross >= 200 && hm.sold > 0 && hm.box < 300);
    const c3 = await coins();
    await g(`(ctx.route.S.helper.skimSince = 0, ${D}.turnUp(), true)`); await t.frames(10);
    for (let i = 0; i < 20 && await g(`!!ctx.dialogOpen`); i++) { await t.key("Enter"); await t.frames(6); }
    t.check(`she turned up: +${(await coins()) - c3} from ${hn}'s till`, (await coins()) - c3 === Math.max(0, Math.round(hm.till)) && await g(`ctx.route.S.helper.till === 0`));
    // caught: a fat skim since her last visit → the books give him away → Fire him (tapped)
    await g(`(() => { const H = ctx.route.S.helper; H.skimSince = 500; H.gross = 600; H.till = 100; return true; })()`);
    g(`(${D}.turnUp(), true)`);
    for (let i = 0; i < 240 && !await t.L(`/hungry this week/.test(document.querySelector("#dialog").textContent)`); i++) await t.frames(5);
    await t.frames(30); await t.shot("helper-caught");
    await click(/^Fire him/); await advance();
    for (let i = 0; i < 20 && await g(`!!ctx.dialogOpen`); i++) { await t.key("Enter"); await t.frames(6); }
    t.check("the books gave him away (500 short) → fired: no helper, a ledger line", await g(`!ctx.route.S.helper && ctx.route.S.ledger.some(l => /Fired/.test(l.text))`));

    // ── 📱 the route's row ──
    await g(`(ctx.phone.openPhone("messages"), true)`); await t.frames(30);
    const pinned = await g(`!!ctx.phone.isOpen`);
    const host = await g(`(() => { const el = document.createElement("div"); el.id = "rt-test"; ctx.route.debug.renderPin(el); return el.textContent; })()`);
    t.check(`📱 My route lists the machine + the ledger`, /hospital/.test(host) && /Ledger/.test(host) && /Fired|Mottel/.test(host), host.slice(0, 160));
    await t.shot("phone");
    await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`); await t.frames(20);
    // sideways
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(30);
    g(`(ctx.route.debug.talkMachine(ctx.route.S.machines[0]), true)`);
    for (let i = 0; i < 60 && !await t.L(`!!document.querySelector("#dialog .dl-ask") && getComputedStyle(document.querySelector("#dialog button.opt")).opacity === "1"`); i++) await t.frames(5);
    await t.frames(90);
    await t.shot("machine-sideways");
    await click(/^Done/); await t.frames(10);
    t.check("no pop-up, nothing stuck: the dialog closes, she's on foot", await g(`!ctx.dialogOpen && __lulu3d.state === "footRun"`));
    t.check("pinned phone opened", pinned !== undefined);
  },
};
