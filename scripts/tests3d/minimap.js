// 🗺️ THE MINI-MAP (features/minimap; the owner 2026-12-27: "an optional map toggle on the corner of the game"). Midwood + the highway; every other town:
// `minimaptowns`; friends: `minimapfriends`.
//   TRUE      ten spots: the street under her arrow is the one she's on; a ping's way keeps to the streets; the highway is under her on the highway
//   HERS      L / View held / the minus / the button / ⚙️ turn it on and off, it's remembered; View tapped is still the radio; a tap on it opens the 📱 Map
//   MANNERS   it covers nothing at any size, steps aside for a line, a room, the title, photo mode, Dina; no police on it that isn't after her
//   CHEAP     its share of a frame; off = no work at all
const { D, into, spots, routes } = require("../lib/minimap.js");
module.exports = {
  name: "minimap", viewport: { width: 1280, height: 720 }, hasTouch: true, query: "&enable=town,law,world,atmos,unstuck",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, view = () => g(`${D}.view()`), up = (what, ok = true) => t.until(`(v => ${ok ? "" : "!"}(v.shown && !v.folded && v.ground))(__lulu3d.${D}.view())`, what, 15000);
    t.check("the title has no map", !(await view()).shown);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "she's out", 60000);
    await g(`(ctx.law.hold(99999), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    if (!t.check("Midwood", await into(t, "midwood")) || !await up("the map is there by itself")) return;

    // ── true ──
    const s = await spots(t); t.check(`Midwood: the street under her arrow is the street she's on, ${s.n} spots`, s.n === 10 && !s.bad.length, s.bad.slice(0, 3).join(" · "));
    const r = await routes(t); t.check(`…the way to every place keeps to the streets (${r.n} ways)`, r.n > 60 && !r.nb, r.nb + ": " + r.bad.join(" · "));
    await g(`ctx.pins.ping("midwood:bank")`); await t.frames(20);
    t.check("a ping: its way is drawn, its pin is on the map", await g(`${D}.RT.n > 1 && ${D}.seen.drawn.lights === 1`), JSON.stringify(await g(`${D}.seen.drawn`)));
    t.check("…the pin the 📱 Map has: the same places, no others", await g(`${D}.seen.places.length > 0 && ${D}.seen.places.every(p => ctx.pins.list().some(q => q.icon === p.icon))`)); await t.shot("ping");
    await g(`ctx.pins.clear()`); await t.frames(20); t.check("…cleared: no way, no light", await g(`${D}.RT.n === 0 && !${D}.seen.goal`));
    await g(`(ctx.town.plan && (window.__q = ctx.town.spot("court")), import("./js/features/hustle/beacon.js").then(m => m.beacons.target.show(window.__q.x, window.__q.z, "#43A047")), true)`); await t.frames(20);
    t.check("a side job's light: the way there, in its colour", await g(`${D}.RT.n > 1 && ${D}.seen.goal && ${D}.seen.goal.hex === "#43A047"`)); await t.L(`import("./js/features/hustle/beacon.js").then(m => (m.beacons.target.hide(), 0))`); await t.frames(20);
    await t.frames(60); t.check("ahead on the screen is up on the map: it turns with the lens", await g(`(() => { const d = ctx.camera.getWorldDirection(new ctx.THREE.Vector3()), v = ${D}.view(), a = v.H - Math.atan2(d.x, d.z); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.08; })()`));
    { const m0 = await g(`${D}.view().ms.draws`); await t.frames(90); t.check("she stands still and nothing is new: next to nothing is drawn", await g(`${D}.view().ms.draws`) - m0 <= 8, await g(`${D}.view().ms.draws`) - m0); }
    await g(`(ctx.minimap.north = true)`); await t.frames(20); t.check("⚙️ north up: the town's own north, whatever way she drives", await g(`Math.abs(${D}.view().H - ctx.town.plan.ROT) < 0.02`)); await g(`(ctx.minimap.north = false, true)`);

    // ── hers ──
    await t.key("l"); await t.frames(12); t.check("L: folded into its button", await g(`!ctx.minimap.on && ${D}.view().folded`));
    const w0 = await g(`JSON.stringify([${D}.view().ms.draws, ${D}.view().ms.tiles, ${D}.view().ms.moves])`); await t.frames(60);
    t.check("…and then it does nothing at all", w0 === await g(`JSON.stringify([${D}.view().ms.draws, ${D}.view().ms.tiles, ${D}.view().ms.moves])`));
    await t.frames(150); t.check("…kept on this device: a reload finds it folded", await t.L(`JSON.parse(localStorage.lulu3dSave).f.minimap.on === false`));
    t.check("its button and its minus: 44 px for a finger", await t.L(`(() => { const o = document.querySelector("#minimap .mm-open").getBoundingClientRect(), x = document.querySelector("#minimap .mm-x"), b = getComputedStyle(x, "::before"); return Math.round(o.width) >= 44 && x.offsetWidth - 2 * parseFloat(b.left) >= 44; })()`)); await t.key("l"); await up("L again: there");
    const st0 = await g(`ctx.hustle && ctx.hustle.radio ? JSON.stringify(ctx.hustle.radio.station || null) : ""`);
    await t.L(`__btn(8, 1)`); await t.frames(20); await t.L(`__btn(8, 0)`); await t.frames(8);
    t.check("View / Create held: folded, and the radio stays where it was", await g(`!ctx.minimap.on`) && st0 === await g(`ctx.hustle && ctx.hustle.radio ? JSON.stringify(ctx.hustle.radio.station || null) : ""`));
    await t.L(`window.__rad = 0`); await t.L(`(() => { const o = __lulu3d.input; let p = o.pressed; Object.defineProperty(o, "pressed", { configurable: true, get: () => p, set: v => { p = v; if (v.radio) window.__rad++; } }); return 0; })()`);
    for (let i = 0; i < 3; i++) { await t.tap(8); await t.frames(2); } t.check("…tapped three times: the radio, three times, and the map as it was", await t.L(`window.__rad`) === 3 && !(await g(`ctx.minimap.on`)));
    await t.L(`(document.querySelector("#minimap .mm-open").click(), 0)`); await up("its button: open"); await t.L(`(document.querySelector("#minimap .mm-x").click(), 0)`); await t.frames(12);
    t.check("the minus: small again, in the same corner", await g(`(() => { const v = ${D}.view(); return v.folded && v.at.side === "l"; })()`)); await g(`(ctx.minimap.on = true)`); await up("on");
    await t.L(`(document.querySelector("#minimap .mm-face").click(), 0)`); await t.frames(6); t.check("a tap on the map: the 📱 Map", await g(`ctx.phone.isOpen`) && await t.L(`!!document.querySelector("#lpApp canvas.pin-map, #lpApp .tg-map canvas")`));
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(20);
    await t.L(`import("./js/core/screens.js").then(m => (m.showSettings(() => __lulu3d.H.hideScreen()), 0))`); await t.frames(3); await t.L(`(document.querySelector("#set_x_minimap").click(), 0)`); await t.frames(3);
    const cardIs = () => t.L(`["mmOn", "mmBig", "mmNorth"].map(i => (document.querySelector("#screenCard #" + i + " b") || {}).textContent).join("|")`), c0 = await cardIs();
    for (const i of ["mmBig", "mmNorth", "mmOn"]) { await t.L(`(document.querySelector("#screenCard #${i}").click(), 0)`); await t.frames(3); } const c1 = await cardIs();
    t.check("⚙️ one row, its own card: on / off, the size, which way is up", c0 === "ON|SMALL|WHERE YOU'RE GOING" && c1 === "OFF|BIG|NORTH" && await g(`!ctx.minimap.on && ctx.minimap.big && ctx.minimap.north`), c0 + " → " + c1);
    await g(`(ctx.minimap.on = true, ctx.minimap.big = false, ctx.minimap.north = false, L3.H.hideScreen(true), true)`); await t.frames(10);

    // ── manners ──
    await up("back"); await g(`(ctx.dialogOpen = true)`); await t.frames(4); t.check("somebody speaks: it steps aside", !(await view()).shown); await g(`(ctx.dialogOpen = false, true)`); await up("…and comes back");
    await g(`(ctx.G.__m = ctx.G.mode, ctx.G.mode = "dina", true)`); await t.frames(4); t.check("Dina's mode: none", !(await view()).shown); await g(`(ctx.G.mode = ctx.G.__m, true)`); await up("back again");
    t.check("nobody is after her: no police on it", await g(`ctx.law.near(ctx.car.pos.x, ctx.car.pos.z, 9999).length >= 0 && !${D}.seen.cops.length`));
    await g(`(() => { const L = ctx.law._dbg.L; L.grace = 0; ctx.law.hold(0); return ctx.law.startChase("RECKLESS DRIVING", { msg: "🚨 TEST" }); })()`); await t.frames(60);
    const cop = await g(`({ on: ctx.law.chasing, n: ${D}.seen.cops.length, all: ${D}.seen.cops.every(c => c.chase) })`); t.check("a chase: who is after her is on it, nobody else", cop.on && cop.all, JSON.stringify(cop)); await t.shot("chase");
    await g(`(ctx.law.clearHeat(""), ctx.law.hold(99999), true)`); await t.frames(40); t.check("…over: gone", !(await g(`${D}.seen.cops.length`)));
    const over = () => t.L(`(() => { const e = document.getElementById("minimap"), v = __lulu3d.${D}.view(); if (!v.shown) return []; const r = e.getBoundingClientRect(), k = v.at.d, a = { l: r.left, t: r.top, r: r.left + k, b: r.top + k }, out = [];
      if (a.l < 0 || a.t < 0 || a.r > innerWidth || a.b > innerHeight) out.push("off the screen");
      for (const s of ["#hud .hud-tl .pill", "#tripLabel", "#pauseBtn", "#phoneBtn", "#radioBtn", "#slot-left > *", "#slot-right > *", "#slot-center > *", "#banner:not(.hidden)", "#objLine > *", ".speedo", "#slot-bottom .prompt", "#padHint:not(.hidden)", "#stickBase", "#touch .tbtn", "#touchExtra button"]) for (const o of document.querySelectorAll(s)) { const c = getComputedStyle(o); if (!o.offsetParent || c.visibility === "hidden" || +c.opacity < 0.1) continue; const q = o.getBoundingClientRect(); if (q.width < 3 || q.height < 3) continue; if (Math.min(a.r, q.right) - Math.max(a.l, q.left) > 1 && Math.min(a.b, q.bottom) - Math.max(a.t, q.top) > 1) out.push(s); } return out; })()`);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [667, 375], [768, 1024], [1280, 720]]) {
      await t.page.setViewportSize({ width: w, height: h }); if (w === 1280) await t.L(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })), 0)`); await t.frames(45);
      const car = await over(), v = await view(); if (await g(`!ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 9000); await t.frames(75);
      const foot = await over(), f = await view(); t.check(`${w}×${h}: covers nothing at the wheel or on foot`, v.shown && f.shown && !car.length && !foot.length, `${v.at && Math.round(v.at.d)}${v.folded ? " folded" : ""} / ${f.at && Math.round(f.at.d)}${f.folded ? " folded" : ""} ${car} ${foot}`);
      if (w === 1280) t.check("on foot: her car waits on the map", await g(`${D}.seen.drawn.car > 0 || Math.hypot(ctx.car.pos.x - ctx.foot.pos.x, ctx.car.pos.z - ctx.foot.pos.z) < 5`));
      await g(`(ctx.foot.end("test"), true)`); await t.frames(3); await g(`(L3.state !== "playing" && L3.setState("playing"), true)`); await t.frames(10);
    }

    // ── one place: upright, the objective line comes and goes and the map stays ──
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(60); const y0 = (await view()).at.y; await g(`ctx.pins.ping("midwood:bank")`); await t.frames(60); const y1 = (await view()).at.y; await g(`ctx.pins.clear()`); await t.frames(90); const y2 = (await view()).at.y;
    t.check("upright: a goal comes in at the top and goes: the map doesn't move", y0 === y1 && y1 === y2, [y0, y1, y2].join(" ")); await t.page.setViewportSize({ width: 1280, height: 720 }); await t.L(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })), 0)`); await t.frames(40);

    // ── the highway ──
    await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); let bad = [];
    for (const m of [600, 2200, 4300, 9000, 12500]) { await g(`(() => { const p = ctx.world.highway.point(${m}, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.car.s = ${m}; ctx.car.d = 5.25; return true; })()`); await t.frames(60);
      const q = await g(`(() => { const D = ${D}, v = D.view(), p = d => { const o = ctx.world.highway.point(ctx.car.s, d, {}); return D.pixel(o.x, o.z); }; return { shown: v.shown && v.ground, on: p(3.5), off: p(-24) }; })()`); if (!q.shown || q.on !== "#A7A1AB" || q.off === "#A7A1AB") bad.push(m + JSON.stringify(q)); }
    t.check("the highway: the road is under her at five places, and not beside her", !bad.length, bad.join(" "));
    await g(`(() => { const s = ctx.town.exitOf("midwood", 0) - 300, p = ctx.world.highway.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.pins.ping("midwood:bank"); return true; })()`); await t.frames(90);
    t.check("a ping in a town: the line takes her ramp, not the highway past it", await g(`(() => { const R = ${D}.RT, e = R.pts[R.n - 1], n = ctx.world.highway.nearest(e.x, e.z, ctx.car.s + 400, {}); return R.n > 5 && n.d > 30; })()`), await g(`${D}.RT.n`)); await t.shot("ramp");

    // ── friends' names (the coordinator, 2026-12-27: "Latke Lege" with her arrow through it): drawn by the map's own hand, friends all round her at every distance ──
    const nm = await t.L(`import("./js/features/minimap/dots.js").then(m => {
      const N = m.seen, keep = [N.friends, N.places, N.cops, N.car, N.goal], bad = [], c = document.createElement("canvas"), g = c.getContext("2d"); let far = 0, named = 0, near = 0; N.places = []; N.cops = []; N.car = null; N.goal = null;
      for (const [D, U] of [[108, 2], [124, 2], [172, 1], [240, 1]]) { c.width = c.height = D * U; const F = Math.max(1, D / 172), fx = D / 2, fy = D * 0.64, R = D / 2;
        for (let H = 0; H < 6.2; H += 0.7) for (let a = 0; a < 6.2; a += 0.35) for (const px of [3, 9, 13, 18, 26, 36]) {
          const co = Math.cos(H), si = Math.sin(H), sx = Math.sin(a) * px * F, sy = Math.cos(a) * px * F; N.friends = [{ uid: "a", name: "Latke Legend", hex: "#2962FF", n: 1, x: -(sx * co + sy * si), z: -(-sx * si + sy * co) }];
          m.draw({ g, D, U, fx, fy, z: 1, H, x: 0, z0: 0, face: 0, north: 0, t: 1, used: [] }); const q = N.named[0], f = N.friends[0]; if (Math.abs(f.sx - fx - sx) > 0.6 && f.m === 1) bad.push("not where it should be");
          if (px < 9 && q) bad.push("a name on top of her"); if (px >= 18 && f.m === 1) { far++; if (q) named++; } if (!q) continue; near += px < 18;
          const hit = (cx, cy, r) => Math.hypot(Math.max(0, Math.abs(cx - q.x) - q.w / 2), Math.max(0, Math.abs(cy - q.y) - q.h / 2)) < r - 0.01, nx = R + Math.sin(H) * (R - 9 * F), ny = R - Math.cos(H) * (R - 9 * F);
          if (hit(fx, fy, 9 * F)) bad.push("her arrow " + [D, px]); if (hit(nx, ny, 6.4 * F)) bad.push("the N " + [D, px]); if (hit(f.sx, f.sy, 5.5 * F)) bad.push("its own dot " + [D, px]); if (Math.hypot(Math.abs(q.x - R) + q.w / 2, Math.abs(q.y - R) + q.h / 2) > R) bad.push("over the rim " + [D, px]); } }
      const car = m.together([{ uid: "b", kind: "here", x: 1, z: 1 }, { uid: "a", kind: "here", x: 1, z: 1 }, { uid: "c", kind: "here", x: 1, z: 1 }, { uid: "d", kind: "here", x: 9, z: 9 }, { uid: "e", kind: "exit", x: 50, z: 5 }, { uid: "f", kind: "exit", x: 50, z: 5 }, { uid: "h", kind: "here", x: 3, z: 3 }], u => ({ b: "a", c: "a", h: "gone" }[u] || "")).map(f => f.uid + f.n).sort().join();
      [N.friends, N.places, N.cops, N.car, N.goal] = keep; N.named = []; return { bad: [...new Set(bad)].slice(0, 6), far, named, near, car, short: ["Challah", "Latke Legend", "Kugel Kid 2", "Supercalifragilistic", "Al Capone's Cousin", ""].map(m.shortName) }; })`);
    t.check("a friend's name is never on her arrow, the N, its own dot or over the rim", !nm.bad.length, nm.bad.join(" · ")); t.check("…and it's there when there's room for it", nm.far > 500 && nm.named / nm.far > 0.9 && nm.near > 50, JSON.stringify([nm.named, nm.far, nm.near]));
    t.check("a long name: its first word, or an ellipsis; never cut in the middle", nm.short.join("|") === "Challah|Latke|Kugel Kid 2|Supercali…|Al Capone…|".replace("Kugel Kid 2", "Kugel 2"), nm.short.join("|"));
    t.check("friends in one car are one dot with how many; so are two behind the same exit", nm.car === "a3,d1,e2,h1", nm.car);

    // ── the folded button's "L" is for keys only: this page has only a finger (hasTouch), and a name typed on the glass counts as keys for a moment (a computer: minimapfriends) ──
    await g(`(ctx.minimap.on = false)`); await t.page.setViewportSize({ width: 320, height: 568 }); await t.L(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })), 0)`); await t.frames(30);
    const ph = await t.L(`({ only: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches, dev: __lulu3d.input ? __lulu3d.input.device : "", l: document.querySelector("#minimap .mm-key").textContent })`); t.check("a phone never says L, not even after a key", ph.only && ph.l === "", JSON.stringify(ph));
    await t.page.setViewportSize({ width: 1280, height: 720 }); await g(`(ctx.minimap.on = true)`); await up("on again");

    // ── a slow phone: every frame is a long one (120 ms), and it gets its map like everybody (2026-12-27: it waited for a quick frame that never came) ──
    await g(`(() => { const M = ${D}.M; M.slow = 120; M.usual = 120; M.job = null; M.front.ok = false; M.ms.tiles = M.ms.draws = 0; return true; })()`); let n = 0; while (n < 60 && !(await g(`${D}.M.front.ok`))) { await t.frames(5); n += 5; } await t.frames(30);
    const sl = await g(`({ n: ${D}.M.ms.tiles, d: ${D}.M.ms.draws, shown: ${D}.view().shown })`); await g(`(${D}.M.slow = 0, ${D}.M.usual = 16, true)`);
    t.check("a slow phone (8 frames a second) has its map within a few seconds", n <= 45 && sl.n >= 1 && sl.d >= 2 && sl.shown, n + " frames " + JSON.stringify(sl));

    // ── cheap ──
    await g(`(Object.assign(${D}.M.ms, { sum: 0, frames: 0, worst: 0, slice: 0, tick: 0 }), ctx.car.vx = Math.sin(ctx.car.h) * 25, ctx.car.vz = Math.cos(ctx.car.h) * 25, true)`); await t.L(`__btn(7, 1)`); await t.frames(300); await t.L(`__btn(7, 0)`);
    const c = await g(`${D}.view().ms`); t.check("its share of a frame while she drives: well under a millisecond", c.frames > 100 && c.sum / c.frames < 1, JSON.stringify({ mean: +(c.sum / c.frames).toFixed(3), slice: c.slice, worst: c.worst, tick: c.tick, tiles: c.tiles }));
  },
};
