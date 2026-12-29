// 🚪 A ROOM'S NAME IS A DOOR PLAQUE (ci/exitsign round 2 — the coordinator for the owner: "one title per room, the same sign
// family"). Walking into a room puts its name on the sign at the top (hud.js › roomSign): ONE title (no pill, no centre
// card, no stacked chips), a drawn glyph and no emoji, nothing on top of it or under it, gone after a few seconds (back for
// 2 s when she comes back to the room from something else); the controls hint at the bottom on a FIRST visit only (pad /
// keys; never on touch). Lulu's speech bubble never covers the sign. Pictures (--shots): the bar, the pizza shop, the lanes
// and the hotel's plane, a phone upright + on its side.
module.exports = {
  name: "roomsign",
  viewport: { width: 390, height: 844 },
  query: "&enable=all&airport=1",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const R = `window.__interiors.room`;
    const inRoom = id => `__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`;
    const back = `{ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }`;
    const VIEWS = [["portrait", 390, 844], ["landscape", 844, 390]];
    const EMOJI = /[\p{Extended_Pictographic}]/u;
    const plaque = () => t.L(`(() => { const s = document.getElementById("tripLabel"), r = s.getBoundingClientRect(), c = getComputedStyle(s);
      let shown = s.offsetParent !== null; for (let n = s; n && n !== document.body; n = n.parentElement) { const k = getComputedStyle(n); if (k.display === "none" || k.visibility === "hidden") shown = false; }
      return { cls: s.className, text: s.textContent, op: +c.opacity, shown, svg: s.querySelectorAll(".xs-g svg").length, l: r.left, r: r.right, t: r.top, b: r.bottom, W: innerWidth, H: innerHeight }; })()`);
    /** Other titles on screen: the engine's old pill (now text only, out of sight), a banner with the room's name, a 2nd chip. */
    const others = name => t.L(`(() => { const out = [], vis = e => { if (!e || e.offsetParent === null) return false; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
        for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
      for (const e of document.querySelectorAll(".int-title, .int-hint")) if (vis(e)) out.push(e.className + ": " + e.textContent.slice(0, 40));
      const b = document.getElementById("banner"); if (vis(b) && b.textContent.toLowerCase().includes(${JSON.stringify(name.toLowerCase().slice(0, 12))})) out.push("banner: " + b.textContent.slice(0, 40));
      return out; })()`);
    /** Everything on the HUD the plaque must never touch → the clashes as text. */
    const clashes = () => t.L(`(() => { const S = document.getElementById("tripLabel").getBoundingClientRect(), out = [];
      const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
      for (const e of document.querySelectorAll("#hud .hud-tl .pill, #pauseBtn, #phoneBtn, #objLine:not(.empty) > *, #slot-left > *, #slot-right > *, #slot-center > *:not(#objLine), #stickBase, #touchExtra button, .room-title, .bn-b:not(.hide)")) {
        if (!vis(e) || e.contains(document.getElementById("tripLabel"))) continue;
        const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        if (r.left < S.right - 1 && r.right > S.left + 1 && r.top < S.bottom - 1 && r.bottom > S.top + 1) out.push((e.id || e.className || e.tagName) + ":" + e.textContent.slice(0, 24) + " [" + [r.left, r.top, r.right, r.bottom].map(Math.round) + "]");
      } return out; })()`);
    const hint = () => t.L(`(() => { const h = document.getElementById("padHint"); return h && !h.classList.contains("hidden") && h.offsetParent !== null ? h.textContent : ""; })()`);
    const toStreet = async () => {
      if (await g(`L3.state === "interior"`)) { await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the room", 30000); await t.frames(10); }
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000); }
    };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), true)`);
    await t.frames(30);

    // ── Lulu's line never covers the road sign (ci/cardoors saw it: her bubble on the sign) ──
    await step("bubble", async () => {
      for (const [v, w, h] of [["phone sideways", 844, 390], ["desktop", 1280, 720]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await t.frames(10);
        await t.L(`import("./js/features/banter/bubbles.js").then(m => (m.showLulu("Okay okay okay, which exit was it again, Ima said the one after the big pickle billboard", 3), true))`);
        await t.frames(8);
        const c = (await clashes()).filter(x => /bn-/.test(x));
        t.check(`${v}: Lulu's speech bubble never covers the road sign`, c.length === 0, c.join(" | "));
        await t.L(`import("./js/features/banter/bubbles.js").then(m => (m.hideLulu(), true))`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
    });

    // ── on foot: the GOAL on the objective line, the controls hint the first walk only (6 s), no permanent bottom stack ──
    await step("foot", async () => {
      const goal = () => t.L(`(() => { const e = document.querySelector(".foot-goal"); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), svg: e.querySelectorAll("svg").length, shown: e.offsetParent !== null && r.width > 4 }; })()`);
      for (const visit of [1, 2]) {
        await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true, noCar: true }), true)`);
        if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `on foot (${visit})`, 30000)) return;
        await t.frames(10);
        const gl = await goal(), h = await hint();
        t.check(`walk ${visit}: "Find a car to borrow" is on the objective line, with a drawn car (${gl && gl.text})`, !!gl && gl.shown && /Find a car/.test(gl.text) && gl.svg === 1 && !EMOJI.test(gl.text), JSON.stringify(gl));
        t.check(`walk ${visit}: …not in the controls hint ("${h}")`, !/Find a car/.test(h));
        if (visit === 1) t.check(`walk 1: the controls hint at the bottom, the first time ("${h}")`, /use things/.test(h) && /run/.test(h), h);
        else t.check(`walk 2: no controls hint the second time ("${h}")`, !/interact|use things/.test(h), h);
        await t.shot(`roomsign-foot-${visit}`);
        await t.frames(30 * 7);
        t.check(`walk ${visit}: after a few seconds the bottom holds no hint line`, !(await hint()), await hint());
        await g(`(L3.setState("playing"), true)`); await t.frames(10);
        if (visit === 1) t.check("back in the car: the goal chip is gone", !(await goal()));
      }
      // (her own car right there: nobody needs to borrow one, and the line doesn't say it: foot/index.js › goalChip)
      await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot beside her car", 30000)) return;
      await t.frames(10); t.check("beside her own car nothing tells her to borrow one", await goal() === null, JSON.stringify(await goal()));
      await g(`(ctx.foot.end("test"), true)`); await t.frames(4);
    });

    const ROOMS = [
      ["bar", "The Thirsty Scholar", `(ctx.interiors.bar.enter(${back}), true)`],
      ["shopsPizza", "", `(ctx.interiors.shopsPizza.enter(${back}), true)`],
      ["lanes", "", `(ctx.lanes.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`],
      ["hotelPlane", "The Kugelstellation Lounge", `(ctx.interiors.hotelPlane.enter(${back}), true)`],
    ];
    for (const [id, nm, enter] of ROOMS) await step(id, async () => {
      await toStreet();
      if (!await g(`!!(ctx.interiors.${id} || (${JSON.stringify(id)} === "lanes" && ctx.lanes))`)) { t.check(`${id}: the room is there`, false); return; }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(enter);
      if (!await t.until(inRoom(id), `into ${id}`, 60000)) return;
      const name = nm || await t.L(`import("./js/features/interiors/engine.js").then(m => m.plaqueName(window.__interiors.room.def))`);
      await t.frames(12);
      for (const [v, w, h] of VIEWS) {
        if (v === "landscape") { await t.page.setViewportSize({ width: w, height: h }); await t.L(`import("./js/hud.js").then(H => (H.roomSignPing(3), true))`); await t.frames(30); }
        const p = await plaque();
        t.check(`${id} ${v}: the room's name is the door plaque at the top ("${p.text}")`, /\broom\b/.test(p.cls) && p.shown && p.op > 0.6 && p.text.toLowerCase().includes(name.toLowerCase().replace(/^the /, "").slice(0, 10)), JSON.stringify(p));
        t.check(`${id} ${v}: a drawn glyph, no emoji`, p.svg === 1 && !EMOJI.test(p.text), p.text);
        t.check(`${id} ${v}: the plaque fits the screen`, p.l >= 0 && p.r <= p.W && p.t >= 0 && p.b < p.H / 2, JSON.stringify(p));
        const o = await others(name);
        t.check(`${id} ${v}: ONE title — no pill, no card, no stacked chips`, o.length === 0, o.join(" | "));
        const c = await clashes();
        t.check(`${id} ${v}: nothing sits on the plaque`, c.length === 0, c.join(" | "));
        await t.shot(`roomsign-${id}-${v}`);
      }
      // the first visit: the controls at the bottom (pad / keys), gone after a few seconds; the plaque fades away too
      const dev = await g(`(() => { try { return L3.input ? L3.input.device : ""; } catch (e) { return ""; } })()`);
      const h1 = await hint();
      if (dev !== "touch") t.check(`${id}: first visit — the controls hint at the bottom ("${h1}")`, /walk/.test(h1) && /leave/.test(h1), dev + " " + h1);
      await t.frames(30 * 9);
      const q = await plaque();
      t.check(`${id}: after a few seconds the plaque fades away (opacity ${q.op})`, /quiet/.test(q.cls) && q.op < 0.1, q.cls);
      t.check(`${id}: …and the hint is gone`, !(await hint()), await hint());
      // the room's old title text is still there for screen readers + tests (out of sight)
      t.check(`${id}: the title text is kept (.int-title)`, await t.L(`!!document.querySelector(".int-title") && document.querySelector(".int-title").textContent.length > 2`));
      if (id === "bar") {
        // a 2nd visit: no hint; back from something else in the room: the plaque comes back for 2 s
        await toStreet();
        await g(enter);
        if (!await t.until(inRoom(id), `back into ${id}`, 60000)) return;
        await t.frames(12);
        t.check(`${id}: a 2nd visit shows no controls hint`, !(await hint()), await hint());
        await t.frames(30 * 7);      // (past the first 6 s, when the plaque steps aside for anyone's line — engine › cardT)
        await g(`(${R}.bubbles.clear(), true)`);
        t.check(`${id}: the plaque has faded`, /quiet/.test((await plaque()).cls));
        await t.L(`import("./js/core/ctx.js").then(m => (m.emit("pause", { paused: false }), true))`);     // (back from the pause menu)
        await t.frames(6);
        const b = await plaque();
        t.check(`${id}: back from the pause menu, the plaque comes back for a moment`, /\broom\b/.test(b.cls) && !/quiet/.test(b.cls), b.cls);
        await t.frames(30 * 3);
        t.check(`${id}: …and goes again`, /quiet/.test((await plaque()).cls));
      }
    });
    // a long name on the narrowest phone: whole, on two lines ("First Minivan Bank of La…")
    await t.page.setViewportSize({ width: 320, height: 640 }); await t.L(`(import("./js/hud.js").then(H => H.roomSign({ name: "First Minivan Bank of Lakewood", sub: "drive-thru · 9 lanes · still a line", icon: "" })), true)`); await t.frames(12);
    const cutName = await t.L(`(() => { const e = document.querySelector("#tripLabel.room .xs-name"); return e ? [e.textContent, e.scrollWidth - e.clientWidth, Math.round(document.getElementById("tripLabel").getBoundingClientRect().right)] : null; })()`); t.check("320 px: a long room name isn't cut", !!cutName && cutName[1] <= 1 && cutName[2] <= 320, JSON.stringify(cutName)); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    await toStreet();
    await t.frames(10);
    t.check("back outside: the road sign again (no plaque)", !/\broom\b/.test((await plaque()).cls), (await plaque()).cls);
    // 🚨 wanted, on a phone held sideways: where the plaque stepped under the room's own sign, the small badge lay in the middle of its name
    await step("wanted", async () => {
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.L(`import("./js/features/law/rules.js").then(m => (m.addWanted(["JAYWALKING"]), true))`); await t.frames(10);
      await g(`ctx.interiors.wallstFund.enter(${back})`); if (!await t.until(inRoom("wallstFund"), "Chutzpah Capital", 60000)) return; await t.frames(30);
      const b = await t.L(`(() => { const s = document.getElementById("tripLabel").getBoundingClientRect(); return [...document.querySelectorAll("#objLine .obj-badge, #objLine .obj-main > *")].filter(e => e.offsetWidth).map(e => { const q = e.getBoundingClientRect(); return Math.round(Math.min(Math.min(s.right, q.right) - Math.max(s.left, q.left), Math.min(s.bottom, q.bottom) - Math.max(s.top, q.top))); }); })()`);
      t.check("wanted, sideways: the 🚨 keeps off the room's name", b.length > 0 && b.every(o => o <= 0), JSON.stringify(b)); await t.shot("wanted-sideways");
    });
  },
};
