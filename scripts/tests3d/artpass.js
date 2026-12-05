// 🎨 ARTPASS (ci/artpass, 2026-12-05 — AGENTS golden rule 12: show, don't write; nothing covers the subject).
// Pins the new-player fixes:
//   1. the first home start on a touch phone: no sentence strip — a drawn thumb walks the WALK pad (core/coach.js), then,
//      at her car, taps the ✋ button; gone once she's in;
//   2. the first-drive tutorial card shows the move (a drawn, animated control) + ONE word, not a paragraph (the old
//      sentences are hidden text), and it's compact;
//   3. a prompt is one or two words: a plain-words tail after " — " is hidden text; a price / a lock stays;
//   4. room speech bubbles slide off signs / menu boards (the pizza shop's menu board).
// ARTPASS_SHOTS=1 → 3d/docs/qa/artpass-after-t<nn>-*.png
const path = require("path");
const SHOTS = !!process.env.ARTPASS_SHOTS;

module.exports = {
  name: "artpass",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    let n = 0;
    const shot = async what => { if (!SHOTS) return; n++; await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `artpass-after-t${String(n).padStart(2, "0")}-${what}-2026-12-05.png`) }); };
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const coach = () => t.L(`import("./js/core/coach.js").then(m => m.coachState())`);
    // the words a player SEES: the text minus the hidden (.ic-vh / .vh) spans
    await t.L(`(window.__vis = e => { const c = e.cloneNode(true); c.querySelectorAll(".ic-vh, .vh").forEach(x => x.remove()); return c.textContent.replace(/\\s+/g, " ").trim(); }, 0)`);
    await touch();
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY → at home on foot", 30000)) return;
    await touch();
    await t.frames(30);

    // ── 1. the first home start: the coach, no strip ──
    const hint = await t.L(`(() => { const e = document.getElementById("padHint"); return e && !e.classList.contains("hidden") ? e.textContent.trim() : ""; })()`);
    t.check(`the first start on touch: no sentence strip at the bottom (${JSON.stringify(hint)})`, !hint);
    let c = await coach();
    t.check(`…a drawn thumb walks the WALK pad instead (${JSON.stringify(c)})`, !!c && c.kind === "walk" && c.target === "stickBase");
    t.check("…the coach is a picture, not words", await t.L(`(() => { const e = document.getElementById("coachOn"); return !!e && !!e.querySelector("svg.coach-pic") && e.innerText.trim() === ""; })()`));
    await shot("home-coach");
    // ── 5. (landing 2) the objective line: one line, the distance a small chip; emoji in bubbles + toasts drawn or hidden ──
    await t.frames(10);
    const ol = await t.L(`(() => { const l = document.getElementById("objLine"); if (!l) return null; const d = l.querySelector(".obj-dist"); const m = l.querySelector(".obj-main"); const r = m && m.getBoundingClientRect();
      return { dist: d ? d.textContent : null, vis: window.__vis(m), h: r ? Math.round(r.height) : 0 }; })()`);
    t.check(`the objective line ends in a distance chip (${JSON.stringify(ol)})`, !!ol && !!ol.dist && /\d|here/.test(ol.dist));
    t.check("…on one line (≤ 40 px tall)", !!ol && ol.h > 0 && ol.h <= 40);
    const raw = /\p{Extended_Pictographic}/u;
    const bub = await t.L(`(() => { ctx = __lulu3d.ctx; ctx.foot.bubble(ctx.foot.obj, "Circling is fun. ⭕ Wheee 🌀", 3); const e = [...document.querySelectorAll("#footBubbles .fbub")].pop(); return e ? { vis: window.__vis(e), all: e.textContent, icons: e.querySelectorAll(".ie svg, .ie-x").length } : null; })()`);
    t.check(`a speech bubble shows no raw emoji (${bub && JSON.stringify(bub.vis)})`, !!bub && !raw.test(bub.vis) && /⭕/.test(bub.all) && bub.icons > 0);
    await g(`(ctx.hud ? true : true)`);
    await t.L(`import("./js/hud.js").then(H => { H.toast("🛍 ♥ Round pink rug −45", "", { prio: 3 }); return 1; })`);
    await t.frames(4);
    const to = await t.L(`(() => { const e = [...document.querySelectorAll("#toasts .toast")].find(e => /pink rug/.test(e.textContent)); return e ? window.__vis(e) : null; })()`);
    t.check(`a toast shows no raw emoji (${JSON.stringify(to)})`, to != null && !raw.test(to) && /Round pink rug/.test(to));
    // walk a moment (the real WALK pad's stick), then at the car: the ✋ button gets the thumb
    await t.stick(0, -1); await t.frames(70); await t.stick(0, 0); await t.frames(4);
    await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.set(c.x + Math.cos(c.h) * 2.0, 0.05, c.z - Math.sin(c.h) * 2.0); return true; })()`);
    await touch();
    await t.frames(10);
    c = await coach();
    t.check(`at her car: the thumb taps the ✋ button (${JSON.stringify(c)})`, !!c && c.kind === "tap" && c.target === "tx_foot_hand");
    await shot("car-coach");
    // the prompt there: GET IN, no sentence (the real label through the real prompt — her spot may be nearer the hoop)
    await t.L(`import("./js/hud.js").then(H => { H.prompt("✋ 🚗 GET IN — let's go!"); return 1; })`);
    const pr = await t.L(`(() => { const p = document.querySelector("#slot-bottom .prompt"); return p ? { vis: window.__vis(p), all: p.textContent } : null; })()`);
    t.check(`the car's prompt is short on screen (${pr && JSON.stringify(pr.vis)})`, !!pr && !/let's go/i.test(pr.vis) && /GET IN/.test(pr.vis) && /let's go/.test(pr.all));
    await g(`(ctx.foot.debug.getIn ? ctx.foot.debug.getIn() : ctx.foot.end("test"), true)`);
    await t.until(`__lulu3d.state !== "footRun"`, "in the car", 20000);
    await t.frames(10);
    c = await coach();
    t.check(`in the car: the walking coach is gone (${JSON.stringify(c)})`, !c || c.kind === "gas");

    // ── 2. the first-drive tutorial: a picture + one word ──
    await t.until(`__lulu3d.state === "playing"`, "driving", 30000);
    await touch();
    if (await t.until(`!!document.querySelector(".meta-tut")`, "the first-drive tutorial card", 30000)) {
      await g(`(() => { const T = ctx.meta && ctx.meta.debug && ctx.meta.debug.tut ? ctx.meta.debug.tut() : null; return true; })()`);
      // fast-forward to the STEER step
      await t.L(`import("./js/features/meta/tutorial.js").then(m => { const T = m.tutState(); if (T) { T.step = 1; T.t = 0; } return !!T; })`);
      await t.frames(6);
      const card = await t.L(`(() => { const e = document.querySelector(".meta-tut"); if (!e) return null; const r = e.getBoundingClientRect();
        return { vis: window.__vis(e), all: e.textContent, pic: !!e.querySelector(".ic svg.coach-pic"), h: Math.round(r.height), w: Math.round(r.width), top: Math.round(r.top) }; })()`);
      t.check(`STEER: the card draws the move (an animated stick + thumb)`, !!card && card.pic, JSON.stringify(card));
      t.check(`…and says ONE word on screen (${card && JSON.stringify(card.vis)})`, !!card && card.vis.length <= 12 && /STEER/.test(card.vis));
      t.check("…the sentence is kept as hidden text", !!card && /Drag the STEER stick/.test(card.all));
      t.check(`…compact: ≤ 96 px tall (${card && card.h})`, !!card && card.h <= 96);
      await shot("tutorial-steer");
      await t.L(`import("./js/features/meta/tutorial.js").then(m => { const T = m.tutState(); if (T) { T.step = 2; T.t = 0; } return !!T; })`);
      await t.frames(6);
      t.check("GAS: a pedal pressed by a thumb", await t.L(`!!document.querySelector(".meta-tut .coach-gas")`));
      await shot("tutorial-gas");
    }

    // ── 3. prompts: one or two words ──
    const P = await t.L(`import("./js/hud.js").then(H => [H.promptWords("🥸 DUCK IN — change your look"), H.promptWords("🔒 CLOSED — back soon"), H.promptWords("🅿️ Parking Challenge — 🔒 1,000 💰"), H.promptWords("💬 TALK")])`);
    t.check(`a plain-words tail is hidden (${P[0]})`, /^🥸 DUCK IN<span class="ic-vh"> — change your look<\/span>$/.test(P[0]) && /CLOSED<span class="ic-vh">/.test(P[1]));
    t.check("a price / a lock stays on screen; a short prompt is unchanged", P[2] === "🅿️ Parking Challenge — 🔒 1,000 💰" && P[3] === "💬 TALK");

    // ── 4. room bubbles keep off the menu board ──
    await g(`(ctx.town.active ? true : ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active`, "in town", 60000);
    if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000); }
    await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
    if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the pizza shop", 60000)) {
      await t.page.setViewportSize({ width: 844, height: 390 });
      await t.frames(40);
      // the person nearest the menu board says a long line
      const said = await t.L(`(() => { const r = __interiors.room; const B = r.bubbles; const ob = B.obstacles(); if (!ob.signs.length) return "no signs";
        let best = null, bd = 9; for (const q of r.people) { const o = q.p.obj; o.getWorldPosition(window.__v || (window.__v = o.position.clone())); const v = window.__v; const p = v.clone(); p.y += 2.2; p.project(r.set.camera);
          for (const s of ob.signs) { const d = Math.hypot(p.x - (s.x0 + s.x1) / 2, p.y - (s.y0 + s.y1) / 2); if (d < bd) { bd = d; best = q; } } }
        if (!best) return "no one"; r.bubble("Lulu! The usual? You don't have a usual. Pick one already!", best.p.obj, 8); window.__said = best.p.obj; return best.id; })()`);
      console.log("   · speaker:", said);
      await t.until(`__interiors.room.bubbles.list.some(b => b.at === window.__said)`, "the line is said", 20000);
      await t.frames(30);
      const ov = await t.L(`(() => { const r = __interiors.room, B = r.bubbles; B._obsT = 0; const ob = B.obstacles(); const b = B.list.find(b => b.at === window.__said); if (!b || !b.rect) return null;
        const R = b.rect, A = (R.x1 - R.x0) * (R.y1 - R.y0); let o = 0; for (const s of ob.signs) { const ox = Math.min(R.x1, s.x1) - Math.max(R.x0, s.x0), oy = Math.min(R.y1, s.y1) - Math.max(R.y0, s.y0); if (ox > 0 && oy > 0) o += ox * oy; }
        return { frac: +(o / A).toFixed(2), signs: ob.signs.length, on: R.x0 > -1.01 && R.x1 < 1.01 && R.y1 < 1.01 }; })()`);
      t.check(`a line said under the menu board keeps off it (${JSON.stringify(ov)})`, !!ov && ov.frac <= 0.1 && ov.on);
      await shot("pizza-bubble");
      await t.page.setViewportSize({ width: 390, height: 844 });
    }
  },
};
