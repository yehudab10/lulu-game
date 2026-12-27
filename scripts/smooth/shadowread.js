// 🌘 The sun's shadow read by the chip against three's own way (core/shadowread.js): the same places, before (?shadow=old) | after, and what a frame costs each way.
//   node scripts/smooth/shadowread.js <out dir> <place,place…> [medium|high|low] [rounds]
// Two pages stand at the same spot, one of each kind, and take turns; the world stands still while a picture is taken or timed. Software drawing: only the RATIO says something.
//   node scripts/smooth/shadowread.js <out dir> <place> <tier> drive      = 240 whole frames while she drives, the middle one, the 95th of 100 and the worst, each way
//   places: PLACES below, or  town@street:metres@hour@weather
const X = require("./textures.js"), path = require("path"), fs = require("fs"), [out, list, tier = "medium", rounds = "0"] = process.argv.slice(2), DRIVE = rounds === "drive", R = DRIVE ? 1 : +rounds;
const road = (s, back = 0) => `(() => { const r = ctx.world.road, s = ${s} - ${back}, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.world.prebuild(s); ctx.cam.snap && ctx.cam.snap(); return 1; })()`;
const put = (x, z, look) => `(() => { const f = ctx.foot.pos; f.set(${x}, f.y, ${z}); ctx.cam.free.yaw = ${look}; ctx.foot.debug.F.lulu.obj.rotation.y = ${look}; return 1; })()`;
const PLACES = { street: "midwood@Ocean Parkway:200@noon", shops: { town: "midwood", row: 0, hour: "noon" }, golden: "midwood@Ocean Parkway:200@golden", night: { town: "midwood", row: 1, hour: "night" }, rain: "midwood@Ocean Parkway:200@noon@rain", snow: "midwood@Ocean Parkway:200@noon@snow",
    highway: { at: road(25500), hour: "golden" }, bridge: { at: road(16000 + 2660, 22), hour: "noon" }, ramp: { exit: 1, back: 10, hour: "golden" }, tunnel: { city: 12, hour: "noon" }, manhattan: { city: 12, walk: 260, hour: "noon" }, room: { room: "bank" }, home: { room: "home" }, jerusalem: "jerusalem@:@noon", lakewood: "lakewood@:@golden", sunset: "midwood@Ocean Parkway:200@sunset" };
