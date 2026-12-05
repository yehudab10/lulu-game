// 🛣️ ci/highwaylook — THE HIGHWAY LOOKS LIKE A DESIGNED WORLD (the coordinator 2026-12-05, golden rule 12).
//   features/highwaylook: the ground beside the road gets a mown verge + a patchwork of fields (shader detail from ONE
//   small mask texture: zero triangles), the asphalt gets wear + tar snakes, the shoulder a rumble strip, and the
//   roadside gets clumps of trees, hedgerows, fences, farms, billboards, reflector posts + mile markers — ONE merged
//   mesh per chunk, seeded by the lap metre (the same for every player), never on a lane or a reserved place.
//   • the roadside is seeded by the lap (two builds of the same lap metre = the same thing), never on a lane / reserved
//   • it never touches the chunk's shared `rnd` (the trees / houses / coins of a chunk are the same with it on or off)
//   • draws + triangles at 4 highway spots: MEDIUM ≤ +12 draws, LOW not more than MEDIUM's extra
//   • pictures (HWL_SHOTS=before|after): 3d/docs/qa/highwaylook-<tag>-<spot>-<hour>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.HWL_SHOTS || "";
const TIER = process.env.HWL_TIER || "medium";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const OFF = SHOTS === "before" || !!process.env.HWL_OFF;
const UPRIGHT = !!process.env.HWL_UPRIGHT;

