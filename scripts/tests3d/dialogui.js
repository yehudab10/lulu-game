// 💬 THE DIALOGUE / CHOICE BOX (core/dialog.js, ci/dialogui — golden rule 12): the box that every conversation, plea,
// purchase and door uses leaves the scene in view and reads like a finished game's:
//   • bottom-anchored, ≤ 45 % of a sideways phone's height (844×390), ≤ 40 % upright (390×844), and small on a tablet / TV
//   • sideways: the choices in a 2-column grid (2×2 for four, 2 + 1 for three — the last one centred), five or more scroll
//     inside the box with a "more" fade; upright: one compact column
//   • no emoji drawn as a glyph: the set's drawn icon, or hidden (the words carry it) — and every choice's text content is
//     EXACTLY what it was (the emoji + the words stay in hidden spans: screen readers + the tests that find a choice by text)
//   • a coin price is a drawn coin chip at the right end ("(💰12 fine, no strike)" → 🪙 12 · FINE, NO STRIKE)
//   • targets ≥ 44×40 px; the pad / keyboard still move the focus in the same order and pick the same index
//   • a long line steps its type down a notch instead of growing the box
// Pictures: DIALOGUI_QA=before|after → 3d/docs/qa/dialogui-<tag>-<where>-<side|up|tab|tv>-2026-12-05.png at 2× (the court
// plea — the real trial —, the hotel front desk — the real desk —, and staged lines with the features' own words for a
// shop purchase, Ima's list, the casino host and a door knock). DIALOGUI_WHERE=court,hotel,… limits them.
const fs = require("fs"), path = require("path");
const QA = process.env.DIALOGUI_QA || "";
const DATE = "2026-12-05";
const SIZES = { side: [844, 390], up: [390, 844], tab: [1024, 768], tv: [1920, 1080] };
const PLEA = ["🤬 Blame Avigail", "💃 Dazzle the court", "🎤 OBJECT!", "🤝 Plea bargain <small>(💰12 fine, no strike)</small>"];

