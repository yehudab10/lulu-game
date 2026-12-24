// After a landing: what a room costs a frame, and what a visit leaves behind. node scripts/smooth/visit.js <room,room> [visits] [tier]
//   VISIT_ENTER="<js>" = in by the room's own door (default ctx.interiors[room].enter) · VISIT_TOWN=midwood = from a town's street · VISIT_QUERY="&corporate=1" · VISIT_OUT=home = out by the way home, not by the door
//   VISIT_DO="<js in the page, ctx in reach>" = what she does inside · VISIT_UNDO = before she leaves. Compare two trees by running it in both.
//   per visit: draws + triangles of the dearest frame of 24; then, back at home: geometries, textures, MB, listeners.
//   The first two visits fill the caches; what still grows from the second to the last is the leak.
const X = require("./textures.js"), { EARS, COUNT } = require("./leak.js");
(async () => {
  const [rooms = "phonestore", n = "5", tier = "low"] = process.argv.slice(2), pw = require("playwright"), launch = pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch = async a => { const b = await launch(a), nc = b.newContext.bind(b); b.newContext = async c => { const x = await nc(c); await x.addInitScript(EARS); return x; }; return b; };
  const s = await X.open({ query: process.env.VISIT_QUERY || "", enable: "all", quality: tier, viewport: { width: 320, height: 200 }, scale: 1 });
  await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(20); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.onegame.home(), true)`); await s.until(`["footRun", "playing"].includes(__lulu3d.state)`, "home"); await s.frames(140);
  await s.L(`(() => { const r = __lulu3d.renderer, o = r.render; window.__v = { f: -1, c: 0, t: 0, C: 0, T: 0 }; r.render = function (a, b) { const V = window.__v, x = o.apply(this, arguments); if (V.f !== __lulu3d.frames) { V.f = __lulu3d.frames; V.c = V.t = 0; } V.c += r.info.render.calls; V.t += r.info.render.triangles; V.C = Math.max(V.C, V.c); V.T = Math.max(V.T, V.t); return x; }; return true; })()`);
  const TOWN = process.env.VISIT_TOWN, town = async () => { if (!TOWN) return; await s.g(`(ctx.town.active || (ctx.town.load("${TOWN}"), 0), true)`); await s.until(`__lulu3d.ctx.town.loaded("${TOWN}")`, TOWN); await s.g(`(ctx.town.active || ctx.town.enter({ town: "${TOWN}", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in " + TOWN); await s.g(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); await s.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); };
  for (const room of rooms.split(",")) { let two = null, last = null;
    for (let i = 1; i <= +n; i++) {
      await town(); await s.g(process.env.VISIT_ENTER ? `(${process.env.VISIT_ENTER}, true)` : `(ctx.interiors["${room}"].enter({ exit() {} }), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, room); await s.frames(20);
      if (process.env.VISIT_DO) { await s.g(`(async () => { ${process.env.VISIT_DO}; return true; })()`); await s.frames(20); }
      await s.L(`(window.__v.C = window.__v.T = 0, true)`); await s.frames(24); const c = await s.L(`({ draws: window.__v.C, tris: window.__v.T })`);
      if (process.env.VISIT_UNDO) { await s.g(`(async () => { ${process.env.VISIT_UNDO}; return true; })()`); await s.frames(12); }
      await s.g(process.env.VISIT_OUT === "home" ? `(ctx.onegame.home(), true)` : `(window.__interiors.room.leave(), true)`); await s.until(`__lulu3d.state !== "interior"`, "out"); await s.frames(60); await s.g(`(ctx.onegame.home(), true)`); await s.until(`["footRun", "playing"].includes(__lulu3d.state)`, "home"); await s.frames(120);
      last = await s.g(COUNT); if (i === 2) two = last; console.log(room, i, JSON.stringify(c), "home:", JSON.stringify(last));
    }
    if (two && +n > 2) console.log(`${room}: visits 2 → ${n}: ` + Object.keys(last).map(k => `${k} ${(last[k] - two[k] >= 0 ? "+" : "") + +(last[k] - two[k]).toFixed(1)}`).join(" · "));
  }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 4)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
