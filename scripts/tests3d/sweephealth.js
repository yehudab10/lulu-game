// 🩺 ci/sweep-health (Shabbos fix sweep 2026-11-27 → 11-28): small checks for the fixes the sweep made that no
// feature test covered. Notes: 3d/docs/sweeps/sweep-health.md.
//   • a pothole is one pop-up at most: the jolt + Lulu's line, never a "🕳️ POTHOLE!" toast on top of her line
//     (calm's solo highway minute went over budget on it)
module.exports = {
  name: "sweephealth",
  viewport: { width: 1280, height: 720 },
  query: "&enable=all",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 120000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);

    // ── a pothole: the bump counts, no toast ──
    await t.L(`import("./js/core/ctx.js").then(m => { window.__st = []; m.on("stat", e => { if (e && e.id === "potholes") window.__st.push(e.n); });
      window.__toasts = []; new MutationObserver(() => { for (const el of document.querySelectorAll("#toasts .toast")) window.__toasts.push(el.textContent); })
        .observe(document.body, { childList: true, subtree: true, characterData: true }); return true; })`);
    await g(`(() => { const c = ctx.car, r = ctx.world.road, p = r.point(c.s, 5.25, {}); c.place(p.x, p.z, p.h); c.s = p.s != null ? p.s : c.s; c.d = 5.25;
      c.vx = Math.sin(p.h) * 14; c.vz = Math.cos(p.h) * 14; c.vF = 14; return true; })()`);
    await g(`ctx.roadevents.spawn("pothole", { s: ctx.car.s + 30, d: ctx.car.d })`);
    await t.hold(7, 0.6);
    await t.until(`window.__st.length > 0`, "she drives over the pothole", 20000);
    await t.hold(7, 0);
    await t.frames(20);
    t.check("a pothole: the bump is counted (stat potholes)", await t.L(`window.__st.length`) >= 1, JSON.stringify(await t.L(`window.__st`)));
    const toasts = await t.L(`window.__toasts.filter(x => /POTHOLE/i.test(x))`);
    t.check("a pothole: no '🕳️ POTHOLE!' toast on top of Lulu's line", !toasts.length, JSON.stringify(toasts));

    // ── 📱 🗺️ Map: tapping the place she's standing at says so (it used to ping + close the phone on nothing: "arrived" at once) ──
    await t.hold(7, 0);
    await g(`(ctx.onegame.home(), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "home on foot", 120000)) return;
    await t.frames(10);
    const homeId = await g(`(() => { const ids = ctx.pins.list().filter(p => p.home).map(p => p.id); return ids.find(id => ctx.pins.arrivedAt(id)) || null; })()`);
    t.check("at home: a home place counts as 'she's here'", !!homeId, String(homeId));
    if (homeId) {
      await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("lapmap"), true)`);
      await t.frames(6);
      const clicked = await t.L(`(() => { const b = document.querySelector('#lpApp [data-pin="${homeId}"]'); if (!b) return false; b.click(); return true; })()`);
      await t.frames(6);
      const after = await g(`({ open: ctx.phone.isOpen, ping: ctx.pins.current || null })`);
      const row = await t.L(`(document.querySelector('#lpApp [data-pin="${homeId}"]') || {}).textContent || ""`);
      t.check("🗺️ Map: a tap on the place she's at keeps the phone open, pings nothing, the row says 'you're here'", clicked && after.open && !after.ping && /you're\shere/.test(row), JSON.stringify({ clicked, after, row: row.slice(0, 80) }));
      // ── the Map's filter chips (All / Shops / Town / Help / Mine) whole in the three phone shapes — opened, and with the list
      //    scrolled down to her row (sideways the places' column scrolls: the chips stay pinned whole at its top; lookpass7 C) ──
      for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(8);
        const chips = () => t.L(`(() => { const f = document.querySelector("#lpApp .pin-filter"), hd = document.querySelector(".lphone .lp-head"); if (!f) return null;
          const r = f.getBoundingClientRect(), hb = hd ? hd.getBoundingClientRect().bottom : 0, sc = [f.closest(".lp-mapr"), f.closest(".lp-appbody")].find(e => e && e.getBoundingClientRect().height > 0), sb = sc.getBoundingClientRect();
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), head: Math.round(hb), box: [Math.round(sb.top), Math.round(sb.bottom)], whole: r.top >= hb - 1 && r.top >= sb.top - 1 && r.bottom <= sb.bottom + 1 }; })()`);
        const a = await chips();
        await t.L(`(() => { const b = document.querySelector('#lpApp [data-pin="${homeId}"]'), sc = b && [b.closest(".lp-mapr"), b.closest(".lp-appbody")].find(e => e && e.getBoundingClientRect().height > 0); if (sc) sc.scrollTop = sc.scrollHeight; return !!b; })()`);
        await t.frames(4);
        const b = await chips();
        const side = w > h;
        t.check(`${w}×${h}: the Map's filter chips whole under the header — opened${side ? " and scrolled down" : ""} (${JSON.stringify({ a, b })})`, !!a && a.whole && (!side || (!!b && b.whole)));
        await t.L(`(() => { const b = document.querySelector('#lpApp [data-pin="${homeId}"]'); if (b) b.scrollIntoView({ block: "center" }); return !!b; })()`);
        await t.frames(4); await t.shot(`map-here-${w}x${h}`);
        await t.L(`(() => { for (const sc of document.querySelectorAll("#lpApp .lp-mapr, .lphone .lp-appbody")) sc.scrollTop = 0; return true; })()`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(4);
      await g(`(ctx.phone.closePhone(), true)`);
    }
    // ── a house's driveway is open ground (its minivan stands on it): not "inside the block" for the camera / unstuck / the watchdog
    //    (Lakewood: life3's hotwire on a driveway minivan had her + the camera "inside block@38,38") ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), L3.state !== "playing" && L3.setState("playing"), ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood's models", 120000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in lakewood", 120000);
    await t.frames(6);
    const dv = await g(`(() => { const D = ctx.town.drives, H = ctx.town.homes; if (!D.length) return null;
      return { n: D.length, on: D.filter(d => ctx.town.onDrive(d.x, d.z) && ctx.unstuck.debug.onLot(d.x, d.z)).length,
        houses: H.filter(h => ctx.town.onDrive(h.x, h.z)).length, nh: H.length }; })()`);
    t.check("driveways: every driveway minivan's spot is open ground, no house is", dv && dv.on === dv.n && dv.houses === 0, JSON.stringify(dv));
  },
};
