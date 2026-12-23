// 🕖 Ima's house keeps the hours (features/decor/hours.js): who's home, what's on the table, by the game's clock + the calendar.
//   • each part of the day: the right people, in the right places, nobody inside anybody; the TV only in the afternoon
//   • school days, Friday, Saturday; Shabbos: no TV, no school, no dinner bell
//   • 🍲 dinner: ✋ sit down → three people talk (about what she did, when she did something), she's back on her feet and free after;
//     a heart comes back once a real day; no coins
//   • late: Dina isn't on the porch, Ima wakes up when she walks in
//   • ?test without househours=1 = the afternoon (the older tests' house)
module.exports = {
  name: "homehours",
  query: "&househours=1&enable=homes,town,atmos,foot,interiors,storefronts,seasons,shops,memory,decor,day,world,usables",
  save2d: { totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { worldHome: { starts: 3 } } },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/decor/hours.js"), import("./js/features/decor/index.js"), import("./js/features/world/home.js")]).then(([h, d, w]) => { window.__h = h; window.__d = d; window.__home = w.home; return 1; })`);
    const at = (h, wd, d = {}) => t.L(`(() => { const C = __lulu3d.ctx, dn = C.daytime.hourNow, sd = C.seasons.day; C.daytime.hourNow = () => ${h}; C.seasons.day = () => (${JSON.stringify(Object.assign({ wd }, d))}); try { return __h.partNow().id; } finally { C.daytime.hourNow = dn; C.seasons.day = sd; } })()`);
    const T = [[7, 2, {}, "morning"], [11, 2, {}, "school"], [11, 0, {}, "school"], [16, 2, {}, "afternoon"], [13, 5, {}, "afternoon"], [19, 2, {}, "dinner"], [21, 2, {}, "evening"], [23, 2, {}, "late"], [2, 2, {}, "late"], [11, 6, { shabbos: true }, "rest"], [19, 5, { shabbos: true }, "rest"], [7, 3, { yomtov: true }, "rest"]];
    const bad = []; for (const [h, wd, d, want] of T) { const got = await at(h, wd, d); if (got !== want) bad.push(`${h}h day ${wd}: ${got}, not ${want}`); }
    t.check("the parts of the day: school days, Friday, Shabbos, Yom Tov", bad.length === 0, bad.join(" · "));

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "at home", 60000)) return;
    const setHour = h => g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), 1)`);
    const enter = async h => { await setHour(h); await t.frames(3);
      await g(`(() => { const D = __home.house, a = 0.6, c = Math.cos(D.rotation.y), s = Math.sin(D.rotation.y), p = ctx.foot.pos; p.set(D.position.x + a * c + 7.1 * s, 0.05, D.position.z - a * s + 7.1 * c); ctx.foot.obj.position.copy(p); return 1; })()`);
      await t.frames(2); await t.L(`__d.enter()`); return t.until(`__lulu3d.state === "interior" && window.__interiors.room.def.id === "luluHome"`, `inside at ${h}`, 30000); };
    const leave = async () => { await t.L(`(window.__interiors.room.leave(), 1)`); await t.until(`__lulu3d.state === "footRun"`, "back out", 30000); await t.frames(3); };
    const look = () => t.L(`(() => { const R = window.__interiors.room, P = R.people.filter(p => ["ima", "abba", "dina"].includes(p.id)), tv = (R.data.usables || []).find(u => u.id === "tv"); let near = 9; for (const a of P) for (const b of P) if (a !== b) near = Math.min(near, a.p.obj.position.distanceTo(b.p.obj.position)); return { who: P.map(p => p.id + (p.pose.sit ? " sits" : "") + (p.pose.sleep ? " asleep" : "")).join(", "), near: +near.toFixed(2), tv: tv ? tv.state : -1, dinner: R.hots.some(h => h.id === "dinner"), part: R.data.V.part }; })()`);
    const WANT = { 7: ["morning", "ima, dina sits, abba sits", 0, false], 11: ["school", "ima", 0, false], 16: ["afternoon", "ima, dina sits", 1, false], 21: ["evening", "ima sits, abba sits asleep", 0, false] };
    for (const h of [7, 11, 16, 21]) {
      if (!await enter(h)) continue; await t.frames(6);
      const r = await look(), w = WANT[h];
      t.check(`${h}:00 — ${w[1]}; the TV's ${w[2] ? "on" : "off"}`, r.part === w[0] && r.who === w[1] && r.tv === w[2] && r.dinner === w[3] && r.near > 0.7, JSON.stringify(r));
      await leave();
    }
    // 🍲
    await t.L(`(__lulu3d.ctx.blocktalk.debug.clear(), __lulu3d.ctx.blocktalk.about("foiled"), __lulu3d.ctx.G.hearts = 1, 1)`);
    if (await enter(19)) {
      const r = await look(), c0 = await g(`ctx.G.coins + "/" + L3.wallet.coins`);
      t.check("seven o'clock: all three at the table, a chair for her", r.who === "ima sits, dina sits, abba sits" && r.dinner && r.near > 0.7, JSON.stringify(r));
      await t.L(`(window.__said = [], window.__done = false, (() => { const R = window.__interiors.room, s0 = R.say.bind(R); R.say = (who, line, o) => { __said.push(who + ": " + line); __pose = R.luluPose && R.luluPose.sit; window.__sat = window.__sat || !!__pose; return Promise.resolve(0); }; const h = R.hots.find(x => x.id === "dinner"); R.lulu.obj.position.set(h.x, 0, h.z + 0.3); Promise.resolve(h.action(R, h)).then(() => { __done = true; }); })(), 1)`);
      await t.until(`window.__done`, "dinner's over", 20000);
      const D = await t.L(`({ said: __said, sat: !!window.__sat, up: !window.__interiors.room.luluPose, busy: !!window.__interiors.room.busy, cam: !!window.__interiors.room.camFn, hearts: __lulu3d.ctx.G.hearts })`);
      t.check("she sat; Ima, Abba and Dina each said something about the robber; she's up and free again", D.sat && D.up && !D.busy && !D.cam && ["Ima", "Abba", "Dina"].every(n => D.said.some(s => s.startsWith(n))) && D.said.length === 4, JSON.stringify(D).slice(0, 400));
      t.check("one heart back, no coins", D.hearts === 2 && c0 === await g(`ctx.G.coins + "/" + L3.wallet.coins`), `${D.hearts}`);
      await t.L(`(window.__done = false, __said.length = 0, (() => { const R = window.__interiors.room, h = R.hots.find(x => x.id === "dinner"); Promise.resolve(h.action(R, h)).then(() => { __done = true; }); })(), 1)`);
      await t.until(`window.__done`, "seconds", 20000);
      t.check("seconds: one line, no second heart", await t.L(`__said.length === 1 && __lulu3d.ctx.G.hearts === 2`));
      await leave();
    }
    // the middle of the night
    if (await enter(1)) {
      const a = await t.L(`window.__interiors.room.byId.ima.pose.sleep`); await t.frames(50); const b = await t.L(`window.__interiors.room.byId.ima.pose.sleep`), r = await look();
      t.check("one in the morning: only Ima, asleep at the table — and awake once she's in", a === true && b === false && r.who === "ima sits", `${a} → ${b} · ${r.who}`);
      await leave(); await t.frames(5);
      t.check("…and Dina isn't sitting out on the porch", await g(`!__home.people.dina.obj.visible`));
      await setHour(16); await t.frames(5);
      t.check("in the afternoon she is", await g(`__home.people.dina.obj.visible`));
    }
  },
};
