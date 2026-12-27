// 🎨 ICONS (ci/icons, 2026-12-05): the interface is drawn with the game's own icon set (3d/js/core/icons.js), not emoji.
//   • the set: every icon renders as an SVG, iconize() swaps a known emoji for its drawing and keeps the emoji as hidden
//     text (so text checks + screen readers still see it), never inside a tag's attributes
//   • the HUD: hearts, the coin, the 📱 + pause buttons are drawn; a ✋ prompt's emoji becomes its icon
//   • the phone's home screen: every app tile shows a drawn icon
//   • pictures (ICON_SHOTS=<tag>): the HUD in the car + on foot, the phone, the pause menu — upright + sideways, day +
//     night — saved to 3d/docs/qa/icons-<tag>-<view>-<what>.png
const path = require("path");
const SHOTS = process.env.ICON_SHOTS || "";
// the HUD's pieces in the corners: each visible one inside the screen, no two overlapping (a 2-px grace)
const OVERLAP = `(() => {
  const sel = ["#hearts", ".hud-tl .pill", ".hud-top .trip", "#phoneBtn", "#pauseBtn", ".hud-br .speedo"];   // (the boost bar is part of the speedo)
  const els = [], seen = new Set(); for (const q of sel) for (const e of document.querySelectorAll(q)) { if (seen.has(e)) continue; seen.add(e); const cs = getComputedStyle(e); if (e.offsetParent === null || cs.visibility === "hidden" || +cs.opacity === 0) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; els.push({ n: e.id ? "#" + e.id : q, e, r }); }
  const bad = [];
  for (const a of els) if (a.r.left < -1 || a.r.top < -1 || a.r.right > innerWidth + 1 || a.r.bottom > innerHeight + 1) bad.push("off-screen " + a.n);
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { if (els[i].e.contains(els[j].e) || els[j].e.contains(els[i].e)) continue; const a = els[i].r, b = els[j].r;
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (ox > 2 && oy > 2) bad.push(els[i].n + " × " + els[j].n); }
  return { n: els.length, bad };
})()`;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "icons",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (SHOTS) await t.page.screenshot({ path: path.join(QA, `icons-${SHOTS}-${name}-2026-12-05.png`) }); };

    // ── the set itself ───────────────────────────────────────────────────────
    const set = await t.L(`import("./js/core/icons.js").then(m => {
      const bad = m.ICONS.filter(n => { const d = document.createElement("div"); d.innerHTML = m.icon(n); const s = d.firstChild; return !s || s.tagName.toLowerCase() !== "svg" || !s.querySelector("path,circle,rect,ellipse"); });
      const html = m.iconize('<b title="❤️">❤️ 3</b> 🟡 hi 🦄');
      const d = document.createElement("div"); d.innerHTML = html;
      return { n: m.ICONS.length, bad, svgs: d.querySelectorAll("svg").length, text: d.textContent, title: d.querySelector("b").getAttribute("title"), unknown: html.includes("🦄"),
        url: m.iconUrl("coin").startsWith("data:image/svg+xml,") };
    })`);
    t.check(`the icon set: ${set.n} icons, every one an SVG with shapes`, set.n >= 80 && set.bad.length === 0, set.bad.join(", "));
    t.check("iconize: a known emoji → its drawing (2 here), the emoji kept as text, attributes untouched, unknown emoji left", set.svgs === 2 && /❤️/.test(set.text) && /🟡/.test(set.text) && set.title === "❤️" && set.unknown, JSON.stringify(set));
    t.check("iconUrl: a data: URL for CSS", set.url);

    // ── the HUD ──────────────────────────────────────────────────────────────
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(10);
    await shot("up-title");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);
    await shot("side-title");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    // the title's LOOK: drawn at golden hour whatever the device's hour; the real clock stays under it (and the game's)
    const tl = await g(`(() => { const lc = ctx.places.debug.localClock(), lk = ctx.atmos.titleLook ? ctx.atmos.titleLook() : null, A = ctx.atmos.info();
      return { lk, clock: +A.clock.toFixed(3), local: lc, night: +A.night.toFixed(2), street: ctx.places.debug.home.group.visible }; })()`);
    // (lookpass6: the look is the device's hour nudged ≤ 1.5 h toward that part of the day's best light — no sunny title over a night world)
    const off = (() => { let d = (tl.lk - tl.local) * 24; d -= Math.round(d / 24) * 24; return Math.abs(d); })();
    t.check("the title is drawn near the device's hour (≤ 1.5 h, its best light), the real clock under it is the device's", tl.lk != null && off <= 1.51 && Math.abs(tl.clock - tl.local) < 0.02, JSON.stringify(Object.assign({ off }, tl)));
    t.check("the title shows the home street (not left hidden from the loading camera)", tl.street, JSON.stringify(tl));
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: starts on foot at home", 20000)) return;
    await t.frames(30);
    const tp = await g(`(() => { const lc = ctx.places.debug.localClock(), A = ctx.atmos.info(); let d = A.clock - lc; d -= Math.round(d); return { clock: +A.clock.toFixed(3), local: +lc.toFixed(3), d: +d.toFixed(3) }; })()`);
    t.check("after PLAY the game's clock is the device's time (the title's look never leaks into it)", Math.abs(tp.d) < 0.05, JSON.stringify(tp));
    await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`);
    await t.frames(20);
    const hud = await t.L(`(() => { const q = s => document.querySelector(s);
      return { hearts: q("#hearts") ? q("#hearts").querySelectorAll("svg.ic").length : -1, heartsText: q("#hearts") ? q("#hearts").textContent : "",
        coin: !!q("#hud .hud-tl svg.ic-coin"), phone: !!q("#phoneBtn svg.ic"), pause: !!q("#pauseBtn svg.ic") }; })()`);
    t.check("❤️ the hearts are drawn (an SVG each), the emoji kept as text", hud.hearts >= 3 && /❤️/.test(hud.heartsText), JSON.stringify(hud));
    t.check("🟡 the coin pill shows the drawn coin", hud.coin);
    t.check("📱 the phone button + ❚❚ pause are drawn icons", hud.phone && hud.pause, JSON.stringify(hud));
    // (on her very first start no ✋ is offered until she takes a step, or 20 s: world/depart.js › firstStart)
    await t.until(`!(__lulu3d.ctx.firstStart && __lulu3d.ctx.firstStart("still"))`, "the first step is over", 30000); await t.frames(5);
    // (the foot layer writes its own prompt every frame: check whatever it says now — at the home start "👣 🏠 GO INSIDE")
    const pr = await t.L(`(() => { const p = document.querySelector("#slot-bottom .prompt"); return p ? { svgs: p.querySelectorAll("svg.ic").length, text: p.textContent } : null; })()`);
    t.check("✋ a prompt's emoji are drawn icons, its words stay", !!pr && pr.svgs >= 1 && /[A-Za-z]{3}/.test(pr.text), JSON.stringify(pr));
    const miss = await t.L(`import("./js/core/icons.js").then(m => [...m.MISSES].map(([e, n]) => e + "×" + n).join(" "))`);
    console.log("    (emoji on screen with no drawing yet: " + (miss || "none") + ")");

    // 🗨️ the dialogue box: the speaker's own face (Ima at the door, a step away), a name plate; a note shows a drawn icon
    await t.L(`import("./js/core/dialog.js").then(m => { m.say("Ima", "Be home for dinner, Lulu! And take a sweater.", { emoji: "👩", color: "#8E5CC2" }); return true; })`);
    await t.frames(30);
    const dl = await t.L(`import("./js/core/portrait.js").then(m => ({ face: !!document.querySelector("#dialog.open .who canvas.dlg-face"), icon: !!document.querySelector("#dialog.open .who svg.ic"), name: document.querySelector("#dialog .name").textContent, text: document.querySelector("#dialog .text").textContent, ps: m.PS }))`);
    t.check("🗨️ a line from someone standing near shows HER face (a rendered portrait), the name + the words intact", dl.face && !/^lulu/i.test(dl.ps.who || "") && dl.name === "Ima" && /sweater/.test(dl.text), JSON.stringify(dl));
    await shot("up-noon-dialog");
    await t.L(`import("./js/core/dialog.js").then(m => { m.say("Note", "Milk, eggs, challah.", { emoji: "📋" }); return true; })`);
    await t.frames(4);
    const dn = await t.L(`({ face: !!document.querySelector("#dialog.open .who canvas"), icon: !!document.querySelector("#dialog.open .who svg.ic-list") })`);
    t.check("…a note (not a person) never guesses a face: the drawn icon", !dn.face && dn.icon, JSON.stringify(dn));
    await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
    // motion: a lost heart breaks then settles empty; coins count up to the new number and the pill bumps
    await g(`(ctx.G.hearts = Math.max(1, (ctx.G.maxHearts || 3) - 1), L3.H.setHearts(ctx.G.hearts, ctx.G.maxHearts || 3), true)`);
    await t.frames(2);
    const hb = await t.L(`document.querySelectorAll("#hearts .hrt.breaking").length`);
    await t.L(`new Promise(r => setTimeout(r, 700))`);
    const ha = await t.L(`({ br: document.querySelectorAll("#hearts .hrt.breaking").length, empty: document.querySelectorAll("#hearts .hrt.empty").length, text: document.getElementById("hearts").textContent })`);
    t.check("💔 a lost heart breaks, then settles to an empty slot", hb === 1 && ha.br === 0 && ha.empty === 1 && /❤️🤍$/.test(ha.text), JSON.stringify({ hb, ha }));
    await g(`(ctx.G.hearts = ctx.G.maxHearts || 3, L3.H.setHearts(ctx.G.hearts, ctx.G.maxHearts || 3), true)`);
    const cc = await t.L(`(() => { const c = document.getElementById("coins"), v0 = +c.textContent; window.__lulu3d.addCoins(200, "test");
      return new Promise(r => setTimeout(() => { const mid = +c.textContent, bump = c.parentElement.classList.contains("bump"); setTimeout(() => r({ v0, mid, end: +c.textContent, bump }), 600); }, 120)); })()`);
    t.check("🟡 coins count up to the new number (and the pill bumps)", cc.mid > cc.v0 && cc.mid < cc.v0 + 200 && cc.end === cc.v0 + 200 && cc.bump, JSON.stringify(cc));
    // cheap on phones: a steady HUD doesn't keep re-swapping its emoji (features that rewrite the same text each frame
    // would make the watcher rebuild icons every frame)
    const sw0 = await t.L(`import("./js/core/icons.js").then(m => m.STATS.swaps)`);
    await t.frames(150);
    const sw1 = await t.L(`import("./js/core/icons.js").then(m => m.STATS.swaps)`);
    t.check("no churn: ≤ 15 icon swaps in 5 s of a steady HUD on foot", sw1 - sw0 <= 15, `${sw1 - sw0} swaps`);
    const VIEWS = [["up", 390, 844], ["side", 844, 390]];
    // ICON_VIEWS=1: also a tablet (upright + sideways) and a TV — the overlap check runs on every size
    const MORE = process.env.ICON_VIEWS ? [["tab", 820, 1180], ["tabside", 1180, 820], ["tv", 1920, 1080]] : [];
    for (const [v, w, h] of VIEWS.concat(MORE)) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(6);
      const ov = await t.L(OVERLAP);
      t.check(`${v} ${w}×${h} on foot: the HUD's corner pieces don't overlap each other or leave the screen`, !ov.bad.length, JSON.stringify(ov));
      for (const tod of ["noon", "night"]) {
        await g(`(ctx.atmos.debug.time("${tod}"), true)`);
        await t.frames(6);
        await g(`(L3.H.prompt(ctx.foot.active ? "✋ 💃 dance for the crowd" : ""), true)`);
        await t.frames(2);
        await shot(`${v}-${tod}-foot`);
      }
      await g(`(ctx.atmos.debug.time("noon"), L3.H.prompt(""), true)`);
    }
    // in the car
    await g(`(ctx.foot.debug.getIn ? ctx.foot.debug.getIn() : ctx.foot.end("test"), true)`);
    if (await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 20000)) {
      await g(`(ctx.G.score = 12345, true)`);
      const c0 = await t.L(`import("./js/core/icons.js").then(m => m.STATS.swaps)`);
      await t.frames(150);
      const c1 = await t.L(`import("./js/core/icons.js").then(m => m.STATS.swaps)`);
      t.check("no churn: ≤ 15 icon swaps in 5 s of a steady HUD in the car", c1 - c0 <= 15, `${c1 - c0} swaps`);
      for (const [v, w, h] of VIEWS.concat(MORE)) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(6);
        const oc = await t.L(OVERLAP);
        t.check(`${v} ${w}×${h} in the car: the HUD's corner pieces don't overlap each other or leave the screen`, !oc.bad.length, JSON.stringify(oc));
        for (const tod of ["noon", "night"]) {
          if (MORE.some(m => m[0] === v) && tod === "night") continue;
          await g(`(ctx.atmos.debug.time("${tod}"), true)`);
          await t.frames(8);
          await shot(`${v}-${tod}-car`);
        }
      }
      await g(`(ctx.atmos.debug.time("noon"), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(`(L3.H.toast("+25 💰 Great tip!", "gold", { prio: 3 }), L3.H.banner("<b>🏙️ WELCOME TO LAKEWOOD</b><small>Pop.: Yes</small>", 2, { key: "t", prio: 2 }), true)`);
      await t.until(`document.querySelector("#toasts .toast")`, "the toast shows", 6000);
      const tb = await t.L(`({ toast: document.querySelectorAll("#toasts svg.ic").length, banner: document.querySelectorAll("#banner svg.ic").length })`);
      t.check("a toast's + a banner's emoji are drawn", tb.toast >= 1 && tb.banner >= 1, JSON.stringify(tb));
      await shot("up-noon-toast");
      await g(`(L3.H.hideBanner(), true)`);
    }
    // the phone
    await t.page.setViewportSize({ width: 390, height: 844 });
    await g(`(ctx.phone.openPhone(), true)`);
    await t.frames(20);
    const ph = await t.L(`(() => { const tiles = [...document.querySelectorAll(".lp-grid .lp-app")]; return { n: tiles.length, drawn: tiles.filter(b => b.querySelector("svg.ic")).length }; })()`);
    t.check("📱 the phone's home screen: every app tile is a drawn icon", ph.n > 0 && ph.drawn === ph.n, JSON.stringify(ph));
    await shot("up-noon-phone");
    for (const app of ["jobs", "map", "contacts"]) {
      await g(`(ctx.phone.openPhone("${app}"), true)`);
      await t.frames(12);
      await shot("up-noon-phone-" + app);
      await g(`(ctx.phone.closePhone(), ctx.phone.openPhone(), true)`);
      await t.frames(6);
    }
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(10);
    await shot("side-noon-phone");
    await g(`(ctx.phone.closePhone ? ctx.phone.closePhone() : 0, true)`);
    await t.frames(10);
    // the pause menu
    for (const [v, w, h] of VIEWS.concat(MORE)) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.L(`(document.getElementById("pauseBtn").click(), 0)`);
      await t.frames(10);
      await shot(`${v}-noon-pause`);
      const pf = await t.L(`(() => { const c = document.querySelector("#screenCard.pause-card"); if (!c) return null; const bad = [];
        for (const b of c.querySelectorAll(".btn")) { const r = b.getBoundingClientRect(); if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) bad.push("off " + b.textContent.trim().slice(0, 20)); }
        if (c.scrollHeight > c.clientHeight + 2) bad.push("scrolls " + c.scrollHeight + ">" + c.clientHeight);
        return { n: c.querySelectorAll(".btn").length, bad }; })()`);
      t.check(`${v} ${w}×${h}: the pause menu fits one screen (every button on it, no scroll)`, pf && pf.n > 2 && !pf.bad.length, JSON.stringify(pf));
      if (v === "up") {
        await t.click(/Settings/); await t.frames(10);
        const st = await t.L(`(() => { const c = document.querySelector("#screenCard.settings-card"); return c ? { rows: c.querySelectorAll(".setting").length, drawn: c.querySelectorAll(".setting svg.ic").length } : null; })()`);
        t.check("⚙️ settings rows lead with drawn icons", !!st && st.drawn >= Math.min(8, st.rows), JSON.stringify(st));
        await shot("up-noon-settings");
        await t.key("Escape"); await t.frames(6);
      }
      await t.key("Escape");
      await t.frames(10);
    }
    // a man / woman joined on to an icon ("💇‍♂️"): the whole of it is swapped, no ♂ left standing in the words
    const zwj = await t.L(`import("./js/core/icons.js").then(m => ["💇\u200D♂️ And zee", "🏃\u200D♀️ run", "💇 x"].map(x => { const d = document.createElement("div"); d.innerHTML = m.iconize(x); return d.querySelectorAll(".ie").length + [...d.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(""); }).join("|"))`);
    t.check("an icon with a ♂ / ♀ joined on leaves no loose sign behind", zwj === "1 And zee|1 run|1 x", zwj);
    // 🗨️ she speaks right at a wall, in a room: her face, never the wall's (the lens stood behind it)
    await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => L3.setState("title") })), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && window.__interiors.room && window.__interiors.room.lulu`, "home, inside", 60000)) return;
    await t.frames(10);
    const wall = await t.L(`import("./js/core/portrait.js").then(m => { const rt = window.__interiors.room, o = rt.lulu.obj;
      o.position.set(2, 0, 2); for (let i = 0; i < 300; i++) { o.position.x += 0.05; rt.collide(o.position, 0.32); } o.rotation.y = Math.PI / 2; o.updateMatrixWorld(true);
      const cv = m.portrait("LULU", { person: rt.lulu }); if (!cv) return null; const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"); x.drawImage(cv, 0, 0, 40, 40);
      const d = x.getImageData(10, 32, 20, 8).data; let blue = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 40) blue++; return +(blue / (d.length / 4)).toFixed(2); })`);
    t.check("🗨️ right at a wall her portrait is still her (her blouse under her face, not the wall)", wall > 0.3, String(wall));
    // …and a face taken after the frame was drawn (a line said when a promise lands) leaves the picture as it was: it stood big in the corner for one frame
    await t.L(`Promise.all([import("./js/core/portrait.js"), import("./js/core/ctx.js")]).then(([m, C]) => { const rt = window.__interiors.room, { ctx } = window.__lulu3d, D = ctx.renderer.domElement;
      const grab = () => { const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"), n = Math.round(130 * ctx.renderer.getPixelRatio()); x.drawImage(D, 0, D.height - n, n, n, 0, 0, 40, 40); return x.getImageData(0, 0, 40, 40).data; };
      let done = false; C.hook("prerenderView", () => { if (done) return; done = true; Promise.resolve().then(() => {
      const n0 = m.PS.drawn; m.portrait("Ima", { person: rt.byId.ima.p }); const b = grab(); ctx.repaint(); const a = grab(); let off = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) off++;
      window.__corner = { drawn: m.PS.drawn - n0, off: +(off / 1600).toFixed(2) }; }); }); return true; })`);
    await t.until(`!!window.__corner`, "a frame, then a face", 8000); const corner = await t.L(`window.__corner || {}`);
    t.check("🗨️ a portrait taken after the frame leaves no big face in the corner of the screen", corner.drawn === 1 && corner.off < 0.05, JSON.stringify(corner));
    // somebody who only turns their HEAD to her (Ima at the stove): their face, not the back of it (one portrait is kept for a whole talk)
    const LOOKS = `(() => { const rt = window.__interiors.room, q = rt.byId.ima, p = q.p, o = p.obj, S = (window.__stay = window.__stay || (q.post = () => { o.rotation.y = window.__yaw; }, o.rotation.y)); window.__yaw = S; const a = S - 1.7; rt.lulu.obj.position.set(o.position.x + Math.sin(a) * 1.6, 0, o.position.z + Math.cos(a) * 1.6); p.lookAt(rt.lulu.obj.position.x, rt.lulu.obj.position.z, 3); return true; })()`;
    for (let i = 0; i < 6; i++) { await t.L(LOOKS); await t.frames(4); }
    const face = await t.L(`import("./js/core/portrait.js").then(m => { const now = performance.now; performance.now = () => now.call(performance) + 12e4; let cv; try { cv = m.portrait("Ima", { person: window.__interiors.room.byId.ima.p }); } finally { performance.now = now; delete performance.now; } if (!cv) return -1; const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"); x.drawImage(cv, 0, 0, 40, 40); const d = x.getImageData(8, 12, 24, 20).data; let n = 0, k = 0; for (let i = 0; i < d.length; i += 4) { k++; if (d[i] > 110 && d[i] > d[i + 1] * 1.1 && d[i + 1] > d[i + 2] * 0.95 && d[i + 1] > d[i] * 0.5) n++; } return +(n / k).toFixed(2); })`);
    t.check(`🗨️ she only turned her head: the portrait is her face (${face} of it skin), not her hair`, face > 0.2);
    // …and one who looks DOWN just then (Sergeant Mizrahi at his papers was the top of his cap for the whole talk)
    const down = await t.L(`import("./js/core/portrait.js").then(m => { const now = performance.now; performance.now = () => now.call(performance) + 24e4; let cv; const V = window.__interiors.room.byId.ima.p.vis, v1 = V[1]; V[1] = 0.8; window.__interiors.room.byId.ima.p.livelyFace(); try { cv = m.portrait("Ima", { person: window.__interiors.room.byId.ima.p }); } finally { V[1] = v1; performance.now = now; delete performance.now; } if (!cv) return -1; const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"); x.drawImage(cv, 0, 0, 40, 40); const d = x.getImageData(8, 12, 24, 20).data; let n = 0, k = 0; for (let i = 0; i < d.length; i += 4) { k++; if (d[i] > 110 && d[i] > d[i + 1] * 1.1 && d[i + 1] > d[i + 2] * 0.95 && d[i + 1] > d[i] * 0.5) n++; } return +(n / k).toFixed(2); })`);
    t.check(`🗨️ she looks down at her work: the portrait is still her face (${down} skin; ${face} looking up)`, down > face * 0.75);
    // …and one taken between two frames, when the next would not draw (a paused picture, shaders on their way): that frame draws, or the whole screen is sky-blue until something does
    const next = await t.L(`Promise.all([import("./js/core/portrait.js"), import("./js/core/testclock.js")]).then(([m, K]) => new Promise(done => { const { ctx } = window.__lulu3d, rt = window.__interiors.room, I = ctx.renderer.info.render, every = K.TC.every; K.TC.every = 1e6;
      setTimeout(() => { const n0 = m.PS.drawn; try { performance.now = (f => () => f.call(performance) + 6e4)(performance.now); m.portrait("Lulu", { person: rt.lulu }); delete performance.now; } catch (e) { return done({ err: String(e) }); } const f0 = I.frame, g0 = ctx.frames, t0 = Date.now();
        const look = () => { if (ctx.frames - g0 < 3 && Date.now() - t0 < 8000) return requestAnimationFrame(look); K.TC.every = every; done({ face: m.PS.drawn - n0, frames: ctx.frames - g0, draws: I.frame - f0 }); }; look(); }, 60); }))`);
    t.check("🗨️ …and one taken between two frames is painted over by the very next", next.face === 1 && next.frames >= 1 && next.draws >= 1, JSON.stringify(next));
    // …and set down somewhere and speaking in the same frame, measured for the first time (at the court's metal detector her face was a piece of wall, for the whole visit)
    const setDown = await t.L(`import("./js/core/portrait.js").then(m => { const rt = window.__interiors.room, o = rt.lulu.obj, at = o.position.clone(), ry = o.rotation.y, now = performance.now; o.traverse(k => { if (k.isSkinnedMesh) k.boundingBox = null; });
      const blue = dt => { performance.now = () => now.call(performance) + dt; let cv; try { cv = m.portrait("LULU", { person: rt.lulu }); } finally { performance.now = now; delete performance.now; } const c = document.createElement("canvas"); c.width = c.height = 40; const x = c.getContext("2d"); x.drawImage(cv, 0, 0, 40, 40); const d = x.getImageData(10, 32, 20, 8).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 40) n++; return +(n / (d.length / 4)).toFixed(2); };
      o.position.set(2, 0, 2); o.rotation.y = 0; const first = blue(40e4), again = blue(48e4); o.position.copy(at); o.rotation.y = ry; o.updateMatrixWorld(true); return { first, again }; })`);
    t.check("🗨️ set down somewhere and speaking at once: her face, then and afterwards", setDown.first > 0.3 && setDown.again > 0.3, JSON.stringify(setDown));
  },
};
