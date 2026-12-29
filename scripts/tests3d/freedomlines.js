// 🗝️ ci/freedom part 2, landing D — the small lines (golden rule 14): a person says it, and where it fits there's a way round.
//   row 24 the appeal: "try again in N days" → wait (first) · expedite (exactly the fee, filed) · the clerk's envelope
//          (reported → BRIBING A COURT OFFICIAL, the money gone / filed) · Shabbos: the line only
//   row 26 Feldman's: "wholesale is for shop owners" → Shmerel's resale certificate (exactly 30): spotted → banned a week /
//          not → his stock list · Shabbos: the line only
//   row 28 Courtroom 2B shut: the bailiff — a cookie (the gallery, no progress) or an ear to the door (he clears his throat)
//   row 29 a door with no inside: 🔔 KNOCK + its own reason · row 30 📱 Jobs: Dvorah at dispatch says it
//   row 31 the parking attendant clocks a car that isn't hers (a warrant, once a car) · the Fixer / free-drive lines
//   row 32 no 🔒 toast — the attendant's line · row 33 Ima's "four is ENOUGH" · row 34 a second lay-low (no second rest;
//          a cop may know her face) · the caps: Hillel, the sergeant, the crew boss, the cashier, Refael's kerb
const Q = "&enable=law,phone,react,perks,playershops,parking,places,underworld,heist,cameos,pets";
module.exports = {
  name: "freedomlines",
  viewport: { width: 844, height: 390 },
  query: Q,
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(d)}), true))`);
    const src = f => t.L(`fetch("./js/features/${f}").then(r => r.text())`);
    const warrant = re => g(`ctx.law.warrants.some(c => ${re}.test(c))`);
    await date("2026-11-24T11:00");
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    const c0 = await coins();

    // ── row 24: the appeal ──
    const HR = `import("./js/features/playershops/hearing.js")`;
    const P = `ctx.playershops.debug`;
    const lose = () => g(`(() => { const S = ${P}.S; S.met = S.met || {}; S.met.hearing = { lost: ${P}.today() }; return true; })()`);
    const hurry = k => t.L(`${HR}.then(async m => { const seen = []; const r = await m.hurry({ say: async l => seen.push(["say", l]), choose: async (q, o) => { seen.push(["choose", q, o]); return ${k}; }, clerk: async l => seen.push(["clerk", l]) }); return [r, seen]; })`);
    if (await g(`!!(ctx.playershops && ctx.playershops.debug && ctx.playershops.debug.HR)`)) {
      await lose();
      let [r, seen] = await hurry(0);
      t.check(`⚖️ the appeal: the clerk's "try again" with a way round (${(seen[0] && seen[0][2] || []).join(" · ")})`, r === "wait" && /wait/.test(seen[0][2][0]) && /sooner/.test(seen[0][2][1]) && /envelope/.test(seen[0][2][2]));
      t.check("…‹ I'll wait: nothing spent", await coins() === c0);
      [r] = await hurry(1);
      t.check("📨 expedite: exactly 60, back on the docket", r === "fee" && await coins() === c0 - 60 && await g(`!!${P}.S.met.hearing.filed`));
      await lose(); await t.L(`${HR}.then(m => (m.HF.force = true, true))`);
      [r] = await hurry(2);
      t.check("✉️ an envelope the clerk reports: BRIBING A COURT OFFICIAL, the 20 gone, not filed", r === "reported" && await warrant(`/BRIBING A COURT OFFICIAL/`) && await coins() === c0 - 80 && await g(`!${P}.S.met.hearing.filed`));
      await t.L(`${HR}.then(m => (m.HF.force = false, true))`);
      [r] = await hurry(2);
      t.check("✉️ an envelope that works: filed", r === "env" && await g(`!!${P}.S.met.hearing.filed`));
      await lose(); await date("2026-11-28T11:00");
      [r, seen] = await hurry(1);
      t.check("Shabbos: the clerk's line only", r === "wait" && seen.every(s => s[0] === "say"));
      await date("2026-11-24T11:00");
    } else t.check("player shops are on (row 24)", false);

    // ── row 26: Feldman's — Shmerel's resale certificate ──
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const click = k => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`);
    const until = async re => { for (let i = 0; i < 60; i++) { const o = await opts(); if (o.some(x => re.test(x))) return o; if (await g(`ctx.dialogOpen`) && !o.length) await t.tap(0); await t.frames(4); } return []; };
    const drainD = async () => { for (let i = 0; i < 40 && await g(`ctx.dialogOpen`); i++) { const o = await opts(); if (o.length) { await click(o.length - 1); } else await t.tap(0); await t.frames(4); } };
    const DP = `import("./js/features/playershops/depot.js")`;
    await g(`(${P}.S.met.depot = { certs: 0, ban: 0 }, true)`);
    const cD = await coins();
    await t.L(`${DP}.then(m => (m.RS.force = true, true))`);
    await g(`(${P}.depotTalk(), true)`);
    let o = await until(/shop license/);
    t.check(`📦 Feldman: "shop owners only" — and Shmerel's license (${o.join(" · ")})`, /Okay/.test(o[0] || "") && /shop license/.test(o[1] || "") && /30/.test(o[1] || ""));
    if (process.env.FREEDOM_PICS === "1") { const path = require("path"), DIR = path.join(__dirname, "..", "..", "3d", "docs", "qa"); for (const [w, h, side] of [[844, 390, "844x390"], [390, 844, "390x844"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(DIR, `freedom-lines-feldman-${side}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6); }
    await click(1); await drainD();
    t.check("🧾 spotted: exactly 30 gone, banned from the depot for a week", await coins() === cD - 30 && await g(`${P}.S.met.depot.ban > ${P}.today()`));
    await g(`(${P}.depotTalk(), true)`); await t.frames(10);
    const banned = await t.L(`(document.getElementById("dialog") || {}).textContent || ""`);
    t.check("…back at the counter: \"Not you.\"", /Not you/.test(banned)); await drainD();
    await g(`(${P}.S.met.depot.ban = 0, true)`); await t.L(`${DP}.then(m => (m.RS.force = false, true))`);
    await g(`(${P}.depotTalk(), true)`); await until(/shop license/); await click(1);
    o = await until(/That's all/);
    t.check("🧾 not spotted: his stock list opens (the depot's own prices)", o.some(x => /That's all/.test(x)));
    await drainD();

    // ── row 28: Courtroom 2B, shut ──
    const stubRt = pick => `(() => { const seen = []; const rt = { disposed: false, byId: {}, lulu: { obj: {} }, timers: [], choose: async (w, q, o) => { seen.push(["choose", w, q, o]); return ${pick}; }, say: async (w, l) => { seen.push(["say", w, l]); }, bubble: l => seen.push(["bubble", l]) }; window.__seen = seen; return rt; })()`;
    const lobby = pick => t.L(`import("./js/features/places/lobby.js").then(async m => { const rt = ${stubRt(pick)}; await m.lockedDoors(rt, { id: "shloime", title: "THE PEOPLE v. SHLOIME" }); rt.timers.forEach(x => x.fn()); await new Promise(r => setTimeout(r, 50)); return window.__seen; })`);
    let seen = await lobby(1);
    t.check(`🍪 2B shut: the BAILIFF says it, a cookie gets the gallery (${(seen[0] || [])[1]})`, seen[0][1] === "The Bailiff" && seen.some(s => s[0] === "bubble" && /gallery/.test(s[1])));
    seen = await lobby(2);
    t.check("👂 an ear to the door: something overheard, then the bailiff's throat", seen.some(s => s[0] === "bubble" && /through the door/.test(s[1])) && seen.some(s => s[0] === "say" && /seashell/.test(s[2])));

    // ── row 29: a door with no inside ──
    const foot = await src("foot/index.js");
    t.check("🔔 a door with no inside: KNOCK + a reason per door (no 🔒 CLOSED)", !/"🔒 CLOSED — back soon"/.test(foot) && /"🔔 KNOCK"/.test(foot) && await t.L(`import("./js/features/foot/index.js").then(m => m.DOOR_NO.length >= 5)`));
    // ── row 30 / 31 / 32 / 33: who says it ──
    t.check("📱 Jobs: Dvorah at dispatch says it", /Dvorah at dispatch/.test(await src("phone/apps.js")));
    t.check("🕴️ the Fixer says why, in his voice", /The Fixer doesn't pick up/.test(await src("underworld/fixer.js")));
    t.check("🅿️ no 🔒 toast for the challenge — the attendant's line", !/Unlock the Parking Challenge first/.test(await src("onegame/index.js")) && /at my booth/.test(await src("onegame/index.js")));
    t.check("🐾 Ima: four is ENOUGH", /Four is ENOUGH/.test(await src("pets/store/adopt.js")));
    const pb = await t.L(`import("./js/features/parking/index.js").then(m => { const F = __lulu3d.ctx.foot, d = Object.getOwnPropertyDescriptor(F, "borrowed"); Object.defineProperty(F, "borrowed", { get: () => "sedan", configurable: true }); const a = m.parkBlock(); const n1 = __lulu3d.ctx.law.warrants.length; m.parkBlock(); const n2 = __lulu3d.ctx.law.warrants.length; if (d) Object.defineProperty(F, "borrowed", d); return [a, n1, n2]; })`);
    t.check(`🚓 the attendant clocks a car that isn't hers (${pb[0].slice(0, 50)})`, /isn't YOUR car|That's not YOUR car/.test(pb[0]) && await warrant(`/ISN'T HERS/`) && pb[1] === pb[2]);

    // ── row 34: a second lay-low ──
    const lay = (pick, force) => t.L(`import("./js/features/perks/jfk.js").then(async m => { m.LAYLOW2.force = ${force}; const seen = []; const rt = { disposed: false, data: {}, def: {}, lulu: { obj: { position: {} } }, spot: () => ({ x: 0, z: 0 }), wait: async () => 0, choose: async (w, q, o) => { seen.push(["choose", q, o]); return ${pick}; }, say: async (w, l) => seen.push(["say", w, l]) }; const r = await m.layLow(rt, null); return [r, seen]; })`);
    await g(`(() => { const L = ctx.law, o = L.clearHeat; window.__ch = 0; L.clearHeat = function () { window.__ch++; return o.apply(this, arguments); }; return true; })()`);
    const ch = () => g(`window.__ch`);
    let [r1] = await lay(0, null);
    t.check("🎫 the first lay-low: the heat's off", r1 === true && await ch() === 1);
    let [r2, s2] = await lay(0, true);
    t.check(`🎫 again the same day: the agent warns (${(s2[0] && s2[0][1] || "").slice(0, 40)}) — and a cop at arrivals knows her face: the heat stays`, r2 === true && /PATTERN/.test(s2[0][1]) && await ch() === 1 && s2.some(s => s[0] === "say" && /AGAIN/.test(s[2])));
    let [r3] = await lay(0, false);
    t.check("🎫 a second trip nobody spots: the heat's off (no second rest)", r3 === true && await ch() === 2);

    // ── the caps speak ──
    // (Hillel's "one claim a day" wall is gone since ci/limits #12 — a second claim is filed and the fraud desk may flag it;
    //  Hillel still says it, in his own voice)
    t.check("💬 the caps are people: Hillel (the fraud desk), the sergeant, the crew boss, the cashier, Refael's kerb",
      /the fraud desk flagged it/.test(await src("cameos/crash.js")) && /The sergeant: /.test(await src("heist/party.js")) && /You had your part today/.test(await src("heist/crew.js")) && /The cashier/.test(await src("playershops/room.js")) && /No more trade-ins today/.test(await src("parking/refael.js")));
    t.check(`never a coin out (${await coins()} ≤ ${c0})`, await coins() <= c0);
  },
};
