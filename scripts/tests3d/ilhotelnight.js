// 🌙 A NIGHT AT THE KING DOVID (ci/polish-away, step 15): the lobby's hour is the street's hour; "Sleep till morning" and it IS morning (window + sky);
// she comes out in front of the portico, not inside its stone. First, on the street: ISRAEL'S TWO CLOCKS (jerusalem/clock.js) — the hours are the
// sky's, the calendar is real; and a town with no cars: no crosswalk button, no Midwood shifts in 📱 Jobs, Ruchie's number in Contacts. SHOT=1 → a picture to os.tmpdir().
const path = require("path"), os = require("os");
module.exports = {
  name: "ilhotelnight", viewport: { width: 390, height: 844 },
  query: "&enable=town,foot,abroad,jerusalem,ilhotel,hotel,interiors,atmos,alive,arrivals,useit,earn,community,phone,sem&abroad=il&town=jerusalem",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 60000)) return;
    // ── the two clocks: `real` = the clock in NEW YORK (Israel = + 7 h), `sky` = the hour on the street ──
    await g(`(ctx.atmos.debug.freeze(true), window.__wd = ctx.worldDate, ctx.il.IL.force = null, true)`); await t.L(`import("./js/features/sem/state.js").then(m => { window.__SM = m; return true; })`);
    const at = async (real, sky) => { await g(`(ctx.worldDate = () => new Date(${JSON.stringify(real)}), ctx.atmos.debug.time(${(((sky - 7.3) / 24) % 1 + 1) % 1}), true)`); await t.frames(3);
      return g(`(() => { const I = ctx.il, s = ctx.jerusalem.debug.shuk.SPOTS.shuk_rug; return { h: +I.ilHour().toFixed(1), real: I.realIlHour ? +I.realIlHour().toFixed(1) : null, day: I.ilDay(), shuk: I.shukState(), shabbos: I.shabbosIL(), thu: I.thursdayNight && I.thursdayNight(),
        sign: s.label(), curfew: ctx.sem.curfew(), cls: !!ctx.sem.classNow(), key: window.__SM.ilDayKey(), label: ctx.region.ilTime().label }; })()`); };
    const J = JSON.stringify;
    // Tuesday 2026-12-15, 8 pm in New York = Wednesday 3 am in Israel
    const noon = await at("2026-12-15T20:00:00", 12), night = await at("2026-12-15T20:00:00", 23.8), small = await at("2026-12-15T20:00:00", 3), morn = await at("2026-12-15T20:00:00", 10);
    t.check("🕐 a Tuesday evening in New York, noon in Jerusalem's sky: it's noon — the shuk is open", noon.h === 12 && noon.real === 3 && noon.shuk === "open" && !noon.curfew && noon.label.startsWith("12:0"), J(noon));
    t.check("…a class at ten in the morning", morn.cls && morn.shuk === "open", J(morn));
    t.check("…night in the sky: shut, the sign's hour is true, curfew before and after midnight", night.shuk === "closed" && small.shuk === "closed" && /opens 8 am/.test(night.sign) && night.curfew && small.curfew, J([night, small]));
    t.check("…and it was ONE real day all along (nothing once a day comes round again)", noon.key && new Set([noon, night, small, morn].map(x => x.key)).size === 1 && new Set([noon, night, small, morn].map(x => x.day)).size === 1, J([noon.key, night.key, small.key, morn.key]));
    const n0 = await g(`ctx.sem.debug.S.onTime | 0`), n1 = await t.L(`import("./js/features/sem/state.js").then(m => { m.curfewResult("onTime"); m.curfewResult("onTime"); return m.S.onTime | 0; })`);
    t.check("…home on time counts once a real day", n1 === n0 + 1, `${n0} → ${n1}`);
    // Friday: 1 am in New York = 8 am in Israel; 8:30 am = 3:30 pm (it shuts 2 h before candles); noon = 7 pm: Shabbos
    const crush = await at("2026-12-18T01:00:00", 11), fnight = await at("2026-12-18T01:00:00", 22), fend = await at("2026-12-18T08:30:00", 11), shab = await at("2026-12-18T12:00:00", 11), out = await at("2026-12-19T15:00:00", 11), sun = await at("2026-12-20T09:00:00", 11);
    t.check("Friday: the crush in the morning; dark → shut till 7 am", crush.shuk === "crush" && fnight.shuk === "closed" && /opens 7 am/.test(fnight.sign), J([crush, fnight]));
    t.check("…Shabbos is real: it shuts early for good, whatever the sky says", fend.shuk === "closed" && !fend.shabbos && /almost Shabbos/.test(fend.sign), J(fend));
    t.check("…then Shabbos under a morning sky; out on Saturday night, shut till Sunday; Sunday open", shab.shabbos && shab.shuk === "shabbos" && /SHABBAT SHALOM/.test(shab.sign) && !out.shabbos && out.shuk === "closed" && /opens Sunday/.test(out.sign) && sun.shuk === "open", J([shab, out, sun]));
    // Thursday night by the calendar (Thursday 6 am → Friday 6 am in Israel): 1 pm in New York = 8 pm there
    const th = await at("2026-12-17T13:00:00", 0.25), th2 = await at("2026-12-17T13:00:00", 1), we = await at("2026-12-16T13:00:00", 0.25);
    t.check("Thursday night's late curfew: a quarter past midnight is fine, one is not; a Wednesday's quarter past isn't", th.thu && !th.curfew && th2.curfew && !we.thu && we.curfew, J([th, th2, we]));
    // ── a walking town in Israel ──
    const x = await g(`(() => { const D = ctx.useit.debug.crosswalk; D.ensure(); return D.X.list.length; })()`);
    t.check("🚦 nobody drives here: no PUSH TO WALK button", x === 0, String(x));
    const jobs = await t.L(`import("./js/features/phone/apps.js").then(m => { const f = id => { const j = m.JOB_EXTRAS.find(j => j.id === id); return j ? j.html() : null; }; return { shifts: f("earn:shifts"), photos: f("earn:photos"), all: m.JOB_EXTRAS.map(j => { try { return j.html() || ""; } catch (e) { return "threw " + e; } }).join(" ") }; })`);
    t.check("📱 💼 Jobs in Israel: no Midwood shifts, no paper that isn't there", jobs.shifts === "" && jobs.photos === "" && !/undefined/.test(jobs.all), J([String(jobs.shifts).slice(0, 120), String(jobs.photos).slice(0, 120)]));
    await at("2026-12-15T20:00:00", 12);
    const ru = await t.L(`import("./js/features/community/calls.js").then(m => { const c = m.CONTACTS.find(c => c.id === "ruchie"); if (!c) return null; const S = __lulu3d.ctx.jlmdo.S, l = S.led; S.led = 0; const before = c.when(); S.led = 1; const el = document.createElement("div"); c.render(el); const b = el.querySelector("button"); if (b) b.click(); const r = { before, on: c.when(), text: el.textContent, ping: __lulu3d.ctx.pins.current, btn: !!b }; S.led = l; return r; })`);
    t.check("📞 Dodah Ruchie in Contacts once she has texted: what's open, and a 📍 to her door", !!ru && !ru.before && ru.on && /shuk's open/.test(ru.text) && ru.btn && ru.ping === "ilhotel:jerusalem:ruchie", J(ru));
    await g(`(ctx.pins.clear && ctx.pins.clear(), ctx.worldDate = window.__wd, ctx.il.IL.force = { day: 1 }, ctx.atmos.debug.freeze(false), true)`);
    await g(`(ctx.atmos.debug.time(${(22 - 7.3) / 24}), true)`); await t.frames(20);
    t.check("ten at night in the street, ten at night at the desk", await g(`Math.abs(ctx.ilhotel.debug.ST.ilHour() - 22) < 0.6 && ctx.ilhotel.debug.ST.isNight()`), await g(`ctx.ilhotel.debug.ST.ilHour()`));
    const P = `ctx.ilhotel.debug.place("jerusalem:kingdovid")`;
    await g(`(ctx.ilhotel.debug.ST.book(${P}, "room"), ctx.ilhotel.debug.enter(${P}), true)`); if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "ilLobby"`, "in the lobby", 60000)) return;
    await t.frames(20); await g(`(${R}.hots.find(h => h.id === "ilLift").action(${R}), true)`); if (!await t.until(`${R}.def.id === "ilRoom" && ${R}.ready`, "up to her room", 60000)) return; await t.frames(20);
    t.check("night in the window", await g(`${R}.data.view.phase === "night"`));
    await g(`(${R}.hots.find(h => h.id === "ilBed").action(${R}), true)`); await t.until(`${R}.data.morning === true`, "she sleeps", 20000); await t.frames(220);
    const m = await g(`({ phase: ${R}.data.view.phase, hour: ctx.ilhotel.debug.ST.ilHour(), night: ctx.atmos.night })`);
    t.check("morning in the window, and it stays morning; the sky's hour too", m.phase === "day" && m.hour > 7 && m.hour < 9, JSON.stringify(m));
    await g(`(${R}.hots.find(h => h.id === "ilRoomDoor").action(${R}), true)`); if (!await t.until(`${R}.def.id === "ilLobby" && ${R}.ready`, "down to the lobby", 60000)) return; await t.frames(20);
    await g(`(${R}.leave(), true)`); if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on the street", 30000)) return; await t.frames(60);
    const o = await g(`(() => { const P = ${P}, d = P.world, F = ctx.foot.debug.F.pos, c = ctx.camera.position, h = P.out.h, n = q => (q.x - d.x) * Math.sin(h) + (q.z - d.z) * Math.cos(h); return { her: +n(F).toFixed(1), lens: +n(c).toFixed(1), night: ctx.atmos.night }; })()`);
    if (process.env.SHOT) await t.page.screenshot({ type: "jpeg", quality: 75, path: path.join(os.tmpdir(), "ilhotelnight.jpg") });
    t.check("she stands in front of the portico, the lens out of the stone", o.her > 5.5 && o.lens > 1.7, JSON.stringify(o));
    t.check("daylight outside", o.night < 0.4, String(o.night));
  },
};
