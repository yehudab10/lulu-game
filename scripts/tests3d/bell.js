// 🔔 THE BELL AT THE "2ND FLOOR" DOORS (features/storefronts/bell.js, ci/polish-home): the accountants · lawyers and the dentists upstairs.
//   • Midwood + Lakewood: every such door has somebody; doors side by side are different people; the same one every time
//   • ✋: the bell, a line from the window, hers after it; the next ring the next line; walking off cuts it short
//   • after hours the machine or whoever is still there; wanted: something else again; Shabbos: she doesn't ring
//   • never a coin; every word in American English, short enough to read in a bubble
module.exports = {
  name: "bell",
  query: "&enable=homes,town,atmos,foot,interiors,storefronts,shops,corporate",
  save2d: { totalCoins: 77, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/storefronts/hours.js"), import("./js/features/storefronts/bell.js"), import("./js/core/save.js")]).then(([h, b, s]) => { window.__h = h; window.__b = b; window.__w = s.wallet; window.__said = []; return true; })`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true), window.__hr = h => (ctx.atmos.debug.time(ctx.daytime.clockFor(h)), 1), 1)`);
    const words = await t.L(`(() => { const T = window.__b.TENANTS, all = [T.office, T.dentist].flat(2).flat().filter(Boolean).concat(T.late.office, T.late.dentist, T.wanted.office, T.wanted.dentist, T.holy); return { n: all.length, uniq: new Set(all).size, long: all.filter(s => s.length > 96), tenants: [T.office.length, T.dentist.length], brit: all.filter(s => /colour|favour|neighbour|centre|pavement|cheque|realis|organis/i.test(s)) }; })()`);
    t.check(`${words.n} lines, none twice, none too long for a bubble, American`, words.uniq === words.n && !words.long.length && !words.brit.length && words.tenants[0] >= 12 && words.tenants[1] >= 8, JSON.stringify(words));
    for (const town of ["midwood", "lakewood"]) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(__hr(11), ctx.town.load("${town}"), 1)`); await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town} models`, 90000);
      await g(`(ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length`, `in ${town}`, 60000)) continue;
      await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000);
      const D = await g(`(() => { const S = ctx.storefronts, L = S.fronts().filter(f => ["office", "dentist"].includes(S.stateOf(f))); window.__D = L; const T = L.map(f => S.debug.tenantOf(f)); return { n: L.length, all: T.every(Boolean), next: T.some((x, i) => i && x === T[i - 1]), same: L.every((f, i) => S.debug.tenantOf(f) === T[i]) }; })()`);
      t.check(`${town}: ${D.n} doors with a second floor, somebody behind each, neighbors differ`, D.n >= 1 && D.all && !D.next && D.same, JSON.stringify(D));
      if (town !== "midwood") continue;
      await g(`(() => { const o = ctx.foot.say; ctx.foot.say = (at, text, ...a) => { window.__said.push({ text, up: !at.isObject3D }); return o(at, text, ...a); }; ctx.law && ctx.law.hold && ctx.law.hold(99999); return 1; })()`);
      const c0 = await t.L(`window.__w.coins`);
      for (const kind of ["office", "dentist"]) {
        const ok = await g(`(() => { const f = __D.find(f => ctx.storefronts.stateOf(f) === "${kind}"); if (!f) return false; window.__f = f; const p = ctx.foot.pos; p.set(f.door.x + f.nx * 1.4, p.y, f.door.z + f.nz * 1.4); __said.length = 0; return true; })()`);
        if (!ok) { t.check(`a ${kind} door`, false); continue; }
        await t.frames(12);
        const lab = await g(`ctx.storefronts.debug.label(__f)`);
        for (let k = 0; k < 3; k++) { await g(`(ctx.storefronts.debug.BELL.q.length = 0, ctx.interiors, ctx.storefronts.debug.act(__f), 1)`); await t.frames(110); }
        const r = await g(`(() => { const T = ctx.storefronts.debug.tenantOf(__f); return { up: __said.filter(s => s.up).map(s => s.text), her: __said.filter(s => !s.up).map(s => s.text), want: T.map(x => x[0]), wantHer: T.map(x => x[1]).filter(Boolean) }; })()`);
        t.check(`${kind}: “${lab}” — three rings, their three lines in turn, hers where she has one`, /RING/.test(lab) && r.up.join("|") === r.want.join("|") && r.wantHer.every(x => r.her.includes(x)), JSON.stringify(r));
      }
      await g(`(__said.length = 0, ctx.storefronts.debug.act(__f), ctx.foot.pos.x += 30, 1)`); await t.frames(60);
      t.check("she walks off: nobody talks to an empty street", (await g(`__said.length`)) === 0 && (await g(`ctx.storefronts.debug.BELL.q.length`)) === 0);
      // (what comes out of the window: somebody walking by may say hello, too)
      await g(`(ctx.foot.pos.x -= 30, __hr(23), 1)`); await t.frames(20); await g(`(__said.length = 0, ctx.storefronts.debug.act(__f), 1)`); await t.frames(40);
      const late = await g(`({ s: __said.filter(x => x.up).map(x => x.text), T: window.__b.TENANTS.late })`);
      t.check("eleven at night: the machine, or whoever is still there", late.s.length === 1 && late.T.dentist.concat(late.T.office).includes(late.s[0]), JSON.stringify(late.s));
      const c1 = await t.L(`window.__w.coins`); t.check("no coins either way", c0 === c1, `${c0} → ${c1}`);
    }
  },
};
