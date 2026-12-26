// ✋ THE PUBLIC ROOMS' THINGS ARE FOR USING (ci/roomuse — the owner: "if there's any items or props that Lulu could use but
// aren't usable in any way — plz make them usable with animation as well"). In each room, EVERY attached usable thing
// (features/usables): its stand spot is clear of the room's colliders, standing there facing it the ONE ✋ prompt is
// that thing (at 844×390), ✋ uses it (a seat: she sits, its collider steps aside; ✋ again: up, the collider back),
// and using it puts up no toast / banner (her one line is a bubble). A phone-sized picture per room (--shots).
module.exports = {
  name: "roomuse",
  viewport: { width: 844, height: 390 },
  query: "&enable=usables,useit,shops,town,law,atmos,world,foot,seasons",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const R = `window.__interiors.room`;
    const inRoom = id => `__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`;
    const back = `{ exit: () => L3.setState("footRun", { resume: "interior" }) }`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a run")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), true)`);

    /** Every usable in the room she's in. */
    async function checkRoom(name, min) {
      const list = await g(`${R}.data.usables ? ${R}.data.usables.map(u => ({ id: u.id, kind: u.kind, x: u.x, z: u.z, sx: u.seat ? u.seat.x : null, sz: u.seat ? u.seat.z : null, ox: u.obj ? u.obj.getWorldPosition(new u.obj.position.constructor()).x : null, oz: u.obj ? u.obj.getWorldPosition(new u.obj.position.constructor()).z : null })) : []`);
      t.check(`${name}: ${list.length} things to use (≥ ${min}): ${list.map(u => u.id).join(", ")}`, list.length >= min);
      const bad = [], noPrompt = [], noUse = [], pops = [], frame = [];
      for (const u of list) {
        // the stand spot is clear (her radius 0.25 — never inside a table / a wall)
        const inside = await g(`${R}.cols.filter(c => c.on && ${u.x} > c.x0 - 0.2 && ${u.x} < c.x1 + 0.2 && ${u.z} > c.z0 - 0.2 && ${u.z} < c.z1 + 0.2).map(c => c.id)`);
        if (inside.length) bad.push(`${u.id} in ${inside.join("/")}`);
        // stand there, facing the thing (its seat, or the object)
        const tx = u.sx != null ? u.sx : u.ox != null ? u.ox : u.x, tz = u.sz != null ? u.sz : u.oz != null ? u.oz : u.z - 1;
        await g(`(() => { const r = ${R}, o = r.lulu.obj; o.position.set(${u.x}, 0, ${u.z}); o.rotation.y = Math.atan2(${tx} - ${u.x}, ${tz} - ${u.z}); r.vel.set(0, 0, 0); return true; })()`);
        await t.frames(3);
        const near = await g(`${R}.near ? ${R}.near.id : ""`);
        const prompt = await t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "")`);
        if (near !== "use_" + u.id || !prompt) noPrompt.push(`${u.id} → ${near || "none"}`);
        const s0 = await g(`ctx.calm ? ctx.calm.stats().shown : 0`);
        await g(`(() => { const r = ${R}, u = r.data.usables.find(x => x.id === ${JSON.stringify(u.id)}); ctx.usables.use(r, u); return true; })()`);
        await t.frames(8);
        const after = await g(`(() => { const r = ${R}, u = r.data.usables.find(x => x.id === ${JSON.stringify(u.id)}); return { used: u.used, sitting: r.data.sitting ? r.data.sitting.id : "", pose: !!(r.luluPose && r.luluPose.sit), off: (u.cols || []).every(c => !c.on) }; })()`);
        if (u.kind === "sit" ? !(after.sitting === u.id && after.pose && after.off) : !(after.used >= 1)) noUse.push(`${u.id} ${JSON.stringify(after)}`);
        // 🎥 the use shot (ci/roomcam): while she uses it, the camera frames HER + THE THING — her head ≤ 25 % of the
        // frame's height, the thing on screen, nobody's head in the lens (a person ≤ 1 m from it is see-through)
        const fr = await framing();
        if (!fr.ok) frame.push(`${u.id} ${fr.why}`);
        if (u.kind === "sit" && after.sitting === u.id && !list.some(x => x.shot)) { u.shot = true; await t.shot(`roomuse-${name.replace(/\W+/g, "-").toLowerCase()}-sit`); }
        if (["fridge", "gumball", "jukebox", "mirror"].includes(u.id)) { await t.frames(u.id === "mirror" ? 24 : 6); await t.shot(`roomuse-${name.replace(/\W+/g, "-").toLowerCase()}-${u.id}`); }
        if (u.kind === "sit") {
          await g(`(() => { const r = ${R}; ctx.usables.use(r, r.data.usables.find(x => x.id === ${JSON.stringify(u.id)})); return true; })()`);
          await t.frames(4);
          const up = await g(`(() => { const r = ${R}, u = r.data.usables.find(x => x.id === ${JSON.stringify(u.id)}); return !r.data.sitting && !r.lock && (u.cols || []).length === 0; })()`);
          if (!up) noUse.push(`${u.id} won't stand up`);
        }
        const s1 = await g(`ctx.calm ? ctx.calm.stats().shown : 0`);
        if (s1 > s0) pops.push(u.id);
      }
      t.check(`${name}: every stand spot is clear of the furniture`, !bad.length, bad.join(" | "));
      t.check(`${name}: facing each thing, the ONE prompt is that thing`, !noPrompt.length, noPrompt.join(" | "));
      t.check(`${name}: ✋ uses each (a seat: she sits, its collider steps aside; ✋ again: up)`, !noUse.length, noUse.join(" | "));
      t.check(`${name}: using things puts up no toast (her line is one bubble)`, !pops.length, pops.join(", "));
      t.check(`${name}: using each, the camera frames her + the thing (head ≤ 25 % of the frame, the thing on screen, no one in the lens)`, !frame.length, frame.join(" | "));
    }
    /** The use shot right now, once it has swung round (≤ ~1.5 s): { ok, why }. */
    async function framing() {
      let last = null, settledOnce = false;
      for (let i = 0; i < 30; i++) {
        last = await g(`(() => { const r = ${R}, cam = r.set.camera, C = r.camShot || {}, F = ctx.cam.free, L = r.lulu.obj.position, V = cam.position.constructor;
          // (the clothes shop's mirror has a lens of its own, clothes/stage.js › besideCard: the same frame is asked of it)
          const own = !C.on && !!r.camFn; if (!C.on && !own) return { on: false };
          cam.updateMatrixWorld();
          const a = new V(L.x, L.y + 1.78, L.z).project(cam), b = new V(L.x, L.y + 1.42, L.z).project(cam);
          const head = Math.abs(a.y - b.y) / 2;
          const sit = !!r.data.sitting, o = C.u && (C.u.obj || C.u.part), p = new V();
          if (o && !sit) { o.getWorldPosition(p); p.y = Math.max(p.y, 0) + 0.9; } else p.set(L.x, L.y + 0.9, L.z);
          const q = p.clone().project(cam), on = q.z < 1 && Math.abs(q.x) < 0.97 && Math.abs(q.y) < 0.97;
          const was = window.__ownLens, now = window.__ownLens = [cam.position.x, cam.position.y, cam.position.z];
          const dw = own ? (was && Math.hypot(was[0] - now[0], was[1] - now[1], was[2] - now[2]) < 0.05 ? 0 : 1) : Math.abs(((C.yaw - F.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          const lens = r.people.filter(x => x.p.obj.visible && !(x.camA < 0.5) && Math.hypot(x.p.obj.position.x - cam.position.x, x.p.obj.position.z - cam.position.z) < 0.8).map(x => x.id);
          const blocked = r.debugBlocked();
          return { on: true, settled: dw < 0.12, head: +head.toFixed(3), on: true, thing: on, tx: +q.x.toFixed(2), ty: +q.y.toFixed(2), lens, blocked, d: +Math.hypot(cam.position.x - L.x, cam.position.z - L.z).toFixed(2) };
        })()`);
        if (!last.on) break;
        // (swung round: a few more frames for what fades out of the lens — a person by it, a set piece in the way — to
        //  finish fading (PEOPLE_FADE k 12, fadeOccluders): read right at the settle, a half-faded eater / reception desk
        //  counted as "in the lens" / "blocked" one run in two)
        if (last.settled && settledOnce) break;
        if (last.settled) { settledOnce = true; await t.frames(8); continue; }
        await t.frames(2);
      }
      if (!last || !last.on) return { ok: false, why: "no use shot" };
      const why = [];
      if (!last.settled) why.push("never swung round");
      if (last.head > 0.25) why.push(`her head ${Math.round(last.head * 100)} % of the frame (lens ${last.d} m)`);
      if (!last.thing) why.push(`the thing off screen (${last.tx}, ${last.ty})`);
      if (last.lens.length) why.push(`in the lens: ${last.lens.join(",")}`);
      if (last.blocked) why.push(`blocked: ${last.blocked}`);
      if (process.env.ROOMUSE_DEBUG) console.log("framing", JSON.stringify(last));
      return { ok: !why.length, why: why.join("; ") };
    }

    // ── 🎳 East Midwood Lanes ──
    await step("lanes", async () => {
      await g(`ctx.lanes.enter(${back})`);
      if (!await t.until(inRoom("lanes"), "into the lanes", 60000)) return;
      await t.frames(10);
      await checkRoom("🎳 the lanes", 9);
      // 🎥 walking off mid-shot: the shot lets go at once and the camera glides (no snap), back toward where it was
      {
        const u = await g(`(() => { const r = ${R}, u = r.data.usables.find(x => x.id === "jukebox"); return { x: u.x, z: u.z }; })()`);
        await g(`(() => { const r = ${R}, o = r.lulu.obj; o.position.set(${u.x}, 0, ${u.z}); o.rotation.y = -Math.PI / 2; r.vel.set(0, 0, 0); ctx.usables.use(r, r.data.usables.find(x => x.id === "jukebox")); return true; })()`);
        await framing(); await t.frames(4);
        // (measured in the page, once a frame: read from outside, the frame counter and the lens could be one step apart, and two steps of 0.44 m
        //  counted as one of 0.7)
        await t.L(`import("./js/core/ctx.js").then(m => { const W = window.__walkoff = { jump: 0, n: 0, prev: null, live: true }; m.hook("prerenderView", () => { const rt = window.__interiors.room; if (!W.live || !rt) return;
          const p = rt.set.camera.position; if (W.prev) { W.jump = Math.max(W.jump, Math.hypot(p.x - W.prev[0], p.y - W.prev[1], p.z - W.prev[2])); W.n++; } W.prev = [p.x, p.y, p.z]; }); })`);
        // (she WALKS off, down the stick: put a whole metre aside in one frame, as this did, the lens followed that metre)
        await t.stick(0, 1);
        const gone = await t.until(`(r => !(r.camShot && r.camShot.on))(window.__interiors.room)`, "the shot lets go as she walks", 4000);
        const on = !gone;
        await t.frames(30); await t.stick(0, 0); await t.frames(10);
        const { jump, n: seen } = await t.L(`(window.__walkoff.live = false, window.__walkoff)`);
        t.check("…measured frame by frame", seen >= 30, String(seen));
        t.check(`🎥 she walks off mid-use: the shot lets go (${on ? "still on" : "off"}) and the camera glides, no snap (≤ ${jump.toFixed(2)} m a frame)`, !on && jump < 0.6);
      }
      // 🎵 the jukebox: a coin → a radio song becomes the alley's music; another player's pick = the same song here; the
      //    Three Weeks: it rests (no coin, no song)
      const J = `${R}.data.usables.find(u => u.id === "jukebox")`;
      const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
      const src = () => t.L(`import("./js/audio.js").then(A => A.musicSrc() || "")`);
      const c0 = await coins();
      await g(`(ctx.usables.use(${R}, ${J}), true)`); await t.frames(6);
      const s1 = await src(), c1 = await coins();
      t.check(`🎵 the jukebox plays a radio song for a coin (${s1}; ${c0} → ${c1})`, /assets\/music\/|wedding|story-electric|luludriving/.test(s1) && c1 === c0 - 1);
      await t.L(`import("./js/core/ctx.js").then(m => m.emit("mp:event", { k: "ljuke", d: { i: 2 }, peer: null }))`); await t.frames(4);
      const s2 = await src();
      t.check(`🎵 …another player in the alley picks one: the same song here (${s2})`, s2 !== s1 || /story-electric/.test(s2));
      await g(`(window.__rq0 = ctx.seasons.radioQuiet, ctx.seasons.radioQuiet = () => true, true)`);
      const c2 = await coins();
      await g(`(ctx.usables.use(${R}, ${J}), true)`); await t.frames(4);
      t.check("🎵 …in the Three Weeks it rests (no coin, no song)", (await coins()) === c2 && (await src()) === s2);
      await g(`(ctx.seasons.radioQuiet = window.__rq0, true)`);
      await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the lanes", 30000);
    });
    // ── 👗 the clothing shops (Midwood's + Lakewood's: the same room, dressed per shop) ──
    for (const id of ["midwood", "lakewood"]) await step("clothes " + id, async () => {
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, true)`); await t.frames(3);
      await g(`ctx.clothes.enterAs(${JSON.stringify(id)}, ${back})`);
      if (!await t.until(inRoom("clothesShop"), `into the ${id} clothes shop`, 60000)) return;
      await t.frames(10);
      await checkRoom(`👗 the ${id} clothes shop`, 4);
      await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the shop", 30000);
    });
    // ── 🎓 the yeshiva (a weekday afternoon: the dining room's free) ──
    await step("yeshiva", async () => {
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, true)`); await t.frames(3);
      await g(`(ctx.seasons.debug.season("none"), ctx.yeshiva.debug.force.hour = 16, ctx.yeshiva.debug.force.lunch = false, true)`);
      await g(`ctx.town.load("lakewood")`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood loads", 120000)) return;
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000);
      await g(`(() => { const sp = ctx.yeshiva.spot(); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(6);
      await g(`ctx.yeshiva.enter()`);
      if (!await t.until(inRoom("yeshiva"), "into the yeshiva", 60000)) return;
      // (her own wave first: settled, so nothing else is going on)
      await g(`(() => { const V = ${R}.data.V; V.in = true; V.settled = true; V.beat = 5; return true; })()`);
      await t.frames(10);
      await checkRoom("🎓 the yeshiva", 3);
      // at lunch the dining room's seats are taken: not offered
      await g(`(${R}.data.V.P.lunch = true, true)`);           // (the room's plan for today: lunch)
      const lunch = await g(`${R}.hots.filter(h => /^use_dining/.test(h.id)).length === 2 && ${R}.hots.filter(h => /^use_dining/.test(h.id)).every(h => !h.enabled(${R}))`);
      await g(`(${R}.data.V.P.lunch = false, true)`);
      t.check("🎓 at lunch the dining seats aren't offered (the crowd's in them)", lunch);
      await g(`(ctx.yeshiva.debug.force.lunch = null, ${R}.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "out of the yeshiva", 30000);
    });
    // ── 🧊🍬 the makolet's front (no room — its counter is on the street): a freezer + a gumball machine as OUTDOOR props
    //    (ci/useit's foot spots: one ✋, the nearest thing she faces), a coin each, quietly ──
    await step("makolet", async () => {
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.state === "interior" ? window.__interiors.room.leave() : 0, true)`); await t.frames(20); }
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000); }
      const MK = `ctx.shops.debug.makolet.M`;
      if (!await t.until(`!!__lulu3d.ctx.shops.debug.makolet.M.freezer`, "the makolet's props are built", 20000)) return;
      const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
      for (const [k, want] of [["freezer", /ice pop/], ["gumball", /gumball/]]) {
        await g(`(() => { const c = ${MK}.${k}, F = ctx.foot.debug.F; F.pos.set(c.x, 0.05, c.z); F.lulu.obj.position.set(c.x, 0, c.z); F.lulu.obj.rotation.y = Math.atan2(c.px - c.x, c.pz - c.z); ctx.foot.facing = F.lulu.obj.rotation.y; F.phase = "walk"; return true; })()`);
        await t.tap(11);              // (R3: the camera back behind her — the picture shows what she's facing)
        await t.frames(20);
        const prompt = await t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "")`);
        t.check(`🛒 makolet ${k}: the one ✋ is it ("${prompt.trim()}")`, want.test(prompt));
        const c0 = await coins(), s0 = await g(`ctx.calm ? ctx.calm.stats().shown : 0`);
        await t.tap(0);
        await t.frames(12);
        const mid = k === "freezer" ? await g(`${MK}.hinge.rotation.x`) : null;
        await t.frames(60);
        const c1 = await coins(), s1 = await g(`ctx.calm ? ctx.calm.stats().shown : 0`);
        t.check(`🛒 makolet ${k}: a coin (${c0} → ${c1})${k === "freezer" ? `, the lid swings up (${mid != null ? mid.toFixed(2) : "?"})` : ""}, no toast`, c1 === c0 - 1 && (k !== "freezer" || mid < -0.4) && s1 === s0);
        await t.shot("roomuse-makolet-" + k);
      }
    });
    // ── the entry title card never shares the screen with a speech bubble (ci/roomtitle): walk in → sit within 2 s →
    //    the card steps aside for her line; the room's own hello waits for the card (sampled every few frames) ──
    await step("title card", async () => {
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.state === "interior" ? window.__interiors.room.leave() : 0, true)`); await t.frames(20); }
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000); }
      for (const id of ["shopsPizza", "lanes"]) {
        if (id === "lanes") await g(`ctx.lanes.enter(${back})`);
        else await g(`(ctx.interiors.${id}.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`);
        if (!await t.until(inRoom(id), `into ${id}`, 60000)) continue;
        let both = 0, cardSeen = 0, sat = false;
        for (let k = 0; k < 40; k++) {
          if (k === 15 && !sat) { sat = true; await g(`(() => { const r = ${R}, u = r.data.usables.find(x => x.kind === "sit"); if (u) { r.lulu.obj.position.set(u.x, 0, u.z); ctx.usables.use(r, u); } return true; })()`); }
          await t.frames(3);
          const o = await t.L(`(async () => { const H = await import("./js/hud.js"); const r = window.__interiors.room; return { card: H.roomSignUp(), bub: r.bubbles.list.length, what: r.bubbles.list.map(b => (b.text || "") + "|" + (b.at && b.at.name || "")).join(" / "), banner: H.sign().text }; })()`);
          if (process.env.ROOMUSE_DEBUG && (o.bub > 0 || o.card) && k < 12) console.log("   SAMPLE", id, k, JSON.stringify(o));
          if (o.card) cardSeen++;
          if (o.card && o.bub > 0) both++;
        }
        t.check(`${id}: the title card shows on the way in (${cardSeen} samples)`, cardSeen > 0);
        t.check(`${id}: …and never at the same time as a speech bubble — sitting down within 2 s included (${both} overlapping samples)`, both === 0);
        if (id === "lanes") await t.shot("roomuse-title-lanes-sit");
        await g(`(ctx.usables.standUp(${R}), ${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out", 30000);
        if (await g(`L3.state !== "footRun"`)) { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000); }
      }
    });
    // ── batch 2: the other owners' rooms (an attach + placement each), entered from the street in Lakewood ──
    const OTHERS = [["shopsPizza", "🍕 the pizza shop", 8], ["shopsBakery", "🥖 the bakery", 8], ["cityhall", "🏛️ City Hall", 2], ["realty", "🏘️ the realtor's", 2],
      ["hospital", "🏥 urgent care", 3], ["police", "🚓 the precinct", 3], ["courthouse", "⚖️ the courthouse hallway", 1], ["shul", "🕍 the shul's kiddush room", 1]];
    for (const [id, name, min] of OTHERS) await step(id, async () => {
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.state === "interior" ? window.__interiors.room.leave() : 0, true)`); await t.frames(20); }
      if (await g(`L3.state !== "footRun"`)) { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000); }
      await g(`(ctx.interiors.${id}.enter({ from: "foot", exit: () => L3.setState("footRun", { resume: "interior" }) }), true)`);
      if (!await t.until(inRoom(id), `into ${name}`, 60000)) return;
      await t.frames(30);
      await checkRoom(name, min);
      if (id === "shopsPizza") {
        const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
        const F = `${R}.data.usables.find(u => u.id === "fridge")`;
        await g(`(() => { const u = ${F}; if (u.state) ctx.usables.use(${R}, u); return true; })()`); await t.frames(4);
        const c0 = await coins();
        await g(`(ctx.usables.use(${R}, ${F}), true)`); await t.frames(10);
        const f = await g(`(() => { const u = ${F}; return { st: u.state, ry: u.part.rotation.y }; })()`);
        t.check(`🥤 the soda fridge opens (its door swings) and a soda is a coin (${c0} → ${await coins()})`, f.st === 1 && Math.abs(f.ry) > 1 && (await coins()) === c0 - 1, JSON.stringify(f));
      }
      await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, `out of ${name}`, 30000);
    });
  },
};
