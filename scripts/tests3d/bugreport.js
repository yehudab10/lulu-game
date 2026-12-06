// 🐞 THE TESTER'S BUG BUTTON (features/bugreport — the owner, 2026-12-06: "I have a QA analyst who wants to be able to
// collaborate with you and report bugs … It needs to be a simple way to do it … He plays on both pc and android").
// A phone held sideways (844×390), a real finger:
//   • the 🐞 tab is there on the title and in the world: on screen, on top, touching no other button
//   • a tap → the box opens, the game is paused, the picture of that moment is a real picture (not one flat colour)
//   • typing a sentence types it (the car doesn't steer, the box stays, Escape isn't "back")
//   • Send → GitHub's bug form in a new tab: the right repo + template, her sentence, the game details (version, where,
//     device, what is on screen, an error the page logged), an address a browser takes
//   • Cancel → the box is gone and the game runs again
//   • a PC: F8 opens it, a controller walks its buttons, ○ closes; ❚❚ has a 🐞 row
//   • a player (no ?qa=1 — here: the feature not asked for by name) never sees any of it
module.exports = {
  name: "bugreport",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=bugreport,world,law",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const tab = () => t.L(`(() => { const b = document.getElementById("qaTab"); if (!b) return null; const r = b.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const seen = e => { const q = e.getBoundingClientRect(); return q.width > 8 && q.height > 8 && (e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true); };
      const others = [...document.querySelectorAll("button, .tbtn, .nav")].filter(e => e !== b && !e.closest("#qaBox") && seen(e)).map(e => ({ r: e.getBoundingClientRect(), t: (e.id || e.textContent || "").trim().slice(0, 16) }));
      const hit = others.filter(o => !(o.r.right <= r.left || r.right <= o.r.left || o.r.bottom <= r.top || r.bottom <= o.r.top)).map(o => o.t);
      return { top: top === b, inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, w: Math.round(r.width), h: Math.round(r.height), hit }; })()`);
    const tapEl = async sel => { const p = await t.L(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`); await t.page.touchscreen.tap(p[0], p[1]); await t.frames(4); };
    const boxOpen = () => t.L(`!!document.getElementById("qaBox")`);

    // ── the title ──
    t.check("the tester's switch is on (asked for by name)", await g(`ctx.bugreport && ctx.bugreport.on === true`));
    await t.page.waitForTimeout(700);                       // (the tab finds a free spot on its own clock)
    let T = await tab();
    t.check("title: the 🐞 tab is on screen, on top, a finger-sized target, touching no other button", !!T && T.top && T.inView && T.w >= 30 && T.h >= 40 && T.hit.length === 0, JSON.stringify(T));
    if (t.shot) await t.shot("title");

    // ── in the world ──
    await g(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(ctx.law.hold(99999), true)`);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(8); await t.page.waitForTimeout(700);
    T = await tab();
    t.check("driving (touch layout): the 🐞 tab is on screen, on top, touching no other button", !!T && T.top && T.inView && T.hit.length === 0, JSON.stringify(T));
    await t.L(`(window.dispatchEvent(new ErrorEvent("error", { message: "test: the widget fell over" })), 0)`);

    // ── a tap ──
    const steer0 = await g(`ctx.car.d`);
    await tapEl("#qaTab");
    t.check("a tap on 🐞 → the box opens and the game is paused", await boxOpen() && await g(`ctx.paused === true`), `open ${await boxOpen()} paused ${await g(`ctx.paused`)}`);
    if (!await boxOpen()) return;
    const pic = await g(`(() => { const c = ctx.bugreport.debug.S.shot; if (!c) return null; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, seen = new Set();
      for (let i = 0; i < d.length; i += 4 * 997) seen.add((d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4)); return { w: c.width, h: c.height, colours: seen.size, img: (document.getElementById("qaShot") || {}).src ? document.getElementById("qaShot").src.slice(0, 22) : "" }; })()`);
    t.check("the picture of that moment is a real picture (the 3D view, many colours), shown in the box", !!pic && pic.w >= 640 && pic.colours >= 12 && /^data:image\/jpeg/.test(pic.img), JSON.stringify(pic));
    const fit = await t.L(`(() => { const c = document.querySelector("#qaBox .qa-card").getBoundingClientRect(); const bs = [...document.querySelectorAll("#qaBox button, #qaBox textarea")].map(b => b.getBoundingClientRect());
      return { card: c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight, all: bs.every(r => r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= 0 && r.bottom <= innerHeight), small: Math.min(...bs.map(r => r.height)) }; })()`);
    t.check("the box fits a sideways phone: every control on screen, finger-sized", fit.card && fit.all && fit.small >= 44, JSON.stringify(fit));
    if (t.shot) await t.shot("box");
    if (process.argv.includes("--shots")) {                  // (the picture the tester gets, for a person to judge)
      const png = await g(`ctx.bugreport.debug.S.shot ? ctx.bugreport.debug.S.shot.toDataURL("image/png") : ""`);
      if (png) { const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..", "..", "smoke-shots"); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "3d-bugreport-picture.png"), Buffer.from(png.split(",")[1], "base64")); }
    }

    // ── typing is typing ──
    await t.page.click("#qaWhat");
    await t.page.keyboard.type("The 2x bar stayed on after I walked into the bank & back.");
    await t.frames(6);
    const typed = await t.L(`document.getElementById("qaWhat").value`);
    t.check("typing a sentence types it — the box stays, the game stays paused, nothing in the game heard the keys", typed === "The 2x bar stayed on after I walked into the bank & back." && await boxOpen() && await g(`ctx.paused === true && L3.state === "playing"`), JSON.stringify(typed));

    // ── Send ──
    await t.L(`(window.__opened = [], window.open = (u, n) => { window.__opened.push(String(u)); return {}; }, 0)`);
    await tapEl("#qaSend");
    await t.until(`window.__opened.length > 0 && __lulu3d.ctx.bugreport.debug.S.sent > 0`, "Send opens the bug form", 20000);
    const url = (await t.L(`window.__opened`))[0] || "";
    let q = null; try { q = new URL(url); } catch (e) { q = null; }
    const P = k => (q ? q.searchParams.get(k) || "" : "");
    t.check("Send → GitHub's bug form for this repo, the bug template", !!q && q.origin === "https://github.com" && q.pathname === "/yehudab10/lulu-game/issues/new" && P("template") === "bug.yml", url.slice(0, 90));
    t.check("…with her sentence as the report + the start of the title", P("what") === typed && P("title").startsWith("🐞 The 2x bar stayed on"), JSON.stringify([P("title"), P("what")]));
    const d = P("details");
    t.check("…and the game details: version, where she is, what she drives, the world, the device", /^version: page \d{4}-\d\d-\d\d/.test(d) && /where: state playing.* region (us|il)$/m.test(d) && /her: driving · car pink/.test(d) && /world: clock /.test(d) && /device: 844×390/.test(d), d.slice(0, 420));
    t.check("…what is on the screen (words + where), and the error the page logged", /on screen:\n {2}\S+ \[\d+,\d+,\d+,\d+\]/.test(d) && /error: test: the widget fell over/.test(d), d.slice(-300));
    t.check("…in an address a browser + GitHub take (< 7000 characters), the device picked", url.length < 7000 && ["Android phone", "PC", "iPhone app"].includes(P("device")), `${url.length} · ${P("device")}`);
    const note = await t.L(`(document.getElementById("qaNote") || {}).textContent || ""`);
    t.check("the box says what happened to the picture", /picture/i.test(note) && /form/i.test(note), note);
    if (t.shot) await t.shot("sent");

    // ── Cancel ──
    await tapEl("#qaClose");
    t.check("Cancel → the box is gone, the game runs again", !(await boxOpen()) && await g(`ctx.paused === false && L3.state === "playing"`), `paused ${await g(`ctx.paused`)}`);
    t.check("the car never steered through any of it", Math.abs((await g(`ctx.car.d`)) - steer0) < 1.2, `${steer0} → ${await g(`ctx.car.d`)}`);

    // ── a PC: F8 + a controller ──
    await t.page.keyboard.press("F8"); await t.frames(6);
    t.check("F8 opens the box", await boxOpen());
    const foc = () => t.L(`(document.querySelector("#qaBox button.focus") || {}).id || ""`);
    await t.tap(13); const f1 = await foc(); await t.tap(13); const f2 = await foc();
    t.check("a controller walks the box's buttons", !!f1 && !!f2 && f1 !== f2, `${f1} → ${f2}`);
    await t.tap(1); await t.frames(4);
    t.check("○ closes it and the game runs", !(await boxOpen()) && await g(`ctx.paused === false`));
    await t.tap(9); await t.frames(6);
    const row = await t.L(`[...document.querySelectorAll("#screenCard button")].some(b => /Report a bug/.test(b.textContent))`);
    t.check("❚❚ has a 🐞 Report a bug row", row);
    await t.click(/Report a bug/); await t.frames(6);
    t.check("…it opens the box over the pause menu; closing it leaves her in the pause menu", await boxOpen() && await g(`ctx.paused === true`));
    await t.L(`(document.getElementById("qaClose").click(), 0)`); await t.frames(4);
    t.check("(still paused: it was her pause, not the box's)", !(await boxOpen()) && await g(`ctx.paused === true`));

    // ── a player ──
    await t.boot("&enable=world,law");
    t.check("a player (the switch never set): no 🐞 tab, no row, the switch reads off", await t.L(`!document.getElementById("qaTab")`) && await g(`ctx.bugreport.on === false`));
  },
};
