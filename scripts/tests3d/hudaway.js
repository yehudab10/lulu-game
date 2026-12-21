// 🫳 PUT IT AWAY (ci/hudaway — the owner 2026-12-06: "the player may not want to do imas list or xyz yet it's there on the
// screen and seems impossible to remove"). THE ONE GESTURE for every persistent line on the objective line (hud.js › PUT IT
// AWAY): a tap on the line folds it into the 📱; 📱 › Messages › "On my screen" (and Ima's list's own row) puts it away /
// brings it back for a controller or a keyboard. Ima's list stays away all day (saved), a NEW list tomorrow peeks once,
// briefly, then goes back away; "🙅 Not today" (📱, or the ✋ beside Ima at the door) drops today's list with no nagging.
// A chase / a timed job never goes away; any other line is away only while its cause lasts.
module.exports = {
  name: "hudaway",
  query: "&enable=world,foot,day,banter,phone",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = t.game;
    await t.frames(10);
    await g(`ctx.day.debug.date(20261119)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.day.active`, "Cruise starts at home with the list", 3000)) return;
    await t.frames(40);
    // (📱 Messages on its main list: back out of whatever view it kept)
    // (ci/phone: no in-page back buttons any more — start Messages on its list directly)
    const messages = async () => { await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), Object.assign(ctx.phone._dbg.view, { thread: null, list: false, pin: null }), ctx.phone.openPhone("messages"), true)`); await t.frames(6); };
    const chipOn = () => g(`(() => { const e = document.querySelector('[data-obj="day"]'); if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); return r.width > 4 && getComputedStyle(e).display !== "none" && !e.classList.contains("obj-away"); })()`);
    t.check("📝 Ima's list is on the objective line", await chipOn(), JSON.stringify(await g(`L3.H.objectives()`)));
    t.check("…wearing the put-away mark (it can go)", await g(`document.querySelector('[data-obj="day"]').classList.contains("obj-canaway") && getComputedStyle(document.querySelector('[data-obj="day"]'), "::after").content !== "none"`));
    if (t.shot) await t.shot("list-on");

    // 1 · the tap: a real tap on the line puts it away (and the light column with it)
    const r = await g(`(() => { const b = document.querySelector('[data-obj="day"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    await t.page.touchscreen.tap(r.x, r.y);
    await t.frames(20);
    t.check("a tap on the line puts it away", !await chipOn() && (await g(`L3.H.objectives().away`)).includes("day"), JSON.stringify(await g(`L3.H.objectives()`)));
    t.check("…the light column goes with it", !await g(`ctx.day.debug.beacon()`));
    t.check("…the list itself is still on (only out of sight)", await g(`ctx.day.active && !ctx.day.declined`));
    if (t.shot) await t.shot("list-away");
    await t.frames(300);      // 10 s: nothing brings it back on its own
    t.check("10 s later it's still away", !await chipOn());
    t.check("…saved (lulu3dSave › hudaway)", await g(`L3.H.isAway("day", ctx.day.today)`));

    // 2 · 📱 Ima's list: the row says so; "Show it on my screen" brings it back, "Put it away" sends it off again
    await messages();
    await t.frames(6);
    t.check("📱 the list's row says it's put away", await t.L(`/Put away/.test((document.querySelector("#lpImaList") || {}).textContent || "")`), await t.L(`(document.querySelector("#lpImaList") || {}).textContent || ""`));
    await t.L(`document.querySelector("#lpImaList").click()`);
    await t.frames(4);
    t.check("…its view has Show / Not today", await t.L(`!!document.querySelector("#lpImaAway") && /Show/.test(document.querySelector("#lpImaAway").textContent) && !!document.querySelector("#lpImaNo")`));
    if (t.shot) await t.shot("phone-list");
    await t.L(`document.querySelector("#lpImaAway").click()`);
    await t.frames(4);
    await g(`(ctx.phone.closePhone(), true)`);
    await t.frames(20);
    t.check("📱 Show → the line is back", await chipOn());

    // 3 · "On my screen" (the controller / keyboard way, for every line): it lists the list; Put away → gone
    await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("mine"), true)`);      // (ci/phone: a tool → 🔑 My stuff)
    await t.frames(6);
    t.check("📱 an 'On my screen' row", await t.L(`!!document.querySelector('[data-pin="onscreen"]')`));
    await t.L(`document.querySelector('[data-pin="onscreen"]').click()`);
    await t.frames(4);
    t.check("…listing Ima's list with Put away", await t.L(`!!document.querySelector('.lp-onscreen [data-id="day"][data-act="away"]')`), await t.L(`(document.querySelector(".lp-onscreen") || {}).textContent || ""`));
    if (t.shot) await t.shot("phone-onscreen");
    await t.L(`document.querySelector('.lp-onscreen [data-id="day"]').click()`);
    await t.frames(4);
    t.check("…Put away there → away (the button now says Show)", await t.L(`!!document.querySelector('.lp-onscreen [data-id="day"][data-act="show"]')`));
    await g(`(ctx.phone.closePhone(), true)`);
    await t.frames(20);
    t.check("…and off the screen", !await chipOn());

    // 4 · tomorrow's list: a new list shows once, briefly — then back where she left it
    await g(`ctx.day.debug.date(20261120)`);
    await t.frames(30);
    t.check("a NEW day's list peeks once", await chipOn());
    await t.frames(330);
    t.check("…then goes back away by itself (she'd put it away)", !await chipOn());

    // 5 · 🙅 not today, from 📱: no chip, no beacon, no list lines — Ima's door line has no list in it
    await messages();
    await t.frames(6);
    await t.L(`document.querySelector("#lpImaList").click()`);
    await t.frames(4);
    const w0 = await g(`L3.wallet.coins`);
    await t.L(`document.querySelector("#lpImaNo").click()`);
    await t.frames(4);
    t.check("🙅 Not today → today's list is off", await g(`ctx.day.declined && !ctx.day.active`));
    t.check("…and nothing taken (no penalty)", await g(`L3.wallet.coins`) === w0);
    t.check("…the view offers to change her mind", await t.L(`!!document.querySelector("#lpImaYes")`));
    await g(`(ctx.phone.closePhone(), true)`);
    await t.frames(20);
    t.check("…no chip, no light column", !await chipOn() && !await g(`ctx.day.debug.beacon()`));
    const line = await g(`ctx.day.imaLine()`);
    t.check("…Ima doesn't nag (no list in her line)", !/Today:|list/i.test(line), line);
    // changed her mind: back on
    await messages();
    await t.frames(6);
    await t.L(`document.querySelector("#lpImaList").click()`);
    await t.frames(4);
    await t.L(`document.querySelector("#lpImaYes").click()`);
    await t.frames(4);
    await g(`(ctx.phone.closePhone(), true)`);
    await t.frames(20);
    t.check("'I'll do it after all' → the list is back on screen", await g(`ctx.day.active && !ctx.day.declined`) && await chipOn(), JSON.stringify(await g(`L3.H.objectives()`)));

    // 6 · the ✋ beside Ima at the door (a later home start, a fresh day's list)
    await g(`ctx.day.debug.date(20261121)`);
    await g(`(ctx.onegame.home(), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.day.active && __lulu3d.ctx.places.home.depart().live`, "a second home start", 20000);
    await t.frames(20);
    const spot = await g(`(() => { const s = ctx.foot.spots().find(x => x.short === "NOT TODAY"); const p = s && s.pos(); return s ? { label: s.label, on: !!p } : null; })()`);
    t.check("✋ NOT TODAY, IMA beside her while she hands out the list", !!spot && spot.on, JSON.stringify(spot) + " " + JSON.stringify(await g(`ctx.places.home.depart()`)));
    if (spot && spot.on) {
      await g(`(ctx.foot.spots().find(x => x.short === "NOT TODAY").act(), true)`);
      await t.frames(10);
      t.check("…she says it: no list today, kindly", await g(`ctx.day.declined && !ctx.day.active`));
      t.check("…and the ✋ is gone", !await g(`!!ctx.foot.spots().find(x => x.short === "NOT TODAY").pos()`));
      const said = await t.L(`[...document.querySelectorAll(".fbub")].map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { t: e.textContent.slice(0, 60), cls: e.className, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), op: cs.opacity, disp: cs.display }; })`);
      t.check("…Ima's answer is ON the screen (a bubble over her)", said.some(b => /today|have a nice day|one piece/i.test(b.t) && !/calm-off/.test(b.cls) && b.disp !== "none" && b.w > 40 && b.x >= 0 && b.y >= 0 && b.x + b.w <= 392), JSON.stringify(said));
      if (t.shot) await t.shot("not-today-door");
    }

    // 7 · the urgent stays: a chase can't be put away; an ordinary line is away only while its cause lasts
    await g(`(() => { const H = L3.H; const a = document.createElement("div"); a.textContent = "🚨 TEST CHASE"; H.hudSlot("center").appendChild(a); H.objective(a, { prio: H.OBJ.chase, id: "testchase" });
      const b = document.createElement("div"); b.textContent = "⛽ TEST LOW FUEL"; H.hudSlot("left").appendChild(b); H.objective(b, { prio: H.OBJ.info, id: "testinfo" }); window.__ta = a; window.__tb = b; return true; })()`);
    await t.frames(10);
    t.check("a chase line has no put-away mark", !await g(`window.__ta.classList.contains("obj-canaway")`) && !await g(`L3.H.putAway("testchase")`));
    t.check("…and isn't in 'On my screen'", !(await g(`L3.H.awayList().map(x => x.id)`)).includes("testchase"));
    t.check("an info line can be put away", await g(`L3.H.putAway("testinfo")`) && await g(`window.__tb.classList.contains("obj-away")`));
    await g(`(window.__tb.textContent = "", true)`);       // its cause ended
    await t.frames(10);
    await g(`(window.__tb.textContent = "⛽ TEST LOW FUEL AGAIN", true)`);     // a new one
    await t.frames(10);
    t.check("…a NEW one later is news: on screen again", !await g(`window.__tb.classList.contains("obj-away")`));
    await g(`(window.__ta.remove(), window.__tb.remove(), true)`);
  },
};
