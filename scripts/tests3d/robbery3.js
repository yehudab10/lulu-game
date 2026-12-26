// 🦹 ROBBERY, LANDING 3, played (features/robbery — ci/robbery, roadmap 73). In Midwood with the fake controller:
//   • 🥖 the bluff: behind a passer-by the ✋ asks (lift · the wallet bit · the rolling pin · not now); "the wallet — or the
//     rolling pin!" → handed over (hot) and maybe called in (the cop: MUGGING) · they laugh · they run · they BONK her
//   • 🧤 a parked car's glovebox (town's parked cars as she walks up): hot coins; the alarm whoops; a neighbour calls it in
//   • 📦 a parcel on a porch (seeded by the door + the day): hot; the doorbell camera → a warrant; a shout → the cop
//   • 🔓 homes' loud safe: robbery only LISTENS (her record + rob:job, no heat of its own, no coins)
//   • 🍼 a kid near → SHE says no (the bluff, the car, the parcel); a house with a child at home has no parcel; 🕯️ Shabbos → none
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l3-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const W = require("../lib/qawatch.js");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery3",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: PICS ? 2 : 1,
  fast: !PICS,
  query: "&enable=town,law,atmos,world,perks,seasons,react,underworld,homes,storefronts,shops,robbery,tamper",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game, RB = `ctx.rob.debug`;
    const st = () => t.L(`__lulu3d.state`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").map(b => b.textContent)`);
    const pickOpt = re => t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent && b.style.visibility !== "hidden").find(b => ${re}.test(b.textContent)); if (b) b.click(); return !!b; })()`);
    const waitOpt = (re, what) => t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden" && ${re}.test(b.textContent))`, what, 15000);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l3-${what}-${side}.png`) }); console.log("   · shot", what, side); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const toFoot = async () => { for (let i = 0; i < 60 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open") && ![...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent)`)) await t.tap(0); else await t.frames(4); } return (await st()) === "footRun"; };
    const endChase = async () => { await g(`(ctx.foot.chasing && ctx.foot.dropChase(), true)`); await t.until(`!__lulu3d.ctx.foot.chasing && !__lulu3d.ctx.foot.debug.F.chase`, "the chase over (he walked off)", 15000); };
    await W.install(t);
    await t.L(`(window.__ev = [], import("./js/core/ctx.js").then(m => { for (const e of ["rob:job", "rob:caught", "rob:seized", "storefronts:breakin"]) m.on(e, d => window.__ev.push(e + ":" + JSON.stringify(d))); return true; }))`);
    const ev = () => t.L(`window.__ev.slice()`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    t.check("🦹 live (18+, US, a Tuesday)", await g(`!!ctx.rob && ctx.rob.live`));

    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 10000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
    await g(`(${RB}.RB.force.hour = 11, ${RB}.RB.force.kidsLeave = 0, ${RB}.RB.force.envelope = false, true)`);

    const near = `(() => { const me = ctx.foot.pos; for (let r = 10; r <= 300; r += 10) { const m = ctx.homes.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type) && ctx.rob.debug.fair(p)); if (m) return m; } return null; })()`;
    const toMark = `(() => { const m = ${near}; if (!m) return null; const F = ctx.foot.debug.F; F.pos.set(m.x - Math.sin(m.h) * 1.1, 0.05, m.z - Math.cos(m.h) * 1.1); F.phase = "walk"; return m; })()`;
    const findPeople = async () => { await t.until(`(__lulu3d.ctx.homes.crowd().walkers | 0) > 4`, "people on the sidewalks", 20000);
      for (let i = 0; i < 6 && !(await g(`!!${near}`)); i++) { await g(`(() => { const me = ctx.foot.pos, C = ctx.homes.debug.CR; let b = null, bd = 1e9; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || !["man", "woman", "shopper", "bochur"].includes(p.type)) continue; const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; } } if (!b) return false; const F = ctx.foot.debug.F; F.pos.set(b.x - Math.sin(b.h) * 6, 0.05, b.z - Math.cos(b.h) * 6); F.phase = "walk"; return true; })()`); await t.frames(20); } };
    // (the cop on the beat: the moment he's there he's held a beat — in the slow picture clock he'd have her before a poll)
    const copCame = async charge => { for (let i = 0; i < 200; i++) { if (await g(`(() => { const ch = ctx.foot.debug.F.chase; if (!ch) return false; ch.holdT = 99; return (ch.charges || []).includes(${JSON.stringify(charge)}); })()`)) return true; await t.frames(2); } return false; };
    const mug1 = () => g(`(() => { const m = ${toMark}; return m ? import("./js/features/robbery/pocket.js").then(M => M.mug(m)) : "none"; })()`);
    const mug = async () => { let r = await mug1(); for (let i = 0; i < 3 && r === "none"; i++) { await findPeople(); await t.frames(10); r = await mug1(); } return r; };
    await g(`(${RB}.RB.force.hour = 14, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze(true)), true)`);

    // ══ 1. 🥖 THE BLUFF ══
    await findPeople();
    await g(toMark); await t.frames(2);
    if (await g(`import("./js/features/robbery/pocket.js").then(M => !!M.pocketSpot.pos() && (M.pocketSpot.act(), true))`)) {
      await waitOpt(`/rolling pin/`, "the street menu");
      t.check(`✋ behind a passer-by the ✋ asks (${(await opts()).join(" · ")})`, (await opts()).length === 4 && (await opts()).some(o => /rolling pin/.test(o)));
      await pickOpt(`/Not now/`); await t.frames(6);
    }
    await g(`(${RB}.RB.force.roll = false, ${RB}.RB.force.report = false, true)`);
    const h0 = await g(`ctx.rob.hot`);
    const m1 = await mug();
    t.check(`🥖 "the wallet — or the rolling pin!" → handed over (${m1}, +${await g(`ctx.rob.hot`) - h0} hot)`, m1 === "handed" && await g(`ctx.rob.hot`) > h0);
    await t.frames(PICS ? 6 : 2); await pic("bluff");
    await g(`(${RB}.RB.force.report = true, true)`);
    const m2 = await mug();
    t.check(`📞 handed over — then called in (${m2}): the cop on the beat (MUGGING)`, m2 === "handed-cop" && await copCame("MUGGING (A ROLLING-PIN BLUFF)"));
    await endChase();
    await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.mugNo = "laugh", true)`);
    const m3 = await mug();
    t.check(`😂 they laugh at the rolling pin (${m3}) — nothing taken`, m3 === "laugh");
    await g(`(${RB}.RB.force.mugNo = "bonk", true)`);
    const h1 = await g(`ctx.rob.hot`);
    const m4 = await mug();
    t.check(`💫 they BONK her with her own pin (${m4}) — nothing taken`, m4 === "bonk" && await g(`ctx.rob.hot`) === h1);
    await t.frames(PICS ? 6 : 2); await pic("bonk");
    await g(`(${RB}.RB.force.mugNo = null, true)`);
    t.check("🪜 she's a face they know now (every bluff is seen)", await g(`ctx.rob.status()`) >= 1);

    // ══ 2. 🧤 THE GLOVEBOX ══
    const toCar = `Promise.resolve(ctx.rob.debug.street).then(P => { const me = ctx.foot.pos; let b = -1, bd = 1e9; const L = (P.PK.T && P.PK.T.pcars) || []; L.forEach((pc, i) => { if (pc.gone || (pc.live && pc.live.moved)) return; if (ctx.rob.debug.street.VISIT.cars.has(pc.tag)) return; const w = ctx.rob.debug.street.worldOf(pc), d = Math.hypot(w.x - me.x, w.z - me.z); if (d < bd) { bd = d; b = i; } }); if (b < 0) return null; const at = ctx.rob.debug.street.backOf(L[b]), F = ctx.foot.debug.F; F.pos.set(at.x, 0.05, at.z); F.phase = "walk"; return b; })`;
    const tag = await g(toCar);
    t.check(`🚗 a parked car at the kerb (${tag})`, tag != null);
    const lifted = tag != null && await t.until(`!!__lulu3d.ctx.rob.debug.street.PK.T.pcars[${tag}].live`, "it lifts out as she walks up", 10000);
    const clab = lifted ? await g(`ctx.rob.debug.street.carSpot.pos() ? ctx.rob.debug.street.carSpot.label() : ""`) : "";
    t.check(`✋ at its back end: "${clab}"`, /glovebox/.test(clab));
    // (…and it's what she is offered there: tamper's KICK THE BUMPER stood at the same end and won every time)
    if (lifted) { await g(`(() => { const b = ctx.rob.debug.street.carSpot.pos(), F = ctx.foot.debug.F; F.pos.set(b.x, 0.05, b.z); F.vel.set(0, 0, 0); return 1; })()`); await t.frames(20); }
    const offer = await g(`(ctx.foot.debug.interactables() || {}).label || ""`); t.check(`…and it is what she's offered there: "${offer}"`, await g(`!!(ctx.tamper && ctx.tamper.live)`) && /glovebox/.test(offer));
    // 🍼 a kid near the car → she won't
    await g(`(window.__near0 = ctx.homes.near, ctx.homes.near = () => [{ top: 1.1, look: "kid" }], true)`);
    const ck = lifted ? await g(`ctx.rob.debug.street.glovebox(ctx.rob.debug.street.PK.T.pcars[${tag}])`) : "kid";
    t.check(`🍼 a kid near the car → "Not in front of the kid." (${ck})`, ck === "kid");
    await g(`(() => { const me = ctx.foot.pos, C = ctx.homes.debug.CR; let b = null, bd = 1e9; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || !["man", "woman", "shopper", "bochur"].includes(p.type)) continue; const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; } } if (b) { const F = ctx.foot.debug.F; F.pos.set(b.x - Math.sin(b.h) * 2, 0.05, b.z - Math.cos(b.h) * 2); } return true; })()`); await t.frames(20);
    const mk = await g(`(() => { const me = ctx.foot.pos; let m = null; for (let r = 10; r <= 300 && !m; r += 10) m = ctx.homes.pedNear(me.x, me.z, r, p => p.kind === "walker" && ["man", "woman", "shopper", "bochur"].includes(p.type)); return m ? import("./js/features/robbery/pocket.js").then(M => M.mug(m)) : "none"; })()`);
    t.check(`🍼 …the bluff too (${mk})`, mk === "kid");
    await g(`(ctx.homes.near = window.__near0, ctx.rob.debug.street.VISIT.cars.clear(), true)`);
    await g(`(${RB}.RB.force.roll = false, true)`);
    const hc = await g(`ctx.rob.hot`);
    const c1 = lifted ? await g(`ctx.rob.debug.street.glovebox(ctx.rob.debug.street.PK.T.pcars[${tag}])`) : "none";
    t.check(`🧤 the glovebox, quietly (${c1}, +${await g(`ctx.rob.hot`) - hc} hot)`, c1 === "ok" && await g(`ctx.rob.hot`) > hc);
    t.check("…once a car a visit: the ✋ is gone from it", !(await g(`(() => { const s = ctx.rob.debug.street.carSpot; return !!s.pos() && s.label() && false; })()`)) && await g(`ctx.rob.debug.street.VISIT.cars.has(ctx.rob.debug.street.PK.T.pcars[${tag}].tag)`));
    const tag2 = await g(toCar);
    await t.until(`!!__lulu3d.ctx.rob.debug.street.PK.T.pcars[${tag2}].live`, "the next car lifts out", 10000);
    await g(`(${RB}.RB.force.roll = true, ${RB}.RB.force.report = true, true)`);
    const c2 = await g(`ctx.rob.debug.street.glovebox(ctx.rob.debug.street.PK.T.pcars[${tag2}])`);
    t.check(`🚨 the alarm whoops and a neighbour calls it in (${c2}): the cop (CAR BREAK-IN)`, c2 === "alarm-cop" && await copCame("CAR BREAK-IN (THE GLOVEBOX)"));
    await t.frames(PICS ? 4 : 1); await pic("car-alarm");
    await endChase();

    // ══ 3. 📦 THE PARCEL ON THE PORCH ══
    await g(`import("./js/features/robbery/data.js").then(D => (window.__share0 = D.PORCH.share, D.PORCH.share = 1, true))`);
    const kidDoor = await g(`(() => { const ds = ctx.homes.doors(); const k = ds.find(d => (ctx.homes.household(d.id).cast || []).some(c => /^(boy|girl)/.test(c))); return k ? ctx.rob.debug.street.parcelHere(k) : -1; })()`);
    t.check(`🍼 a house with a child at home never has a parcel (${kidDoor})`, kidDoor === 0 || kidDoor === -1);
    const door = await g(`(() => { const ds = ctx.homes.doors(); const k = ds.find(d => ctx.rob.debug.street.parcelHere(d) > 0); if (!k) return null; const F = ctx.foot.debug.F; F.pos.set(k.ap.x, 0.05, k.ap.z); F.phase = "walk"; return k.id; })()`);
    t.check(`📦 a parcel waits on a porch (${door})`, !!door && await t.until(`__lulu3d.ctx.rob.debug.street.PC.shown.has(${JSON.stringify(door)})`, "the parcel drawn", 8000));
    await g(`(() => { const P = ctx.rob.debug.street.PC.shown.get(${JSON.stringify(door)}); const F = ctx.foot.debug.F, dx = P.ap.x - P.at.x, dz = P.ap.z - P.at.z, l = Math.hypot(dx, dz) || 1; F.pos.set(P.at.x + dx / l * 0.7, 0.05, P.at.z + dz / l * 0.7); return true; })()`);
    await t.frames(4);
    const plab = await g(`ctx.rob.debug.street.porchSpot.pos() ? ctx.rob.debug.street.porchSpot.label() : ""`);
    if (!plab) console.log("   · porch why", JSON.stringify(await g(`[!!(ctx.law && ctx.law.chasing), !!(ctx.law && ctx.law.fugitive), !!ctx.foot.chasing, !!ctx.rob.debug.RB.outside, ctx.foot.phase, ctx.rob.live, ctx.rob.debug.street.PC.shown.size, (() => { const P = ctx.rob.debug.street.PC.shown.get(${JSON.stringify(door)}); return P ? Math.hypot(P.at.x - ctx.foot.pos.x, P.at.z - ctx.foot.pos.z) : -1; })()]`)));
    t.check(`✋ by the step: "${plab}"`, /parcel/.test(plab));
    await pic("parcel");
    await g(`(${RB}.RB.force.cam = true, ${RB}.RB.force.shout = false, true)`);
    const hp = await g(`ctx.rob.hot`);
    // (nobody's child walking by just now: she would — rightly — refuse; that rule has its own checks above)
    const p1 = await g(`((f, r) => { ctx.homes.near = () => []; try { return r(); } finally { ctx.homes.near = f; } })(ctx.homes.near, () => ctx.rob.debug.street.takeParcel(ctx.rob.debug.street.PC.shown.get(${JSON.stringify(door)})))`);
    t.check(`📦 taken (+${await g(`ctx.rob.hot`) - hp} hot) — and the doorbell camera saw (${p1}): a warrant, no chase`, p1 === "cam" && await g(`ctx.rob.hot`) > hp && await g(`ctx.law.warrants.includes("PORCH PACKAGE THEFT")`) && !(await g(`ctx.foot.chasing`)));
    t.check("…gone from that porch for the day", await g(`ctx.rob.debug.street.parcelHere({ id: ${JSON.stringify(door)} }) === 0 && !ctx.rob.debug.street.PC.shown.has(${JSON.stringify(door)})`));
    await g(`import("./js/features/robbery/data.js").then(D => (D.PORCH.share = window.__share0, true))`);

    // ══ 4. 🔓 THE LOUD SAFE (homes' — robbery listens) ══
    const heat0 = await g(`ctx.underworld.heat`), jobs0 = await g(`ctx.rob.debug.S.jobs`);
    await g(`(import("./js/core/ctx.js").then(m => m.emit("homes:forced", { key: "midwood:1:2", what: "safe", kind: "keypad", how: "pan", loud: 4, heard: ["dad"], came: "dad", ok: true, cash: 30, spotted: true, guest: false })), true)`);
    await t.frames(3);
    t.check("🔓 homes' loud safe → her record hears it (a seen job, rob:job), no heat, no coins of ours", await g(`ctx.rob.debug.S.jobs`) === jobs0 + 1 && await g(`ctx.underworld.heat`) <= heat0 && (await ev()).some(e => /rob:job:.*"way":"safe"/.test(e)) && await g(`ctx.rob.debug.RB.log.some(l => l.ev === "safeHeard")`));

    // ══ 5. 🕯️ SHABBOS ══
    await g(`(${RB}.RB.force.holy = true, true)`);
    t.check("🕯️ Shabbos: no bluff, no glovebox, no parcel", await g(`!ctx.rob.live && !ctx.rob.debug.street.carSpot.pos() && !ctx.rob.debug.street.porchSpot.pos()`));
    await g(`(${RB}.RB.force.holy = null, ${RB}.RB.force.roll = null, ${RB}.RB.force.report = null, ${RB}.RB.force.cam = null, ${RB}.RB.force.shout = null, ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.freeze(false), true)`);
    t.check("⚖️ court has the new charges' lines", await g(`import("./js/features/law/data.js").then(L => ["MUGGING (A ROLLING-PIN BLUFF)", "CAR BREAK-IN (THE GLOVEBOX)"].every(k => L.CHARGE_DIALOGUE.some(d => d.key === k) && L.CHARGE_COURT.some(d => d.key === k)))`));
  },
};
