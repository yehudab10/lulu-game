// 📸 CONEY ISLAND's pictures (ci/coney): a phone upright + sideways, noon / sunset / night, winter + a summer day. The pictures are the
// point (--shots, SMOKE3D_FAST=0); the checks are the look budget: draw calls + triangles in the heaviest view, and that a
// summer day builds too (light clothes, umbrellas, warm sea) without a throw.
module.exports = {
  name: "coneylook",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,atmos,coney,coneypark,interiors",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, shots = process.argv.includes("--shots");
    const put = (x, z, h = 0) => g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap(); return true; })()`);
    const pic = async (n, x, z, h, tm) => { if (!shots) return; await g(`(ctx.atmos.debug.time("${tm}"), true)`); await put(x, z, h); await t.frames(26); await t.shot(n); };
    const go = async m => { await g(`(ctx.coney.debug.C.force.month = ${m}, ctx.coney.debug.C.force.shut = false, ctx.coney.debug.C.force.open = true, ctx.town.active && ctx.town.id === "coney" && (ctx.foot.end("test"), ctx.town.leave("warp"), L3.setState("playing")), window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = !!v), true)`); return t.until(`window.__go === true && __lulu3d.ctx.coney.debug.stand.who`, "in Coney Island, month " + m, 120000); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    if (!await go(11)) return;
    await pic("up-park", 24, 90, 2.0, "noon"); await pic("up-coaster", 110, 84, 2.6, "golden"); await pic("up-walk", -14, 86, 1.2, "noon"); await pic("up-sunset", -60, 190, 0, "sunset"); await pic("up-night", -8, 84, 1.0, "night");
    await g(`(ctx.atmos.debug.time("noon"), true)`); await put(-14, 86, 1.4); await t.frames(20);
    const n = await g(`(() => { const r = __lulu3d.renderer.info.render; return { calls: r.calls, tris: r.triangles }; })()`);
    t.check("inside the look budget (≤ 260 draws, ≤ 400k triangles)", n.calls <= 260 && n.tris <= 400000, JSON.stringify(n));
    if (!await go(6)) return;
    t.check("a summer day builds", !(await g(`ctx.coney.debug.C.err`)) && !(await g(`ctx.coney.winter()`)), await g(`ctx.coney.debug.C.err`));
    await pic("up-summer", -4, 97, -0.4, "noon");
  },
};