module.exports = {
  name: "highwaylook",
  fast: false,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all" + (OFF ? "&highwaylook=0" : ""),
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const tag = TIER === "low" ? "-low" : UPRIGHT ? "-upright" : "";
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `highwaylook-${SHOTS}-${name}${tag}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.tutorial && ctx.tutorial.skip && ctx.tutorial.skip(), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      return new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => { const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = o; res(i); }))); })()`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);

    // traffic off the spots (the pictures are of the road, not of whoever is passing)
    const place = async (s, d = 1.75) => {
      await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = ${s}, p = ctx.world.road.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = ${d};
        ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(40);
      await g(hush);
      await g(`(() => { const T = ctx.traffic; if (T && T.cars) for (const c of T.cars) { if (Math.abs(c.s - ctx.car.s) < 260) c.s += 900; } return true; })()`);
      // (roll in from 40 m back at a walking pace, so the driving camera settles behind her)
      await g(`(() => { const s = ctx.car.s - 40, p = ctx.world.road.point(s, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 9; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      for (let i = 0; i < 6; i++) { await t.frames(15); await g(`(ctx.car.speed = Math.max(ctx.car.speed, 9), true)`); }
      await g(`(ctx.car.speed = 0, ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(10);
      await g(`(() => { for (const el of document.querySelectorAll("body div")) if (el.children.length < 8 && /map · messages/.test(el.textContent || "")) el.style.visibility = "hidden"; return true; })()`);
    };
    // 4 spots on the lap clear of towns, rest areas, JFK + the dealers (checked against the world's own reservations)
    const SPOTS = [["fields", 1450], ["bend", 5150], ["farm", 9350], ["long", 12650]];
    const reserved = await g(`(() => { const w = ctx.world, out = {}; for (const [n, s] of ${JSON.stringify(SPOTS)}) { let k = 0; for (let x = s - 60; x <= s + 300; x += 20) for (const d of [-30, -12, 12, 30]) if (w.isReserved(x, d, 0)) k++; out[n] = k; } return out; })()`);
    console.log("   reserved near spots " + JSON.stringify(reserved));

    if (!OFF) {
      // ── seeded by the lap; never on a lane ──
      const st = await g(`(() => { const H = ctx.highwaylook; if (!H) return null; const a = H.debug.plan(1450 + 16000 * 2), b = H.debug.plan(1450); return { on: H.on, n: a.length, same: JSON.stringify(a) === JSON.stringify(b), onLane: H.debug.onLane() }; })()`);
      t.check("highwaylook: the roadside is the same every lap + never on a lane", !!st && st.n > 0 && st.same && st.onLane === 0, JSON.stringify(st));
    }

    const out = {};
    const hours = SHOTS ? ["noon"] : ["noon"];
    for (const [name, s] of SPOTS) {
      await place(s);
      for (const h of hours) {
        await g(`(ctx.atmos.debug.time("${h}"), true)`);
        await t.frames(20);
        out[name] = await info();
        if (!OFF) out[name].hw = await g(`(() => { let n = 0, tris = 0; for (const c of ctx.world.chunks.values()) if (c.group.visible) c.group.traverse(o => { if (o.name === "hwRoadside" && o.visible) { n++; tris += o.geometry.attributes.position.count / 3; } }); return { draws: n, tris }; })()`);
        await shot(`${name}-${h}`);
      }
    }
    // ── the s ≈ 4428 stretch (a drive test once saw ~100 frames of one flat dark green): never a screen of one colour ──
    const flat = () => t.L(`new Promise(res => requestAnimationFrame(() => { const c = document.querySelector("canvas"), g2 = document.createElement("canvas"); g2.width = 96; g2.height = 48;
      const x = g2.getContext("2d"); x.drawImage(c, 0, 0, c.width, c.height, 0, 0, 96, 48); const d = x.getImageData(0, 0, 96, 48).data; let r = 0, gg = 0, b = 0, n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } r /= n; gg /= n; b /= n; let near = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - gg) + Math.abs(d[i + 2] - b) < 30) near++; res(+(near / n).toFixed(3)); }))`);
    let worst = 0;
    for (const s of [4380, 4410, 4430, 4450, 4480, 4510]) {
      await g(`(() => { const p = ctx.world.road.point(${s}, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = 1.75; ctx.car.speed = 28; return true; })()`);
      for (let k = 0; k < 4; k++) { await t.frames(10); worst = Math.max(worst, await flat()); }
    }
    t.check(`the s ≈ 4428 stretch at speed: never one flat colour on screen (worst share of pixels near the mean ${worst})`, worst < 0.8, String(worst));

    if (SHOTS && !UPRIGHT && TIER !== "low") {
      // ── winter: the snow look (the world follows the real calendar — snow around Chanukah) ──
      for (const [name, s] of [SPOTS[0], SPOTS[2]]) {
        await place(s);
        await g(`(ctx.atmos.debug.weather("snow", 0.8, true), true)`); await t.frames(60);
        await shot(`${name}-snow-noon`);
      }
      await g(`(ctx.atmos.debug.weather("clear", 0, true), true)`);
      // ── at speed, passing a billboard (the first one on the lap from the fields spot on) ──
      const bs = await g(`(() => { const w = ctx.world; for (let s = ${SPOTS[0][1]}; s < 11000; s += 200) { const k = Math.floor(s / 200); if (!w.chunks.get(k)) { const p = w.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; w.update(0, s, ctx.car.pos, 99); }
          const c = w.chunks.get(k); const b = c && c.hwl && c.hwl.items.find(i => i[2] === "board" && i[1] > 0); if (b) return b[0]; } return null; })()`);
      if (bs) {
        await place(bs - 150);
        await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.cruise(29), true)`);
        await t.until(`__lulu3d.ctx.car.s > ${bs - 48}`, "rolling up to the billboard", 20000);
        await shot("billboard-speed-noon");
        await g(`(ctx.atmos.debug.cruise(0), true)`);
      } else console.log("   (no billboard on the right found)");
      await place(SPOTS[2][1]);
      for (const h of ["golden", "night"]) { await g(`(ctx.atmos.debug.time("${h}"), true)`); await t.frames(30); await shot(`farm-${h}`); }
      await g(`(ctx.atmos.debug.time("noon"), true)`);
      // at speed: a frame at 70 mph (no shimmer, no blotches)
      await place(SPOTS[0][1]);
      await g(`(ctx.car.speed = 31, true)`);
      await t.frames(30);
      await shot(`fields-speed-noon`);
    }
    if (!OFF) { const mx = Math.max(...Object.values(out).map(o => o.hw ? o.hw.draws : 0));
      t.check(`highwaylook: at most +${TIER === "low" ? 0 : 7} roadside draws at each spot (${mx})`, TIER === "low" ? mx === 0 : mx <= 7, JSON.stringify(out)); }
    console.log("   HIGHWAYLOOK draws/tris " + TIER + (OFF ? " OFF" : " ON") + " " + JSON.stringify(out));
  },
};
