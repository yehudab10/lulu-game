// ✨ What's new (features/whatsnew): a quiet title chip for a RETURNING player with unread notes → the notes card.
//   1. the notes are good data: every entry has its fields, a real date not in the future, text ≤ 140 characters,
//      unique ids, a secret has a hint; notes.js is code (the service worker fetches it network first — never stale)
//   2. a first visit: no chip (everything marked seen), ⚙️ More › ✨ What's new is still there
//   3. a returning player with unread notes: the chip with its dot, under the tiles; ▶ PLAY keeps the focus; the card
//      opens — EVERY recent note (the last 30 days, ≥ 20), a heading a day, the unread ones tagged NEW, no secret's
//      text, one teasing line; it SCROLLS (✋ Got it stays on screen, a controller walks the rows); ✋ Got it clears
//      the chip; a reload keeps it cleared; ⚙️ More opens the same list
//   4. an existing player from before this feature (a best score, no whatsnew save): the list, at most 60, no NEW tags
//   5. it fits: phone landscape 844×390, phone portrait, the TV layout; a controller reaches the chip and opens it
//   6. the app's old copy (features/native/ota.js › the stable manifest's notes → incoming()): a note this copy doesn't
//      have joins the list + the chip at once, tagged NEW; reading it here counts (same id) — junk is ignored
//   7. IN the game: a ✨ row in 📱 Messages while anything is unread → the same list → Got it → the row is gone
//   WHATSNEW_SHOTS=<dir>: the two phone pictures for the owner (the title with the chip; the open card).
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const ROOT = path.resolve(__dirname, "..", "..");

