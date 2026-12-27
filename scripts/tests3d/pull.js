// 📣 SHE NEVER HAS TO ASK (ci/polish-connect part 11): a new player who says hi to nobody walked Midwood for seven minutes and nobody wanted her
// to go anywhere. Somebody she can see calls it out now, on foot and from the sidewalk at a stop sign; and the first ✋ on the way to her own
// car isn't a basketball. On Shabbos nobody calls, and no side job rings either.
module.exports = {
  name: "pull", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,town,foot,homes,talk,connect,discover,pins,phone,useit,seasons,hustle,law,storefronts&randomCalls=0",
  save2d: null, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const start = async () => { await t.click(/PLAY/); return t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot at home", 60000); };
    const D = `ctx.talk.debug`;
    // (somebody stands in the picture, `m` ahead of her along the lens' own line, for the length of one look: → what they call)
    const call = (m = 5, look = "woman", speed = null) => t.L(`Promise.all([import("./js/features/homes/crowd.js"), import("three")]).then(([q, T]) => { const C = __lulu3d.ctx, P = C.state === "playing" ? C.car.pos : C.foot.pos, v = C.camera.getWorldDirection(new T.Vector3()), l = Math.hypot(v.x, v.z) || 1, was = q.C.peds;
      C.camera.updateMatrixWorld(true); window.__ped = { out: true, vis: true, kind: "walker", type: "walk", look: "${look}", x: P.x + v.x / l * ${m}, z: P.z + v.z / l * ${m}, y: 0, h: 0, talkT: 0, chatT: 0, waveT: 0, lookAtT: 0, id: "zz" };
      q.C.peds = [window.__ped]; if (${speed} != null) { C.car.vx = ${speed}; C.car.vz = 0; } try { return C.talk.debug.callOut(); } finally { q.C.peds = was; for (const a of q.C.anchors) if (a.ped === window.__ped) a.ped = null; } })`);
    const fresh = () => g(`(${D}.reset(), ${D}.K.callAt0 = ctx.time - 200, 1)`);
    if (!await start()) return;

    await step("her own car", async () => {
      const r = await t.L(`import("./js/features/useit/places.js").then(m => { const C = __lulu3d.ctx, F = C.foot.debug.F, c = C.foot.parkedCar, out = []; const x0 = F.pos.x, z0 = F.pos.z;
        for (let k = 0; k <= 20; k++) for (const f of [0, 0.6, -0.6]) { F.pos.x = x0 + (c.x - x0) * k / 21; F.pos.z = z0 + (c.z - z0) * k / 21; F.lulu.obj.rotation.y = Math.atan2(c.x - x0, c.z - z0) + f; const o = C.foot.debug.interactables(); if (o && /HOOP/.test(o.label)) out.push(k + "/" + f); }
        F.pos.x = x0; F.pos.z = z0; return out; })`);
      t.check("walking from the porch to her own car the first time, no ✋ is a basketball", !r.length, r.join(" "));
    });

    await step("on foot", async () => {
      await t.until(`!__lulu3d.ctx.firstStart()`, "her first moment is over", 30000); await fresh(); const s = await call(); await t.frames(3);
      t.check(`somebody calls her: "${s.slice(0, 60)}…", and it's on her Map`, /^Lulu! /.test(s) && /on your Map/.test(s) && (await g(`ctx.talk.heard().length`)) === 1, s);
      t.check("…she stops, waves and turns to Lulu", await t.L(`__ped.chatT > 3 && __ped.waveT > 0 && Math.hypot(__ped.lookAt.x - __lulu3d.ctx.foot.pos.x, __ped.lookAt.z - __lulu3d.ctx.foot.pos.z) < 1`));
      t.check("…nobody else right after", (await call()) === "");
      await g(`(${D}.K.leadAt = ctx.time - 200, 1)`);
      await g(`(ctx.pins.ping("midwood:pizza"), 1)`); t.check("…nor while a light on the Map leads her somewhere", (await call()) === ""); await g(`(ctx.pins.clear(), 1)`);
      t.check("…never a child", (await call(5, "kid")) === "");
      t.check("…never from behind the lens", (await call(-9)) === "");
      const b = await call(); t.check("…the next one, two minutes on, is another place", /^Lulu! /.test(b) && b !== s, b);
    });

    await step("from the car", async () => {
      const c = await g(`({ x: ctx.foot.parkedCar.x, z: ctx.foot.parkedCar.z })`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.x = ${c.x} + 1.4; F.pos.z = ${c.z} - 1.4; F.lulu.obj.rotation.y = Math.atan2(-1.4, 1.4); return 1; })()`); await t.frames(6); await t.tap(0);
      if (!await t.until(`__lulu3d.state === "playing"`, "driving", 20000)) return;
      await t.frames(40); await fresh(); await g(`(ctx.car.speed = 0, 1)`); const s = await call(9);
      t.check(`at a stop sign, from the sidewalk: "${s.slice(0, 50)}…"`, /^Lulu! /.test(s), s);
      await fresh(); t.check("…not shouted after a moving car", (await call(9, "woman", 9)) === "");
    });

    await step("what the street says by the day", async () => {
      const w = await t.L(`(async () => { const q = await import("./js/features/homes/crowd.js"), D = __lulu3d.ctx.seasons.debug, out = {}; for (const [k, d] of Object.entries({ wed: "2026-11-18T18:00", fri: "2026-11-20T12:00", shab: "2026-11-21T11:00", motzei: "2026-11-21T19:30" })) { D.date(d); out[k] = q.waveWords().filter(x => /Shabbos|voch/.test(x)).join("+"); } D.date("2026-11-16T15:00"); return out; })()`);
      t.check("Gut voch! only once Shabbos is out, Good Shabbos! only on Friday and Shabbos", w.wed === "" && /Shabbos/.test(w.fri) && w.shab === "Good Shabbos!" && w.motzei === "Gut voch!", JSON.stringify(w));
      const n = await t.L(`(async () => { const q = await import("./js/features/homes/crowd.js"), a = __lulu3d.ctx.daytime, was = a.hourNow, has = () => q.waveWords().includes("Nice day!"), W = __lulu3d.ctx.atmos.debug; try { W.weather("clear", 1, true); a.hourNow = () => 13; const noon = has(); a.hourNow = () => 0.5; const midnight = has(); a.hourNow = () => 13; W.weather("rain", 1, true); const rain = has(); return { noon, midnight, rain }; } finally { a.hourNow = was; W.weather(null); } })()`);
      t.check("\"Nice day!\" by day and when it's dry, not at midnight or in the rain", n.noon && !n.midnight && !n.rain, JSON.stringify(n));
    });

    await step("Shabbos", async () => {
// (in a town the payphones are off anyway: ask as if she were out on the highway)
      const mk = `import("./js/features/hustle/markers.js").then(m => { const C = __lulu3d.ctx, was = C.enabled, tw = C.town; C.town = Object.create(tw || {}, { active: { value: false } }); C.G.runTime = 99; C.G.mode = "cruise"; C.enabled = () => true; try { return m.canOffer(); } finally { C.enabled = was; C.town = tw; } })`;
      if (!await t.boot(module.exports.query + "&shabbosDate=2026-11-21T11:00&seasonDate=2026-11-21T11:00") || !await start()) return;
      await t.until(`!__lulu3d.ctx.firstStart()`, "her first moment is over", 30000); await fresh();
      t.check("Shabbos: nobody calls her to a shop", await g(`ctx.seasons.day().shabbos`) && (await call()) === "");
      await g(`(ctx.phone.openPhone("jobs"), 1)`); await t.frames(5); const j = await t.L(`document.querySelector("#lpApp").innerText`); await g(`(ctx.phone.closePhone(), 1)`);
      t.check("…Dvorah's machine says so, no side job to take", /Good Shabbos! Dispatch is closed/.test(j) && !(await t.L(`!!document.querySelector(".lp-job")`)), j.slice(0, 160));
      await g(`(L3.setState("playing"), 1)`); await t.frames(2);
// (their own gates, asked as if she were on the highway)
      const gates = `Promise.all([import("./js/features/airport/stage3.js"), import("./js/features/hustle/together.js"), import("./js/features/streets/chop.js")]).then(([A, T, C]) => { const X = __lulu3d.ctx, was = X.enabled, eng = X.engaged, tw = X.town;
        X.enabled = () => true; X.engaged = () => false; X.town = Object.create(tw || {}, { active: { value: false } }); try { return [A.taxiWhy() === "holy" ? "holy" : "x", /closed today/.test(T.togetherDebug().why("cab")) ? "closed" : "x", C.mayRing() ? 1 : 0].join("/"); } finally { X.enabled = was; X.engaged = eng; X.town = tw; } })`;
      const rest = { holy: await t.L(gates) };
      const no = await t.L(mk); await g(`(ctx.seasons.debug.date("2026-11-23T11:00"), 1)`); const yes = await t.L(mk); rest.mon = await t.L(gates);
      t.check("…JFK's fares, the chop shop and a job with a friend rest too; on Monday they're back", rest.holy === "holy/closed/0" && rest.mon === "x/x/1", JSON.stringify(rest));
      t.check("…no payphone rings on the road; on Monday they do", no === false && yes === true, `${no} / ${yes}`);
    });
  },
};