async function go(s, name) {
    let P = PLACES[name] || name; if (typeof P === "string") { const [town, st, hour = "noon", weather = "clear"] = P.split("@"), [street, at] = st.split(":"); P = { town, street, along: at, hour, weather }; }
    await s.g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    if (P.town) { await X.town(s, P.town); if (P.street) await s.g(`ctx.town.debug.place("${P.street}", ${P.along}, 1.75, 0, 1)`); await s.g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await s.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 40000); if (P.at) await s.g(P.at);
        if (P.row != null) { const w = await s.L(`import("./js/features/homes/avenue.js").then(m => { const T = __lulu3d.ctx.town, l = m.rowsOf().filter(r => r.len > 24).sort((a, b) => b.len - a.len), r = l[${P.row}], x = r.x + r.ux * r.len * .2 + r.nx * r.pave * .5, z = r.z + r.uz * r.len * .2 + r.nz * r.pave * .5, a = T.debug.world(x, z), b = T.debug.world(x + r.ux, z + r.uz); return [a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)]; })`); await s.g(put(...w)); } }
    else { await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await s.frames(10);
        if (P.room) { await s.g(`(ctx.interiors[${JSON.stringify(P.room)}].enter(), true)`); await s.until(`!!(__lulu3d.ctx.view && __lulu3d.ctx.view.scene && !__lulu3d.ctx.view.hold)`, "inside", 60000); }
        else if (P.exit) { const e = await s.g(`ctx.town.exitOf("midwood", 16000)`); await s.g(road(e, P.back)); }
        else if (P.city) { await s.g(`(window.__mh = 0, ctx.manhattan.debug.go("a", ${P.city}).then(r => { window.__mh = r ? 1 : 2; }), true)`); await s.until(`window.__mh`, "in Manhattan", 100000); if (P.walk) { await s.g(`(ctx.town.debug.place(ctx.town.plan.STREETS.map(t => t).filter(t => !/Tunnel/.test(t.name)).sort((a, b) => (b.a1 - b.a0) - (a.a1 - a.a0))[0].name, 40, 1.75, 0, 1), true)`); } } else await s.g(P.at); }
    if (P.hour) await s.g(`(ctx.atmos.debug.weather("${P.weather || "clear"}", 1, true), ctx.atmos.debug.time("${P.hour}"), ctx.atmos.debug.freeze(true), true)`); await s.frames(70);
}
(async () => {
    fs.mkdirSync(out, { recursive: true });
    for (const name of list.split(",")) {
        const open = q => X.open({ query: "&mpurl=ws%3A%2F%2F127.0.0.1%3A9" + q, enable: "all", quality: tier, viewport: { width: 844, height: 390 }, scale: R ? 1 : 2, save2: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true } }), both = [];
        try {
            both.push(...await Promise.all([open("&shadow=old"), open("")])); await Promise.all(both.map(s => go(s, name)));
            if (DRIVE) {
                const say = []; // (the game's own loop is stepped by hand, a thirtieth of a second at a time; the two pages take turns, 40 frames each)
                for (const s of both) { await s.L(`(async () => { (await import("./js/core/testclock.js")).TC.on = false; window.__q = []; window.requestAnimationFrame = f => __q.push(f); await new Promise(r => setTimeout(r, 600)); window.__t = performance.now(); window.__ms = []; const gl = __lulu3d.renderer.getContext(), px = new Uint8Array(4); window.__step = n => { while (n--) { const q = __q.splice(0), t = performance.now(); window.__t += 33.3; for (const f of q) f(__t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); __ms.push(performance.now() - t); } }; return 1; })()`); await s.page.keyboard.down("ArrowUp"); await s.L(`(__step(40), __ms.length = 0, 1)`); }
                for (let r = 0; r < 6; r++) for (const i of r % 2 ? [1, 0] : [0, 1]) await both[i].L(`(__step(40), 1)`);
                for (const s of both) say.push(await s.L(`(() => { const a = __ms.slice().sort((x, y) => x - y); return [a[120], a[228], a[239]].map(x => x.toFixed(0)).join(" / ") + " ms, " + (__lulu3d.ctx.car.s | 0) + " m, " + __lulu3d.ctx.car.speed.toFixed(0); })()`));
                console.log(`${name.padEnd(10)} ${tier}  driving, middle / 95 of 100 / worst: ${say[0]} → ${say[1]}`); for (const s of both) if (s.errors.length) console.log("  ERRORS", s.errors.slice(0, 2)); await Promise.all(both.map(s => s.close().catch(() => 0))); continue;
            }
            for (const [i, s] of both.entries()) { const u = await s.L(`(async () => { const L = __lulu3d, c = L.ctx, R = L.renderer; window.__raf = requestAnimationFrame; window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 300)); const V = c.view && c.view.scene ? c.view : c, gl = R.getContext(), px = new Uint8Array(4); window.__one = () => { const t = performance.now(); c.rawRender(V.scene, V.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; __one(); __one(); c.rawRender(V.scene, V.camera); return R.domElement.toDataURL("image/jpeg", .92); })()`); fs.writeFileSync(path.join(out, `${name}-${tier}-${i}.jpg`), Buffer.from(u.split(",")[1], "base64")); }
            const ms = [[], []]; for (let r = 0; r < R; r++) for (const i of r % 2 ? [1, 0] : [0, 1]) ms[i].push(await both[i].L(`(() => { const a = []; for (let i = 0; i < 9; i++) a.push(__one()); return a.sort((x, y) => x - y)[4]; })()`));
            const n = await Promise.all(both.map(s => s.L(`(() => { const r = __lulu3d.renderer.info; return [r.render.calls, r.render.triangles, r.memory.textures, r.programs.length]; })()`))), x = ms[0].map((a, i) => ms[1][i] / a).sort((a, b) => a - b);
            console.log(`${name.padEnd(10)} ${tier}  ${R ? `× ${x[x.length >> 1].toFixed(3)} (${x[0].toFixed(2)}–${x[x.length - 1].toFixed(2)})  ${ms[0].sort((a, b) => a - b)[R >> 1].toFixed(1)} → ${ms[1].sort((a, b) => a - b)[R >> 1].toFixed(1)} ms · ` : ""}draws, triangles, textures, shaders ${n[0]} → ${n[1]}`);
            for (const s of both) if (s.errors.length) console.log("  ERRORS", s.errors.slice(0, 2).map(e => e.slice(0, 600)));
        } catch (e) { console.log(name, "FAILED", String(e.message || e).slice(0, 300)); }
        await Promise.all(both.map(s => s.close().catch(() => 0)));
    }
})();
