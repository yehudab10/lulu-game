// 🖼️ A few rooms as she sees them walking in, without the words on top. node scripts/smooth/rooms.js <out dir> <tag> <room,room> [tier] [query]
const X = require("./textures.js"), path = require("path"), fs = require("fs");
(async () => { const [out, tag, rooms, tier = "low", q = ""] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const s = await X.open({ query: q, enable: "all", quality: tier, viewport: { width: 640, height: 296 }, scale: 1 }); await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(20);
  for (const id of rooms.split(",")) { await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.interiors["${id}"].enter({ exit: () => L3.setState("playing") }), true)`); await s.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, id, 60000); await s.frames(40);
    await s.L(`(() => { let e = document.getElementById("__hide"); if (!e) { e = document.createElement("style"); e.id = "__hide"; document.head.append(e); } e.textContent = "body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } #hud, .fbub { visibility: hidden !important }"; })()`);
    if (process.env.ROOMS_DO) { console.log(JSON.stringify(await s.g(process.env.ROOMS_DO))); await s.frames(6); }          // (ROOMS_DO="<js>": something to try first)
    const r = await s.g(`(() => { const R = ctx.renderer; return R.info.render.calls; })()`); await s.page.screenshot({ path: path.join(out, `${tag}-${id}.jpg`), type: "jpeg", quality: 88 }); console.log(id, "draws", r);
    await s.g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); await s.until(`__lulu3d.state !== "interior"`, "out", 40000); await s.frames(15); }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 5)); await s.close(); })().catch(e => { console.error(e); process.exit(1); });
