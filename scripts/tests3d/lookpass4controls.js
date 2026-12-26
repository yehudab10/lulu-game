// 🎮 LOOKPASS 4 › CONTROLS AS A PICTURE, NOT A TABLE (ci/lookpass4-controls, 2026-12-16 — golden rule 12): the button
// guide was a 3-column wall of text (upright, labels wrapped to four lines). Now:
//   • tabs Touch · Controller · Keyboard; a touch phone opens on Touch — a DRAWN picture of its two layouts (driving, on foot);
//   • Controller / Keyboard: rows grouped Driving / On foot / Anywhere, a drawn button + a short name (≤ 2 lines on a phone);
//   • the long notes the features add stay as hidden text (the other tests' /carjack/ /Ride trick/ still find them);
//   • it fits: on screen, no sideways scroll, at 390×844 / 844×390 / 667×375. No bindings change.
module.exports = {
  name: "lookpass4controls",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const at = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); };
    const open = async () => { await g(`(L3.openView("home"), true)`); await t.frames(4); await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(2); await g(`L3.openMenuItem("title", "controls")`); await t.frames(10); };
    const fits = () => t.L(`(() => { const c = document.getElementById("screenCard"); if (!c || !c.classList.contains("controls-card")) return null; const r = c.getBoundingClientRect();
      const rows = [...c.querySelectorAll(".ctl-t")].map(e => ({ t: e.textContent, h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight) || 17 }));
      return { tab: (c.querySelector(".ctl-tab.on") || {}).dataset?.ct, figs: c.querySelectorAll(".ctl-ph svg").length, groups: c.querySelectorAll(".ctl-g").length, rows: rows.length,
        tall: rows.filter(x => x.h > x.lh * 2.2).map(x => x.t.slice(0, 30)), over: c.scrollWidth - c.clientWidth, on: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 }; })()`);
    for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
      await at(w, h);
      await open();
      const a = await fits();
      t.check(`${w}×${h} touch: the controls open on the Touch tab — a drawing of both layouts (${JSON.stringify(a)})`, !!a && a.tab === "touch" && a.figs === 2 && a.over <= 1 && a.on);
      await t.shot(`touch-${w}x${h}`);
      await t.L(`document.getElementById("ctlTab_pad").click()`); await t.frames(6);
      const b = await fits();
      t.check(`${w}×${h} controller tab: rows grouped (Driving · On foot · Anywhere), each name ≤ 2 lines, it fits (${JSON.stringify(b)})`, !!b && b.tab === "pad" && b.groups === 3 && b.rows >= 15 && !b.tall.length && b.over <= 1 && b.on);
      await t.shot(`pad-${w}x${h}`);
      await t.L(`document.getElementById("ctlTab_keyboard").click()`); await t.frames(6);
      const k = await fits();
      t.check(`${w}×${h} keyboard tab too (${JSON.stringify(k)})`, !!k && k.tab === "keyboard" && k.groups === 3 && !k.tall.length && k.over <= 1);
      await t.shot(`keys-${w}x${h}`);
      await t.tap(1); await t.frames(6);
    }
    // the drawing is the REAL layout: every drawn button within 3 % of the screen of where the game puts it (upright + sideways,
    // driving + on foot) — a layout change that forgets the drawing fails here
    const ID = { STEER: "stickBase", WALK: "stickBase", NITRO: "tBoost", HONK: "tHonk", CAM: "tCam", REVERSE: "tBrake", GAS: "tGas", HAND: "tx_foot_hand", EMOTE: "tx_partyChat", ROLL: "tRoll", JUMP: "tJump" };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.foot.active`)) await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`);
    for (const mode of ["drive", "foot"]) {
      if (mode === "foot") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
      for (const [shape, w, h] of [["up", 390, 844], ["side", 844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(20);
        const off = await t.L(`import("./js/core/screens.js").then(m => { const ID = ${JSON.stringify(ID)}, bad = [];
          for (const [k, x, y, w, h, name] of m.TOUCH_AT[${JSON.stringify(shape)}][${JSON.stringify(mode)}]) { const e = document.getElementById(ID[name]); if (!e || !e.checkVisibility()) { bad.push(name + ": not on screen"); continue; }
            const r = e.getBoundingClientRect(), W = innerWidth, H = innerHeight, d = Math.max(Math.abs(r.left / W - x), Math.abs(r.top / H - y), Math.abs(r.width / W - w), Math.abs(r.height / H - h));
            if (d > 0.03) bad.push(name + " off by " + d.toFixed(3)); } return bad; })`);
        t.check(`the drawn ${mode === "drive" ? "driving" : "on-foot"} layout (${shape}) is where the real buttons are (${JSON.stringify(off)})`, off.length === 0);
      }
    }
    // every row has a button, and a button does one thing in a column ("— Map / scrapbook"; "Look behind" stood On foot, where it does nothing, with the same R3 as the row over it)
    for (const kind of ["pad", "keyboard"]) {
      const o = await t.L(`import("./js/core/screens.js").then(m => { const d = document.createElement("div"); d.innerHTML = m.controlsHtml("${kind}"); return [...d.querySelectorAll(".ctl-g")].map(g => ({ id: g.className, rows: [...g.querySelectorAll(".ctl-r")].map(r => [r.querySelector(".glyph").textContent.trim(), r.querySelector(".ctl-t").textContent]) })); })`);
      const none = o.flatMap(g => g.rows).filter(r => !r[0] || r[0] === "—"), twice = o.flatMap(g => g.rows.filter((r, i) => g.rows.findIndex(q => q[0] === r[0]) !== i)), at = (o.find(g => g.rows.some(r => /Look behind/.test(r[1]))) || {}).id;
      t.check(`the ${kind} guide: every row has a button, none twice in a column, "Look behind" with the driving`, !none.length && !twice.length && /ctl-drive/.test(at || ""), JSON.stringify({ none, twice, at }));
    }
    const html = await t.L(`import("./js/core/screens.js").then(m => m.controlsHtml())`);
    t.check("the long notes stay as hidden text (carjack, Ride trick, Bail out, Jump, Look around, the phone)", /carjack/.test(html) && /Ride trick/.test(html) && /bail out/i.test(html) && /Jump/.test(html) && /Look around/.test(html) && /Lulu's phone/.test(html));
    t.check("no row says 'On foot:' twice (the group says it)", !/On foot: /.test(html.replace(/<span class="ic-vh">.*?<\/span>/g, "")));
  },
};
