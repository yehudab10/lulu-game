// Interiors: each building Lulu walks into on foot (bar, school, hospital,
// precinct, beach) entered through ctx.interiors[id].enter({ exit }) from the
// title screen, driven with the fake controller: walk with the stick, use the
// hotspots with A/✕, check rewards land in the shared 2D wallet, services
// (liquid courage, settle charges, rest & heal) work, and the door hands back
// to the caller's exit().
const W = `(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`;

module.exports = {
  name: "interiors",
  save2d: { totalCoins: 500, wanted: ["JAYWALKING", "GRAND THEFT AUTO"] },
  async run(t) {
    await t.frames(10);
    const ONLY = (process.env.INTERIORS_ONLY || "bar,school,hospital,police,beach,layout").split(",");
    t.check("all five interiors register", await t.game(`["bar","school","hospital","police","beach"].every(k => ctx.interiors[k] && typeof ctx.interiors[k].enter === "function" && ctx.interiors[k].name)`));

    // helpers living in the page
    await t.game(`(window.__it = {
      room: () => window.__interiors && window.__interiors.room,
      go(id, after) { window.__exited = 0; return ctx.interiors[id].enter({ exit: () => { window.__exited++; L3.setState(after || "title"); } }); },
      // teleport Lulu next to a hotspot and face it
      at(id) { const r = this.room(), h = r.hots.find(h => h.id === id); if (!h) return false;
        const who = h.track && h.who && r.byId[h.who], x = who ? who.p.obj.position.x : h.x, z = who ? who.p.obj.position.z : h.z;
        const o = r.lulu.obj; o.position.x = x; o.position.z = z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32);
        o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); return true; },
      near: () => { const r = window.__interiors.room; return r && r.near ? r.near.id : null; },
    }, true)`);

    async function enter(id, after) {
      await t.game(`__it.go(${JSON.stringify(id)}, ${JSON.stringify(after || "title")})`);
      return t.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, `${id}: the set loads`, 60000);
    }
    async function use(id, label) {
      await t.game(`__it.at(${JSON.stringify(id)})`);
      await t.frames(3);
      const near = await t.game(`__it.near()`);
      t.check(`${label}: prompt shows`, near === id, `near=${near}`);
      await t.tap(0);
      return near === id;
    }
    async function sweep(room) {          // teleport next to every hotspot: its prompt must win there
      const ids = await t.game(`__it.room().hots.map(h => h.id)`);
      const bad = [];
      for (const id of ids) {
        await t.game(`__it.at(${JSON.stringify(id)})`); await t.frames(2);
        const n = await t.game(`__it.near()`);
        if (n !== id) bad.push(`${id}→${n}`);
      }
      t.check(`${room}: all ${ids.length} hotspots reachable`, bad.length === 0, bad.join(", "));
    }
    async function advance(max = 12) {   // click through any open dialogue lines
      for (let i = 0; i < max; i++) {
        if (!await t.game(`ctx.dialogOpen`)) { await t.frames(3); if (!await t.game(`ctx.dialogOpen`)) return; }
        await t.tap(0); await t.frames(2);
      }
    }
    async function leave(id, after = "title") {
      await t.game(`__it.at("door")`); await t.frames(3);
      await t.tap(0);
      await t.until(`__lulu3d.state === ${JSON.stringify(after)} && window.__exited === 1`, `${id}: the door hands back to exit()`, 20000);
      t.check(`${id}: leaving disposes the set`, await t.game(`ctx.view === null && !window.__interiors.room && !document.body.classList.contains("lulu-interior")`));
    }

    // ── THE THIRSTY SCHOLAR ──────────────────────────────────────────
    // the bar is entered mid-run (on foot), so start a real Cruise run first: the title now parks the
    // car nose-in at Lulu's garage (features/world), and a bare title → "playing" would drive into it
    if (ONLY.includes("bar")) {
      await t.game(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "bar: a Cruise run is on the road", 30000);
    }
    if (ONLY.includes("bar") && await enter("bar", "playing")) {
      t.check("bar: state + set view", await t.game(`ctx.state === "interior" && ctx.view !== null`));
      await t.frames(20);
      await t.shot("bar-enter");
      await sweep("bar");
      await t.game(`(() => { const r = __it.room(), s = r.spots.lulu; r.lulu.obj.position.set(s.x, 0, s.z); })()`);
      // walk with the stick (up = away from the camera — ci/doors: the on-foot camera indoors; pointed into the room)
      await t.game(`(ctx.cam.free.yaw = Math.PI, true)`);
      const z0 = await t.game(`__it.room().lulu.obj.position.z`);
      await t.stick(0.3, -1); await t.frames(20); await t.stick(0, 0); await t.frames(4);
      const z1 = await t.game(`__it.room().lulu.obj.position.z`);
      t.check("bar: the stick walks Lulu into the room", z1 < z0 - 1, `${z0.toFixed(2)} → ${z1.toFixed(2)}`);
      // a ✋ that has no words right now isn't there (a dried-up leak, a seat after the speeches: they said "null")
      const mute = await t.game(`(() => { const r = window.__interiors.room, p = r.lulu.obj.position, h = { id: "mute", x: p.x, z: p.z, r: 3, pull: 9, label: () => null, action() { } }; r.hots.push(h); const a = r.findNear(); h.label = () => "words"; const b = r.findNear(); r.hots.pop(); return [a ? a.id : null, b ? b.id : null]; })()`);
      t.check("a ✋ without words isn't offered, with words it is", mute[0] !== "mute" && mute[1] === "mute", JSON.stringify(mute));
      // Sol: free seltzer ⭐ + 3 coins (first time only)
      let w0 = await t.L(W);
      await use("bartender", "bar: Sol");
      await t.frames(8);
      t.check("bar: talking opens the dialogue", await t.game(`ctx.dialogOpen`));
      await t.shot("bar-sol");
      await advance();
      await t.frames(40);
      let w1 = await t.L(W);
      t.check("bar: free seltzer = ⭐ + 3 coins", w1 - w0 === 4, `${w0} → ${w1}`);
      await use("bartender", "bar: Sol again"); await t.frames(6); await advance(); await t.frames(40);
      t.check("bar: the seltzer is once per visit", (await t.L(W)) === w1);
      // the passed-out guy: +2, once
      w0 = await t.L(W);
      await use("passed", "bar: snoozer"); await t.frames(6); await advance(); await t.frames(40);
      t.check("bar: chip-clip keys +2", (await t.L(W)) - w0 === 2);
      // clink with the tipsy regular: forced +4 "my round!"
      await t.game(`window.__interiors.force.clink = 4`);
      w0 = await t.L(W);
      await use("drunkB", "bar: clink"); await t.frames(6); await advance(); await t.frames(40);
      t.check("bar: clink glasses → my round +4", (await t.L(W)) - w0 === 4);
      // liquid courage: −35, buff armed
      w0 = await t.L(W);
      await use("courage", "bar: liquid courage"); await t.frames(6); await advance(); await t.frames(40);
      t.check("bar: liquid courage costs 35", w0 - (await t.L(W)) === 35);
      // the jukebox dance: Lulu boogies on the disco floor
      await use("jukebox", "bar: jukebox"); await t.frames(6); await advance(2);
      await t.until(`window.__interiors.room && window.__interiors.room.data.dancing`, "bar: the jukebox starts the dance", 20000);
      for (let i = 0; i < 6; i++) { await t.tap(0); await t.frames(4); }
      await t.shot("bar-dance");
      await t.until(`!window.__interiors.room.data.dancing`, "bar: the dance ends", 40000);
      await advance();
      await t.frames(10);
      await t.shot("bar-after");
      // (ci/bugs-touch) with the sound asleep — a call, a phone that hasn't let the page sing yet — its clock stands still: the dance never ended
      await t.L(`import("./js/audio.js").then(a => { const c = a.sharedAudio(); return c ? c.suspend().then(() => true) : true; })`);
      await use("jukebox", "bar: jukebox, no sound"); await t.frames(6); await advance(2); await t.until(`window.__interiors.room && window.__interiors.room.data.dancing`, "bar: she dances with the sound asleep", 20000);
      t.check("bar: …and it ends all the same", await t.until(`!window.__interiors.room.data.dancing`, "bar: the silent dance ends", 15000)); await advance(); await t.frames(10);
      await use("jukebox", "bar: jukebox, a third time"); await t.frames(6); await advance(2); await t.until(`window.__interiors.room && window.__interiors.room.data.dancing`, "bar: dancing again", 20000); await t.frames(20);
      await t.tap(1); t.check("bar: she can have ENOUGH of it", await t.until(`!window.__interiors.room.data.dancing`, "bar: enough", 1500)); await advance(); await t.frames(10);
      await t.L(`import("./js/audio.js").then(a => { const c = a.sharedAudio(); if (c) c.resume(); return true; })`);
      await leave("bar", "playing");
      // back on the road (the same run): ci/buzz moved the courage OFF the wheel — no shield, no 2×, no chip; 💪 Nerve on foot
      await t.frames(6);
      t.check("courage = 💪 Nerve (a perks boost, for on foot)", await t.game(`!!(ctx.perks && ctx.perks.has("nerve"))`));
      const h0 = await t.game(`ctx.G.hearts`);
      await t.game(`(ctx.G.invT = 0, L3.damage(1, "test", "test"))`);
      t.check("…nothing at the wheel: a crash costs a heart", (await t.game(`ctx.G.hearts`)) === h0 - 1, `${h0} → ${await t.game(`ctx.G.hearts`)}`);
      t.check("…no COURAGE chip on the HUD", !(await t.L(`[...document.querySelectorAll(".int-meter")].some(e => e.offsetParent && /COURAGE/.test(e.textContent))`)));
      await t.game(`(ctx.G.hearts = ctx.G.maxHearts, true)`);
      await t.game(`L3.setState("title")`);
      await t.frames(4);
    }

    // ── CHEDER ON THE CORNER ─────────────────────────────────────────
    if (ONLY.includes("school") && await enter("school")) {
      await t.frames(16);
      await t.shot("school-enter");
      await sweep("school");
      let w0 = await t.L(W);
      await use("bake", "school: bake sale"); await t.frames(6); await advance(); await t.frames(40);
      let w1 = await t.L(W);
      t.check("school: bake sale +6 the first time", w1 - w0 === 6, `${w0} → ${w1}`);
      await use("bake", "school: bake sale again"); await t.frames(6); await advance(); await t.frames(40);
      t.check("school: then just a nosh — no more coins / stars (no endless tap)", (await t.L(W)) - w1 === 0, `${w1} → ${await t.L(W)}`);
      await use("morah", "school: Morah"); await t.frames(10);
      t.check("school: the Morah talks", await t.L(`/MORAH/i.test(document.querySelector("#dialog .name").textContent)`));
      await t.shot("school-morah");
      await advance();
      await use("fountain", "school: fountain"); await t.frames(6); await advance();
      await leave("school");
    }

    // ── URGENT CARE ──────────────────────────────────────────────────
    if (ONLY.includes("hospital") && await enter("hospital")) {
      await t.frames(16);
      await t.shot("hospital-enter");
      await sweep("hospital");
      await t.game(`window.__interiors.force.vend = "snack"`);
      let w0 = await t.L(W);
      await use("vending", "hospital: SNAX"); await t.frames(6); await advance(); await t.frames(40);
      t.check("hospital: the vending machine pays a +5 snack", (await t.L(W)) - w0 === 5);
      await t.game(`(window.__interiors.force.vend = "eat", ctx.G.coins = Math.max(ctx.G.coins, 3))`);
      w0 = await t.L(W);
      await use("vending", "hospital: SNAX again"); await t.frames(6); await advance(); await t.frames(40);
      t.check("hospital: …or it EATS a coin", (await t.L(W)) - w0 === -1);
      await t.game(`window.__interiors.force.vend = "snack"`);
      w0 = await t.L(W);
      await use("vending", "hospital: SNAX a third time"); await t.frames(6); await advance(); await t.frames(40);
      t.check("hospital: a second snack is just a snack (+5 is once a run)", (await t.L(W)) - w0 === 0, `${w0} → ${await t.L(W)}`);
      w0 = await t.L(W);
      await use("heshy", "hospital: Heshy"); await t.frames(10);
      await t.shot("hospital-heshy");
      await advance(); await t.frames(40);
      t.check("hospital: Heshy's get-well gelt ⭐ + 3", (await t.L(W)) - w0 === 4);
      await use("doctor", "hospital: the doctor"); await t.frames(6); await advance();
      await leave("hospital");
    }

    // ── PRECINCT 18½ ─────────────────────────────────────────────────
    if (ONLY.includes("police") && await enter("police")) {
      await t.frames(16);
      await t.shot("police-enter");
      await sweep("police");
      let w0 = await t.L(W);
      await use("coffee", "police: coffee"); await t.frames(6); await advance(); await t.frames(40);
      t.check("police: precinct coffee +30", (await t.L(W)) - w0 === 30);
      await use("coffee", "police: coffee again"); await t.frames(6); await advance(); await t.frames(40);
      t.check("police: the coffee coins are once a visit", (await t.L(W)) - w0 === 30);
      // settle charges: 2 on file → 50 + 2×40 = 130
      w0 = await t.L(W);
      await use("fines", "police: fines window"); await t.frames(8);
      await advance(1);                     // finish typing → options show
      await t.frames(4);
      t.check("police: the fines window offers to settle for 130", await t.L(`/130/.test(document.querySelector("#dialog").textContent)`));
      await t.tap(0); await t.frames(10); await advance(); await t.frames(30);
      t.check("police: paying the fine costs 130", w0 - (await t.L(W)) === 130, `${w0} → ${await t.L(W)}`);
      t.check("police: …and wipes the wanted file", await t.L(`(JSON.parse(localStorage.getItem("luluSaveV2")).wanted || []).length === 0`));
      // a friend in the cell doesn't take the desk over: "Something else" → the desk's own lines (nothing paid)
      if (await t.game(`!!(ctx.law && ctx.law.crew)`)) {
        await t.game(`(() => { const c = ctx.law.crew; window.__fi = c.friendsInside; c.friendsInside = () => [{ name: "Shiffy", bail: 99, uid: "test" }]; return true; })()`);
        w0 = await t.L(W);
        await use("desk", "police: the desk (a friend inside)"); await t.frames(8);
        await advance(1); await t.frames(4);
        const se = await t.click(/Something else/);
        await t.frames(6);
        const said = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
        t.check("police: the desk asks — bail her out / something else (→ the desk's own lines)", se && await t.game(`ctx.dialogOpen`) && !/Bail's/.test(said), said.slice(0, 120));
        await advance();
        t.check("police: …nothing paid", (await t.L(W)) === w0);
        await t.game(`(ctx.law.crew.friendsInside = window.__fi, true)`);
      }
      await use("board", "police: most wanted"); await t.frames(6); await advance();
      await use("cell", "police: the perp"); await t.frames(8);
      await t.shot("police-perp");
      await advance();
      // the sneak-out: army-crawl, nabbed by a K9 — she's shooed out either way
      await t.game(`Object.assign(window.__interiors.force, { escape: true, escapeKind: "crawl", caught: true, gag: "k9" })`);
      await t.game(`__it.at("door")`); await t.frames(3);
      await t.tap(0);
      await t.until(`window.__interiors.room && window.__interiors.room.data.escaping === "crawl"`, "police: the sneak-out plays", 20000);
      await t.frames(30);
      await t.shot("police-sneakout");
      await t.until(`window.__interiors.room && window.__interiors.room.data.dog`, "police: …and the K9 nabs her", 30000);
      await t.frames(10);
      await t.shot("police-nabbed");
      await t.until(`__lulu3d.state === "title" && window.__exited === 1`, "police: shooed back out to the street", 30000);
      t.check("police: out after the sneak-out", await t.game(`ctx.state === "title" && !window.__interiors.room`));
    }

    // ── SHTRAND-BY-THE-SEA ───────────────────────────────────────────
    if (ONLY.includes("beach") && await enter("beach")) {
      await t.frames(16);
      await t.shot("beach-enter");
      await sweep("beach");
      let w0 = await t.L(W);
      await use("icecream", "beach: ice cream"); await t.frames(6); await advance(); await t.frames(40);
      t.check("beach: ice cream +25 and a ⭐", (await t.L(W)) - w0 === 26);
      t.check("beach: Lulu has a cone", await t.game(`window.__interiors.room.inHandName === "Cone"`));
      await use("gull", "beach: seagull"); await t.frames(6); await advance(); await t.frames(10);
      t.check("beach: the seagull steals the cone", await t.game(`window.__interiors.room.inHandName === null && !!window.__interiors.room.data.gullSteal`));
      await t.shot("beach-gull");
      for (let i = 0; i < 2; i++) { await use("castle", "beach: sandcastle " + (i + 1)); await t.frames(6); await advance(); await t.frames(16); }
      t.check("beach: helping builds the sandcastle", await t.game(`window.__interiors.room.data.castleN === 2`));
      await t.shot("beach-castle");
      // rest & heal at the cabana: 1 heart → full, −40
      await t.game(`(ctx.G.hearts = 1)`);
      w0 = await t.L(W);
      await use("cabana", "beach: cabana"); await t.frames(10);
      await t.shot("beach-cabana");
      await advance(); await t.frames(30);
      t.check("beach: rest & heal refills the hearts", await t.game(`ctx.G.hearts === ctx.G.maxHearts`));
      t.check("beach: …for 40 coins", w0 - (await t.L(W)) === 40);
      // ○ asks to leave → ✕ leaves
      await t.frames(6);
      await t.tap(1); await t.frames(8);
      t.check("beach: ○ asks “Head back outside?”", await t.L(`/outside/i.test(document.querySelector("#dialog").textContent)`));
      await advance(1); await t.tap(0);
      await t.until(`__lulu3d.state === "title" && window.__exited === 1`, "beach: ○ → leave → exit()", 20000);
    }
    // keyboard: E uses a hotspot
    if (ONLY.includes("school") && await enter("school")) {
      await t.game(`__it.at("clock")`); await t.frames(3);
      await t.key("e"); await t.frames(6);
      t.check("keyboard E uses a hotspot", await t.game(`ctx.dialogOpen`));
      await advance();
      // walking back in doesn't refill the one-off rewards (once per interior per run — no in-and-out coin loop)
      const wb = await t.L(W);
      await use("bake", "school (again): bake sale"); await t.frames(6); await advance(); await t.frames(40);
      t.check("school re-entered: the bake-sale coins don't pay twice", (await t.L(W)) === wb, `${wb} → ${await t.L(W)}`);
      await t.game(`window.__interiors.room.leave()`);
      await t.until(`__lulu3d.state === "title"`, "school (keyboard): leaves", 20000);
    }
    // layouts: phone portrait with the touch controls, then TV mode
    if (ONLY.includes("layout")) {
      await t.page.setViewportSize({ width: 390, height: 780 });
      await t.game(`(L3.input.device = "touch", true)`);
      if (await enter("hospital")) {
        // (just in by the door: its ✋ says nothing yet, and its button must not stand there lit; pressed, it threw her out again)
        const use = `(() => { const b = document.getElementById("tx_intTalk"); return !!b && b.offsetParent !== null; })()`;
        const byDoor = armed => t.game(`(() => { const r = window.__interiors.room, d = r.hots.find(h => h.id === "door"), o = r.lulu.obj.position; o.x = d.x; o.z = d.z; r.vel.set(0, 0, 0); r.outArmed = ${armed}; return true; })()`);
        await byDoor(false); await t.frames(6); const early = await t.L(use), nearDoor = await t.game(`(window.__interiors.room.near || {}).id`);
        await byDoor(true); await t.frames(6); const later = await t.L(use);
        t.check("touch: no USE button for the door she just came in by, till she has stepped in", nearDoor === "door" && !early && later, `near ${nearDoor}, at once ${early}, later ${later}`);
        await t.game(`__it.at("vending")`); await t.frames(12);
        t.check("touch: the ✋ USE button shows near a hotspot", await t.L(`(() => { const b = document.getElementById("tx_intTalk"); return !!b && b.offsetParent !== null; })()`));
        t.check("touch: the driving pedals are hidden inside", await t.L(`getComputedStyle(document.querySelector("#touch .pedals")).display === "none"`));
        await t.shot("layout-portrait-touch");
        await t.game(`window.__interiors.room.leave()`);
        await t.until(`__lulu3d.state === "title"`, "portrait: leaves", 20000);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
      await t.game(`(L3.input.device = "gamepad", document.body.classList.add("tv"), true)`);
      if (await enter("beach")) {
        await t.game(`__it.at("lifeguard")`); await t.frames(12);
        await t.shot("layout-tv");
        await t.game(`window.__interiors.room.leave()`);
        await t.until(`__lulu3d.state === "title"`, "tv: leaves", 20000);
      }
      await t.game(`(document.body.classList.remove("tv"), true)`);
    }
  },
};

