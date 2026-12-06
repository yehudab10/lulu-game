// 👥 THE 2× COINS BAR (ci/hudaway — the owner 2026-12-06: "when hitting a person and getting 2x coins, that bar can
// overlap twice and it could also remain even after entering a building"). Seats riders through ctx.roadevents.seat and
// holds the bar to: exactly ONE 2× bar on screen (a second rider refreshes its time, never a second bar), it keeps
// counting down while it's the objective line's chip, it goes when the time's up, and it is never on screen while she
// isn't driving (on foot, inside a building) — the riders hop out when she leaves the car, so the window ends with them.
module.exports = {
  name: "passbar",
  query: "&enable=roadevents",
  viewport: { width: 390, height: 844 },
  async run(t) {
    const g = t.game;
    await g(`(ctx.roadevents.auto = false, L3.startRun({ mode: "cruise" }))`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drive starts")) return;
    if (await g(`!!(ctx.foot && ctx.foot.active)`)) await g(`(ctx.foot.drive ? ctx.foot.drive() : ctx.foot.end("drive"), true)`);
    await t.until(`!window.__lulu3d.ctx.foot || !__lulu3d.ctx.foot.active`, "in the car");
    // a stand-in rider (a bare Object3D: the seat only moves it)
    const rider = `(() => { const O = Object.getPrototypeOf(ctx.scene.constructor); const p = { obj: new O(), kid: false, update() {}, face() {} };
      (window.__riders = window.__riders || []).push(p); return ctx.roadevents.seat(p, { who: "test" }); })()`;
    // every 2× bar that's on screen (in its slot, on the objective line full-size, or folded to a badge on the line)
    const bars = `(() => { const shown = e => { if (!e.isConnected) return false; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || n.classList.contains("hidden")) return false; } const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
      const chips = [...document.querySelectorAll('[data-obj="re-pass"]')];
      const full = chips.filter(e => shown(e) && !e.classList.contains("obj-folded"));
      const badges = [...document.querySelectorAll("#objLine .obj-badge")].filter(b => shown(b) && /👥/.test(b.textContent));
      return { chips: chips.length, full: full.length, badges: badges.length, on: full.length + badges.length, text: full.map(e => e.textContent.trim()).join(" | ") }; })()`;
    const B = () => g(bars);

    t.check("a rider takes the seat", await g(rider));
    await t.frames(20);
    let b = await B();
    t.check("one 2× bar on screen", b.on === 1 && b.chips === 1, JSON.stringify(b));
    await t.frames(90);       // 3 s: it sits on the objective line and keeps counting
    b = await B();
    t.check("still ONE bar after a few seconds on the objective line", b.on === 1 && b.chips === 1, JSON.stringify(b));
    t.check("…and its time counts down on screen", /2× COINS · 2[5-8]s/.test(b.text), b.text);
    if (t.shot) await t.shot("one-bar");

    // a second rider: the window refreshes, still one bar
    t.check("a second rider takes a seat", await g(rider));
    await t.frames(20);
    b = await B();
    t.check("two riders → still ONE 2× bar", b.on === 1 && b.chips === 1, JSON.stringify(b));
    t.check("…its time refreshed", await g(`ctx.roadevents.passengerTime`) > 28 && /· (29|30)s/.test(b.text), b.text);
    // a sideways phone, and the bar against every other pill
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(20);
    b = await B();
    t.check("sideways: still ONE bar", b.on === 1 && b.chips === 1, JSON.stringify(b));
    const overlap = () => g(`(() => { const sel = "#hud .hud-tl .pill, #pauseBtn, #phoneBtn, #objLine .obj-main > *, #objLine .obj-badge, #slot-left > *, #slot-right > *, #slot-center > *:not(#objLine):not(#banner)";
      const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
      const out = [...document.querySelectorAll(sel)].filter(e => vis(e) && !e.contains(document.querySelector("#objLine")) && !e.classList.contains("obj-folded")).map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.width > 3 && x.r.height > 3);
      const bad = []; for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const a = out[i], c = out[j]; if (a.e.contains(c.e) || c.e.contains(a.e)) continue;
        if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 2 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 2) bad.push((a.e.id || a.e.className) + " × " + (c.e.id || c.e.className)); }
      return bad.join("; "); })()`);
    let ov = await overlap();
    t.check("sideways: no pill on another", !ov, ov);
    if (t.shot) await t.shot("sideways");
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(20);
    ov = await overlap();
    t.check("upright: no pill on another", !ov, ov);

    // she gets out of the car: the riders hop out, the window ends with them — no bar on foot
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.ctx.foot.active`, "on foot");
    await t.frames(20);
    b = await B();
    t.check("on foot: no 2× bar", b.on === 0, JSON.stringify(b));
    t.check("on foot: the riders are out and the window is over", await g(`ctx.roadevents.passengers === 0 && ctx.roadevents.passengerTime === 0`),
      await g(`ctx.roadevents.passengers + " / " + ctx.roadevents.passengerTime`));
    const c0 = await g(`ctx.G.coins`);
    await g(`(() => { ctx.G.coins += 1; L3.emit("coin", { n: 1, why: "road" }); return true; })()`);
    t.check("on foot: a road coin isn't doubled", await g(`ctx.G.coins`) - c0 === 1);
    // …and into a building: still nothing
    const room = await g(`(() => { const I = ctx.interiors; if (!I) return null; for (const k of ["bar", "school", "hospital", "police"]) if (I[k] && I[k].enter) { I[k].enter({ exit: () => {} }); return k; } return null; })()`);
    if (room) {
      await t.until(`__lulu3d.state === "interior"`, "inside " + room, 30000);
      await t.frames(30);
      b = await B();
      t.check("inside a building: no 2× bar", b.on === 0 && b.chips === 0, JSON.stringify(b));
      if (t.shot) await t.shot("inside");
    }

    // the same in a drive that ends on a timer: back in a car, a rider, run the clock out → the bar goes
    await g(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "playing"`, "drive again");
    if (await g(`!!(ctx.foot && ctx.foot.active)`)) await g(`(ctx.foot.drive ? ctx.foot.drive() : ctx.foot.end("drive"), true)`);
    await t.until(`!__lulu3d.ctx.foot.active`, "in the car again");
    t.check("a rider again", await g(rider));
    await t.frames(60);
    t.check("one bar again", (await B()).on === 1, JSON.stringify(await B()));
    await g(`(() => { for (const r of window.__riders) r.obj.userData.x = 1; return true; })()`);
    await t.until(`__lulu3d.ctx.roadevents.passengerTime === 0`, "the 2× window runs out", 60000);
    await t.frames(10);
    b = await B();
    t.check("time's up: the bar is gone (none left anywhere)", b.on === 0 && b.chips === 0, JSON.stringify(b));
  },
};
