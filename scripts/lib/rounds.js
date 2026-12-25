// What the "whole round together" tests share (tests3d/ilround.js, richround.js; darkround.js came first): one group's features all switched on, asked by the REAL
// calendar whether they rest, and the saved half of every one compared across a REAL reload.
exports.kit = (t, ids, skip = []) => {
  const J = JSON.stringify, K = {
    /** The seasons' day AND the clock Israel's weekday is read from (New York's wall time; Israel is 7 h ahead). */
    date: iso => t.L(`Promise.all([import("./js/features/seasons/calendar.js"), import("./js/core/ctx.js")]).then(([m, c]) => { m.setDate(${J(iso)}); if (!window.__wd) window.__wd = c.ctx.worldDate; c.ctx.worldDate = () => new Date(${J(iso)}); if (c.ctx.il) c.ctx.il.IL.force = null; return true; })`),
    /** { name: "module.js#export" | code } → { name: value } */
    ask: list => t.L(`Promise.all(${J(Object.entries(list))}.map(async ([k, v]) => { const m = /^([\\w/.-]+)#(\\w+)$/.exec(v); if (!m) return [k, (0, eval)("(ctx => " + v + ")")(__lulu3d.ctx)]; return [k, !!(await import("./js/features/" + m[1]))[m[2]]()]; })).then(Object.fromEntries)`),
    /** The saved half of each, without the clocks that run by themselves (skip: more of those). */
    saved: () => t.game(`import("./js/core/save.js").then(m => { const f = m.save3d.f, o = {}, skip = new Set(["t", "mins", "play", "wt", "nT", "pt", "last"].concat(${J(skip)})); for (const id of ${J(ids)}) o[id] = JSON.parse(JSON.stringify(f[id] || null, (k, v) => (skip.has(k) ? undefined : v))); o.coins = L3.wallet.coins; return o; })`),
    async reload(boot) { const a = await K.saved(); await t.frames(150); const was = await K.saved(); void a; await t.page.reload(); await t.until(`__lulu3d.state === "title"`, "the title again", 90000); await boot(); await t.frames(60); const now = await K.saved(), bad = Object.keys(was).filter(k => J(was[k]) !== J(now[k]));
      t.check("loaded again: every one of them is where it was, and the wallet too", !bad.length, bad.map(k => `${k}: ${J(was[k])} → ${J(now[k])}`).join(" ;; ").slice(0, 1500) || Object.keys(was).join(" ")); return { was, now }; },
  }; return K;
};
