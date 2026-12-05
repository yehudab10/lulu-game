// 🎨 ci/artpass2 — the mid-game art pass's checks (golden rule 12), on an upright phone (390 × 844):
//   • law's caption is ONE framed plaque: a *direction* is never printed, emoji become drawn icons, it settles out after a
//     few seconds (unless its bar is still counting); the UNDER ARREST header is one line, clear of the SKIP chip's corner;
//     a law bubble never sits on the plaque
//   • the centre banner (HOME FOR DINNER…) is a solid card — nothing reads through it
//   • the Jobs log (📒 › Side Jobs) is tiles: a drawn badge per job + numbers, no sentences
//   • the casino: every slot cabinet has a drawn attract screen (one merged mesh, 12 screens), the walls are papered (a
//     texture, not flat paint), and seated at Faigy's Hold'em table on an upright phone the camera stays inside the room
//     (it was outside the front wall: a black screen) with the felt in the middle of the screen; the control strip keeps
//     every button on one row
module.exports = {
  name: "artpass2",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=foot,atmos,law",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    // ── law's plaque ──
    const cap = await t.L(`import("./js/features/law/ui.js").then(U => {
      U.caption("🚔 *CLICK* — gotcha.", "Booking you in…");
      const e = document.querySelector("#lawUI .law-cap"), cs = getComputedStyle(e), r = e.getBoundingClientRect();
      return { txt: e.textContent, ic: !!e.querySelector("svg"), bg: cs.backgroundColor, w: r.width, l: r.left, rr: r.right };
    })`);
    t.check(`the caption is a framed plaque (${cap.bg}, ${Math.round(cap.w)} px) with a drawn icon, no *direction* printed: "${cap.txt}"`,
      !/\*/.test(cap.txt) && /gotcha/.test(cap.txt) && cap.ic && !/rgba\(0, 0, 0, 0\)|transparent/.test(cap.bg) && cap.l >= 0 && cap.rr <= 390, JSON.stringify(cap));
    // a bubble right where the plaque is slides under it
    await t.L(`import("./js/features/law/ui.js").then(U => { const e = document.querySelector("#lawUI .law-cap").getBoundingClientRect(); window.__apCap = e; return true; })`);
    const bub = await t.L(`Promise.all([import("./js/features/law/ui.js"), import("three")]).then(([U, THREE]) => {
      const cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100); cam.position.set(0, 0, 5); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      // (a point that projects onto the plaque's middle)
      const c = window.__apCap, ny = 1 - 2 * ((c.top + c.bottom) / 2) / innerHeight;
      const p = new THREE.Vector3(0, ny, 0.5).unproject(cam);
      U.bubble("t", { x: p.x, y: p.y - 2.1, z: p.z }, "Is there a kosher option?", { sec: 5 });
      U.updateBubbles(cam); U.updateBubbles(cam);
      const b = document.querySelector("#lawUI .law-bubble").getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, capBottom: c.bottom };
    })`);
    t.check(`a law bubble never sits on the plaque (bubble ${Math.round(bub.top)}…${Math.round(bub.bottom)}, plaque ends ${Math.round(bub.capBottom)})`, bub.top >= bub.capBottom - 1, JSON.stringify(bub));
    await t.L(`import("./js/features/law/ui.js").then(U => U.clearBubbles())`);
    await t.frames(150);
    t.check("…and the plaque settles out after a few seconds", await t.L(`document.querySelector("#lawUI .law-cap").classList.contains("gone")`));
    const head = await t.L(`import("./js/features/law/ui.js").then(U => {
      U.header("🚨 UNDER ARREST 🚨<small>for ATTEMPTED BRIBERY + PASSING A STOPPED SCHOOL BUS + RECKLESS DRIVING</small>");
      const e = document.querySelector("#lawUI .law-head"), r = e.getBoundingClientRect();
      const out = { h: r.height, right: r.right, txt: e.textContent, ic: e.querySelectorAll("svg").length };
      U.header(""); U.caption(""); return out;
    })`);
    t.check(`UNDER ARREST: one line + its small line (${Math.round(head.h)} px tall), clear of the SKIP corner (right edge ${Math.round(head.right)} ≤ 232), the charges wrap — never cut, sirens drawn (${head.ic})`,
      head.h < 96 && head.right <= 232 && head.ic >= 1 && /ASSAULT|BRIBERY/.test(head.txt), JSON.stringify(head));
    // ── the centre banner is a solid card ──
    const ban = await t.L(`import("./js/hud.js").then(H => { H.banner("<b>HOME FOR DINNER!</b>", 3000, { prio: 3 }); return new Promise(r => setTimeout(() => {
      const e = document.getElementById("banner"); const cs = getComputedStyle(e); r({ bg: cs.backgroundColor, vis: !e.classList.contains("hidden") }); }, 50)); })`);
    t.check(`the centre banner is a solid card (${ban.bg})`, /^rgb\(/.test(ban.bg), JSON.stringify(ban));

    // ── the Jobs log: tiles + numbers, not a wall of words ──
    const log = await t.L(`import("./js/features/hustle/log.js").then(M => { M.openLog("pause"); const c = document.querySelector("#screenCard .hs-log");
      const out = c ? { tiles: c.querySelectorAll(".job").length, badges: c.querySelectorAll(".job .hl-b svg").length, words: /best review|Nothing yet|glowing marker/.test(c.textContent) } : null;
      import("./js/hud.js").then(H => H.hideScreen()); return out; })`);
    t.check(`the Jobs log is tiles with drawn badges (${log && log.tiles} jobs, ${log && log.badges} badges), no sentences`, !!log && log.tiles >= 3 && log.badges === log.tiles && !log.words, JSON.stringify(log));
    await t.frames(4);
    // ── the casino ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    const room = await t.L(`(() => { const sc = __interiors.room.set.scene, a = sc.getObjectByName("casino_attract"), w = sc.getObjectByName("casino_#2A1840");
      return { attract: a ? a.geometry.attributes.position.count / 4 : 0, map: !!(a && a.material.map), wall: !!(w && w.material.map), uv: !!(w && w.geometry.attributes.uv) }; })()`);
    t.check(`every slot cabinet has a drawn attract screen (${room.attract} screens, one mesh) and the walls are papered`, room.attract === 12 && room.map && room.wall && room.uv, JSON.stringify(room));
    await t.shot("casino-floor");
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "holdem"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-he") && !document.getElementById("screen").classList.contains("hidden") && !!__lulu3d.ctx.casino.debug.he.HE.cur`, "at the poker table", 20000)) return;
    await t.frames(60);
    const cam = await t.L(`(() => { const r = __interiors.room, c = r.set.camera, B = r.bounds; const v = new (c.position.constructor)(-6.0, 0.95, 5.1).project(c);
      return { x: c.position.x, y: c.position.y, z: c.position.z, inside: c.position.z <= B.z1 + 0.01 && c.position.x >= B.x0 - 0.01 && c.position.x <= B.x1 + 0.01 && c.position.y < r.def.ceil, sx: v.x, sy: v.y }; })()`);
    t.check(`upright at the Hold'em table the camera is inside the room (z ${cam.z.toFixed(2)}, y ${cam.y.toFixed(2)}) and the felt is on screen (${cam.sx.toFixed(2)}, ${cam.sy.toFixed(2)})`,
      cam.inside && Math.abs(cam.sx) < 0.6 && Math.abs(cam.sy) < 0.6, JSON.stringify(cam));
    const strip = await t.L(`(() => { const bs = [...document.querySelectorAll("#screenCard.cz-strip .menu .btn")].filter(b => b.offsetParent).map(b => b.getBoundingClientRect());
      return { n: bs.length, rows: new Set(bs.map(r => Math.round(r.top / 8))).size, right: Math.max(...bs.map(r => r.right)) }; })()`);
    t.check(`the control strip keeps all ${strip.n} buttons on ONE row inside the screen (${strip.rows} row, right ${Math.round(strip.right)})`, strip.n >= 2 && strip.rows === 1 && strip.right <= 390, JSON.stringify(strip));
    await t.shot("holdem-up");
  },
};
