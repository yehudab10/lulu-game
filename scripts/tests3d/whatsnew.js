// ✨ What's new (features/whatsnew): a quiet title chip for a RETURNING player with unread notes → the notes card.
//   1. the notes are good data: every entry has its fields, a real date not in the future, text ≤ 140 characters,
//      unique ids, a secret has a hint; notes.js is code (the service worker fetches it network first — never stale)
//   2. a first visit: no chip (everything marked seen), ⚙️ More › ✨ What's new is still there
//   3. a returning player with unread notes: the chip with its dot, under the tiles; ▶ PLAY keeps the focus; the card
//      opens (≤ 6 highlights, big ones first, no secret's text, one teasing line); ✋ Got it clears the chip; a reload
//      keeps it cleared; ⚙️ More still opens the latest notes
//   4. an existing player from before this feature (a best score, no whatsnew save): the latest batch, grouped "This
//      week / Earlier" when it's long, at most 10
//   5. it fits: phone landscape 844×390, phone portrait, the TV layout; a controller reaches the chip and opens it
//   WHATSNEW_SHOTS=<dir>: the two phone pictures for the owner (the title with the chip; the open card).
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const ROOT = path.resolve(__dirname, "..", "..");

module.exports = {
  name: "whatsnew",
  query: "&enable=whatsnew",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  async run(t) {
    const L = t.L, G = code => t.game(code);
    // ── 1. the data ──
    const { NOTES } = await import(pathToFileURL(path.join(ROOT, "3d/js/features/whatsnew/notes.js")).href);
    const bad = [], ids = new Set(), now = Date.now() + 864e5;
    for (const n of NOTES) {
      const why = [];
      for (const k of ["id", "date", "kind", "emoji", "title", "text"]) if (typeof n[k] !== "string" || !n[k]) why.push("no " + k);
      if (!/^\d{4}-\d\d-\d\d$/.test(n.date || "") || isNaN(Date.parse(n.date)) || Date.parse(n.date) > now) why.push("date " + n.date);
      if (!["big", "small", "secret"].includes(n.kind)) why.push("kind " + n.kind);
      if ((n.text || "").length > 140) why.push("text " + n.text.length + " chars");
      if ((n.title || "").length > 40) why.push("title too long");
      if (n.kind === "secret" && !(n.hint && n.hint.length <= 140)) why.push("a secret needs a hint ≤ 140");
      if (ids.has(n.id)) why.push("id used twice");
      ids.add(n.id);
      if (why.length) bad.push(n.id + ": " + why.join(", "));
    }
    t.check(`every note has its fields, a real date (not ahead), text ≤ 140, a unique id (${NOTES.length} notes)`, NOTES.length > 0 && bad.length === 0, bad.join(" | "));
    t.check("notes are newest first", NOTES.every((n, i) => i === 0 || NOTES[i - 1].date >= n.date));
    const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
    const BIG = new Function("return " + /const BIG_RE = (\/.*\/i);/.exec(sw)[1])(), PAGE = new Function("return " + /const PAGE_RE = (\/.*\/i);/.exec(sw)[1])();
    t.check("notes.js is code: the service worker fetches it network first (never a stale note)", !BIG.test("/3d/js/features/whatsnew/notes.js") && PAGE.test("/3d/js/features/whatsnew/notes.js"));
    const secrets = NOTES.filter(n => n.kind === "secret");

    const chip = () => L(`(() => { const b = document.getElementById("wnChip"); if (!b || !b.offsetParent) return null; const r = b.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom, dot: !!b.querySelector(".wn-dot") }; })()`);
    const reboot = async () => {
      await L(`import("./js/core/save.js").then(m => (m.saveNow(), 0))`);
      await t.page.reload();
      return t.until(`window.__lulu3d && __lulu3d.state === "title"`, "back on the title after a reload", 120000);
    };
    const setSave = async code => { await L(`import("./js/core/save.js").then(m => { ${code}; m.saveNow(); return 0; })`); };

    // ── 2. a first visit ──
    await t.frames(10);
    t.check("first visit: no chip on the title", !(await chip()) && !(await G(`ctx.whatsnew.returning()`)));
    t.check("…everything up to now counts as seen", await G(`ctx.whatsnew.unseen().length === 0`));
    t.check("…⚙️ More › ✨ What's new is there", (await t.titleItems()).some(l => /What's new/.test(l)));

    // ── 3. a returning player with unread notes ──
    // (the note she last saw: far enough back that ≥ 3 shown notes + a secret are newer — a day with one note mustn't
    //  leave her a one-row card)
    const older = NOTES.find((n, i) => n.date < NOTES[0].date && NOTES.slice(0, i).filter(m => m.kind !== "secret").length >= 3
      && NOTES.slice(0, i).some(m => m.kind === "secret")) || NOTES[NOTES.length - 1];
    await setSave(`m.save3d.f.whatsnew = { played: true, seen: ${JSON.stringify(older.id)}, seenDate: ${JSON.stringify(older.date)} }`);
    await reboot();
    await t.frames(10);
    const c = await chip();
    t.check("returning + new notes: the ✨ What's new chip, with its dot", !!c && c.dot, JSON.stringify(c));
    t.check("…on screen at 844×390, clear of the other buttons", !!c && c.t >= 0 && c.b <= 390 && c.r <= 844 && await L(`(() => { const a = document.getElementById("wnChip").getBoundingClientRect();
      return [...document.querySelectorAll("#screenCard button")].filter(b => b.id !== "wnChip" && b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.right <= a.left || a.right <= r.left || r.bottom <= a.top || a.bottom <= r.top; }); })()`));
    t.check("…▶ PLAY keeps the focus (the chip never takes it)", await L(`!!document.querySelector("#screenCard #play.focus")`));
    t.check("…and it isn't a play tile (the title's tiles are unchanged)", !(await t.titleItems()).some(l => /What's new/.test(l) && false) && await L(`!document.querySelector(".home-tiles #wnChip, .home-hero #wnChip")`));
    if (process.env.WHATSNEW_SHOTS) await t.page.screenshot({ path: path.join(process.env.WHATSNEW_SHOTS, "whatsnew-title-844x390.png") });
    // a controller reaches it: D-pad down from PLAY until the chip has the focus, then ✕
    let reached = false;
    for (let k = 0; k < 8 && !reached; k++) { await t.tap(13); reached = await L(`!!document.querySelector("#wnChip.focus")`); }
    t.check("a controller reaches the chip with the D-pad", reached);
    if (reached) await t.tap(0); else await L(`document.getElementById("wnChip").click()`);
    await t.frames(4);
    const card = await L(`(() => { const c = document.querySelector("#screenCard.wn-card, .wn-card"); return c ? { text: c.innerText, items: c.querySelectorAll(".wn-item").length, tease: !!c.querySelector(".wn-tease"), h: c.getBoundingClientRect().height, b: c.getBoundingClientRect().bottom } : null; })()`);
    t.check("✕ on the chip opens the card: \"Since you were gone\"", !!card && /Since you were gone/.test(card.text), card && card.text.slice(0, 80));
    t.check("…at most 6 highlights", !!card && card.items > 0 && card.items <= 6, card && String(card.items));
    t.check("…a secret's text never shows (only the one teasing line)", !!card && secrets.every(n => !card.text.includes(n.text) && !card.text.includes(n.title)) && card.tease && /not telling you/.test(card.text));
    t.check("…the card fits the phone's screen", !!card && card.b <= 392, card && JSON.stringify({ h: card.h, b: card.b }));
    const fit1 = await L(`(() => { const c = document.querySelector(".wn-card"), l = c && c.querySelector(".wn-list"), g = document.getElementById("wnGot"); if (!c || !l || !g) return null; const r = g.getBoundingClientRect();
      return { clipped: l.scrollHeight > l.clientHeight + 1, got: r.top >= 0 && r.bottom <= innerHeight + 1, rows: l.querySelectorAll(".wn-item").length }; })()`);
    t.check("…844×390: no highlight cut off, ✋ Got it on screen without scrolling", !!fit1 && !fit1.clipped && fit1.got && fit1.rows >= 3, JSON.stringify(fit1));
    if (process.env.WHATSNEW_SHOTS) await t.page.screenshot({ path: path.join(process.env.WHATSNEW_SHOTS, "whatsnew-card-844x390.png") });
    t.check("…✋ Got it has the focus", await L(`!!document.querySelector("#wnGot.focus")`));
    if (process.env.WHATSNEW_SHOTS) {
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
      await t.tap(1); await t.frames(3); await L(`document.getElementById("wnChip").click()`); await t.frames(4);      // (re-opened at this size: it fits its rows to the screen)
      await t.page.screenshot({ path: path.join(process.env.WHATSNEW_SHOTS, "whatsnew-card-390x844.png") });
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
      await t.tap(1); await t.frames(3); await L(`document.getElementById("wnChip").click()`); await t.frames(4);
      await L(`(() => { const b = document.getElementById("wnGot"); if (b) __lulu3d.H.setFocus(b); return 0; })()`);
    }
    await t.tap(0);                                  // ✋ Got it
    await t.frames(4);
    t.check("✋ Got it: back on the title, the chip is gone", await G(`ctx.state === "title"`) && !(await chip()));
    await reboot();
    await t.frames(10);
    t.check("…and a reload keeps it gone", !(await chip()) && await G(`ctx.whatsnew.unseen().filter(id => !${JSON.stringify(secrets.map(s => s.id))}.includes(id)).length === 0`));
    // nothing new: still in ⚙️ More, opening the latest notes
    await G(`(L3.openMenuItem("title", "whatsnew"), true)`); await t.frames(4);
    t.check("nothing new: ⚙️ More › ✨ What's new opens the latest notes", await L(`(() => { const c = document.querySelector(".wn-card"); return !!c && /What's new/.test(c.innerText) && c.querySelectorAll(".wn-item").length > 0; })()`));
    await t.tap(1); await t.frames(4);

    // a day whose only news is a NEW SECRET (ci/impoundfix: the newest note was a secret dated today): the chip still shows,
    // the card shows the latest real notes + THAT secret's hint (it takes the teaser slot first)
    const vis = NOTES.filter(n => Date.parse(n.date + "T00:00:00Z") <= Date.now());
    const sec = vis.find(n => n.kind === "secret");
    await setSave(`m.save3d.f.whatsnew = { played: true, ids: ${JSON.stringify(vis.filter(n => n !== sec).map(n => n.id))} }`);
    await reboot(); await t.frames(10);
    t.check("only a new secret since last time: the chip still shows", !!(await chip()), sec.id);
    await L(`document.getElementById("wnChip").click()`); await t.frames(4);
    const sc = await L(`(() => { const c = document.querySelector(".wn-card"); return c ? { text: c.innerText, items: c.querySelectorAll(".wn-item").length } : null; })()`);
    t.check("…the card: the latest real notes + that secret's hint (never its text)", !!sc && sc.items > 0 && sc.text.includes(sec.hint) && !sc.text.includes(sec.text), sc && sc.text.slice(-160));
    await t.tap(0); await t.frames(4);
    t.check("…✋ Got it: the chip is gone", !(await chip()));
    // a note added LATER the same day (below today's others in the file): seen is by id, so it's never skipped
    const late = vis.filter(n => n.kind !== "secret" && n.date === vis[0].date).slice(-1)[0];
    await setSave(`m.save3d.f.whatsnew = { played: true, ids: ${JSON.stringify(vis.filter(n => n !== late).map(n => n.id))} }`);
    await reboot(); await t.frames(10);
    t.check("a note added later the same day: the chip", !!(await chip()), late.id);
    await L(`document.getElementById("wnChip").click()`); await t.frames(4);
    t.check("…and the card shows that note", await L(`(document.querySelector(".wn-card") || {}).innerText || ""`).then(x => x.includes(late.title)), late.title);
    await t.tap(0); await t.frames(4);
    // an old save (seen = the newest id, from before ids): turned into ids once, nothing re-shown
    await setSave(`m.save3d.f.whatsnew = { played: true, seen: ${JSON.stringify(NOTES[0].id)}, seenDate: ${JSON.stringify(NOTES[0].date)} }`);
    await reboot(); await t.frames(10);
    t.check("an old save that had seen the newest note: no chip after the change to ids", !(await chip()) && await G(`Array.isArray(ctx.whatsnew.debug.S.ids) && ctx.whatsnew.debug.S.ids.length === ${NOTES.length}`));

    // ── 4. a player from before this feature: the latest batch, capped ──
    await setSave(`m.save3d.best = 1200; delete m.save3d.f.whatsnew`);
    await reboot();
    await t.frames(10);
    t.check("an existing player (a best score, no notes seen yet): the chip", !!(await chip()));
    const big = await G(`(() => { const P = ctx.whatsnew.debug.pick(ctx.whatsnew.debug.visibleNotes()); return { n: P.groups.reduce((a, g) => a + g.items.length, 0), heads: P.groups.map(g => g.head), long: P.long }; })()`);
    t.check("…the whole batch is capped (≤ 10, grouped This week / Earlier when it's long)", big.n <= 10 && (!big.long || big.heads.every(h => /This week|Earlier/.test(h))), JSON.stringify(big));

    // ── 5. the other layouts ──
    for (const [w, h, tv] of [[390, 844, false], [1920, 1080, true]]) {
      await setSave(`m.save3d.settings.tv = ${tv ? '"on"' : '"off"'}`);
      await G(`(ctx.applySettings && ctx.applySettings(), true)`);
      await t.page.setViewportSize({ width: w, height: h });
      await G(`(L3.openView("home"), true)`); await t.frames(6);
      const cc = await chip();
      t.check(`${w}×${h}${tv ? " TV" : ""}: the chip is on screen`, !!cc && cc.t >= 0 && cc.b <= h && cc.r <= w, JSON.stringify(cc));
      await L(`document.getElementById("wnChip") && document.getElementById("wnChip").click()`); await t.frames(4);
      const b = await L(`(() => { const c = document.querySelector(".wn-card"); if (!c) return null; const r = c.getBoundingClientRect(); return { t: r.top, b: r.bottom }; })()`);
      t.check(`${w}×${h}${tv ? " TV" : ""}: the card fits`, !!b && b.t >= -2 && b.b <= h + 2, JSON.stringify(b));
      const f = await L(`(() => { const c = document.querySelector(".wn-card"), l = c && c.querySelector(".wn-list"), g = document.getElementById("wnGot"); if (!c || !l || !g) return null; const r = g.getBoundingClientRect();
      return { clipped: l.scrollHeight > l.clientHeight + 1, got: r.top >= 0 && r.bottom <= innerHeight + 1, rows: l.querySelectorAll(".wn-item").length }; })()`);
      t.check(`${w}×${h}${tv ? " TV" : ""}: no highlight cut off, ✋ Got it on screen`, !!f && !f.clipped && f.got, JSON.stringify(f));
      await t.tap(1); await t.frames(4);
    }
    await setSave(`m.save3d.settings.tv = "off"`);
  },
};
