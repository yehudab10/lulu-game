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
    // (sideways too — the stick is position: fixed there)
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(8);
    c = await coach();
    t.check(`sideways: the thumb walks the WALK pad too (${JSON.stringify(c)})`, !!c && c.kind === "walk");
    await shot("home-coach-side");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
    // ── 5. (landing 2) the objective line: one line, the distance a small chip; emoji in bubbles + toasts drawn or hidden ──
    await t.L(`import("./js/hud.js").then(H => { const e = document.createElement("div"); e.className = "day-chip"; e.innerHTML = "<small>🥖 Two challahs · 100 m</small>"; H.hudSlot("left").appendChild(e); H.objective(e, { prio: H.OBJ.errand, id: "artline", icon: "🥖" }); return 1; })`);      // (as a shift or a call writes it)
    await t.frames(10);
    const ol = await t.L(`(() => { const l = document.getElementById("objLine"); if (!l) return null; const d = l.querySelector(".obj-dist"); const m = l.querySelector(".obj-main"); const r = m && m.getBoundingClientRect();
      return { dist: d ? d.textContent : null, vis: window.__vis(m), h: r ? Math.round(r.height) : 0 }; })()`);
    t.check(`the objective line ends in a distance chip (${JSON.stringify(ol)})`, !!ol && !!ol.dist && /\d|here/.test(ol.dist));
    t.check("…on one line (≤ 40 px tall)", !!ol && ol.h > 0 && ol.h <= 40);
    // a long chip never shrinks its words below 11 px on screen (it says less instead)
    const minFont = await t.L(`(() => { const m = document.querySelector("#objLine .obj-main"); if (!m) return null; let mn = 99; for (const d of m.querySelectorAll("*")) { if (!d.childNodes.length || ![...d.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue; if (d.closest(".ic-vh, .vh")) continue; const r = d.getBoundingClientRect(); if (!r.height) continue; mn = Math.min(mn, parseFloat(getComputedStyle(d).fontSize) * (r.height / (d.offsetHeight || r.height))); } return +mn.toFixed(1); })()`);
    t.check(`…its smallest words are ≥ 11 px (${minFont})`, minFont != null && minFont >= 11);
    const raw = /\p{Extended_Pictographic}/u;
    const bub = await t.L(`(() => { ctx = __lulu3d.ctx; ctx.foot.bubble(ctx.foot.obj, "Circling is fun. ⭕ Wheee 🌀", 3, { own: true }); const e = [...document.querySelectorAll("#footBubbles .fbub")].find(x => /Circling/.test(x.textContent)); return e ? { vis: window.__vis(e), all: e.textContent, icons: e.querySelectorAll(".ie svg, .ie-x").length } : null; })()`);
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
    // (lookpass4) …and never covers the button's word (DRIVE): the thumb comes from above onto the picture, upright + sideways
    const wordHid = () => t.L(`(() => { const b = document.getElementById("tx_foot_hand"), w = b && b.querySelector(":scope > small"), th = document.querySelector("#coachOn .gh-tap path");
      if (!w || !th) return null; let worst = 0; const a = w.getBoundingClientRect(), q = th.getBoundingClientRect();
      const ix = Math.max(0, Math.min(a.right, q.right) - Math.max(a.left, q.left)), iy = Math.max(0, Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top));
      worst = ix * iy / Math.max(1, a.width * a.height); return { word: w.textContent, hid: +worst.toFixed(2) }; })()`);
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await touch(); await t.frames(10);
      let worst = 0, seen = null;
      for (let k = 0; k < 6; k++) { const r = await wordHid(); if (r) { seen = r; worst = Math.max(worst, r.hid); } await t.frames(5); }
      t.check(`${w}×${h}: the thumb leaves the button's word in sight (${JSON.stringify(seen)}, worst ${worst})`, !!seen && worst <= 0.05);
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
    await shot("car-coach");
    // the prompt there: GET IN, no sentence (the real label through the real prompt — her spot may be nearer the hoop)
    // (the car's real label through the prompt's own wording rule — foot rewrites the slot every frame, so a DOM read can catch
    //  whatever is nearest: the garage hoop)
    const pr = await t.L(`import("./js/hud.js").then(H => { const d = document.createElement("div"); d.innerHTML = H.promptWords("✋ 🚗 GET IN — let's go!"); const all = d.textContent; return { vis: window.__vis(d), all }; })`);
    t.check(`the car's prompt is short on screen (${pr && JSON.stringify(pr.vis)})`, !!pr && !/let's go/i.test(pr.vis) && /GET IN/.test(pr.vis) && /let's go/.test(pr.all));
    await g(`(ctx.foot.debug.getIn ? ctx.foot.debug.getIn() : ctx.foot.end("test"), true)`);
    await t.until(`__lulu3d.state !== "footRun"`, "in the car", 20000);
    await t.frames(10);
    c = await coach();
    t.check(`in the car: the walking coach is gone (${JSON.stringify(c)})`, !c || c.kind === "gas");

    // ── 2. the first-drive lesson: the move drawn ON the control, no card, no words (lookpass6) ──
    await t.until(`__lulu3d.state === "playing"`, "driving", 30000);
    await touch();
    if (await t.until(`!!__lulu3d.ctx.meta.tutorial`, "the first-drive lesson", 30000)) {
      // fast-forward to the STEER step (GAS passed)
      await t.L(`import("./js/features/meta/tutorial.js").then(m => { const T = m.tutState(); if (T) { T.done.gas = "did"; T.step = 1; T.t = 5; T.show = true; } return !!T; })`);
      await t.frames(6);
      const cs = await t.L(`import("./js/core/coach.js").then(m => m.coachState())`);
      t.check(`STEER: a ghost thumb on the STEER stick itself (${JSON.stringify(cs)})`, !!cs && cs.kind === "steer" && cs.target === "stickBase");
      t.check("…no lesson card on screen", !(await t.L(`!!document.querySelector(".meta-tut")`)));
      await shot("tutorial-steer");
    }

    // ── 2a. the phone: a thread from City Hall wears City Hall's picture, never the 👯 Friends glyph ──
    await g(`(ctx.phone.inbox.post({ from: "City Hall", emoji: "🏛️", color: "#455A64", msg: "Parking near a hydrant (in spirit). 5 coins.", thread: "City Hall" }), ctx.phone.inbox.post({ from: "JFK DISPATCH", emoji: "🛫", msg: "A fare at Terminal 4½.", thread: "jfk" }), true)`);
    const thr = await g(`ctx.phone.inbox.threads().filter(t => t.group).map(t => t.k + ":" + (t.icon || "") + ":" + t.emoji)`);
    t.check(`office threads have their own picture (${thr.join(" | ")})`, thr.some(x => /^city hall:bank:/.test(x)) && thr.some(x => /^jfk:plane:/.test(x)) && !thr.some(x => /👥/.test(x)));
    await g(`ctx.phone.openPhone()`); await t.frames(20);
    const notif = await t.L(`[...document.querySelectorAll(".lp-notif .lp-av")].map(a => (a.querySelector("svg") || {}).getAttribute ? a.querySelector("svg").getAttribute("class") : a.textContent).join(" | ")`);
    t.check(`…on the home screen's cards too, no Friends picture (${notif})`, !!notif && !/ic-friends/.test(notif));
    await shot("phone-cityhall");
    await g(`ctx.phone.closePhone()`); await t.frames(6);
    // ── 2b. her docked line never lands on a place's title banner (the rest area's) ──
    if (await g(`ctx.state === "playing"`)) {
      await t.L(`Promise.all([import("./js/hud.js"), import("./js/features/banter/bubbles.js")]).then(([H, B]) => { H.banner("<b>THE OY VEY-SIS SERVICE PLAZA</b><small>food · gas · restrooms · regret</small>", 5000, { prio: 3 }); B.showLulu("Road trip rule #1: ALWAYS stop for the gift shop.", 4); return 1; })`);
      await t.frames(20);
      const ov = await t.L(`(() => { const a = document.getElementById("banner"), b = document.querySelector("#banterBubbles .bn-lulu:not(.hide) .bn-in"); if (!a || a.classList.contains("hidden") || !b) return { skip: true }; const r = a.getBoundingClientRect(), q = b.getBoundingClientRect();
        const op = +getComputedStyle(b.parentElement).opacity; const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); return { hit: op > 0.1 && ox > 2 && oy > 2, op }; })()`);
      t.check(`her docked line keeps off a title banner (${JSON.stringify(ov)})`, !!ov && !ov.hit);
      const sub = await t.L(`(() => { const sm = document.querySelector("#banner small"); if (!sm) return null; const cs = getComputedStyle(sm); return { shown: cs.display !== "none", cut: sm.scrollWidth > sm.clientWidth + 1, h: Math.round(sm.getBoundingClientRect().height), lh: Math.round(parseFloat(cs.fontSize) * 1.5) }; })()`);
      t.check(`a title banner's joke line is one whole line or gone, never wrapped / cut (${JSON.stringify(sub)})`, !sub || !sub.shown || (!sub.cut && sub.h <= sub.lh));
      await shot("banner-docked-line");
      // …nor on the stick, when the left stack reaches down past its top (a phone on its side; "POP! POP! There go the tires!" lay on it)
      const vp = t.page.viewportSize(); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(12);
      const dk = await t.L(`import("./js/hud.js").then(H => { const st = document.getElementById("stickBase").getBoundingClientRect(), box = document.createElement("div"); box.style.cssText = "width:120px;height:20px"; document.getElementById("slot-left").append(box);
        box.style.height = Math.max(20, st.top + 12 - box.getBoundingClientRect().top) + "px"; const low = Math.round(box.getBoundingClientRect().bottom), d = H.dockSpot(150, 34); box.remove(); return { stick: [st.width, st.top, st.bottom].map(Math.round), low, d }; })`);
      t.check(`her docked line keeps off the stick under a tall left stack (${JSON.stringify(dk)})`, dk.stick[0] > 40 && dk.low > dk.stick[1] && (!dk.d || dk.d.y + 34 <= dk.stick[1] || dk.d.y >= dk.stick[2]));
      await t.page.setViewportSize(vp); await t.frames(12);
    }
    // ── 2c. a plain line in the dialogue box: no empty band under it (the advance glyph sits in the corner) ──
    await t.L(`import("./js/core/dialog.js").then(m => { m.say("Bubbe Chaya", "Are you collecting? For WHAT? …I gave at the shul.", { emoji: "👵" }); return 1; })`);
    await t.until(`!!document.querySelector("#dialog.open .text")`, "a line in the box", 10000);
    await t.frames(12);
    const band = await t.L(`(() => { const b = document.querySelector("#dialog .box"), x = document.querySelector("#dialog .text"), w = document.querySelector("#dialog .who"); const B = b.getBoundingClientRect(), X = x.getBoundingClientRect(), W = w.getBoundingClientRect(); return { gap: Math.round(B.bottom - Math.max(X.bottom, W.bottom)) }; })()`);
    t.check(`a two-line line leaves no empty band under it (${band.gap} px below the words / the face)`, band.gap <= 22);
    // …Bubbe Chaya (no live portrait here) shows a drawn FACE, not the person icon; driving, the box sits above the controls
    const who = await t.L(`(() => { const w = document.querySelector("#dialog .who"); return { face: !!w.querySelector(".dlg-anyface svg, canvas.dlg-face"), icon: !!w.querySelector("svg.ic-user") }; })()`);
    t.check(`a named speaker without a portrait gets a drawn face (${JSON.stringify(who)})`, who.face && !who.icon);
    const over = await t.L(`(() => { if (!document.body.classList.contains("touch")) return []; const B = document.querySelector("#dialog").getBoundingClientRect(), out = [];
      for (const c of document.querySelectorAll("#touch .tbtn, #touch #stickBase")) { const cs = getComputedStyle(c); if (cs.display === "none" || +cs.opacity < 0.1) continue; const r = c.getBoundingClientRect(); if (r.width < 4) continue;
        const ox = Math.min(B.right, r.right) - Math.max(B.left, r.left), oy = Math.min(B.bottom, r.bottom) - Math.max(B.top, r.top); if (ox > 2 && oy > 2) out.push(c.id || c.className); } return out; })()`);
    t.check(`driving: the dialogue box covers no touch control (${over.join(",") || "none"})`, over.length === 0);
    await shot("dialog-line");
    for (let i = 0; i < 10 && await t.L(`!!document.querySelector("#dialog.open")`); i++) { await t.tap(0); await t.frames(12); }
    t.check("…and the line closes", await t.L(`!document.querySelector("#dialog.open")`));
    await touch();
    // ── 3. prompts: one or two words ──
    const P = await t.L(`import("./js/hud.js").then(H => [H.promptWords("🥸 DUCK IN — change your look"), H.promptWords("🔒 CLOSED — back soon"), H.promptWords("🅿️ Parking Challenge — 🔒 1,000 💰"), H.promptWords("💬 TALK")])`);
    t.check(`a plain-words tail is hidden (${P[0]})`, /^🥸 DUCK IN<span class="ic-vh"> — change your look<\/span>$/.test(P[0]) && /CLOSED<span class="ic-vh">/.test(P[1]));
    t.check("a price / a lock stays on screen; a short prompt is unchanged", P[2] === "🅿️ Parking Challenge — 🔒 1,000 💰" && P[3] === "💬 TALK");

    // ── 4. room bubbles: by their speaker (tail on them), off the HUD, one per speaker; a sign loses to that (the
    //  pizza shop's menu board + the precinct) ──
    await g(`(ctx.town.active ? true : ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active`, "in town", 60000);
    // (the HUD's rects, in the room's NDC, as the bubbles see them + the checks, page-side)
    await t.L(`window.__bubCheck = (who) => { const r = __interiors.room, B = r.bubbles, cam = r.set.camera, W = innerWidth, H = innerHeight;
      const sel = ["#hud .hud-tl .pill", "#pauseBtn", "#phoneBtn", "#objLine:not(.empty) .obj-main > *", "#objLine .obj-badge", "#slot-bottom .prompt", "#touch .tbtn", "#touch #stickBase"];
      const hud = []; for (const s of sel) for (const e of document.querySelectorAll(s)) { const q = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!q.width || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) continue; hud.push({ x0: q.left / W * 2 - 1, x1: q.right / W * 2 - 1, y0: 1 - q.bottom / H * 2, y1: 1 - q.top / H * 2 }); }
      const mine = B.list.filter(b => b.at === who && b.t > 0.2);
      const b = mine[mine.length - 1]; if (!b || !b.rect) return { none: true, n: mine.length };
      const R = b.rect; let hit = 0; for (const h of hud) { const ox = Math.min(R.x1, h.x1) - Math.max(R.x0, h.x0), oy = Math.min(R.y1, h.y1) - Math.max(R.y0, h.y0); if (ox > 0.004 && oy > 0.004) hit++; }
      // the tail's tip (the bubble's bottom centre) vs the speaker's head, in metres at the bubble's depth
      const head = who.getWorldPosition(new who.position.constructor()); head.y += 1.75; const hp = head.clone().project(cam);
      const d = head.distanceTo(cam.position), wPerNdc = d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
      const tailX = R.tx != null ? Math.max(R.x0, Math.min(R.x1, R.tx)) : (R.x0 + R.x1) / 2, dxm = Math.abs(tailX - hp.x) * wPerNdc;
      const up = (R.y0 - hp.y) / ((R.y1 - R.y0) || 1);
      // its OWN speaker's head + shoulders (the casino greeter hid behind his own words)
      const top = who.getWorldPosition(new who.position.constructor()); top.y += 1.95; const sh = who.getWorldPosition(new who.position.constructor()); sh.y += 1.25;
      const tp = top.project(cam), sp = sh.project(cam), hw2 = Math.abs(tp.y - sp.y) * 0.5 / cam.aspect;
      // (more than a quarter of his head + shoulders hidden; touching the top of his hair with the tail is the point)
      const ox = Math.min(R.x1, tp.x + hw2) - Math.max(R.x0, tp.x - hw2), oy = Math.min(R.y1, tp.y) - Math.max(R.y0, sp.y);
      const own = ox > 0 && oy > 0 && (ox * oy) / (2 * hw2 * Math.max(1e-6, tp.y - sp.y)) > 0.25;
      return { own, hud: hit, n: mine.length, tailM: +dxm.toFixed(2), upBubbles: +up.toFixed(2), on: R.x0 > -1.01 && R.x1 < 1.01 && R.y1 < 1.01 && R.y0 > -1.01 }; }, 0`);
    for (const [room, side] of [["shopsPizza", "pizza"], ["police", "precinct"], ["casino", "casino"]]) {
      if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000); }
      await g(`(ctx.interiors[${JSON.stringify(room)}].enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(room)}`, `in ${room}`, 60000)) continue;
      for (const [w, h, ori] of [[844, 390, "side"], [390, 844, "up"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await g(`(__interiors.room.bubbles.list.forEach(b => { b.t = Math.min(b.t, 0.1); }), true)`);
        // (upright the view is narrow: she turns to face the room's first person, as a player would)
        if (ori === "up") await g(`(() => { const r = __interiors.room, q = r.people[0]; if (!q) return false; const a = r.lulu.obj.position, b = q.p.obj.position; const yaw = Math.atan2(b.x - a.x, b.z - a.z); r.lulu.obj.rotation.y = yaw; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = yaw; ctx.cam.free.pitch = 0.2; } return true; })()`);
        await t.frames(40);
        // the person nearest a sign on screen says a line — twice (the second replaces the first, never stacks)
        const said = await t.L(`(() => { const r = __interiors.room; const B = r.bubbles; B._obsT = 0; const ob = B.obstacles();
          let best = null, bd = 9; for (const q of r.people) { const o = q.p.obj; const p = o.getWorldPosition(o.position.clone()); p.y += 1.7; p.project(r.set.camera); if (p.z > 1 || Math.abs(p.x) > 0.95 || Math.abs(p.y) > 1.05) continue;
            for (const s of ob.signs) { const d = Math.hypot(p.x - (s.x0 + s.x1) / 2, p.y - (s.y0 + s.y1) / 2); if (d < bd) { bd = d; best = q; } } if (!ob.signs.length && !best) best = q; }
          if (${JSON.stringify(room)} === "casino") { const h = r.people.find(q => /lenny|host|greet/i.test(q.id)); if (h) { const p = h.p.obj.getWorldPosition(h.p.obj.position.clone()); p.y += 1.7; p.project(r.set.camera); if (p.z < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 1) best = h; } }
          if (!best) return null; r.bubble(${JSON.stringify(room)} === "casino" ? "Welcome, welcome! First time at Resorts Whirled? The slots are that way, the seltzer is free, and the house always wins. Mostly." : "Lulu! The usual? You don't have a usual. Pick one already!", best.p.obj, 8); window.__said = best.p.obj; return best.id; })()`);
        if (!said) { console.log("   · people:", await t.L(`JSON.stringify(__interiors.room.people.map(q => { const p = q.p.obj.getWorldPosition(q.p.obj.position.clone()); p.y += 1.7; p.project(__interiors.room.set.camera); return [q.id, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]; }))`)); console.log(`   · ${side} ${ori}: nobody in view (the room camera's choice) — skipped`); continue; }
        await t.until(`__interiors.room.bubbles.list.some(b => b.at === window.__said)`, "the line is said", 20000);
        await t.frames(12);
        await t.L(`(__interiors.room.bubble("Okay okay — a slice. Plain. Go sit.", window.__said, 8), 0)`);
        await t.frames(30);
        const c = await t.L(`window.__bubCheck(window.__said)`);
        t.check(`${side} ${ori}: the bubble is off the HUD, by its speaker, one per speaker (${said}: ${JSON.stringify(c)})`,
          !!c && !c.none && c.hud === 0 && c.n === 1 && !c.own && c.tailM <= 0.6 && c.upBubbles <= 1.6 && c.on);
        await shot(`${side}-bubble-${ori}`);
      }
      await t.page.setViewportSize({ width: 390, height: 844 });
      await g(`(window.__interiors.force.escape = false, window.__interiors.room && window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, `out of ${room}`, 30000);
    }
    // ── 6. the room's name plaque docks off the room's hero sign (the TKA lobby's split-flap board, upright) ──
    if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000); }
    await t.page.setViewportSize({ width: 390, height: 844 });
    await g(`(ctx.interiors.hotelLobby.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
    if (await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "in the TKA lobby", 60000)) {
      // face the board (it's the room's hero), as she would walking in
      await t.frames(45);      // (the plaque eases to its spot)
      const pl = await t.L(`(() => { const s = document.getElementById("tripLabel"); if (!s || !s.classList.contains("room") || s.classList.contains("quiet")) return { up: false }; const r = s.getBoundingClientRect(), W = innerWidth, H = innerHeight;
        const signs = __interiors.room.bubbles.obstacles().signs.filter(q => (q.x1 - q.x0) * (q.y1 - q.y0) / 4 < 0.33).map(q => ({ l: (q.x0 + 1) / 2 * W, r: (q.x1 + 1) / 2 * W, t: (1 - q.y1) / 2 * H, b: (1 - q.y0) / 2 * H }));
        const hit = signs.filter(q => Math.min(r.right, q.r) - Math.max(r.left, q.l) > 6 && Math.min(r.bottom, q.b) - Math.max(r.top, q.t) > 6).length; return { up: true, hit, signs: signs.length, tr: s.style.translate }; })()`);
      t.check(`the lobby's name plaque keeps off its signs / the split-flap board (${JSON.stringify(pl)})`, !pl.up || pl.hit === 0);
      // the objective line indoors: a left-column pill, off the board; no toast while the plaque is up (plaque, then toast)
      const ob = await t.L(`(() => { const l = document.querySelector("#objLine:not(.empty)"); if (!l) return { none: true }; const r = l.getBoundingClientRect(), W = innerWidth, H = innerHeight;
        const signs = __interiors.room.bubbles.obstacles().signs.filter(q => (q.x1 - q.x0) * (q.y1 - q.y0) / 4 < 0.33).map(q => ({ l: (q.x0 + 1) / 2 * W, r: (q.x1 + 1) / 2 * W, t: (1 - q.y1) / 2 * H, b: (1 - q.y0) / 2 * H }));
        const m = l.querySelector(".obj-main:not(:empty), .obj-badges"); const R = m ? m.getBoundingClientRect() : r;
        return { left: Math.round(R.left), hit: signs.filter(q => Math.min(R.right, q.r) - Math.max(R.left, q.l) > 6 && Math.min(R.bottom, q.b) - Math.max(R.top, q.t) > 6).length,
          both: !!document.querySelector("#tripLabel.room:not(.quiet)") && [...document.querySelectorAll("#toasts .toast")].some(e => !e.classList.contains("out")) }; })()`);
      t.check(`indoors upright the objective is a left-column pill off the room's signs, and never on screen with a toast + the plaque at once (${JSON.stringify(ob)})`, ob.none || (ob.left < 40 && ob.hit === 0 && !ob.both));
      await shot("hotel-plaque-up");
      // ── 7. news over Lulu's head and somebody standing behind her: her words go above the news, not down over her own coat ──
      await t.until(`!document.querySelector("#tripLabel.room:not(.quiet)")`, "the plaque has gone", 12000); await t.frames(30);
      const coat = await t.L(`(async () => { const r = __interiors.room, L = r.lulu.obj, cam = r.set.camera, V = L.position.constructor; if (!r.people.length) return "nobody here";
        const head = L.getWorldPosition(new V()); head.y += 1.9; head.project(cam); const T = document.getElementById("toasts"), e = document.createElement("div"); e.className = "toast"; e.textContent = "📍 First time here +25"; e.style.cssText = "position:fixed;left:" + ((head.x + 1) / 2 * innerWidth - 20) + "px;top:" + ((1 - head.y) / 2 * innerHeight - 34) + "px;opacity:1;animation:none"; T.appendChild(e);
        const q0 = e.getBoundingClientRect(), wx = (head.x + 1) / 2 * innerWidth - 20, wy = (1 - head.y) / 2 * innerHeight - 34; e.style.left = parseFloat(e.style.left) + wx - q0.left + "px"; e.style.top = parseFloat(e.style.top) + wy - q0.top + "px";      // (#toasts may be moved: "fixed" is inside it)
        const from = cam.position, a = L.getWorldPosition(new V()), dx = a.x - from.x, dz = a.z - from.z, l = Math.hypot(dx, dz) || 1, q = r.people[0].p.obj, was = q.position.clone(), keep = () => { q.position.set(a.x + dx / l * 3 + 0.2, 0, a.z + dz / l * 3); };
        keep(); r.bubbles._obsT = 0; const b = r.bubble("JFK! It smells like jet fuel and somebody's tuna sandwich.", L, 9); const f0 = __lulu3d.frames; await new Promise(ok => { const w = () => { keep(); __lulu3d.frames - f0 > 50 ? ok() : setTimeout(w, 5); }; w(); });
        const B = r.bubbles.list.filter(x => x.at === L).pop(), R = B && B.rect, p = y => { const v = L.getWorldPosition(new V()); v.y += y; return v.project(cam); }, top = p(1.2), bot = p(0.1), hw = Math.abs(top.y - bot.y) * 0.25 / cam.aspect; const q1 = e.getBoundingClientRect(); q.position.copy(was); e.remove(); if (!R) return "no words";
        const ox = Math.min(R.x1, top.x + hw) - Math.max(R.x0, top.x - hw), oy = Math.min(R.y1, top.y) - Math.max(R.y0, bot.y); return { news: [q1.top, q1.bottom].map(v => +(1 - v / innerHeight * 2).toFixed(2)), over: ox > 0 && oy > 0 ? +(oy / (top.y - bot.y)).toFixed(2) : 0, words: [R.y0, R.y1].map(v => +v.toFixed(2)), coat: [bot.y, top.y].map(v => +v.toFixed(2)) }; })()`);
      t.check("news over her head and somebody behind her: her words aren't laid over her own coat", coat && coat.over === 0, JSON.stringify(coat)); await shot("own-coat");
      // ── 8. somebody right behind her has the floor: her own new line comes up clear of his, it doesn't pop up on it and slide off ──
      const pop = await t.L(`(async () => { const r = __interiors.room, L = r.lulu.obj, cam = r.set.camera, V = L.position.constructor, q = r.people[0] && r.people[0].p.obj; if (!q) return null; const was = q.position.clone(), from = cam.position, a = L.getWorldPosition(new V()), dx = a.x - from.x, dz = a.z - from.z, l = Math.hypot(dx, dz) || 1, keep = () => q.position.set(a.x + dx / l * 1.2, 0, a.z + dz / l * 1.2);
        const wait = n => new Promise(ok => { const f0 = __lulu3d.frames, w = () => { keep(); __lulu3d.frames - f0 >= n ? ok() : setTimeout(w, 1); }; w(); }); for (const b of r.bubbles.list) b.t = Math.min(b.t, 0.02); keep(); await wait(12);
        r.bubbles.say("Is somebody there? The pudding is for MONSEY! It has a name on it!", q, 9); await wait(45); r.bubbles.say("...hello?", L, 6, { cap: true }); const out = [];
        for (let i = 0; i < 10; i++) { await wait(1); const A = r.bubbles.list.find(b => b.at === q), B = r.bubbles.list.find(b => b.at === L); if (!A || !B || !A.rect || !B.rect) continue; const o = Math.max(0, Math.min(A.rect.x1, B.rect.x1) - Math.max(A.rect.x0, B.rect.x0)) * Math.max(0, Math.min(A.rect.y1, B.rect.y1) - Math.max(A.rect.y0, B.rect.y0)); out.push(+(o / ((B.rect.x1 - B.rect.x0) * (B.rect.y1 - B.rect.y0))).toFixed(2)); }
        q.position.copy(was); for (const b of r.bubbles.list) b.t = Math.min(b.t, 0.05); return out; })()`);
      t.check("a new line in a room comes up clear of the one before (its share on it, frame by frame)", pop && pop.length > 4 && Math.max(...pop) < 0.1, JSON.stringify(pop));
    }
  },
};
