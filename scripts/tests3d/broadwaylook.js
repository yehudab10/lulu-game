// 📸 THE SCHMALTZ, photographed + looked at (ci/broadway): BW_SHOTS=1 writes pictures to BW_OUT (default 3d/docs/qa). BW_AT="kvetch:40,kvetch:52" = those
// seconds from her seat (BW_SEAT=back|front|box); BW_UPRIGHT=1 a phone held upright, BW_TV=1 a TV; BW_STRIP="kvetch:41:43:0.25" = a strip of frames; BW_TIER.
const path = require("path");
const SHOTS = !!process.env.BW_SHOTS, UP = !!process.env.BW_UPRIGHT, TV = !!process.env.BW_TV, OUT = process.env.BW_OUT || path.join(__dirname, "..", "..", "3d", "docs", "qa"), TIER = process.env.BW_TIER || "medium", SEAT = process.env.BW_SEAT || "front";
const AT = (process.env.BW_AT || "kvetch:-20,kvetch:5,kvetch:25,kvetch:60,kvetch:110,kugel:20,kugel:60,kugel:100").split(",").map(s => { const [a, b] = s.split(":"); return [a, +b]; });
module.exports = {
  name: "broadwaylook", fast: !SHOTS, viewport: UP ? { width: 390, height: 844 } : TV ? { width: 1280, height: 720 } : { width: 844, height: 390 }, deviceScaleFactor: +process.env.BW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,foot,interiors,broadway,together,lulu,alive,houseitems" + (TV ? "&tv=1" : ""),
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true }, broadway: { hint: 1, candy: 4 } } },
  async run(t) {
    const g = t.game, snap = async n => { if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 82, path: path.join(OUT, `broadway-${n}-${UP ? "upright" : TV ? "tv" : "side"}.jpg`) }); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(10);
    await g(`(ctx.broadway.debug.at("${AT[0][0]}", ${AT[0][1]}), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    await g(`ctx.interiors.schmaltz.warm().then(() => ctx.broadway.debug.Room.R && (window.__w = 1))`); await t.until(`window.__w`, "warm", 60000); await g(`fetch("assets/music/shows.json").then(() => 1)`); await g(`ctx.broadway.debug.score("kvetch"), true`); await t.frames(20);
    await g(`ctx.broadway.enter()`); if (!await t.until(`__lulu3d.ctx.state === "interior" && __lulu3d.ctx.broadway.debug.B`, "inside", 60000)) return t.check("inside", false, await g(`ctx.broadway.debug.err()`));
    if (process.env.BW_MISHAP) await g(`(ctx.broadway.debug.mishap("${process.env.BW_MISHAP}"), true)`);
    await t.frames(20); if (process.env.BW_LOBBY || (!process.env.BW_AT && !process.env.BW_STRIP)) { const RT = "ctx.broadway.debug.Room.R.rt"; await snap("lobby"); for (const [n, x, z, h] of [["office", 5.2, -15.6, 1.5], ["doors", 2.4, -13.2, 0], ["aisle", 3.45, -8, 0]]) { await g(`(ctx.broadway.ticket("front"), ${RT}.lulu.obj.position.set(${x}, 0, ${z}), ${RT}.lulu.obj.rotation.y = ${h}, ctx.cam.free.yaw = ${h}, true)`); await t.frames(50); await snap(n); } }
    // the lens among the rows: the chairs in the way go, one by one (all 180 are one mesh: one on the line and the house sat in the air)
    if (!process.env.BW_AT && !process.env.BW_STRIP) {
      const R = `ctx.broadway.debug.Room.R.rt`; let some = 0, all = 0;
      for (let i = 0; i < 10 && !some; i++) {
        await g(`(ctx.broadway.ticket("front"), ${R}.lulu.obj.position.set(${3.45 - i * 0.5}, 0, ${-7 + i * 0.7}), ctx.cam.free.yaw = ${i * 0.7}, ${R}.updateCamera(0, true), true)`); await t.frames(14);
        const q = await g(`({ some: [...(${R}.someGone || [])].filter(([o, f]) => o.count > 100 && f.left.size <= 8 && !o.material.transparent && o.visible).length, all: [...(${R}.faded || [])].filter(([o]) => o.isInstancedMesh && o.count > 100).length })`);
        some += q.some; all += q.all;
      }
      t.check("among the seats, only the chairs in the camera's way go; the other 180 stay under the audience", some > 0 && all === 0, JSON.stringify({ some, all }));
    }
    if (process.env.BW_LOBBY) return;      // (BW_LOBBY=1: only the lobby + the way in)
    await g(`(ctx.broadway.ticket("${SEAT}"), window.__s = 0, ctx.broadway.debug.Room.sit(ctx.broadway.debug.Room.R.rt), true)`); await t.until(`__lulu3d.ctx.broadway.debug.Room.R.rt.data.seatS`, "seated", 20000); await t.frames(60);
    for (const [show, s] of AT) { if (process.env.BW_STRIP) break; await g(`(ctx.broadway.debug.at("${show}", ${s} - 1), true)`); await t.frames(6); for (let k = 5; k >= 0; k--) { await g(`(ctx.broadway.debug.at("${show}", ${s} - ${k} * 0.1), true)`); await t.frames(k ? 5 : 16); } await snap(`${show}-${s}`); }
    if (process.env.BW_STRIP) { const [show, a, b, st] = process.env.BW_STRIP.split(":"); for (let s = +a - 1; s < +a; s += 0.1) { await g(`(ctx.broadway.debug.at("${show}", ${s}), true)`); await t.frames(3); } for (let s = +a, n = 0; s <= +b + 1e-6; s += +st, n++) { await g(`(ctx.broadway.debug.at("${show}", ${s}), true)`); await t.frames(5); await snap(`strip${String(n).padStart(2, "0")}`); } }
    t.check("nothing threw", !(await g(`ctx.broadway.debug.err()`)), await g(`ctx.broadway.debug.err()`));
    console.log(JSON.stringify(await g(`({ kv: (ctx.broadway.debug.score("kvetch")||{}).len, ku: (ctx.broadway.debug.score("kugel")||{}).len, calls: ctx.renderer.info.render.calls, tris: ctx.renderer.info.render.triangles })`)));
  },
};