module.exports = {
  name: "dialogui",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables,homes,day,airport,hotel,casino",
  save2d: { totalCoins: 500 },
  fast: false,
  async run(t) {
    const g = t.game;
    const cdp = await t.page.context().newCDPSession(t.page);
    const size = async (w, h, dpr) => {
      await t.page.setViewportSize({ width: w, height: h });
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr || 1, mobile: false });
      await t.frames(6);
    };
    const D = `import("./js/core/dialog.js")`;
    const ask = (name, text, options, o) => t.L(`${D}.then(m => { window.__dr = undefined; m.choose(${JSON.stringify(name)}, ${JSON.stringify(text)}, ${JSON.stringify(options)}, ${JSON.stringify(o || {})}).then(i => { window.__dr = i; }); return true; })`);
    const line = (name, text, o) => t.L(`${D}.then(m => { window.__dr = undefined; m.say(${JSON.stringify(name)}, ${JSON.stringify(text)}, ${JSON.stringify(o || {})}).then(i => { window.__dr = i; }); return true; })`);
    const close = () => t.L(`${D}.then(m => (m.closeDialog(), true))`);
    const finish = async () => { await t.L(`(() => { const b = document.querySelector("#dialog"); b && b.click(); return true; })()`); await t.frames(6); };
    const measure = () => t.L(`(() => {
      const d = document.querySelector("#dialog.open"); if (!d) return null;
      const r = d.getBoundingClientRect(), box = d.querySelector(".box").getBoundingClientRect(), opts = d.querySelector(".opts");
      const bs = [...d.querySelectorAll(".opt")].map(b => { const q = b.getBoundingClientRect(); return { x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.width), h: Math.round(q.height), txt: b.textContent, lab: b.dataset.label, focus: b.classList.contains("focus"), chip: !!b.querySelector(".dl-chip") }; });
      const emo = [], tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { const p = n.parentElement; if (p.closest(".vh, .dl-vh, .ic-vh")) continue; const m = n.data.match(/(?![©®™])\\p{Extended_Pictographic}/u); if (m) emo.push(n.data.slice(0, 30)); }
      const tx = d.querySelector(".text"), lh = parseFloat(getComputedStyle(tx).lineHeight) || 24;
      return { top: Math.round(Math.min(r.top, box.top - 14)), h: Math.round(innerHeight - Math.min(r.top, box.top - 14)), H: innerHeight, W: innerWidth, bs, emo,
        lines: +(tx.scrollHeight / lh).toFixed(1), textH: tx.clientHeight, fade: opts.classList.contains("dl-more"), scroll: opts.scrollHeight > opts.clientHeight + 2, text: tx.textContent };
    })()`);

    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run")) return;
    await t.frames(20);

    if (!QA) {
      // ── the layout caps, in every size ──
      for (const [view, [w, h]] of Object.entries(SIZES)) {
        await size(w, h);
        for (const [what, opts] of [["four", PLEA], ["three", ["Go up", "Check out", "Just say hi"]], ["six", ["✊ Knock", "🔑 Try the door", "🔎 Snoop around the front", "🪟 Sneak in a window", "🧹 Offer a hand <small>(+💰15)</small>", "✖ Leave it"]]]) {
          await ask("Judge", `And how do you plead, Ms. Bruck? (💰 500 coins)`, opts, { emoji: "👨‍⚖️" });
          await t.frames(4); await finish();
          const m = await measure();
          if (!m) { t.check(`${view} ${what}: the box opened`, false); continue; }
          const cap = view === "side" ? 0.45 : view === "up" ? 0.40 : 0.40;
          t.check(`${view} ${what}: the box keeps to the bottom ${Math.round(100 * cap)} % (${m.h}/${m.H} px = ${Math.round(100 * m.h / m.H)} %)`, m.h <= m.H * cap + 1, JSON.stringify(m.bs.map(b => [b.y, b.h])));
          t.check(`${view} ${what}: every choice ≥ 44×40 px`, m.bs.every(b => b.w >= 44 && b.h >= 40), JSON.stringify(m.bs.map(b => [b.w, b.h])));
          t.check(`${view} ${what}: no emoji drawn as a glyph`, m.emo.length === 0, JSON.stringify(m.emo));
          t.check(`${view} ${what}: each choice's text is what it was`, m.bs.every(b => b.txt === b.lab), JSON.stringify(m.bs.map(b => [b.txt, b.lab])));
          t.check(`${view} ${what}: the question's text is what it was`, m.text === "And how do you plead, Ms. Bruck? (💰 500 coins)", m.text);
          if (w > h) {
            const rows = new Set(m.bs.map(b => b.y)).size;
            if (what === "four") t.check(`${view}: four choices = 2×2`, rows === 2 && m.bs[0].y === m.bs[1].y && m.bs[2].y === m.bs[3].y, JSON.stringify(m.bs));
            if (what === "three") t.check(`${view}: three = 2 + 1, the last centred`, m.bs[0].y === m.bs[1].y && m.bs[2].y > m.bs[0].y && Math.abs((m.bs[2].x + m.bs[2].w / 2) - (m.bs[0].x + m.bs[1].x + m.bs[1].w) / 2) < 4, JSON.stringify(m.bs));
          } else t.check(`${view} ${what}: one column`, new Set(m.bs.map(b => b.x)).size === 1, JSON.stringify(m.bs));
          if (what === "four") t.check(`${view}: the plea's price is a coin chip`, m.bs[3].chip && !m.bs[0].chip, JSON.stringify(m.bs));
          if (what === "six" && view === "side") t.check(`side six: the list scrolls inside the box with a "more" fade`, m.scroll && m.fade, JSON.stringify(m));
          await close(); await t.frames(3);
        }
      }
      await size(844, 390);
      // ── the pad picks the same thing in the same order (✕ finishes typing, ↓ moves, ✕ picks) ──
      await ask("Judge", "How do you plead?", PLEA);
      await t.frames(3); await t.tap(0); await t.frames(4);
      await t.tap(13); await t.frames(3);
      const f1 = await measure();
      t.check("↓ moves the focus to the next choice (a clear focus state)", f1 && f1.bs[1].focus && !f1.bs[0].focus, JSON.stringify(f1 && f1.bs));
      await t.tap(0); await t.frames(4);
      t.check("✕ picks it (index 1)", await t.L(`window.__dr`) === 1, String(await t.L(`window.__dr`)));
      // a long list: the focused choice scrolls into view
      await ask("🏠 The Cohens", "Nobody's answering.", ["✊ Knock", "🔑 Try the door", "🔎 Snoop around the front", "🪟 Sneak in a window", "🧹 Offer a hand", "✖ Leave it"]);
      await t.frames(3); await t.tap(0); await t.frames(4);
      for (let i = 0; i < 5; i++) { await t.tap(13); await t.frames(2); }
      const sv = await t.L(`(() => { const o = document.querySelector("#dialog .opts"), b = o.querySelector(".opt.focus"); if (!b) return null; const a = o.getBoundingClientRect(), q = b.getBoundingClientRect(); return { inView: q.top >= a.top - 1 && q.bottom <= a.bottom + 1, txt: b.textContent }; })()`);
      t.check(`↓ to the last choice scrolls it into the box (${sv && sv.txt})`, sv && sv.inView && /Leave it/.test(sv.txt), JSON.stringify(sv));
      await t.tap(1); await t.frames(4);
      t.check("○ on a question = its never-mind answer (unchanged)", await t.L(`window.__dr`) === 5, String(await t.L(`window.__dr`)));
      // a long line: two lines max, the type steps down instead of the box growing
      await line("Doris (front desk, since 1962)", "A room tonight, dear? Every one faces the runway. Soundproof. You'll see everything and hear nothing — like a wedding video on mute. And the pool? On the ROOF. Next to the jets. Don't ask how.", { emoji: "🛎️" });
      await t.frames(4); await finish();
      const lm = await measure();
      t.check(`a long line stays ≤ 45 % (${lm && lm.h}/${lm && lm.H})`, lm && lm.h <= lm.H * 0.45 + 1, JSON.stringify(lm));
      await close();
      return;
    }

    // ── the pictures ──
    const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa");
    fs.mkdirSync(dir, { recursive: true });
    const WHERE = (process.env.DIALOGUI_WHERE || "home,shop,knock,ima,hotel,casino,court").split(",");
    const shots = async (where, views) => {
      for (const v of views) {
        const [w, h] = SIZES[v];
        await size(w, h, 2);
        await t.frames(30);
        const f = path.join(dir, `dialogui-${QA}-${where}-${v}-${DATE}.png`);
        await t.page.screenshot({ path: f });
        console.log("    📸 " + path.relative(path.join(__dirname, "..", ".."), f));
      }
      await size(844, 390, 1);
    };
    const staged = async (where, fn) => {
      if (!WHERE.includes(where)) return;
      await fn(); await t.frames(10); await finish(); await t.frames(10);
      await shots(where, ["side", "up"]);
      await close(); await t.frames(5);
    };
    await g(`(ctx.atmos && ctx.atmos.debug ? (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)) : 0, true)`);
    if (await g(`!(ctx.foot && ctx.foot.active)`)) { await g(`ctx.foot.start("droveOff")`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); }
    await t.frames(30);
    // a shop purchase (the parking booth's unlock + a shop's "Buy it · N 💰" — the features' own words)
    await staged("shop", () => ask("Attendant Mordy", "Shabbos dress — Avenue J'adore. A one-time 120 💰 and it's yours.", ["💳 Buy it · 120 💰", "Take it off"], { emoji: "🛍️" }));
    await staged("knock", () => ask("🏠 The Cohens", "The lights are on. Somebody's frying schnitzel.", ["✊ Knock", "🔑 Try the door", "🔎 Snoop around the front", "🪟 Sneak in a window", "✖ Leave it"], { emoji: "🏠" }));
    await staged("ima", async () => { const l = await g(`ctx.day && ctx.day.imaLine ? ctx.day.imaLine() : null`); await line("Ima", (l && (l.text || l)) || "Lululeh! Before you go — the list. Milk, the dry cleaning, and DON'T forget Bubbe's prescription.", { emoji: "👩" }); });
    await staged("casino", () => ask("🤵 Lenny", "Ms. Bruck! Silver Shmear! The house would like to put you up — one night at the TKA, on us. A room with a runway view.", ["🛎️ Accept the stay", "Not now"]));
    // the hotel front desk — the real desk in the real lobby
    if (WHERE.includes("hotel")) {
      await g(`(ctx.interiors.hotelLobby.enter({ exit: () => { L3.setState("title"); } }), true)`);
      if (await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "the lobby", 60000)) {
        await t.frames(40);
        await g(`(ctx.hotel.desk(window.__interiors.room), true)`);
        if (await t.until(`!!document.querySelector("#dialog.open .opt")`, "the desk asks", 20000)) { await t.frames(10); await finish(); await shots("hotel", ["side", "up"]); }
        await close();
      }
    }
    // the courtroom plea — the real trial
    if (WHERE.includes("court")) {
      await g(`L3.setState("title")`); await t.frames(20);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a run");
      await g(`ctx.law.arrest(["JAYWALKING"], { skipCinematic: true })`);
      await t.until(`__lulu3d.state === "lawJail"`, "to the precinct", 60000);
      await t.until(`__lulu3d.ctx.law._dbg.jail() && ["intake", "cell"].includes(__lulu3d.ctx.law._dbg.jail().phase)`, "booking", 400000);
      for (let i = 0; i < 400 && !await g(`ctx.law._dbg.jail() && ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`); i++) await t.tap(0);
      await g(`(ctx.law._dbg.FORCE.quietCourt = true, document.querySelector("#lawCourtBtn").click())`);
      await t.until(`__lulu3d.state === "lawCourt"`, "to court", 30000);
      let ok = false;
      for (let i = 0; i < 120; i++) {
        if (await t.L(`!!document.querySelector("#dialog.open .opt") && /plead/i.test(document.querySelector("#dialog .text").textContent)`)) { ok = true; break; }
        await t.tap(0); await t.frames(20);
      }
      if (ok) { await t.frames(20); await finish(); await shots("court", ["side", "up", "tab", "tv"]); }
      t.check("the plea question came up for its pictures", ok);
    }
  },
};
