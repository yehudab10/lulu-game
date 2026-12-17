// 🧹 LOOKPASS 7 · E — LOOKPASS 6's OPTIONAL LEFTOVERS (ci/lookpass7-lp6left, 2026-12-17; 3d/docs/next/ci-lookpass6.md ›
// "Optional, not done"):
//   1. LOADING (upright): the logo + road group was small in a tall sky — now the logo is ≥ 70 % of the screen's width
//      and the road ≥ 80 %
//   2. THE NAME CARD (upright): the third idea chip wrapped to a second row — now all three on one row, each name whole
//   3. 📱 MESSAGES › Your stuff (upright): four tiles were three + one — now one row of four
//   4. THE WALKING LENS by her open car: NOT changed (a lower lens sinks into the driveway hedge; the real fix is a swing off
//      the car, and her own lot has no swing on purpose) — shot only, with --shots
// Sideways + the small 667×375 stay whole (nothing off the card / the screen). `--shots`: smoke-shots/3d-lookpass7lp6-*.png.
module.exports = {
  name: "lookpass7lp6",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    const SIZES = [[390, 844], [844, 390], [667, 375]];
    const size = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(6); };

    // ── 1. the loading screen (shown again over the title: it's gone by the time a test can look) ──
    for (const [w, h] of SIZES) {
      await size(w, h);
      const q = await t.L(`(() => { const L = document.getElementById("loading"); if (!L) return null; L.classList.remove("out", "hidden"); L.style.display = "flex"; L.style.opacity = "1";
        const r = e => e ? e.getBoundingClientRect() : null, logo = r(L.querySelector(".logo")), road = r(L.querySelector(".ld-road")), W = innerWidth, H = innerHeight;
        const all = [...L.querySelectorAll(".logo, .ld-road, #loadText")].map(r);
        return { logo: logo && +(logo.width / W).toFixed(2), road: road && +(road.width / W).toFixed(2), on: all.every(b => b && b.left >= 0 && b.right <= W && b.top >= 0 && b.bottom <= H) }; })()`);
      const up = h > w;
      t.check(`1. loading ${w}×${h}: ${up ? "the logo ≥ 70 % of the width, the road ≥ 80 %, " : ""}everything on screen (${JSON.stringify(q)})`, !!q && q.on && (!up || (q.logo >= 0.7 && q.road >= 0.8)));
      await t.frames(4); await t.shot(`loading-${w}x${h}`);
    }
    await t.L(`(() => { const L = document.getElementById("loading"); if (L) { L.style.display = "none"; L.classList.add("out"); } return true; })()`);

    // ── 2. the name card ──
    for (const [w, h] of SIZES) {
      await size(w, h);
      await t.L(`import("./js/features/accounts/ui.js").then(m => (m.nameCard({ first: true, done: () => {} }), true))`);
      await t.until(`document.querySelectorAll("#acctIdeas [data-n]").length >= 3`, `${w}×${h}: the card with 3 ideas`, 30000);
      await t.frames(10);
      const q = await t.L(`(() => { const c = document.querySelector("#screenCard"), cr = c.getBoundingClientRect(), ch = [...document.querySelectorAll("#acctIdeas [data-n]")];
        const tops = ch.map(b => Math.round(b.getBoundingClientRect().top)); return { names: ch.map(b => b.dataset.n), rows: new Set(tops).size,
          whole: ch.every(b => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= cr.right + 1), fs: ch.map(b => parseFloat(getComputedStyle(b).fontSize)),
          card: cr.left >= 0 && cr.right <= innerWidth && cr.top >= 0 && cr.bottom <= innerHeight + 1 }; })()`);
      t.check(`2. name card ${w}×${h}: the three ideas on one row, every name whole, fonts ≥ 11 px, the card on screen (${JSON.stringify(q)})`, !!q && q.rows === 1 && q.whole && Math.min(...q.fs) >= 11 && q.card);
      await t.shot(`namecard-${w}x${h}`);
      // a long name: it steps its font down (still one row) — or wraps, whole, rather than being cut
      if (w === 390) {
        await t.L(`(() => { const b = document.querySelector("#acctIdeas [data-n]"); b.textContent = b.dataset.n = "SuperRugelach88"; dispatchEvent(new Event("resize")); return true; })()`);
        await t.frames(4);
        const l = await t.L(`(() => { const ch = [...document.querySelectorAll("#acctIdeas [data-n]")]; return { whole: ch.every(b => b.scrollWidth <= b.clientWidth + 1), rows: new Set(ch.map(b => Math.round(b.getBoundingClientRect().top))).size }; })()`);
        t.check(`2. …a 15-letter idea stays whole (${JSON.stringify(l)})`, !!l && l.whole);
      }
      await t.L(`(() => { const b = document.getElementById("acctLater"); if (b) b.click(); return true; })()`);
      await t.frames(6);
    }

    // ── into the world (home, on foot) ──
    await size(390, 844);
    await g(`(L3.setState("title"), true)`); await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "on foot at home", 30000)) return;
    await t.frames(30);

    // ── 3. 📱 Messages › Your stuff ──
    for (const [w, h] of SIZES) {
      await size(w, h);
      await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("messages"), true)`);
      await t.frames(14);
      const q = await t.L(`(() => { const s = [...document.querySelectorAll("#lpApp .lp-shelf .lp-stile")]; if (!s.length) return null; const box = document.querySelector("#lpApp").getBoundingClientRect();
        return { n: s.length, rows: new Set(s.map(e => Math.round(e.getBoundingClientRect().top))).size, names: s.map(e => { const b = e.querySelector("b"); return b ? b.textContent : ""; }),
          cut: s.filter(e => { const b = e.querySelector("b"); return b && b.scrollWidth > b.clientWidth + 1; }).length, off: s.filter(e => { const r = e.getBoundingClientRect(); return r.left < box.left - 1 || r.right > box.right + 1; }).length }; })()`);
      const up = h > w;
      t.check(`3. Messages ${w}×${h}: Your stuff ${up ? "one row (≤ 4 tiles), " : ""}names whole, nothing off the sides (${JSON.stringify(q)})`, !!q && !q.cut && !q.off && (!up || q.n > 4 || q.rows === 1));
      await t.shot(`messages-${w}x${h}`);
    }
    await g(`(ctx.phone.closePhone(), true)`);

    // ── 4. (not changed — see the hand-off) the walking lens right by her open car: shot only, for the record ──
    if (process.argv.includes("--shots")) for (const [w, h] of SIZES) {
      await size(w, h);
      const ok = await g(`(() => { const F = ctx.foot.debug.F, c = F && F.car && F.car.stub; if (!c) return false; const hh = c.h || 0;
        const sx = Math.cos(hh), sz = -Math.sin(hh); F.pos.set(c.x + sx * 1.35, 0.05, c.z + sz * 1.35); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = Math.atan2(sx, sz);
        ctx.cam.free.reset(Math.atan2(sx, sz)); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      if (ok) { await t.frames(40); await t.shot(`bycar-${w}x${h}`); }
    }
  },
};
