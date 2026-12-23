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
    // 🌳 the lots behind the booths (garden.js): seats there, clear of every plot and of the shops; the light under the bulbs comes on after dark
    const G = await g(`(() => { const S = ctx.coney.debug.shore, L = S.SEATS.map(s => Object.assign({ label: s.label }, ctx.coney.toLocal(s.x, s.z))), A = L.filter(s => /picnic|tree/.test(s.label)); return { n: A.length, bad: A.filter(s => ctx.coney.plots().some(p => Math.abs(s.x - p.x) < p.w / 2 && Math.abs(s.z - p.z) < p.d / 2) || (s.x < -10 && s.z < 26)).length }; })()`);
    t.check("somewhere to sit behind the booths, none of it on a plot or in a shop", G.n >= 30 && G.bad === 0, JSON.stringify(G));
    const see = await t.L(`import("./js/features/town/plan.js").then(m => ({ across: m.sightBlocked(20, 5, 24, 84), shops: m.sightBlocked(-60, 5, -60, 84) }))`);
    t.check("from Surf Ave she sees the people on the boards across the open lot; the row of shops does hide them", see.across === false && see.shops === true, JSON.stringify(see));
    const spill = () => g(`(() => { let v = null; ctx.scene.traverse(o => { if (o.name === "nightSpill" && o.parent && o.parent.name !== "Town:coney") v = v || o.visible; }); return v; })()`);
    const day = await spill(); await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(20); const dark = await spill(); await g(`(ctx.atmos.debug.time("noon"), true)`);
    t.check("the light under the bulbs: not by day, there after dark", day === false && dark === true, JSON.stringify({ day, dark }));
    if (!await go(6)) return;
    t.check("a summer day builds", !(await g(`ctx.coney.debug.C.err`)) && !(await g(`ctx.coney.winter()`)), await g(`ctx.coney.debug.C.err`));
    await pic("up-summer", -4, 97, -0.4, "noon");
  },
};
