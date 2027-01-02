// 💬 ci/polish5 — A SPEECH BUBBLE'S TAIL POINTS AT ITS SPEAKER, EVEN AT A SCREEN CORNER (hud.js › tailShift): a world bubble
// kept whole on the screen (a speaker at a corner / an edge) or slid off the HUD sits BESIDE its speaker — its tail used to
// stay in the bubble's middle, pointing at nobody (and the jail guard's little "❓" was shoved a fixed 90 px in from the
// edge). Now the tail slides along the bubble's edge to the speaker (never past its rounded corners), and a bubble pushed
// below its speaker points up. Checked for the on-foot bubbles (foot/bubbles.js) and the law bubbles (law/ui.js — the "❓"),
// at the four corners + both edges, upright (390×844) and sideways (844×390).
//   • pictures (BT_SHOTS=before|after): 3d/docs/qa/polish5-bubble-<tag>-<kind>-<w>x<h>.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.BT_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "bubbletail",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 1 } } },
  async run(t) {
    const g = t.game;
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(90);            // (the play camera settles behind her first)
    // speakers at these screen points (NDC of the point the bubble hangs from): the four corners, both edges
    const SPOTS = [["top-left", -0.94, 0.8], ["top-right", 0.94, 0.8], ["left", -0.94, 0.25], ["right", 0.94, 0.25], ["low-left", -0.93, -0.25], ["low-right", 0.93, -0.25]];
    // (a world point whose bubble point (anchor + y) lands on that NDC spot, 9 m out)
    const anchor = (nx, ny, y) => `(() => { const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const o = c.position.clone(), p = new THREE.Vector3(${nx}, ${ny}, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= ${y}; return p; })()`;
    const measure = (sel, nx, ny) => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(), a = getComputedStyle(e, "::after");
      const P = window.__btP.clone().project(__lulu3d.ctx.camera); const tail = r.left + parseFloat(a.left), sx = (P.x + 1) / 2 * innerWidth, sy = (1 - P.y) / 2 * innerHeight, want = Math.max(r.left + 24, Math.min(r.right - 24, sx));
      return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), tail: Math.round(tail), sx: Math.round(sx), sy: Math.round(sy), want: Math.round(want), up: e.classList.contains("under") }; })()`);
    // (pictures: a pink ring where the speaker is — the point the bubble hangs from; never in a check)
    const dot = (m, on) => t.L(`(() => { let d = document.getElementById("btDot"); if (!d) { d = document.createElement("div"); d.id = "btDot"; d.style.cssText = "position:fixed;z-index:99;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #E91E63;background:rgba(233,30,99,.35);pointer-events:none"; document.body.appendChild(d); } d.style.display = ${on} ? "" : "none"; if (${on}) { d.style.left = "${m ? m.sx : 0}px"; d.style.top = "${m ? m.sy : 0}px"; } return true; })()`);
    // ── two people side by side under a banner, the phone on its side: the older line goes beside the newer one, not up over the banner's words ──
    { const v0 = t.page.viewportSize(); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20); await g(hush);
      await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js")]).then(([T, H, F]) => { F.clearBubbles(); const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const at = (nx, ny) => { const o = c.position.clone(), p = new T.Vector3(nx, ny, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= 2.05; return p; };
        H.banner("<b>ROBBERY FOILED! +180</b><small>a flying tackle · not a scratch · the cops take it from here</small>", 6000, { key: "bttest", prio: 3 }); window.__bt2 = () => { F.bubble(at(0, 0.1), "Gotcha, stripey!", 6, { own: true }); F.bubble(at(0.12, 0.12), "I want my lawyer. And my mother.", 6, { own: true }); }; return true; })`);
      await t.frames(20); await t.L(`(window.__bt2(), true)`); await t.frames(40);
      const q = await t.L(`(() => { const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, x: e.textContent.slice(0, 14) }; }, B = [...document.querySelectorAll("#footBubbles .fbub:not(.calm-off)")].filter(e => e.offsetWidth && /Gotcha|lawyer/.test(e.textContent)).map(R), N = [...document.querySelectorAll("#banner")].filter(e => /ROBBERY/.test(e.textContent)).map(R)[0]; const hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2; return { n: B.length, banner: !!N, over: N ? B.filter(b => hit(b, N)).map(b => b.x) : null, each: B.length === 2 && hit(B[0], B[1]) }; })()`);
      t.check("sideways, under a banner: both lines are up, neither lies on the banner or on the other", q.n === 2 && q.banner && !q.over.length && !q.each, JSON.stringify(q));
      // …and a floater (the stars round her head after a knock-out) rises under the banner, not through its words
      await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js")]).then(([T, H, F]) => { F.clearBubbles(); const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const o = c.position.clone(), p = new T.Vector3(0, 0.4, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= 2.05;
        H.banner("<b>BACK ON YOUR FEET</b><small>score banked: 99 · tow & patch-up −25</small>", 6000, { key: "bttest", prio: 3 }); F.floater(p, "💫 ✨ 💫", "#FFD54F", 5); return true; })`);
      let up = 0, bad = null, last = null; for (let i = 0; i < 6; i++) { await t.frames(8); const z = await t.L(`(() => { const n = [...document.querySelectorAll("#footBubbles .ffloat")].pop(), b = document.getElementById("banner"); if (!n || !b) return null; const r = n.getBoundingClientRect(), q = b.getBoundingClientRect(); return { on: q.height > 0 && /BACK ON/.test(b.textContent), over: r.left < q.right && r.right > q.left && r.top < q.bottom - 1 && r.bottom > q.top + 1, star: [r.top | 0, r.bottom | 0], ban: [q.top | 0, q.bottom | 0] }; })()`); if (z && z.on) { up++; last = z; if (z.over) bad = bad || z; } }
      t.check("sideways, under a banner: the stars round her head stay out of its words", up >= 3 && !bad, JSON.stringify({ up, bad, last }));
      // …nor does the older line lie half under the newer one when the top of the screen is too near to go up ("For ME? A RUGELACH?" under Lulu's own words)
      await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js")]).then(([T, H, F]) => { F.clearBubbles(); H.banner("", 1, { key: "bttest" }); const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const at = nx => { const o = c.position.clone(), p = new T.Vector3(nx, 0.3, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= 2.05; return p; };
        F.bubble(at(0.2), "For ME? A RUGELACH? Is this from someone's house? Don't tell me. Thank you!", 6, { own: true }); F.bubble(at(0), "Midwood fashion week starts NOW.", 6, { own: true }); return true; })`);
      await t.frames(45);
      const lows = () => t.L(`(() => { const R = [...document.querySelectorAll("#footBubbles .fbub:not(.calm-off)")].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== "hidden").map(e => { const r = e.getBoundingClientRect(); return { l: r.left | 0, r: r.right | 0, t: r.top | 0, b: r.bottom | 0, x: e.textContent.slice(0, 10) }; }); return { n: R.length, top: R.some(r => /Midwood/.test(r.x)), over: R.some((a, i) => R.some((b, j) => j > i && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 12)), R }; })()`);
      // (somebody walking by starts to talk just then: the older line slides out of the way, a few frames. One that STAYS on another is the bug)
      let low = await lows(); for (let k = 0; k < 3 && low.over; k++) { await t.frames(12); low = await lows(); }
      t.check("sideways, no room above: an older line stands beside the newer ones, none lies under another", low.n >= 2 && low.top && !low.over, JSON.stringify(low));
      // …and a text message at the left keeps its last line: the words stand beside it
      { const q = await t.L(`import("./js/hud.js").then(H => { const e = document.createElement("div"); e.className = "jtext"; e.style.animation = "none"; e.innerHTML = "<b>💜 Ima</b>LULU. I opened the drawer to set the table. There is ONE fork. It's the bent one. Where are the others?"; H.hudSlot("left").appendChild(e); return new Promise(k => setTimeout(() => { const r = e.getBoundingClientRect(), p = H.bubbleSpot(r.right + 25, r.bottom + 20, 250, 50, 8); e.remove(); k({ w: r.width | 0, right: r.right | 0, bottom: r.bottom | 0, left: p.x - 125, top: p.y - 50 }); }, 450)); })`);
        t.check("sideways, a text at the left: somebody's words stand beside it, not over its end", q.w > 60 && (q.left >= q.right || q.top >= q.bottom), JSON.stringify(q)); await t.frames(15); }
      // …and a town's WELCOME card docked at the left doesn't lie on that text
      { const q = await t.L(`import("./js/hud.js").then(H => { const e = document.createElement("div"); e.className = "jtext"; e.style.animation = "none"; e.innerHTML = "<b>DMV</b>Your license is SUSPENDED (13 points). Get it back at the DMV."; H.hudSlot("left").appendChild(e); const b = document.getElementById("banner"), hud = document.getElementById("hud"), home = b.parentNode, next = b.nextSibling, cl = b.className, was = b.style.cssText, h0 = b.innerHTML, top = e.getBoundingClientRect().top - 24; hud.appendChild(b); b.className = "compact side"; b.style.cssText = "top:" + Math.round(top) + "px;animation:none"; b.innerHTML = "<b>WELCOME TO MIDWOOD</b><small>Parking: LOL</small>"; H.fitHud(); const p = b.getBoundingClientRect(), r = e.getBoundingClientRect(), o = { banner: [p.top | 0, p.bottom | 0, p.width | 0], text: [r.top | 0, r.bottom | 0, r.width | 0] }; e.remove(); b.className = cl; b.style.cssText = was; b.innerHTML = h0; home.insertBefore(b, next); H.fitHud(); return o; })`);
        t.check("sideways, a town's card docked at the left stays off a text", q.banner[2] > 60 && q.text[2] > 60 && (q.text[0] >= q.banner[1] || q.text[1] <= q.banner[0]), JSON.stringify(q)); }
      // …and two rising words at the same spot are both readable ("BONK!" lay across "A cop's after you, RUN!")
      await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js")]).then(([T, H, F]) => { F.clearBubbles(); H.banner("", 1, { key: "bttest" }); const c = __lulu3d.ctx.camera; c.updateMatrixWorld(); const at = nx => { const o = c.position.clone(), p = new T.Vector3(nx, 0.1, 0.5).unproject(c).sub(o).normalize().multiplyScalar(9).add(o); p.y -= 2.05; return p; };
        F.floater(at(0), "A cop's after you, RUN!", "#FF5252", 5); F.floater(at(0.08), "BONK!", "#FFD54F", 4); return true; })`);
      let both = 0, on = null; for (let i = 0; i < 6; i++) { await t.frames(10); const z = await t.L(`(() => { const R = [...document.querySelectorAll("#footBubbles .ffloat")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()); if (R.length !== 2) return null; const [a, b] = R; return { over: a.left < b.right && a.right > b.left && a.top < b.bottom - 1 && a.bottom > b.top + 1, a: [a.top | 0, a.bottom | 0], b: [b.top | 0, b.bottom | 0] }; })()`); if (z) { both++; if (z.over && i) on = z; } }
      t.check("two rising words at one spot: neither lies on the other", both >= 4 && !on, JSON.stringify({ both, on }));
      await t.L(`import("./js/features/foot/bubbles.js").then(F => (F.clearBubbles(), true))`); await t.page.setViewportSize(v0); await t.frames(10); }
    // ── the news stays readable: the hospital's bill and "your car is sold" lay under somebody's words, on a phone held either way ──
    { const v0 = t.page.viewportSize();
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); await g(hush);
        await t.L(`(() => { const el = document.createElement("div"); el.className = "toast bt-news"; el.style.animation = "none"; el.textContent = "Your Tushla is parked out front"; document.getElementById("toasts").appendChild(el); return true; })()`); await t.frames(12);
        await t.L(`Promise.all([import("three"), import("./js/features/foot/bubbles.js"), import("./js/hud.js")]).then(([T, F, H]) => { F.clearBubbles(); H.bubbleReset(); const a = document.querySelector(".bt-news").getBoundingClientRect(), c = __lulu3d.ctx.camera; c.updateMatrixWorld();
          const o = c.position.clone(), at = new T.Vector3((a.left + a.width / 2) / innerWidth * 2 - 1, 1 - (a.bottom + 4) / innerHeight * 2, 0.5).unproject(c).sub(o).normalize().multiplyScalar(6).add(o); at.y -= 2.05; F.bubble(at, "Out again. Hello, street.", 9); return true; })`);
        const q = await (async () => { let q = null; for (let i = 0; i < 12; i++) { await t.frames(8); q = await t.L(`(() => { const b = document.querySelector("#footBubbles .fbub"), r = b && b.getBoundingClientRect(), z = document.querySelector(".bt-news").getBoundingClientRect(); return { shown: !!(r && r.width > 40), on: !!r && r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top, bubble: r && [r.left | 0, r.top | 0, r.right | 0, r.bottom | 0], news: [z.left | 0, z.top | 0, z.right | 0, z.bottom | 0] }; })()`); if (q.shown && !q.on) break; } return q; })();
        await t.L(`import("./js/features/foot/bubbles.js").then(F => { document.querySelector(".bt-news").remove(); F.clearBubbles(); return true; })`);
        t.check(`${w}×${h}: somebody's words stand clear of a news line`, q.shown && !q.on, JSON.stringify(q)); }
      await t.page.setViewportSize(v0); await t.frames(10); }
    // ── a rationed line (nobody sees it) never takes down the one on the screen over the same speaker: all three bubble makers ──
    await g(hush);
    const kept = await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js"), import("./js/features/banter/bubbles.js"), import("./js/features/roadevents/common.js")]).then(([T, H, F, B, R]) => {
      const out = {}, vis = (sel, w) => [...document.querySelectorAll(sel)].some(e => !e.classList.contains("calm-off") && e.textContent.includes(w)), calm = b => !b || b.el.classList.contains("calm-off");
      const run = (k, sel, say) => { const o = new T.Object3D(); __lulu3d.ctx.scene.add(o); H.bubbleReset(); say("First words.", o); const a = vis(sel, "First words"); const b = say("Second words.", o); out[k] = { shown: a, second: vis(sel, "Second words"), kept: vis(sel, "First words") }; H.bubbleReset(); say("Third words.", o); out[k].next = vis(sel, "Third words") && !vis(sel, "First words"); __lulu3d.ctx.scene.remove(o); };
      run("foot", ".fbub", (x, o) => F.bubble(o, x, 6)); run("wheel", ".bn-npc", (x, o) => B.npcBubble(x, o, { dur: 6 })); run("road", ".re-bub", (x, o) => R.bubble(x, o, { t: 6 })); F.clearBubbles(); return out; })`);
    for (const k of ["foot", "wheel", "road"]) { const r = kept[k]; t.check(`${k}: a rationed line leaves the shown one up, a real one takes its place (${JSON.stringify(r)})`, r.shown && !r.second && r.kept && r.next); }

    // ── THE MINUTE (hud.js › AMBIENT): eight pop-ups in the last minute, and the street holds its tongue; what answers her still shows ──
    await t.frames(40); await g(hush);
    const full = await t.L(`Promise.all([import("three"), import("./js/hud.js"), import("./js/features/foot/bubbles.js")]).then(([T, H, F]) => { const o = () => { const q = new T.Object3D(); __lulu3d.ctx.scene.add(q); return q; };
      const vis = w => [...document.querySelectorAll(".fbub")].some(e => !e.classList.contains("calm-off") && e.textContent.includes(w)), out = { foot: __lulu3d.state === "footRun" }, fill = n => { F.clearBubbles(); H.bubbleReset(); for (let i = 0; i < n; i++) H.popCount(); };
      fill(7); F.bubble(o(), "The eighth one.", 3); out.eighth = vis("The eighth one"); fill(8); F.bubble(o(), "The ninth one.", 3); out.ninth = vis("The ninth one"); const n0 = H.notifyState().dropped; H.toast("🌇 A word about the sky", ""); out.sky = H.notifyState().dropped - n0;
      F.bubble(o(), "You asked me.", 3, { own: true }); out.own = vis("You asked me"); F.clearBubbles(); H.bubbleReset(); return out; })`);
    t.check("eight pop-ups in a minute on foot: the street and the sky say nothing more, an answer to her still shows", full.foot && full.eighth && !full.ninth && full.sky === 1 && full.own, JSON.stringify(full));

    const sizes = [[390, 844], [844, 390]];
    for (const [w, h] of sizes) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(15); await g(hush);
      // ── the on-foot bubbles ──
      for (const [nm, nx, ny] of SPOTS) {
        await t.L(`(window.THREE ? Promise.resolve(window.THREE) : import("three").then(m => (window.THREE = m))).then(() => import("./js/features/foot/bubbles.js")).then(B => { B.clearBubbles(); window.__btA = ${anchor(nx, ny, 2.05)}; window.__btP = window.__btA.clone(); window.__btP.y += 2.05; B.bubble(window.__btA, "Excuse me, is this the line for the pizza?", 6, { own: true }); return true; })`);
        await t.frames(12);
        const m = await measure("#footBubbles .fbub", nx, ny);
        if (!m) { t.check(`${w}×${h} foot bubble at the ${nm}: shown`, false); continue; }
        t.check(`${w}×${h} foot bubble at the ${nm}: its tail points at the speaker (tail ${m.tail}, speaker ${m.sx}, as near as its corners allow ${m.want}; the bubble as near as the screen allows)`,
          Math.abs(m.tail - m.want) <= 3 && Math.abs(m.want - Math.max(32, Math.min(w - 32, m.sx))) <= 6 && m.l >= 0 && m.r <= w, JSON.stringify(m));
        if (SHOTS && (nm === "top-left" || nm === "right")) { fs.mkdirSync(QA, { recursive: true }); await dot(m, true); await t.page.screenshot({ path: path.join(QA, `polish5-bubble-${SHOTS}-foot-${nm}-${w}x${h}.png`) }); await dot(null, false); }
      }
      await t.L(`import("./js/features/foot/bubbles.js").then(B => (B.clearBubbles(), true))`);
      // ── the law bubbles: the jail guard's "❓" + a longer line ──
      for (const [txt, kind] of [["❓", "q"], ["Hey! Back in your cell, please.", "line"]]) for (const [nm, nx, ny] of SPOTS) {
        await t.L(`(window.THREE ? Promise.resolve(window.THREE) : import("three").then(m => (window.THREE = m))).then(() => import("./js/features/law/ui.js")).then(U => { U.clearBubbles(); const p = ${anchor(nx, ny, 2.0)}; window.__btP = p.clone(); window.__btP.y += 2.0; U.bubble("bt", { x: p.x, y: p.y, z: p.z }, ${JSON.stringify(txt)}, { y: 2.0, sec: 6 }); for (let k = 0; k < 3; k++) U.updateBubbles(__lulu3d.ctx.camera); return true; })`);
        await t.frames(2);
        await t.L(`import("./js/features/law/ui.js").then(U => (U.updateBubbles(__lulu3d.ctx.camera), true))`);
        const m = await measure("#lawUI .law-bubble", nx, ny);
        if (!m) { t.check(`${w}×${h} law bubble "${txt}" at the ${nm}: shown`, false); continue; }
        t.check(`${w}×${h} law bubble "${kind}" at the ${nm}: its tail points at the speaker (tail ${m.tail}, speaker ${m.sx}, as near as allowed ${m.want}; the bubble as near as the screen allows)`,
          Math.abs(m.tail - m.want) <= 3 && Math.abs(m.want - Math.max(32, Math.min(w - 32, m.sx))) <= 6 && m.l >= 0 && m.r <= w, JSON.stringify(m));
        if (SHOTS && kind === "q" && (nm === "top-left" || nm === "right")) { await dot(m, true); await t.page.screenshot({ path: path.join(QA, `polish5-bubble-${SHOTS}-guard-${nm}-${w}x${h}.png`) }); await dot(null, false); }
      }
      await t.L(`import("./js/features/law/ui.js").then(U => (U.clearBubbles(), true))`);
    }
  },
};
