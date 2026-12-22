// 📸 THE DENT, looked at (ci/cinema). Without CN_*: a quick check that every film draws. CN_SHEET="heshy:0:240:8" = one picture, a frame of that film every
// 8 s with its words under it (CN_COLS across, CN_W px each) → CN_OUT/sheet-<film>.jpg. CN_AT="heshy:40" + CN_SHOTS=1 = from her seat (CN_UPRIGHT=1, CN_TV=1). CN_TIER.
const path = require("path"), fs = require("fs");
const UP = !!process.env.CN_UPRIGHT, TV = !!process.env.CN_TV, OUT = process.env.CN_OUT || path.join(__dirname, "..", "..", "3d", "docs", "qa"), TIER = process.env.CN_TIER || "medium", SHOTS = !!process.env.CN_SHOTS;
const SHEET = async (F, a, b, st, cols, W, tier) => {
  const { Film } = await import("/3d/js/features/cinema/film.js"), { Screen } = await import("/3d/js/features/cinema/screen.js"), { reel } = await import("/3d/js/features/cinema/films/index.js"), THREE = await import("three"), ctx = window.__lulu3d.ctx, R = ctx.renderer;
  const f = new Film(reel(F)), s = new Screen(2), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1 / 1.85, -1 / 1.85, 0.1, 5); cam.position.z = 1; sc.add(s.mesh); const H = Math.round(W / 1.85), LH = 30, rt = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), T = []; for (let t = a; t < Math.min(b, f.F.len); t += st) T.push(t);
  const cv = document.createElement("canvas"); cv.width = W * cols; cv.height = (H + LH) * Math.ceil(T.length / cols); const g = cv.getContext("2d"); g.fillStyle = "#111"; g.fillRect(0, 0, cv.width, cv.height); let calls = 0;
  T.forEach((t, i) => { for (let k = 6; k >= 0; k--) { f.set(Math.max(0, t - k * 0.12), 0.12); } s.show(f, t, 0.04, true); calls = Math.max(calls, R.info.render.calls); R.setRenderTarget(rt); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); const im = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, q = ((H - 1 - y) * W + x) * 4; for (let c = 0; c < 3; c++) im.data[o + c] = 255 * Math.pow(px[q + c] / 255, 1 / 2.2); im.data[o + 3] = 255; } const X = (i % cols) * W, Y = Math.floor(i / cols) * (H + LH); g.putImageData(im, X, Y); g.font = "10px sans-serif"; g.fillStyle = "#ffd"; const L = f.line; g.fillText(t.toFixed(1) + (L ? " " + L.who + ":" : ""), X + 3, Y + H + 11); if (L) g.fillText(L.text.slice(0, W / 4.6), X + 3, Y + H + 24); });
  const len = f.F.len, draws = calls; f.dispose(); s.dispose(); rt.dispose(); return { url: cv.toDataURL("image/jpeg", 0.8), len, draws, shots: f.F.shots.length };
};
module.exports = {
  name: "cinemalook", fast: !SHOTS, viewport: UP ? { width: 390, height: 844 } : TV ? { width: 1280, height: 720 } : { width: 844, height: 390 }, deviceScaleFactor: +process.env.CN_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,foot,interiors,cinema,broadway,together,lulu,alive,houseitems" + (TV ? "&tv=1" : ""),
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true }, cinema: { hint: 1, corn: 3 } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(5);
    await g(`ctx.interiors.warmModels ? ctx.interiors.warmModels(["npcMan","npcWoman"]) : import("/3d/js/models.js").then(m => m.ensureModels(["npcMan","npcWoman"])).then(() => 1)`);
    if (process.env.CN_SHEET || !SHOTS) {
      const list = process.env.CN_SHEET ? process.env.CN_SHEET.split(",") : (await g(`import("/3d/js/features/cinema/films/index.js").then(m => Object.keys(m.FILMS))`)).map(f => `${f}:3:999:30`);
      for (const q of list) { const [F, a, b, st] = q.split(":"), r = await t.page.evaluate(`(${SHEET})("${F}", ${+a}, ${+b}, ${+st}, ${+process.env.CN_COLS || 6}, ${+process.env.CN_W || 300})`); if (process.env.CN_SHEET) fs.writeFileSync(path.join(OUT, `sheet-${F}.jpg`), Buffer.from(r.url.split(",")[1], "base64")); console.log(F, "length", r.len.toFixed(1), "s, shots", r.shots, "draws", r.draws); t.check(`${F}: runs three to six minutes`, F === "pre" || (r.len > 170 && r.len < 380), r.len); t.check(`${F}: cheap to draw`, r.draws < 130, r.draws); }
    }
    if (!SHOTS) return;
    const snap = n => t.page.screenshot({ type: "jpeg", quality: 80, path: path.join(OUT, `dent-${n}-${UP ? "up" : TV ? "tv" : "side"}.jpg`) }), RT = "ctx.cinema.debug.Room.R.rt";
    if (process.env.CN_STREET) { await g(`(ctx.town.enter ? ctx.town.enter("midwood") : 0, true)`); }
    await g(`(ctx.cinema.debug.F.shut = false, ctx.cinema.debug.slot("heshy", 10), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    await g(`ctx.cinema.enter()`); if (!await t.until(`__lulu3d.ctx.state === "interior" && __lulu3d.ctx.cinema.debug.B`, "inside", 60000)) return t.check("inside", false, await g(`ctx.cinema.debug.err()`)); await t.frames(20);
    if (process.env.CN_LOBBY) for (const [n, x, z, h] of [["lobby", 0, -14, 0], ["counter", 2.8, -11.6, 1.5], ["doors", 0, -9, 0], ["aisle", 0, -4.6, 0]]) { await g(`(ctx.cinema.debug.Room.S.tix = 0, ${RT}.lulu.obj.position.set(${x}, 0, ${z}), ${RT}.lulu.obj.rotation.y = ${h}, ctx.cam && ctx.cam.free && (ctx.cam.free.yaw = ${h}), true)`); await t.frames(40); await snap(n); }
    const AT = (process.env.CN_AT || "").split(",").filter(Boolean).map(q => q.split(":")); if (AT.length) { const [r, i] = (process.env.CN_SEAT || "3,3").split(",").map(Number); await g(`(ctx.cinema.debug.Room.S.tix = 0, ctx.cinema.debug.B.forceTall = ${!!process.env.CN_TALL}, ctx.cinema.debug.at("${AT[0][0]}", 5), import("/3d/js/features/cinema/data.js").then(D => { ctx.cinema.debug.Room.sit(${RT}, ${process.env.CN_BALC ? "{ balcony: true, x: 1.6, z: -5.5, r: -1 }" : `{ x: D.XS[${i}], z: D.rowZ(${r}), r: ${r}, i: ${i} }`}); return 1; }))`); await t.until(`${RT.replace("ctx", "__lulu3d.ctx")}.data.seatS`, "seated", 20000);
        for (const [f, s, jam] of AT) { for (let k = 6; k >= 0; k--) { await g(`(ctx.cinema.debug.at("${f}", ${+s} - ${k} * 0.12${jam ? `, { jam: ${jam} }` : ""}), true)`); await t.frames(k ? 4 : 20); } await snap(`${f}-${s}`); } }
    t.check("nothing threw", !(await g(`ctx.cinema.debug.err()`)), await g(`ctx.cinema.debug.err()`)); console.log(await g(`JSON.stringify(ctx.renderer.info.render)`));
  },
};
