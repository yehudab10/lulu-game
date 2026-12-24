// 🕴️ The Line Office, played (ci/feds): a sign, the gray car, two people on the sidewalk with a menu, the box on the highway (round it, or in it), the calm window, court.
// FEDS_PART=signs,tail,visit,box,caught plays one of them.
const PART = (process.env.FEDS_PART || "signs,tail,visit,box,caught,story,off").split(","), UPR = !!process.env.FEDS_UP;
module.exports = {
  name: "feds", viewport: UPR ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: UPR, query: "&enable=world,town,life,law,streets,atmos,foot,homes,phone,community,storefronts,places,pins,houseitems,purpose,fedprison,interiors,robbery,feds",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.feds.debug", O = D + ".office";
    const drive = async (s, dir = 1, v = 26, hour = process.env.FEDS_HOUR || "noon") => { await g(`(L3.startRun({ mode: "cruise", quick: true, s: ${s} }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000);
      await g(`(() => { ctx.atmos.debug.time("${hour}"); ctx.atmos.debug.weather("clear"); ctx.law.hold(999); ctx.traffic.config.enabled = false; ctx.traffic.clear(); const c = ctx.car, p = ctx.world.road.point(${s}, ${dir} * 1.75, {}); c.place(p.x, p.z, p.h + ${dir < 0 ? "Math.PI" : 0}); c.s = ${s}; c.d = ${dir * 1.75}; c.vx = Math.sin(c.h) * ${v}; c.vz = Math.cos(c.h) * ${v}; ctx.cam.snap(); return true; })()`); await t.frames(3); };
    // (a follower at the wheel: target d and speed, by the road ahead)
    await g(`(() => { window.__bot = null; import("./js/core/ctx.js").then(m => m.hook("controls", ctl => { const b = window.__bot; if (!b) return; const c = ctx.car, r = ctx.world.highway, D = b.dir || 1, h = r.at(c.s + D * Math.max(8, c.speed * 0.5), {}).h + (D < 0 ? Math.PI : 0), e = Math.atan2(Math.sin(h - c.h), Math.cos(h - c.h)), d = typeof b.d === "function" ? b.d() : b.d; ctl.steer = Math.max(-1, Math.min(1, -e * 2.6 + (d - c.d) * D * 0.1)); let v = b.v; if (b.polite) for (const o of ctx.traffic.cars) { const gp = (o.s - c.s) * D; if (gp > 0 && gp < 60 && Math.abs(o.d - c.d) < 2.4) v = Math.min(v, Math.max(0, o.speed + (gp - 13) * 0.6)); } ctl.throttle = c.speed < v ? 1 : 0; ctl.brake = c.speed > v + 0.8 ? 0.7 : 0; if (v < 0.5 && c.speed < 1) { ctl.brake = 0; ctl.hold = true; } if (b.v === 0 && c.speed < 1) { ctl.brake = 0.2; ctl.hold = true; } }, -99)); return true; })()`);
    const file = (stage, o = {}) => g(`(() => { ${D}.reset(); ctx.feds.fact("chase", "BANK HEIST", 3.5, { from: "NY", to: "NJ", loot: 2790 }); const S = ${D}.S; S.stage = ${stage}; S.next = S.t${stage === 4 || stage === 1 ? "" : " + 9999"}; Object.assign(S, ${JSON.stringify(o)}); ${D}.FORCE.holy = false; return true; })()`);
    const midwood = async () => { await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000); await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 60000); await g(`(ctx.town.active || ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, "Midwood", 60000);
      await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear"), ctx.law.hold(9999), ctx.G.tutorial = false, true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
    const ask = async () => { for (let i = 0; i < 40; i++) { if ((await opts()).length) return await opts(); if (!await g(`!!ctx.dialogOpen`)) { await t.frames(4); if (!await g(`!!ctx.dialogOpen`)) return []; } await t.tap(0); await t.frames(4); } return []; };
    const choose = async re => { const o = await opts(), i = o.findIndex(x => re.test(x)); if (i < 0) return false; await t.L(`([...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${i}].click(), true)`); await t.frames(4); return true; };
    const done = async () => { for (let i = 0; i < 30 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(4); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);

    if (PART.includes("signs")) {
      await file(1); await drive(12700, 1, 27); await g(`(window.__bot = { d: 1.75, v: 27 }, true)`);
      await t.until(`!!__lulu3d.ctx.feds.debug.office.D.sign`, "a gray car stands up the road", 20000); await t.until(`(() => { const o = __lulu3d.ctx.feds.debug.office.D.car; return Math.abs(o.s - __lulu3d.ctx.car.s) < 26; })()`, "she drives by it", 20000); await t.shot("sign-car");
      await t.until(`__lulu3d.ctx.feds.file.signs === 1`, "the first sign: the car", 20000); await g(`(${D}.S.next = ${D}.S.t, true)`); await t.until(`__lulu3d.ctx.feds.file.signs === 2`, "the second: Ima fed them", 20000);
      const m = await t.L(`import("./js/features/phone/inbox.js").then(m => m.shown().map(x => x.msg).filter(x => /kugel/.test(x)).length)`); t.check("Ima's message is in 💬 Messages", m === 1, String(m));
      await g(`(window.__bot = null, true)`);
    }
    if (PART.includes("tail")) {
      await file(2, { known: 1 }); await drive(13000, 1, 24); await g(`(window.__bot = { d: 1.75, v: 24 }, ${O}.G.wait = 0, true)`); await t.until(`!!__lulu3d.ctx.feds.debug.office.G.tail`, "the gray car behind her", 20000); await t.until(`(() => { const c = __lulu3d.ctx.feds.debug.office.G.tail; return !c || __lulu3d.ctx.car.s - c.s < 30; })()`, "it closes up", 40000); await t.frames(20);
      const a = await g(`(() => { const c = ${O}.G.tail; return c && { gap: ctx.car.s - c.s, v: c.speed, sig: c.obj.userData.fedsDress.visible, spot: !!ctx.feds.file.spot }; })()`); t.check("it follows at a polite distance, at the limit at most", !!a && a.gap > 16 && a.gap < 34 && a.v <= 29.01, JSON.stringify(a));
      await t.L(`import("./js/input.js").then(m => { window.__in = m.input; return true; })`); await t.hold(11, 1); await t.frames(6); await t.shot("tail"); await t.hold(11, 0);
      await g(`(window.__bot = { d: 1.75, v: 60 }, true)`); await t.until(`!__lulu3d.ctx.feds.debug.office.G.tail`, "floor it and it's gone", 60000); t.check("…they never go over the limit to keep up", await g(`ctx.car.speed`) > 29.5); await g(`(window.__bot = null, true)`);
    }
    if (PART.includes("visit")) {
      await midwood(); await file(2, { known: 1 }); await g(`(${O}.G.kerbT = 0, true)`); await t.until(`!!__lulu3d.ctx.feds.debug.office.G.kerb`, "their car at a kerb", 20000);
      await g(`(() => { const k = ${O}.G.kerb, F = ctx.foot.debug.F, l = 1; F.pos.x = k.x + Math.cos(k.h) * 3 * l - Math.sin(k.h) * 3; F.pos.z = k.z - Math.sin(k.h) * 3 * l - Math.cos(k.h) * 3; F.lulu.obj.rotation.y = Math.atan2(k.x - F.pos.x, k.z - F.pos.z); ctx.cam.snap(); return true; })()`); await t.frames(50); await t.shot("kerb");
      // they walk up to her, she tries everything
      await file(3, { known: 1 }); await g(`(ctx.houseitems.add("kugel", "test"), true)`); await t.until(`!!__lulu3d.ctx.feds.debug.office.A.two`, "they get out", 30000); await t.frames(90); await t.shot("walkup");
      await g(`(${O}.visit(false), true)`); await t.frames(20); await t.shot("talk"); let o = await ask(); await t.shot("menu"); t.check(`she is asked, five ways: ${o.join(" | ")}`, o.length === 5, JSON.stringify(o));
      await choose(/Dott/); o = await ask(); const f1 = await g(`ctx.feds.file`); t.check("a kugel for Dott: he says where, and there is a little less paper", f1.tip === 1 && f1.sure === 2.5 && !o.some(x => /Dott/.test(x)), JSON.stringify([f1.tip, f1.sure, o]));
      const c0 = await coins(); await choose(/Give it back/); await done(); await t.frames(6); const c1 = await coins(), f2 = await g(`ctx.feds.file`); t.check(`giving it back: ${c0} → ${c1}, the file is closed`, c1 < c0 && f2.stage === 0 && f2.last === "paid" && !f2.facts.length, JSON.stringify(f2));
      // walking off is allowed
      await g(`(${O}.A.two && 0, true)`); await file(3, { known: 1 }); await t.until(`!!__lulu3d.ctx.feds.debug.office.A.two && !__lulu3d.ctx.feds.debug.office.A.bye`, "they come again", 60000); await g(`(${O}.visit(false), true)`); await ask(); await choose(/arrest/); await done(); const f3 = await g(`ctx.feds.file`); t.check("\"Am I under arrest?\" No. They walk off and plan something", f3.stage === 4 && f3.next > f3.t + 100, JSON.stringify(f3));
      const bd = await t.L(`(() => { const e = document.createElement("div"); __lulu3d.ctx.feds.debug.board.render(e); return e.innerHTML; })()`); t.check("the board: a card for what crossed, and string", /NY → NJ/.test(bd) && /Bank heist/.test(bd) && /stroke="#C62828"/.test(bd), bd.slice(0, 80));
      await t.L(`(() => { const e = document.createElement("div"); e.id = "bdShot"; e.style.cssText = "position:fixed;left:50%;top:6px;width:340px;transform:translateX(-50%);background:#fff;color:#223;z-index:9999;padding:12px;border-radius:16px"; __lulu3d.ctx.feds.debug.board.render(e); document.body.appendChild(e); return true; })()`); await t.frames(3); await t.shot("board"); await t.L(`(document.getElementById("bdShot").remove(), true)`);
    }
    const enter = async (o = {}) => { await file(4, Object.assign({ known: 1 }, o)); await drive(12700, 1, 28); await g(`(window.__bot = { d: 1.75, v: 28, polite: true }, true)`); await t.until(`!!__lulu3d.ctx.feds.debug.office.B.on`, "three gray cars", 20000); };
    if (PART.includes("box")) {
      await enter(); await t.until(`(() => { const b = __lulu3d.ctx.feds.debug.office.B.on; return !b || b.front[0].s - __lulu3d.ctx.car.s < 26; })()`, "she comes up on them", 40000); await t.shot("box-ahead");
      // round them, over the far lanes, before the back door shuts
      await g(`(window.__bot = { d: -5.25, v: 40 }, true)`); await t.until(`!__lulu3d.ctx.feds.debug.office.B.on`, "past them", 40000); const r = await g(`({ f: ctx.feds.file, l: ${D}.LOG.filter(x => x.ev === "boxEnd").pop(), st: L3.state })`); t.check(`round the outside: she's out (${r.l && r.l.how}), they rest`, r.f.ops === 1 && r.f.stage === 2 && r.st === "playing", JSON.stringify(r)); await g(`(window.__bot = null, true)`);
    }
    if (PART.includes("caught")) {
      await enter(); await t.until(`!!(__lulu3d.ctx.feds.debug.office.B.on || {}).shut`, "the back door shuts behind her", 60000); await t.shot("box-shut");
      await t.until(`__lulu3d.state === "fedsCalm"`, "slowed down to nothing", 60000); await t.until(`!!__lulu3d.ctx.dialogOpen`, "a calm voice at the window", 20000); await t.frames(12); await t.shot("calm"); if (UPR) await t.frames(30); const o = await ask(); t.check(`the window asks: ${o.join(" | ")}`, o.length === 2, JSON.stringify(o)); await t.shot("calm-ask");
      await choose(/coming/); await done(); await t.until(`__lulu3d.state === "lawJail"`, "booked", 60000); const r = await g(`({ f: ctx.feds.file, ch: ${D}.LOG.filter(x => x.ev === "caught").pop().ch, fed: ctx.fedprison.federal(["FLIGHT ACROSS A STATE LINE"]) })`); t.check(`a federal sheet: ${r.ch.join(", ")}`, r.f.stage === 0 && r.f.last === "court" && r.ch[0] === "FLIGHT ACROSS A STATE LINE" && r.ch.includes("BANK HEIST") && r.fed.length === 1, JSON.stringify(r)); await t.frames(20); await t.shot("booked"); await g(`(window.__bot = null, true)`);
    }
    if (PART.includes("story")) {
      // nothing forced: a real chase over the line, then the director alone (its clock ×12 between the steps), her driving round the lap and round everything
      await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`); await drive(15180, 1, 34); await g(`(ctx.law.hold(0), ctx.law.startChase("BANK HEIST", { heat: 3, charges: ["BANK HEIST"] }), window.__bot = { d: 1.75, v: 38 }, true)`);
      await t.until(`__lulu3d.ctx.feds.file.stage === 1`, "over the line with a bank job behind her", 40000); await g(`(ctx.law.hold(9999), ${D}.FORCE.fast = 12, window.__st = [], window.__bot = { d: 1.75, v: 30, polite: true }, true)`);
      for (const [st, name] of [[2, "two signs, then the gray car"], [3, "they want a word"]]) await t.until(`__lulu3d.ctx.feds.file.stage === ${st}`, name, 90000);
      const e = await g(`${D}.LOG.map(x => x.ev + (x.how ? ":" + x.how : "")).join(" ")`); t.check("the story by itself: " + e, /fact cross:road/.test(e) && /sign:car/.test(e) && /sign:ima/.test(e) && /stage:tail/.test(e) && /stage:visit/.test(e), e); await g(`(${D}.FORCE.fast = 1, window.__bot = null, true)`);
    }
    if (PART.includes("off")) {
      const q = await g(`(() => { ${D}.reset(); ctx.feds.fact("chase", "X", 5, { from: "NY", to: "NJ" }); const S = ${D}.S, t0 = S.t; ${D}.FORCE.holy = true; for (let i = 0; i < 50; i++) ${O}.second(1); const a = S.t; ${D}.FORCE.holy = false; const k = ctx.G.mode; ctx.G.mode = "dina"; const on = ctx.feds.on; ctx.G.mode = k; return { a: a - t0, on }; })()`);
      t.check("Shabbos: nothing moves. Dina: nothing is there", q.a === 0 && q.on === false, JSON.stringify(q));
    }
    const er = await g(`${O}.D.err || ""`); t.check("the director had no error", !er, er);
  } };
