// 🫳 PUT IT AWAY (ci/hudaway — the owner 2026-12-06: "the player may not want to do imas list or xyz yet it's there on the
// screen and seems impossible to remove"). THE ONE GESTURE for every persistent line on the objective line (hud.js › PUT IT
// AWAY): a tap on the line folds it into the 📱; 📱 › My stuff › "On my screen" puts it away / brings it back for a controller or a
// keyboard. A chase / a timed job never goes away; any other line is away only while its cause lasts.
module.exports = {
  name: "hudaway",
  query: "&enable=world,foot,town,homes,banter,phone,earn,hustle",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = t.game;
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "Cruise starts at home", 30000)) return;
    await t.frames(40);
    // (a line players have for as long as it takes: a box for a shop in the next town, on her screen until it is there)
    t.check("she takes a delivery", !!await g(`ctx.earnDeliveries.take()`));
    await t.frames(40);
    const chipOn = () => g(`(() => { const e = document.querySelector('[data-obj="delivery"]'); if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); return r.width > 4 && getComputedStyle(e).display !== "none" && !e.classList.contains("obj-away"); })()`);
    t.check("its line is on the objective line", await chipOn(), JSON.stringify(await g(`L3.H.objectives()`)));
    t.check("…wearing the put-away mark (it can go)", await g(`document.querySelector('[data-obj="delivery"]').classList.contains("obj-canaway") && getComputedStyle(document.querySelector('[data-obj="delivery"]'), "::after").content !== "none"`));

    // 1 · the tap: a real tap on the line puts it away
    const r = await g(`(() => { const b = document.querySelector('[data-obj="delivery"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
    await t.page.touchscreen.tap(r.x, r.y);
    await t.frames(20);
    t.check("a tap on the line puts it away", !await chipOn() && (await g(`L3.H.objectives().away`)).includes("delivery"), JSON.stringify(await g(`L3.H.objectives()`)));
    await t.frames(300);      // 10 s: nothing brings it back on its own
    t.check("10 s later it's still away", !await chipOn() && await g(`L3.H.isAway("delivery")`));

    // 2 · "On my screen" (the controller / keyboard way, for every line): Show brings it back, Put away sends it off again
    const onScreen = async () => { await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("mine"), true)`); await t.frames(6); await t.L(`(document.querySelector('[data-pin="onscreen"]') || { click() {} }).click()`); await t.frames(4); };      // (ci/phone: a tool → 🔑 My stuff)
    const press = async act => { const ok = await t.L(`(() => { const b = document.querySelector('.lp-onscreen [data-id="delivery"][data-act="${act}"]'); if (b) b.click(); return !!b; })()`); await t.frames(4); await g(`(ctx.phone.closePhone(), true)`); await t.frames(20); return ok; };
    await onScreen(); if (t.shot) await t.shot("phone-onscreen");
    { const q = await t.L(`(() => { const e = document.querySelector('.lp-onscreen .lp-bub span'), b = e && e.querySelector("b"); if (!b) return null; const r = document.createRange(); r.selectNodeContents(e.firstChild); return { text: e.textContent.trim(), up: Math.abs(r.getBoundingClientRect().top - b.getBoundingClientRect().top) }; })()`);
      t.check("On my screen: the line's words stand apart, beside its icon (once)", q && q.up < 8 && !/[a-z]\d/i.test(q.text) && (q.text.match(/\p{Extended_Pictographic}/gu) || []).length <= 1, JSON.stringify(q)); }
    t.check("📱 › On my screen lists it with Show → the line is back", await press("show") && await chipOn());
    await onScreen();
    t.check("…with Put away → off the screen", await press("away") && !await chipOn());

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
