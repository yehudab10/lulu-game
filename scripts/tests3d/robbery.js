// 🦹 ROBBERY, played (features/robbery — ci/robbery, roadmap 73, landing 1). The fake controller does it for real:
//   • the pizza shop has a register on its counter + ONE ✋ "🧾 The till" that ASKS (case it · sneak · talk · a note · not now)
//   • 👀 casing says what's in the till at this hour; 🤫 a sneak that works → HOT money (never the wallet), the drawer slides
//   • 🤫 a sneak he sees → put it back (nothing taken) or run → the cop on the beat outside with THEFT FROM A TILL + a warrant
//   • 🗣️ the inspector con works / is seen through; 📝 the note works (always a warrant: everyone saw her) / he swings the ladle
//   • the place remembers (its risk goes up), her crime status climbs, underworld heat + react's deed are written
//   • 🤏 a passer-by on the sidewalk: the ✋ only from BEHIND; a lift unfelt → hot; felt → the plea / a cop (PICKPOCKETING)
//   • 🧺 Velvel's shack washes the hot purse at a loss; booked → the hot purse is seized
//   • court has the new charges' lines; Shabbos → no till, no lifting; the switch off → nothing
const W = require("../lib/qawatch.js");
module.exports = {
  name: "robbery",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const RB = `ctx.rob.debug`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const waitOpt = (re, what) => t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden" && ${re}.test(b.textContent))`, what, 12000);
    const tapLines = async (until, n = 60) => { for (let i = 0; i < n && !(await g(until)); i++) { if (await t.L(`!!document.querySelector("#dialog.open") && ![...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden")`)) await t.tap(0); else await t.frames(4); } };
    await W.install(t);
    await t.L(`(window.__ev = [], import("./js/core/ctx.js").then(m => { for (const e of ["rob:job", "rob:wash", "rob:seized", "rob:pocket", "react:deed"]) m.on(e, d => window.__ev.push(e + ":" + JSON.stringify(d))); return true; }))`);
    const ev = () => t.L(`window.__ev.slice()`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);

    t.check("🦹 ctx.rob is up and live (18+, US, a weekday)", await g(`!!ctx.rob && ctx.rob.live`));
    t.check("🔥 the hot purse starts empty; status clean", await g(`ctx.rob.hot === 0 && ctx.rob.status() === 0 && ctx.rob.statusName() === "clean"`));

    // ── into Lakewood, on foot, into the pizza shop at 11 pm (a fat till) ──
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 90000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 8000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    await g(`(${RB}.RB.force.hour = 23, ${RB}.RB.force.kidsLeave = 9999, true)`);
    const roomUp = `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "shopsPizza"`;
    const intoPizza = async () => {
      await W.pause(t, false);
      await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.shops.enterShop("pizza")`);
      const ok = await t.until(`__lulu3d.state === "interior" && ${roomUp}`, "inside", 60000);
      await t.until(`!!(__interiors.room.data.robTill)`, "the register", 8000);
      await t.until(`!__interiors.room.data.robFamily || !!__interiors.room.data.robFamily.done || __lulu3d.ctx.rob.debug.RB.force.kidsLeave > 100`, "the kid's family gone", 20000);
      await t.frames(50);
      return ok;
    };
    const useTill = async () => {
      await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robTill"); rt.lulu.obj.position.set(h.x, 0, h.z + 0.35); return true; })()`);
      await t.frames(6);
      await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "robTill"); rt.use(h); return true; })()`);
      return waitOpt(`/Look at the till/`, "the till's menu");
    };
    t.check("🍕 into the pizza shop", await intoPizza());
    t.check("🧾 a register stands on the counter + its ✋", await g(`!!__interiors.room.data.robTill && !!__interiors.room.hots.find(h => h.id === "robTill")`));
    const till0 = await g(`ctx.rob.till("pizza", "pizza@lakewood")`);
    t.check(`💰 at 11 pm the till is fat (${till0})`, till0 >= 60);

    // 1 ── the menu asks (rule 13) + casing
    t.check("✋ the till ASKS what she's after", await useTill());
    const o1 = await opts();
    t.check(`…case it · sneak · talk · a note · not now (${o1.join(" · ")})`, o1.length === 5 && /Not now/.test(o1[4]) && o1.some(o => /note/.test(o)) && o1.some(o => /inspector/i.test(o)));
    await t.shot("till-menu");
    await pickOpt(`/Look at the till/`);
    await t.frames(20);
    t.check("👀 casing reads the till (her own thought) — nothing taken", (await g(`${RB}.RB.log.filter(l => l.ev === "case").length`)) === 1 && await g(`ctx.rob.hot`) === 0);
    await t.frames(120);

    // 1b ── 🍼 THE HARD LINE: a kid in the line → SHE won't (her own bubble, not a greyed row); casing was fine
    t.check("🍼 a kid is in the line right now", await g(`import("./js/features/robbery/till.js").then(M => M.kidsHere(__interiors.room))`));
    for (const [re, what] of [["/note/", "the note"], ["/inspector/i", "the bluff"], ["/back to turn/", "the grab"]]) {
      const hot0 = await g(`ctx.rob.hot`), n0 = await g(`${RB}.RB.log.filter(l => l.ev === "notKid").length`);
      await useTill();
      t.check(`…${what} is still on the menu (no greyed row)`, (await opts()).some(o => new RegExp(re.slice(1, re.lastIndexOf("/")), re.endsWith("i") ? "i" : "").test(o)));
      await pickOpt(re); await t.frames(10);
      const said = await t.L(`[...document.querySelectorAll(".rt-bubble, .ibub, .fbub, [class*=bub]")].map(b => b.textContent).join(" | ")`);
      t.check(`…${what}: she says no herself, nothing taken`, await g(`${RB}.RB.log.filter(l => l.ev === "notKid").length`) === n0 + 1 && await g(`ctx.rob.hot`) === hot0 && !await g(`!!${RB}.RB.job`));
      await t.frames(160);
    }
    // …the kid's family gets their pies and walks out the door → the till's hers to try
    await g(`(__interiors.room.data.robFamily.t = 0, true)`);
    t.check("🚪 the kid's family walks out", await t.until(`!!__interiors.room.data.robFamily.done`, "the family leaves", 20000));
    t.check("…no kid in the room now", !await g(`import("./js/features/robbery/till.js").then(M => M.kidsHere(__interiors.room))`));
    await g(`(${RB}.RB.force.kidsLeave = 0, true)`);

    // 2 ── a sneak that works
    const W0 = await coins();
    await g(`(${RB}.RB.force.roll = false, true)`);
    await useTill(); await pickOpt(`/back to turn/`);
    t.check("🤫 the sneak: the drawer slides out", await t.until(`__interiors.room.data.robTill.want === 1`, "the drawer", 6000));
    await t.frames(4); await t.shot("sneak-drawer"); await W.fists(t);
    await t.until(`__lulu3d.ctx.rob.hot > 0`, "the take", 10000);
    const hot1 = await g(`ctx.rob.hot`);
    t.check(`🔥 the take is HOT money (${hot1}), the wallet untouched (golden rule 5)`, hot1 > 0 && hot1 <= till0 && await coins() === W0);
    t.check("🧠 the place remembers the job", await g(`${RB}.S.places["pizza@lakewood"].alert > 0`));
    t.check("📣 rob:job sneak, unseen", (await ev()).some(e => /^rob:job:.*"way":"sneak".*"seen":false/.test(e)));
    t.check("💸 the till's lighter now (robbed today: only what sold since)", await g(`ctx.rob.till("pizza", "pizza@lakewood")`) < till0 / 2);
    const r1 = await g(`${RB}.riskNow(0.18, "pizza@lakewood", 2)`), r0 = await g(`${RB}.riskNow(0.18, "pizza@midwood", 2)`);
    t.check(`🎲 the next job here is riskier (${r1.toFixed(2)} > a fresh place's ${r0.toFixed(2)})`, r1 > r0);
    await t.frames(90);

    // 3 ── the inspector con, seen through → the cop outside
    await g(`(${RB}.RB.force.roll = true, true)`);
    await useTill(); await pickOpt(`/inspector/i`);
    t.check("🗣️ he asks the inspector one question, three answers", await waitOpt(`/Since 1979|By hand/`, "his question") && (await opts()).length === 3);
    await pickOpt(`/Since Tuesday|Defrosted/`);
    await tapLines(`ctx.state === "footRun"`);
    t.check("🗣️ seen through: she's out of the door", await t.until(`__lulu3d.state === "footRun"`, "out of the door", 30000));
    t.check("🚓 the cop on the beat runs after her — IMPERSONATING AN INSPECTOR", await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).includes("IMPERSONATING AN INSPECTOR")`, "the cop", 10000));
    t.check("📁 a warrant on file (law's)", await g(`ctx.law.warrants.includes("IMPERSONATING AN INSPECTOR")`));
    t.check(`🪜 her crime status climbed (${await g(`ctx.rob.statusName()`)})`, await g(`ctx.rob.status()`) >= 1);
    t.check("😈 underworld heat went up", await g(`ctx.underworld.heat > 0`));
    await t.shot("cop-outside");
    await g(`(ctx.foot.dropChase(), true)`);
    await t.until(`!__lulu3d.ctx.foot.chasing`, "the chase over", 12000);

    // (taken out of the shop in the middle of a job — the title, an arrest: "she's at it" stayed on, and no robbery anywhere started again)
    await g(`(${RB}.RB.force.roll = false, ${RB}.S.robbed = {}, ${RB}.S.places = {}, true)`); await intoPizza(); await useTill(); await pickOpt(`/back to turn/`);
    t.check("🫳 at the till, waiting for his back", await t.until(`!!__lulu3d.${RB}.RB.job && !!__interiors.room.mode`, "the job", 12000));
    await g(`(L3.setState("footRun", { resume: "interior" }), true)`); await t.frames(20); t.check("…taken out in the middle: she's free for the next one", await g(`!${RB}.RB.job && ctx.state === "footRun"`));

    // 4 ── the note works: everything in the till, and everyone saw her (a warrant, always)
    await g(`(${RB}.RB.force.roll = false, ${RB}.S.robbed = {}, ${RB}.S.places = {}, true)`);
    t.check("🍕 back in", await intoPizza());
    const hotB = await g(`ctx.rob.hot`), till2 = await g(`ctx.rob.till("pizza", "pizza@lakewood")`);
    await useTill(); await pickOpt(`/note/`);
    await t.until(`__lulu3d.ctx.rob.hot > ${hotB}`, "the till handed over", 12000);
    t.check(`📝 the note: the whole till (${await g(`ctx.rob.hot`) - hotB} of ${till2}) — hot`, (await g(`ctx.rob.hot`)) - hotB >= Math.min(till2, 400 - hotB) - 1);
    t.check("…and a warrant all the same (everyone in line saw her face)", await g(`ctx.law.warrants.includes("ROBBERY (CARTOON)")`));
    await t.shot("note-handed");
    await tapLines(`ctx.state === "footRun"`, 30);
    if (await g(`ctx.state === "interior"`)) await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out", 20000);
    t.check("🚓 he's on the phone before the door shuts: a cop outside", await t.until(`__lulu3d.ctx.foot.chasing`, "the cop", 10000));
    await g(`(ctx.foot.dropChase(), true)`);
    await t.until(`!__lulu3d.ctx.foot.chasing`, "the chase over", 12000);

    // 5 ── the note goes wrong: the ladle (cartoon BONK), nothing taken, out she goes
    await g(`(${RB}.RB.force.roll = true, true)`);
    t.check("🍕 in again", await intoPizza());
    const hotC = await g(`ctx.rob.hot`);
    t.check("🗯️ he knows her face now (a line as she comes in)", await g(`!!${RB}.S.places["pizza@lakewood"].seenHere`));
    await useTill(); await pickOpt(`/note/`);
    t.check("🥄 he swings the ladle", await t.until(`window.__ev.length && __lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "try" && l.wrong && l.way === "stickup")`, "the swing", 10000));
    await t.frames(30); await t.shot("ladle");
    await t.until(`__lulu3d.state === "footRun"`, "out", 30000);
    t.check("…nothing taken", await g(`ctx.rob.hot`) === hotC);
    await t.until(`__lulu3d.ctx.foot.chasing`, "the cop", 10000);
    await g(`(ctx.foot.dropChase(), true)`);
    await t.until(`!__lulu3d.ctx.foot.chasing`, "the chase over", 12000);

    // 6 ── 🤏 a pocket on the sidewalk: the ✋ only from behind
    await g(`(${RB}.RB.force.roll = false, true)`);
    const P = `ctx.rob.debug`;
    await t.until(`(__lulu3d.ctx.homes.crowd().walkers | 0) > 4`, "people on the sidewalks", 20000);
    // (walk up to the nearest grown-up out on the street — the crowd is seeded, so wherever she stands one is somewhere)
    const goTo = async () => { await g(`(() => { const me = ctx.foot.pos, C = ctx.homes.debug.CR; let b = null, bd = 1e9; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || !["man", "woman", "shopper", "bochur"].includes(p.type)) continue; const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; } } if (!b) return false; const F = ctx.foot.debug.F; F.pos.set(b.x - Math.sin(b.h) * 6, 0.05, b.z - Math.cos(b.h) * 6); F.phase = "walk"; return true; })()`); await t.frames(20); };
    for (let i = 0; i < 6 && !(await g(`!!ctx.homes.pedNear(ctx.foot.pos.x, ctx.foot.pos.z, 30, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type))`)); i++) await goTo();
    const behindMark = await g(`(() => {
      const me = ctx.foot.pos; const C = ctx.homes; let best = null;
      for (let r = 10; r <= 200 && !best; r += 10) best = C.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type));
      if (!best) return null;
      const F = ctx.foot.debug.F, bx = best.x - Math.sin(best.h) * 1.1, bz = best.z - Math.cos(best.h) * 1.1;
      F.pos.set(bx, 0.05, bz); F.phase = "walk"; return { type: best.type, id: best.id };
    })()`);
    if (!behindMark) console.log("   · crowd", JSON.stringify(await g(`(() => { const C = ctx.homes.crowd(); return { walkers: C.walkers, near: C.near, types: C.types, me: [ctx.foot.pos.x|0, ctx.foot.pos.z|0], st: ctx.state, any: !!ctx.homes.pedNear(ctx.foot.pos.x, ctx.foot.pos.z, 500, null) }; })()`)));
    t.check(`🚶 a passer-by on the sidewalk (${behindMark && behindMark.type})`, !!behindMark);
    if (behindMark) {
      await t.frames(2);
      const lbl = await g(`(() => { const m = ctx.homes.pedNear(ctx.foot.pos.x, ctx.foot.pos.z, 3, p => p.kind === "walker"); if (!m) return ""; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.0, 0.05, m.z - Math.cos(m.h) * 1.0); return import("./js/features/robbery/pocket.js").then(M => M.pocketSpot.pos() ? M.pocketSpot.label() : ""); })()`);
      t.check(`🤏 close behind them: "${lbl}"`, /Lift the wallet/.test(lbl || ""));
      const front = await g(`(() => { const m = ctx.homes.pedNear(ctx.foot.pos.x, ctx.foot.pos.z, 3, p => p.kind === "walker"); if (!m) return "none"; const F = ctx.foot.debug.F; F.pos.set(m.x + Math.sin(m.h) * 1.0, 0.05, m.z + Math.cos(m.h) * 1.0); return import("./js/features/robbery/pocket.js").then(M => M.pocketSpot.pos() ? "lift" : "say hi"); })()`);
      t.check(`…face to face it's not offered (${front})`, front !== "lift");
      const hotD = await g(`ctx.rob.hot`);
      const r = await g(`(() => { const me = ctx.foot.pos; const m = ctx.homes.pedNear(me.x, me.z, 4, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); return m ? import("./js/features/robbery/pocket.js").then(M => M.lift(m)) : "none"; })()`);
      t.check(`🤏 unfelt → the wallet's hers, hot (${r}, +${await g(`ctx.rob.hot`) - hotD})`, r === "kept" && await g(`ctx.rob.hot`) > hotD);
      await t.frames(30); await t.shot("pocket");
      // felt → a cop
      await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.react = "cop", true)`);
      const r2 = await g(`(() => { const me = ctx.foot.pos; const m = ctx.homes.pedNear(me.x, me.z, 40, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); if (!m) return "none"; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h), 0.05, m.z - Math.cos(m.h)); return import("./js/features/robbery/pocket.js").then(M => M.lift(m)); })()`);
      t.check(`📢 felt → they call a cop (${r2})`, r2 === "cop" || r2 === "none");
      const bub = await t.L(`[...document.querySelectorAll("#footBubbles .fbub")].map(b => b.className + "|" + b.textContent)`);
      console.log("   · bubbles", JSON.stringify(bub), await t.L(`document.getElementById("footBubbles").className`));
      t.check("…and their line shows (never rationed: it answers her)", r2 !== "cop" || bub.some(b => !/calm-off/.test(b) && /OFFICER|pickpocket/i.test(b)));
      if (r2 === "cop") {
        t.check("🚓 PICKPOCKETING: the foot chase", await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).includes("PICKPOCKETING")`, "the cop", 10000));
        await g(`(ctx.foot.dropChase(), true)`);
        await t.until(`!__lulu3d.ctx.foot.chasing`, "the chase over", 12000);
      }
      // the plea → give it back
      await g(`(${RB}.RB.force.react = "plea", ${RB}.RB.force.choice = 0, true)`);
      const hotE = await g(`ctx.rob.hot`);
      const r3 = await g(`(() => { const me = ctx.foot.pos; const m = ctx.homes.pedNear(me.x, me.z, 50, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); if (!m) return "none"; return import("./js/features/robbery/pocket.js").then(M => M.lift(m)); })()`);
      t.check(`🥺 the plea: she gives it back (${r3}) — nothing taken`, (r3 === "back" && await g(`ctx.rob.hot`) === hotE) || r3 === "none");
      await g(`(${RB}.RB.force.react = null, ${RB}.RB.force.choice = null, true)`);
    }
    // 🍼 the WHOLE street (every person the crowd has out): a mark is never a kid, a stroller, a scooter, nor anyone with a kid near
    const scan = await g(`import("./js/features/robbery/pocket.js").then(M => { const C = ctx.homes.debug.CR; let marks = 0, bad = [], kids = 0;
      for (const p of C.peds) { if (!p.out) continue; if (p.look === "kid") kids++;
        if (M.fair(p)) { marks++; if (p.look === "kid" || /kid|scooter|stroller|dog|mail|pair|family/.test(p.type) || M.kidNear(p.x, p.z)) bad.push(p.type); } }
      // …and asked from where every kid stands, the nearest mark is never the kid or anyone beside them
      for (const k of C.peds.filter(p => p.out && p.look === "kid")) { const m = ctx.homes.pedNear(k.x, k.z, 30, M.fair); if (m && (m.look === "kid" || Math.hypot(m.x - k.x, m.z - k.z) < 3.4)) bad.push("near:" + m.type); }
      return { n: C.peds.length, marks, kids, bad }; })`);
    t.check(`🍼 the whole street: ${scan.marks} possible marks of ${scan.n} people (${scan.kids} kids) — never a kid, a stroller, or anyone with a kid near (${scan.bad.join(",") || "none"})`, scan.n > 10 && scan.bad.length === 0);
    t.check("🍼 the crowd's kids are never offered as a mark", await g(`(() => { let bad = 0; const me = ctx.foot.pos; const m = ctx.homes.pedNear(me.x, me.z, 200, p => p.look === "kid" && ctx.rob.debug.R.markable(p)); return !m; })()`));

    // 7 ── 🧺 Velvel washes the purse at a loss
    const hotW = await g(`ctx.rob.hot`), W1 = await coins();
    const said = await g(`(async () => { const rows = (await import("./js/features/underworld/mechanic.js")).ROWS; const row = rows.find(r => r.id === "robWash"); if (!row) return "no row"; const l = row.label(); const lines = []; await row.act({ say: async (w, t) => { lines.push(t); } }); return l + " | " + lines.join(" "); })()`);
    const W2 = await coins();
    t.check(`🧺 Velvel's row: "${said}"`, /Wash the hot money/.test(said));
    t.check(`…${hotW} hot → +${W2 - W1} clean (a loss), the purse empty`, W2 - W1 === await g(`ctx.rob.debug.R.washed(${hotW}, 0.6)`) && await g(`ctx.rob.hot`) === 0 && W2 - W1 < hotW);

    // 8 ── booked with hot money → seized
    await g(`${RB}.addHot(30)`);
    const Wb = await coins();
    await g(`(import("./js/core/ctx.js").then(m => m.emit("law:booked", { charges: ["PICKPOCKETING"], bail: 20 })), true)`);
    await t.frames(4);
    t.check("👮 booked → the hot money is evidence (seized)", await g(`ctx.rob.hot`) === 0 && (await ev()).some(e => /^rob:seized:.*"n":30/.test(e)));
    const claw = Wb - await coins();
    t.check(`⚖️ …and the court's clawback on top (ci/crimepay): ${claw} back from her wallet (restitution × 30, no big-job fine on a pickpocket)`, claw === Math.min(Wb, Math.round(30 * (await t.L(`import("./js/features/robbery/data.js").then(m => m.HOT.restitution)`)))));

    // 9 ── court knows the charges
    const court = await g(`import("./js/features/law/data.js").then(L => ["ROBBERY (CARTOON)", "THEFT FROM A TILL", "IMPERSONATING AN INSPECTOR", "PICKPOCKETING"].every(k => L.CHARGE_DIALOGUE.some(d => d.key === k) && L.CHARGE_COURT.some(d => d.key === k) && L.CHARGE_DEFENSE.some(d => d.key === k)))`);
    t.check("⚖️ court has lines for every new charge", court);
    t.check("🌍 react heard about it (a deed)", await g(`ctx.react.debug.S.deeds.some(d => /till|robbery|pickpocket/.test(d.k))`));

    // 10 ── Shabbos: shut
    await g(`(${RB}.RB.force.holy = true, true)`);
    t.check("🕯️ Shabbos: no robbery at all", await g(`!ctx.rob.live`));
    await g(`(${RB}.RB.force.holy = null, ${RB}.RB.force.roll = null, true)`);
    // the switch
    await g(`(${RB}.SWITCH.on = false, true)`);
    t.check("🔌 the switch off → nothing", await g(`!ctx.rob.live`));
    await g(`(${RB}.SWITCH.on = true, true)`);
  },
};
