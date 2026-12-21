// 💸 THE HIGH LIFE, landing 2 (features/highlife › suite.js — ci/highlife, roadmap 77 C): the TKA's top suite as a HOME.
//   • 📞 Mr. Zeitlin keeps a standing booking: every played night one suite night on THE BILLS, a comp waiting at the desk
//     (ctx.hotel's comps, `from: "standing"`) — never two at once
//   • the week's statement carries the nights; paid
//   • two weeks behind → the hotel drops it (the comp taken back: hotel's uncomp), the manager's letter, and the next time
//     she walks into the lobby Mr. Plotkin is at the door to say it — pictures sideways 844×390 + upright 390×844
//   • let it go by hand: no more nights billed
const W = require("../lib/qawatch.js");
module.exports = {
  name: "highlifesuite",
  viewport: { width: 844, height: 390 },
  query: "&enable=airport,foot,atmos,interiors,phone,community,power,highlife",
  save2d: { totalCoins: 100000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, H = `ctx.highlife`, HD = `ctx.highlife.debug`, SU = `ctx.highlife.suite`;
    const letters = re => g(`${HD}.LOG.filter(e => e.ev === "letter" && ${re}.test(e.msg)).length`);
    const standing = () => g(`ctx.hotel.comps().filter(c => c.from === "standing").length`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await W.install(t);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(${HD}.reset(), ${HD}.FORCE.holy = false, true)`);
    t.check("the suite row is Zeitlin's (the high life on, the hotel open)", await g(`${H}.on && ctx.hotel.open`));
    const line = await g(`${SU}.keep()`);
    t.check(`kept: "${line.slice(0, 50)}…" — her suite waits at the desk`, /yours every night/.test(line) && (await standing()) === 1);
    await g(`${HD}.days(2)`);
    t.check("two played nights on the bill, still ONE comp waiting", await g(`${SU}.pending() === 2`) && (await standing()) === 1);
    const st = await g(`${HD}.bill()`);
    t.check(`the statement carries the nights (${JSON.stringify(st.lines)})`, st.lines.some(l => /TKA suite · 2 nights/.test(l[0]) && l[1] === 1200) && await g(`${H}.owing === 0`));
    await g(`(${HD}.coins(0), ${HD}.days(1), ${HD}.bill(), ${HD}.bill(), true)`);
    t.check("two weeks unpaid: the hotel drops the booking", await g(`!${SU}.kept() && ${SU}.state.dropped`) && (await standing()) === 0 && (await letters(`/dropped your standing booking/`)) === 1);

    // ── she walks into the lobby: Mr. Plotkin at the door ──
    await W.pause(t, false);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`__lulu3d.ctx.hotel.ready`, "the hotel stands", 90000)) return;
    await g(`ctx.hotel.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "in the lobby", 60000)) return;
    t.check("Mr. Plotkin is at the door", await t.until(`!!(__interiors.room.byId.hlPlotkin)`, "Plotkin", 8000));
    await t.frames(30);
    const said = await g(`${SU}.SX.said || ""`);
    t.check(`…and says it to her face ("${said.slice(0, 60)}…")`, /suite|Plotkin/.test(said));
    await t.shot("plotkin-sideways");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(20); await t.shot("plotkin-upright");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    t.check("…once: he's told her", await g(`${SU}.state.told === true`));
    // let it go by hand
    await g(`(${HD}.coins(50000), ${SU}.keep(), ${HD}.days(1), ${SU}.letGo(), ${HD}.days(2), true)`);
    t.check("let go by hand: no more nights, no comp waiting", await g(`${SU}.pending() === 1 && !${SU}.kept()`) && (await standing()) === 0);
  },
};
