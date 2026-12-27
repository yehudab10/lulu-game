// 🎢 Coney Island's rides + games (features/coneypark) on their plots of the place (?enable=coney): the coaster's track +
// timetable and both games' rules (pure); a whole ride through its real script (steps → seat → hill → drop → brakes → out),
// the views, the photo; the wheel; a race and a game of bagels thrown with the keys; a prize. Coins only ever go OUT, tickets
// only buy prizes. CP_ONLY=coaster|wheel|booths · CP_UPRIGHT=1 · CP_TIME=night (with --shots: the pictures).
const ONLY = process.env.CP_ONLY || "", UP = !!process.env.CP_UPRIGHT, TIME = process.env.CP_TIME || "noon", part = p => !ONLY || ONLY.split(",").includes(p);
module.exports = {
  name: "coneypark",
  viewport: UP ? { width: 390, height: 844 } : { width: 1280, height: 720 },
  query: "&enable=coney,town,atmos,world,foot,useit,interiors,decor,clothes,houseitems",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: ONLY === "speed" ? { settings: { quality: process.env.CP_TIER || "low", vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" } } : undefined,
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.coneypark.debug`, tag = (UP ? "up-" : "") + (TIME !== "noon" ? TIME + "-" : "");
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), tix = () => g(`ctx.arcade.tickets`);
    const T = await t.L(`import("./js/features/coneypark/track.js").then(m => { const K = m.track(); let mono = true; for (let i = 0; i < 300; i++) if (m.sAt((i + 1) * K.time / 300) < m.sAt(i * K.time / 300)) mono = false; let both = false; for (let x = 0; x < 200; x += 0.25) if (m.trainAt(0, x, {}).in > 0 && m.trainAt(1, x, {}).in > 0) both = true; return { len: K.len, time: K.time, vmax: Math.max(...K.V), top: Math.max(...K.P.map(p => p[1])), mono, both, end: Math.abs(m.sAt(K.time) - K.len) }; })`);
    t.check(`the track: ${Math.round(T.len)} m, ${Math.round(T.time)} s, the top at ${T.top.toFixed(1)} m, ${T.vmax.toFixed(1)} m/s; it never runs backwards, two trains never share the station`, T.len > 250 && T.time > 45 && T.time < 90 && T.top > 18 && T.vmax < 20 && T.mono && !T.both && T.end < 0.01);
    const U = await t.L(`Promise.all([import("./js/features/coneypark/rules.js"), import("./js/features/coneypark/data.js")]).then(([R, D]) => { let n = 0, s3 = 0, hit = 0; for (let i = 0; i < 4000; i++) { const a = (i * 0.618 % 1) * 2 - 1, p = i * 0.414 % 1; n += R.roll(a, p).pts; if (R.toss(a, p, 0, -1).pts) hit++; } let up = true; for (let s = 0; s < 40; s++) for (const k of [1, 2, 3, 5]) { if (D.TICKETS.skee(s + 1, k) < D.TICKETS.skee(s, k)) up = false; if (D.TICKETS.rings(s + 1) < D.TICKETS.rings(s)) up = false; } return { three: R.roll(0, 0.8).pts, hard: R.roll(0, 0.99).pts, soft: R.roll(0, 0.1).pts, avg: n / 4000, hit: hit / 4000, mid: R.toss(0, R.ROWS_P[3], 0, -1).pts, gold: R.toss(0, R.ROWS_P[0], 0, 2).pts, miss: R.toss(0.22, R.ROWS_P[0], 0, -1).pts, up, same: R.rival(7, 0, 20) === R.rival(7, 0, 20), best: Math.max(...[...Array(200)].map((_, i) => D.TICKETS.skee(D.SKEE.goal, 1))) }; })`);
    t.check(`the games are skill: a good roll 3, too hard ≤ 1, too soft 0 (blind ${U.avg.toFixed(2)} a ball) · the back row 3, gold 5, off the neck 0 (blind ${Math.round(U.hit * 100)} %)`, U.three === 3 && U.hard <= 1 && U.soft === 0 && U.avg < 0.9 && U.hit < 0.4 && U.mid === 3 && U.gold === 5 && U.miss === 0 && U.up && U.same);
    const src = await t.L(`Promise.all(["index", "data", "rules", "coaster", "wheel", "booths", "kit", "print"].map(f => fetch("./js/features/coneypark/" + f + ".js").then(r => r.text()))).then(a => a.join("\\n"))`);
    t.check("golden rule 5: nothing here can add a coin", !/wallet\.add\(|addCoins\(|\.star\(/.test(src));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.time(${JSON.stringify(TIME)}), ctx.coney.debug.C.force.shut = false, true)`);
    // (the place's own way in — the Q — is features/coney's to test: here she's put down on the boardwalk)
    await t.L(`(async () => { const ctx = __lulu3d.ctx; if (ctx.coney.go) return void ctx.coney.go("coaster"); await ctx.town.load("coney"); const w = ctx.coney.toWorld(150, 84); if (!ctx.town.enter({ town: "coney", at: { x: w.x, z: w.z, h: 0 }, speed: 0 })) return false; ctx.foot.start("droveOff", { noCar: true }); const f = ctx.coney.toWorld(-600, -900); ctx.car.place(f.x, f.z, 0); const F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.foot && __lulu3d.ctx.foot.phase === "walk" && ["coaster", "wheel", "skee", "rings", "fink"].every(i => (__lulu3d.ctx.coney.attraction(i) || {}).ready)`, "in Coney Island, all five standing", 45000)) { console.log(await g(`JSON.stringify([ctx.coney.debug.C.err, L3.state, ctx.foot.phase, !!ctx.coney.go])`)); return; }
    // she stands at (x, z) of an attraction's plot, facing it; h turns her from there
    const near = async (id, x, z, h = Math.PI) => { await g(`(() => { const E = ctx.coney.attraction("${id}"), F = ctx.foot.debug.F, w = E.kit.toWorld(${x}, ${z}), y = E.kit.heading(${h}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = y; F.lulu.obj.rotation.y = y; ctx.cam.free.reset(y); ctx.cam.snap(); return true; })()`); await t.frames(20); };
    // the huts are huts: she can't walk in over the counter or through a wall (she could, from all four sides), nor through the wheel's deck
    const inside = {}; for (const [id, x, z, h, x1, z1] of [["fink", 0, 6, Math.PI, 0, 0], ["fink", 6, 0, -Math.PI / 2, 0, 0], ["rings", -7.5, 0, Math.PI / 2, 0, 0], ["skee", 0, 6, Math.PI, 0, 0], ["wheel", 3.6, 10.5 - 5, Math.PI, 3.6, 2]]) {
      await near(id, x, z, h); await t.frames(4); await t.page.keyboard.down("KeyW"); await t.frames(75); await t.page.keyboard.up("KeyW"); await t.frames(6);
      inside[id + "@" + x + "," + z] = await g(`(() => { const E = ctx.coney.attraction("${id}"), w = E.kit.toWorld(${x1}, ${z1}), p = ctx.foot.pos; return +Math.hypot(p.x - w.x, p.z - w.z).toFixed(1); })()`);
    }
    t.check("she walks at a hut and stays outside it (how near to its middle)", Object.values(inside).every(d => d > 2), JSON.stringify(inside));
    const pickOpt = async re => { await t.until(`__lulu3d.ctx.dialogOpen`, "asked", 8000); await t.frames(20); await t.click(re); await t.frames(4); if (await g(`ctx.dialogOpen`)) await t.click(re); await t.frames(4); };
    const c0 = await coins();
    const left = await t.L(`(() => { const vis = q => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== "none"; }; return [vis(".pill.score") && "SCORE", vis(".foot-goal") && "the car goal", (document.body.innerText.match(/[^\\n]*(ored of driving|BETTER ride)[^\\n]*/) || [])[0]].filter(Boolean); })()`);
    t.check("nothing of the highway follows her in: no SCORE, no \"find a car to borrow\", no driving line", !left.length, left.join(" · "));
    if (part("coaster")) {
      const S = `${D}.coaster.S`;
      await near("coaster", 9.4, 29); await t.shot(tag + "front");
      t.check("the ✋ says what it is and what it costs", /KRECHTZER · 4/.test(await g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : ""; })()`)));
      await g(`(${D}.talk(), true)`); await pickOpt(/Not now/); t.check("not now costs nothing", await coins() === c0 && await g(`!${S}.ride`));
      await g(`(${D}.talk(), true)`); await pickOpt(/Front seat/);
      t.check("the ride takes its four coins", await t.until(`!!${S}.ride`, "she's going", 8000) && await coins() === c0 - 4);
      if (!await t.until(`${S}.ride && ${S}.ride.phase === "ride"`, "she sits", 40000)) return;
      await t.frames(6); await t.shot(tag + "seat");
      t.check("others see her in that seat (pose 11 + the seat's number), and it moves with the train", await g(`ctx.foot.propCode === 4000 + ${S}.ride.train * 8 + ${S}.ride.seat && (p => p && Math.hypot(p.x - ctx.foot.obj.position.x, p.z - ctx.foot.obj.position.z) < 0.6)(ctx.mp.sitSpot(ctx.foot.propCode))`));
      const M = await g(`(() => { const T = ${D}.coaster.track(); return { tLift: T.tLift, tTop: T.tTop, tDrop: T.tDrop, tLow: T.tLow }; })()`);
      const at = async (label, sec, view) => { await g(`(${S}.ride && (${S}.ride.view = ${view}, ${S}.ride.snap = true), true)`); if (await t.until(`${S}.ride && ${S}.ride.rt >= ${sec}`, label, 60000)) { await t.frames(2); await t.shot(tag + label); } };
      await at("lift-eyes", M.tLift + 6, 0); await at("lift-out", M.tLift + 12, 2); await at("lift-face", M.tTop - 5, 1); await at("top-eyes", M.tTop + 1.5, 0); await t.page.keyboard.down("Space"); await at("drop-eyes", M.tDrop + 0.1, 0); await at("drop-out", M.tDrop + 1, 2);
      t.check("the camera at the drop took her picture; she's up off the ground with the train", await g(`!!${S}.photo && ctx.foot.obj.position.y > 1.2`));
      await at("hop-face", M.tLow + 3, 1); t.check("her chin is up (no nod left over in the head bone)", await g(`(h => !h || Math.abs(h.quaternion.x) < 0.1)(ctx.foot.person.bones && ctx.foot.person.bones.Head)`)); await t.page.keyboard.up("Space"); await at("hop-eyes", M.tLow + 9, 0);
      const back = await t.until(`!${S}.ride && __lulu3d.ctx.foot.phase === "walk"`, "back", 60000);
      await t.frames(3); const y = await g(`ctx.foot.obj.position.y`); t.check(`the train comes in and she's let out on her feet (${y})`, back && Math.abs(y) < 0.12);          // (the paving is 5 cm up)
      await near("coaster", -13.2, 26); await g(`(${D}.photo(), true)`); await t.frames(110); await t.shot(tag + "photo");
      await t.key("KeyE"); await t.frames(6); t.check("a print for her wall: 3 coins, a small picture in her own save, a frame in the catalogue", await coins() === c0 - 7 && await g(`ctx.decor.owns("art", "coney_photo")`) && await t.L(`import("./js/core/save.js").then(m => { const s = m.store("coneypark"); return s.print.length > 3000 && s.print.length < 60000; })`) && await t.until(`!!__lulu3d.ctx.coneypark.picture()`, "the print is a picture", 8000));
      await t.L(`(() => { const im = __lulu3d.ctx.coneypark.picture(), e = document.createElement("img"); e.src = im.src; e.id = "cpTestPrint"; e.style.cssText = "position:fixed;left:8px;top:120px;width:300px;z-index:99"; document.body.appendChild(e); return true; })()`); await t.shot(tag + "print"); await t.L(`(document.getElementById("cpTestPrint").remove(), true)`);
      await t.key("Backspace"); await t.frames(10);
      t.check("coins only went out (4 + 3)", await coins() === c0 - 7);
    }
    if (part("wheel")) {
      const S = `${D}.wheel.S`, c = await coins(); await near("wheel", 2.2, 18); await t.shot(tag + "wheel");
      await g(`(${D}.sit(), true)`); if (!await t.until(`${S}.ride && ${S}.ride.phase === "ride"`, "she sits in a car", 40000)) return;
      for (const [l, v, y] of [["wheel-eyes", 0, 14], ["wheel-car", 1, 20], ["wheel-far", 2, 22]]) { await g(`(${S}.ride.view = ${v}, ${S}.ride.snap = true, true)`); await t.until(`__lulu3d.ctx.foot.obj.position.y > ${y}`, l, 60000); await t.frames(3); await t.shot(tag + l); }
      await t.key("Backspace"); const down = await t.until(`!${S}.ride && __lulu3d.ctx.foot.phase === "walk"`, "down again", 60000);
      await t.frames(3); const y = await g(`ctx.foot.obj.position.y`), c1 = await coins(); t.check(`get down: Pessel brings it round, she's on her feet (${y}, coins ${c} → ${c1})`, down && Math.abs(y) < 0.12 && c1 === c);          // (the paving is 5 cm up)
    }
    if (part("booths")) {
      // (hold, watch the bar, let go: what a player does)
      const hold = async (who, p) => { await t.page.keyboard.down("Space"); for (let k = 0; k < 60; k++) { await t.frames(1); if (await g(`(q => !q || q.T.power >= ${p - 0.02})(${who})`)) break; } await t.page.keyboard.up("Space"); await t.frames(3); };
      const c1 = await coins(), k1 = await tix();
      await near("skee", 0, 6.2); await t.shot(tag + "skee"); await g(`(${D}.skee.start(), true)`);
      const H = `${D}.skee.debug.game`; await t.until(`${H} && ${H}.lane != null`, "at the lane", 15000);
      await t.until(`${D}.K && ${H} && document.querySelector("#arcBoard").textContent.includes("time")`, "the bell", 30000);
      t.check("the street sign doesn't show through the scoreboard", await t.L(`getComputedStyle(document.getElementById("tripLabel")).visibility === "hidden" && getComputedStyle(document.getElementById("arcBoard")).display !== "none"`));
      for (let i = 0; i < 22 && await g(`!!${H} && !${H}.end`); i++) { await hold(H, 0.8); if (i === 4) { await t.frames(12); await t.shot(tag + "skee-play"); } await t.frames(14); }
      await t.until(`!${H} || ${H}.end`, "the race ends", 40000); await t.frames(10); await t.shot(tag + "skee-end"); await t.until(`!${H}`, "she steps back", 10000);
      const k2 = await tix(); t.check(`the race: 4 coins out, tickets in (${k2 - k1})`, await coins() === c1 - 4 && k2 > k1);
      await near("rings", 0, 6.2); await t.shot(tag + "rings"); await g(`(${D}.rings.start(), true)`); const B = `${D}.rings.debug.game`;
      await t.until(`${B} && ${B}.n === 0`, "at the counter", 15000);
      await g(`(ctx.atmos.debug.weather("rain", 1, true), true)`); await t.frames(30); t.check("it rains, but not between her and the bottles", await g(`ctx.atmos.info().weather.rain > 0.5 && !ctx.atmos.info().weather.rainVisible`), JSON.stringify(await g(`ctx.atmos.info().weather`)).slice(0, 200));
      for (let i = 0; i < 8; i++) { await hold(B, [0.3, 0.47, 0.64, 0.81][i % 4]); if (i === 3) { await t.frames(20); await t.shot(tag + "rings-play"); } await t.frames(30); }
      await t.until(`!${B}`, "eight bagels later", 20000); const k3 = await tix(); await t.frames(30); t.check("…and it's back when she steps out", await g(`ctx.atmos.info().weather.rainVisible`)); await g(`(ctx.atmos.debug.weather("clear", 1, true), true)`); t.check(`bagels: 3 coins out, tickets in (${k3 - k2})`, await coins() === c1 - 7 && k3 > k2);
      await g(`(ctx.arcade.addTickets(500, true), true)`); await near("fink", 0, 6.4); const k4 = await tix(); await g(`(${D}.fink.start(), true)`); await t.until(`${D}.fink.debug.game && ${D}.fink.debug.game.t > 0.8`, "at Fink's", 15000); await t.frames(20); await t.shot(tag + "fink");
      await t.key("ArrowRight"); await t.key("ArrowRight"); await t.key("Space"); await t.frames(8);
      t.check("the poster for 160 tickets, once; no coins", await g(`ctx.decor.owns("art", "coney_poster")`) && await tix() === k4 - 160 && await g(`${D}.fink.take("cposter")`) === "owned" && await coins() === c1 - 7);
      t.check("a rubber herring in her bag", await g(`${D}.fink.take("herring")`) === "ok" && await g(`ctx.houseitems.bag.some(b => (b.id || b) === "herring")`)); await t.key("Backspace"); await t.frames(10);
    }
    if (ONLY === "speed") {      // (by hand, SMOKE3D_FAST=0, CP_TIER=low|medium, CP_SPOT=coaster for one of them: three places to stand; the rides shown / hidden, alternated 6 times)
      for (const [what, x, z, h] of [["the boardwalk by the clock, looking along the park", 4, 90, 1.9], ["in front of the coaster", 150, 88, Math.PI], ["the beach, looking back", 60, 125, Math.PI]].filter(q => !process.env.CP_SPOT || q[0].includes(process.env.CP_SPOT))) {
        await t.L(`(() => { const { ctx } = __lulu3d, w = ctx.coney.toWorld(${x}, ${z}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.h = ${h}; ctx.cam.free.reset(${h}); ctx.cam.snap(); return true; })()`); await t.frames(20);
        console.log("SPEED", what, await t.L(`(async () => { const ctx = __lulu3d.ctx, ids = ["coaster", "wheel", "skee", "rings", "fink"], G = ids.map(i => ctx.coney.attraction(i).group), out = { on: [], off: [] }, pairs = [], gl = ctx.renderer.getContext(), px = new Uint8Array(4), med = a => [...a].sort((x, y) => x - y)[a.length >> 1]; const one = () => { const t0 = performance.now(); ctx.renderer.render(ctx.scene, ctx.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t0; }; one(); const calls = {}; for (let r = 0; r < 6; r++) { const M = {}; for (const k of r % 2 ? ["off", "on"] : ["on", "off"]) { G.forEach(q => q.visible = k === "on"); one(); const a = []; for (let i = 0; i < 5; i++) a.push(one()); out[k].push(...a); M[k] = med(a); calls[k] = [ctx.renderer.info.render.calls, ctx.renderer.info.render.triangles]; } pairs.push(Math.round((M.on / M.off - 1) * 100)); } G.forEach(q => q.visible = true); return JSON.stringify({ tier: ctx.gfx.tier, on: +med(out.on).toFixed(1), off: +med(out.off).toFixed(1), pairs, calls }); })()`));
      }
      console.log("SPEED update ms", await t.L(`(() => { const ctx = __lulu3d.ctx, D = ctx.coney.debug.C.built, up = {}; for (const i of ["coaster", "wheel", "skee", "rings", "fink"]) { const E = D.get(i), t0 = performance.now(); for (let j = 0; j < 400; j++) E.def.update(1 / 60, j / 60, E.kit); up[i] = +((performance.now() - t0) / 400).toFixed(3); } return JSON.stringify(up); })()`)); return;
    }
    if (part("perf")) {
      // the draws of each attraction (its own meshes in view, people aside) + nothing kept after she leaves, twice
      const n = await g(`JSON.stringify(Object.fromEntries(["coaster", "wheel", "skee", "rings", "fink"].map(i => { let d = 0, tri = 0; ctx.coney.attraction(i).group.traverse(o => { if (!o.isMesh || !o.visible) return; let p = o; while (p && !/^cp_/.test(p.name)) p = p.parent; if (p) return; d++; const q = o.geometry; tri += (q.index ? q.index.count : q.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return [i, [d, Math.round(tri)]]; })))`); console.log("draws, triangles", n);
      const N = JSON.parse(n); t.check("cheap: the coaster ≤ 22 draws + 40k triangles, everything ≤ 80 draws", N.coaster[0] <= 22 && N.coaster[1] <= 40000 && Object.values(N).reduce((a, b) => a + b[0], 0) <= 80, n);
      const P = await require("../lib/leakprobe.js")(t), leave = `(ctx.foot.end && ctx.foot.end("test"), ctx.town.leave("reset"), true)`, come = `(() => { const ctx = __lulu3d.ctx, w = ctx.coney.toWorld(150, 84); __lulu3d.setState("playing"); ctx.town.enter({ town: "coney", at: { x: w.x, z: w.z, h: 0 }, speed: 0 }); ctx.foot.start("droveOff", { noCar: true }); return true; })()`;
      const mine = s => ["geo", "tex", "mat"].map(k => s[k].rows.filter(r => /krechtzer|wheel_|booth|dash|herring|bottle|bagel|Coney_/i.test(r.join(" "))).reduce((a, r) => a + r[0], 0));
      await g(leave); await t.frames(30); const a = await P.snap(); await t.L(come); await t.until(`(__lulu3d.ctx.coney.attraction("fink") || {}).ready`, "back again", 30000); await t.frames(30); await g(leave); await t.frames(30); const b = await P.snap();
      t.check(`she leaves: nothing of the rides stays on the graphics card (${mine(a)} → ${mine(b)})`, mine(b).every((v, i) => v <= 0 || v <= mine(a)[i]) && mine(b).reduce((x, y) => x + y, 0) <= 6, JSON.stringify(["geo", "tex", "mat"].map(k => b[k].rows.filter(r => /krechtzer|wheel_|booth|dash|herring|bottle|bagel|Coney_/i.test(r.join(" "))).slice(0, 4))));
      return;
    }
    await g(`(ctx.coney.debug.C.force.shut = true, true)`); await near("coaster", 9.4, 30); t.check("shut on Shabbos: no ✋ at the coaster", !/KRECHTZER/.test(String(await g(`(() => { const p = ctx.foot.debug.interactables(); return p ? p.label : ""; })()`))));
  },
};
