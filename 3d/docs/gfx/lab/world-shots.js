// node 3d/docs/gfx/lab/world-shots.js <out dir> [low|medium] [hours] [place,…]   before | after from one frozen frame, and what a frame costs each way (software drawing; only the ratio counts)
// PARTS="air,tone;air,tone,shade;…" (a way each) · PLACES: midwood highway room (ROOM=bank) jerusalem …
const path = require("path"), fs = require("fs"), ROOT = path.resolve(__dirname, "../../../.."), X = require(path.join(ROOT, "scripts/smooth/textures.js")); const [out = "/tmp/w", tier = "low", hours = "noon,golden", places = "midwood"] = process.argv.slice(2), WAYS = [[], ...(process.env.PARTS || "air,tone").split(";").map(p => p.split(","))], R = +(process.env.ROUNDS || 0); fs.mkdirSync(out, { recursive: true });
(async () => {
    const s = await X.open({ query: "&mpurl=ws%3A%2F%2F127.0.0.1%3A9", enable: "all", quality: tier, viewport: { width: 844, height: 390 }, scale: +(process.env.SCALE || 2) }); await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(8); await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    await s.L(`(() => { const e = document.createElement("style"); e.textContent = "body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } #hud, .fbub { visibility: hidden !important }"; document.head.append(e); return import("/3d/docs/gfx/lab/world.js").then(m => { window.LAB = m; }); })()`);
    for (const pl of places.split(",")) {
        if (pl === "highway") { await s.g(`(() => { const r = ctx.world.road, p = r.point(25500, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = 25500; ctx.car.d = 5.25; ctx.world.prebuild(25500); ctx.cam.snap && ctx.cam.snap(); return 1; })()`); }
        else if (pl === "room") { await s.g(`(ctx.interiors[${JSON.stringify(process.env.ROOM || "bank")}].enter(), true)`); await s.until(`!!(__lulu3d.ctx.view && __lulu3d.ctx.view.scene)`, "in the room", 60000); await s.frames(60); }
        else if (pl !== "midwood") { await X.town(s, pl); await s.g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); }
        else { await s.g(`(ctx.town.load("midwood"), true)`); await s.until(`__lulu3d.ctx.town.loaded("midwood")`, "models", 90000); await s.g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); await s.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in", 60000); const [st, at] = (process.env.AT || "Avenue J:120").split(":"); await s.g(`(ctx.town.debug.place("${st}", ${at}, 1.75, 0, 1), ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await s.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000); }
        await s.frames(60);
        for (const h of hours.split(",")) {
            await s.g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time(${JSON.stringify(h)}), ctx.atmos.debug.freeze(true), true)`); await s.frames(25);
            const r = await s.L(`(async () => { const L = __lulu3d, R = L.renderer, c = L.ctx, V = c.view && c.view.scene ? c.view : c, gl = R.getContext(), px = new Uint8Array(4), W = ${JSON.stringify(WAYS)}, cv = document.createElement("canvas"); cv.width = R.domElement.width; cv.height = R.domElement.height; const g = cv.getContext("2d"), shot = {}, ms = W.map(() => []), info = [];
                const real = window.requestAnimationFrame; let held = []; window.requestAnimationFrame = f => { held.push(f); return 0; }; await new Promise(r => setTimeout(r, 250)); const draw = () => { const t = performance.now(); c.rawRender(V.scene, V.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
                for (let i = 0; i < W.length; i++) { LAB.set(W[i]); const t = performance.now(); draw(); const first = performance.now() - t; draw(); info.push({ ...LAB.info(), first: Math.round(first), draws: R.info.render.calls, tris: R.info.render.triangles }); c.rawRender(V.scene, V.camera); g.drawImage(R.domElement, 0, 0); shot[i] = cv.toDataURL("image/jpeg", .92); }
                for (let r = 0; r < ${R}; r++) for (const i of r % 2 ? W.map((_, i) => W.length - 1 - i) : W.map((_, i) => i)) { LAB.set(W[i]); draw(); const a = []; for (let k = 0; k < 7; k++) a.push(draw()); ms[i].push(a.sort((x, y) => x - y)[3]); }
                LAB.set([]); window.requestAnimationFrame = real; held.forEach(f => real(f)); return { shot, ms, info }; })()`);
            for (const i in r.shot) fs.writeFileSync(path.join(out, `${pl}-${h}-${i}.jpg`), Buffer.from(r.shot[i].split(",")[1], "base64"));
            r.info.forEach((n, i) => { const x = r.ms[i].map((m, k) => m / r.ms[0][k]).sort((a, b) => a - b); console.log(tier, pl, h, (WAYS[i].join("+") || "before").padEnd(22), x.length ? `×${x[x.length >> 1].toFixed(3)} (${x[0].toFixed(2)}–${x[x.length - 1].toFixed(2)})` : "", JSON.stringify(n)); });
        }
    }
    if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 3).map(e => e.slice(0, 1200))); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