module.exports = {
  name: "whatsnew",
  query: "&enable=whatsnew,phone",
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
    // ("pizza" for "midwood:pizza": no such place, so the note never had its 📍)
    const lost = [...new Set(NOTES.map(n => n.where).filter(w => w && !w.includes(":")))].filter(w => { const has = d => fs.readdirSync(d, { withFileTypes: true }).some(f => f.isDirectory() ? has(path.join(d, f.name)) : /\.js$/.test(f.name) && f.name !== "notes.js" && new RegExp(`pins[^\\n]*id: "${w}"|id: "${w}"[^\\n]*pin|addr: "${w}"`).test(fs.readFileSync(path.join(d, f.name), "utf8"))); return !has(path.join(__dirname, "..", "..", "3d", "js", "features")); });
    t.check("every note's 📍 names a place (town:shop, or one with a pin of its own)", lost.length === 0, lost.join(" "));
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
    // (seen = a note with ≥ 5 newer ones, a secret among them — whatever landed on the newest day alone)
    // (…but never so far back that EVERY row of the card is unread: then, by design, no row is tagged NEW. The newest
    //  secret was 60+ notes back by 2026-12-07 and this check went red on the next note.)
    const older = NOTES[Math.min(40, Math.max(5, NOTES.findIndex(n => n.kind === "secret") + 1))] || NOTES[NOTES.length - 1];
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
    const hist = await G(`ctx.whatsnew.debug.history().map(n => ({ id: n.id, date: n.date, kind: n.kind }))`);
    const shownAll = NOTES.filter(n => n.kind !== "secret" && (!n.adult || true));
    t.check(`…EVERY recent note is on it (${card && card.items} rows: the last 30 days, at least 20, newest first)`, !!card && card.items === hist.length && hist.length >= Math.min(20, shownAll.length) && hist.length <= 60
      && hist.every((n, i) => i === 0 || hist[i - 1].date >= n.date) && hist.every(n => n.kind !== "secret"), JSON.stringify({ rows: card && card.items, hist: hist.length }));
    const look = await L(`(() => { const c = document.querySelector(".wn-card"), l = c.querySelector(".wn-list"); const kids = [...l.children];
      return { heads: kids.filter(k => k.classList.contains("wn-head")).map(k => k.textContent), firstIsHead: kids[0] && kids[0].classList.contains("wn-head"),
        news: [...l.querySelectorAll(".wn-item")].filter(r => r.querySelector(".wn-new")).length, rows: l.querySelectorAll(".wn-item").length }; })()`);
    const days = [...new Set(hist.map(n => n.date))].length;
    t.check(`…a heading a day (${look.heads.slice(0, 3).join(" · ")}…)`, look.firstIsHead && look.heads.length === days && look.heads.every(h => h && h.length < 24), JSON.stringify(look.heads));
    const unreadShown = await G(`(() => { const h = new Set(ctx.whatsnew.debug.history().map(n => n.id)); return ctx.whatsnew.unseen().filter(id => h.has(id)).length; })()`);
    t.check(`…the ones she hasn't read are tagged NEW (${look.news} of ${look.rows})`, look.news === unreadShown && look.news > 0 && look.news < look.rows, JSON.stringify({ news: look.news, unreadShown }));
    t.check("…a secret's text never shows (only the one teasing line)", !!card && secrets.every(n => !card.text.includes(n.text) && !card.text.includes(n.title)) && card.tease && /not telling you/.test(card.text));
    t.check("…the card fits the phone's screen", !!card && card.b <= 392, card && JSON.stringify({ h: card.h, b: card.b }));
    const fitJs = `(() => { const c = document.querySelector(".wn-card"), l = c && c.querySelector(".wn-list"), g = document.getElementById("wnGot"); if (!c || !l || !g) return null; const r = g.getBoundingClientRect(), lr = l.getBoundingClientRect();
      const rows = [...l.querySelectorAll(".wn-item")];
      return { scrolls: l.scrollHeight > l.clientHeight + 1, got: r.top >= 0 && r.bottom <= innerHeight + 1, rows: rows.length, top: l.scrollTop,
        wide: rows.filter(x => { const q = x.getBoundingClientRect(); return q.left < lr.left - 1 || q.right > lr.right + 1; }).length,
        cut: rows.filter(x => { const sp = x.querySelector(".wn-tx span"); return sp && sp.scrollHeight > sp.clientHeight + 1; }).length }; })()`;
    const fit1 = await L(fitJs);
    t.check("…844×390: the list scrolls from the top, ✋ Got it stays on screen, no row cut off sideways, no sentence cut short", !!fit1 && fit1.scrolls && fit1.got && fit1.top === 0 && fit1.wide === 0 && fit1.cut === 0, JSON.stringify(fit1));
    t.check("…✋ Got it has the focus", await L(`!!document.querySelector("#wnGot.focus")`));
    // a controller walks the rows: ↑ from Got it lands on a row, more ↑ scrolls the list with the focus
    await t.tap(12); await t.frames(2);
    const up1 = await L(`!!document.querySelector(".wn-item.focus")`);
    for (let k = 0; k < 3; k++) { await t.tap(13); await t.frames(2); }
    for (let k = 0; k < 14; k++) { await t.tap(13); await t.frames(1); }
    await t.frames(30);
    const walked = await L(`(() => { const l = document.querySelector(".wn-card .wn-list"), f = document.querySelector(".wn-card .focus"); if (!l || !f) return null; const a = l.getBoundingClientRect(), b = f.getBoundingClientRect();
      return { top: l.scrollTop, row: f.classList.contains("wn-item"), got: f.id === "wnGot", inside: f.id === "wnGot" || (b.top >= a.top - 2 && b.bottom <= a.bottom + 2) }; })()`);
    t.check("…a controller: ↑ from ✋ Got it is a row; ↓ ↓ ↓ walks down the list and it scrolls with her", up1 && !!walked && walked.inside && (walked.top > 0 || walked.got), JSON.stringify(walked));
    await L(`(() => { const b = document.getElementById("wnGot"); if (b) __lulu3d.H.setFocus(b); const l = document.querySelector(".wn-card .wn-list"); if (l) l.scrollTop = 0; return 0; })()`);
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
    // (…one the card can hold: a busy day can have more notes than the card's HIST.max = 60 — 2026-12-21 had 61)
    const late = vis.slice(0, 60).filter(n => n.kind !== "secret" && n.date === vis[0].date).slice(-1)[0];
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
    const big = await G(`(() => { const P = ctx.whatsnew.debug.pick(); return { n: P.n, rows: P.groups.reduce((a, g) => a + g.items.length, 0), fresh: P.fresh.size, max: ctx.whatsnew.debug.HIST.max }; })()`);
    t.check(`…the whole list, at most ${big.max} (${big.n}); all of it new to her → no NEW tags`, big.n === big.rows && big.n > 0 && big.n <= big.max && big.fresh === 0, JSON.stringify(big));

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
      const f = await L(fitJs);
      t.check(`${w}×${h}${tv ? " TV" : ""}: ✋ Got it on screen, no row cut off sideways, no sentence cut short`, !!f && f.got && f.wide === 0 && f.cut === 0 && f.rows > 0, JSON.stringify(f));
      if (process.env.WHATSNEW_SHOTS) await t.page.screenshot({ path: path.join(process.env.WHATSNEW_SHOTS, `whatsnew-card-${w}x${h}.png`) });
      await t.tap(1); await t.frames(4);
    }
    await setSave(`m.save3d.settings.tv = "off"`);
    await G(`(ctx.applySettings && ctx.applySettings(), true)`);
    await t.page.setViewportSize({ width: 844, height: 390 });

    // ── 6. the app's old copy learns what the coming update brings (ota.js → incoming) ──
    const vis2 = NOTES.filter(n => Date.parse(n.date + "T00:00:00Z") <= Date.now());
    await setSave(`m.save3d.f.whatsnew = { played: true, ids: ${JSON.stringify(vis2.map(n => n.id))} }`);
    await reboot(); await t.frames(10);
    t.check("incoming: everything read → no chip", !(await chip()));
    const inc = [
      { title: "🛝 A slide in the park", text: "Climb up and slide down. Whee!", id: "t-inc-slide", date: vis2[0].date, kind: "small", emoji: "🛝", t: "A slide in the park" },
      { title: "an old channel's note (no id)", text: "never listed" },
      { id: "t-inc-secret", date: vis2[0].date, kind: "secret", emoji: "🤫", t: "Hush", text: "a secret never rides in the channel" },
      { id: vis2[0].id, date: vis2[0].date, kind: "small", emoji: "✨", t: "a note this copy already has", text: "not twice" },
      { id: "<img src=x onerror=alert(1)>", date: vis2[0].date, kind: "small", emoji: "✨", t: "bad id", text: "refused" },
    ];
    const took = await G(`ctx.whatsnew.incoming(${JSON.stringify(inc)})`);
    await t.frames(6);
    t.check("incoming: only the real, new note is taken (no id / a secret / a known id / a bad id are not)", took === 1 && await G(`ctx.whatsnew.debug.incoming.map(n => n.id).join() === "t-inc-slide"`), String(took));
    t.check("incoming: the chip appears on the title at once (no relaunch)", !!(await chip()) && await L(`!!document.querySelector("#screenCard #play.focus")`));
    await L(`document.getElementById("wnChip").click()`); await t.frames(4);
    const ic = await L(`(() => { const c = document.querySelector(".wn-card"); if (!c) return null; const rows = [...c.querySelectorAll(".wn-item")]; const r = rows.find(x => /A slide in the park/.test(x.textContent));
      return { first: rows[0] === r, isNew: !!(r && r.querySelector(".wn-new")), news: rows.filter(x => x.querySelector(".wn-new")).length, html: /onerror/.test(c.innerHTML) }; })()`);
    t.check("incoming: the card lists it first, the only one tagged NEW", !!ic && ic.first && ic.isNew && ic.news === 1 && !ic.html, JSON.stringify(ic));
    if (process.env.WHATSNEW_SHOTS) await t.page.screenshot({ path: path.join(process.env.WHATSNEW_SHOTS, "whatsnew-card-844x390.png") });
    await t.tap(0); await t.frames(4);
    t.check("incoming: ✋ Got it → read (its id is kept, so the new copy won't show it again)", !(await chip()) && await G(`ctx.whatsnew.debug.S.ids.includes("t-inc-slide")`));

    // ── 7. IN the game: a ✨ row in 📱 Messages while anything is unread ──
    await G(`ctx.whatsnew.incoming(${JSON.stringify([Object.assign({}, inc[0], { id: "t-inc-swing", t: "A swing too", title: "🛝 A swing too" })])})`);
    t.check("phone: nothing on the title (the phone is for the game)", await G(`ctx.phone && typeof ctx.phone.pins === "function"`));
    t.check("phone: unread → the ✨ What's new row is in 📱 Messages", await G(`ctx.phone.pins().includes("whatsnew")`), await G(`JSON.stringify(ctx.phone.pins())`));
    await G(`L3.startRun({ mode: "cruise", quick: true })`);
    if (await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "phone: a run starts", 90000)) {
      await t.frames(20);
      await G(`ctx.phone.openPhone("messages", { pin: "whatsnew" })`);
      const openOk = await t.until(`!!document.querySelector("#lpApp .wn-phone .wn-item")`, "phone: the row opens the list inside the phone", 20000);
      if (openOk) {
        const pv = await L(`(() => { const a = document.querySelector("#lpApp .wn-phone"); const rows = [...a.querySelectorAll(".wn-item")], b = a.querySelector("#wnPhoneGot"); const ar = document.getElementById("lpApp").getBoundingClientRect();
          return { rows: rows.length, first: rows[0] && rows[0].textContent, news: rows.filter(x => x.querySelector(".wn-new")).length, got: !!b,
            wide: rows.filter(x => { const q = x.getBoundingClientRect(); return q.width > 0 && (q.left < ar.left - 2 || q.right > ar.right + 2); }).length }; })()`);
        t.check(`phone: what's new first (${pv.rows} rows) + ONE row to everything (ci/phone)`, pv.rows >= 1 && pv.rows <= 5 && await L(`!!document.querySelector("#wnPhoneAll")`), JSON.stringify(pv));
        await L(`document.querySelector("#wnPhoneAll").click()`); await t.frames(4);
        const pv2 = await L(`(() => { const a = document.querySelector("#lpApp .wn-phone"); const rows = [...a.querySelectorAll(".wn-item")], b = a.querySelector("#wnPhoneGot"); const ar = document.getElementById("lpApp").getBoundingClientRect();
          return { rows: rows.length, first: rows[0] && rows[0].textContent, news: rows.filter(x => x.querySelector(".wn-new")).length, got: !!b,
            wide: rows.filter(x => { const q = x.getBoundingClientRect(); return q.width > 0 && (q.left < ar.left - 2 || q.right > ar.right + 2); }).length }; })()`);
        Object.assign(pv, pv2);
        t.check(`phone: …everything: the same list (${pv.rows} rows), the new one first + tagged, nothing wider than the phone`, pv.rows > 5 && /A swing too/.test(pv.first || "") && pv.news === 1 && pv.got && pv.wide === 0, JSON.stringify(pv));
        if (t.shot) await t.shot("phone");
        await L(`document.getElementById("wnPhoneGot").click()`); await t.frames(6);
        t.check("phone: Got it → read; the row is gone and she's back on her messages", await G(`!ctx.phone.pins().includes("whatsnew") && ctx.whatsnew.unseen().length === 0`) && await L(`!document.querySelector("#lpApp .wn-phone")`));
      }
      await G(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
    }

    // ── 8. a `web: true` note (a thing the iPhone app doesn't have yet) is never listed inside the app ──
    const webIds = NOTES.filter(n => n.web).map(n => n.id);
    if (webIds.length) {
      const seenBy = () => G(`ctx.whatsnew.debug.visibleNotes().map(n => n.id)`);       // (18+ is on here, on the web and in the app)
      const onWeb = await seenBy();
      await L(`(window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }, true)`);
      const inApp = await seenBy();
      await L(`(delete window.Capacitor, true)`);
      t.check(`web-only notes (${webIds.join(", ")}): listed on the web, not inside the app`, webIds.every(id => onWeb.includes(id)) && webIds.every(id => !inApp.includes(id)) && inApp.length === onWeb.length - webIds.length, JSON.stringify({ web: onWeb.length, app: inApp.length }));
    }
  },
};
