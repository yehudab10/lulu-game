// 🚶‍♀️ WALK STRAIGHT IN (the owner, 2026-12-18: "there's no direct walking into the arcade, and instead the player needs to
// click somewhere. Fix there and anywhere else"): a place that is a ROOM with no choice at its door is entered by walking
// into the doorway — the stick alone, no ✋ / tap / key. The shopfronts a feature claims from features/storefronts:
//   • 🕹️ Dovid & Bubbe's — ALSO when the game first saw the door while the arcade was shut (the bug: its walk-in was read
//     once, at that moment, and stayed off all day), and NOT while it is shut
//   • 🎳 the lanes · 📱 the phone store · 🐾 the pet store (open: in; shut: the door stays a ✋ with its line)
// (her own bought house: realestate.js · the airport terminal's doors: airport.js · every town building: doors.js)
module.exports = {
  name: "walkin",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,world,foot,storefronts,interiors,phone,pins,law,cars,shops,garage,journey,atmos,day,homes,openworld,decor,clothes,pets,together,lanes,arcade,phonestore&phonestore=1",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("walkin threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game;
    const st = () => g(`L3.state`);
    await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!t.check("into Midwood", await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000))) return;
    await t.frames(30);
    const onFoot = async () => {
      if (await st() === "interior") { await g(`(window.__interiors && __interiors.room ? __interiors.room.leave() : 0, true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); }
      if (await st() !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000); }
      await t.frames(4);
    };
    // the front a feature claimed, as storefronts' own door spot sees it: { id, x, z, nx, nz } (the door point + the way to the street)
    const front = tag => g(`(() => { const F = ctx.storefronts.debug.F; const f = F.list.find(x => x.door && x.st && (x.st.reserved === ${JSON.stringify(tag)} || x.st.named === ${JSON.stringify(tag)})); return f ? { id: f.id, x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz, state: ctx.storefronts.stateOf(f.id) } : null; })()`);
    const stand = f => g(`(() => { const F = ctx.foot.debug.F, a = ${JSON.stringify(f)}; F.peds.length = 0; F.pos.set(a.x + a.nx * 0.6, 0.05, a.z + a.nz * 0.6); F.vel.set(0, 0, 0); F.phase = "walk";
      F.lulu.obj.rotation.y = Math.atan2(-a.nx, -a.nz); F.camFree = true; ctx.cam.free.yaw = Math.atan2(-a.nx, -a.nz); return true; })()`);
    /** Stand in front of the door, wait for its room, then push the stick AT the door — nothing else. → the room she is in | null */
    const walkAt = async (f, room, frames = 180) => {
      await onFoot();
      await stand(f);
      await t.frames(30);
      if (room) await t.until(`(() => { const r = __lulu3d.ctx.interiors[${JSON.stringify(room)}]; return !r || !r.ready || r.ready(); })()`, `${room}: the room is ready`, 60000);
      await stand(f);
      await t.stick(0, -1);
      let went = false;
      for (let k = 0; k < frames / 2 && !went; k++) { await t.frames(2); went = await st() === "interior"; }
      await t.stick(0, 0);
      if (!went) return null;
      await t.until(`window.__interiors && __interiors.room && __interiors.room.ready`, "inside", 30000);
      return g(`window.__interiors.room.def.id`);
    };

    // ── 🕹️ the arcade: first seen while SHUT, then it opens — and she walks straight in ──
    if (t.check("ctx.arcade is there", await g(`!!ctx.arcade`))) {
      const D = `ctx.arcade.debug`;
      await g(`(${D}.A.force.open = false, true)`);
      await onFoot();
      let f = await front("arcade");
      t.check("the arcade's front on Avenue M", !!f, JSON.stringify(f));
      if (f) {
        await stand(f); await t.frames(20);                    // (the game sees the door now — shut)
        t.check("shut: its front is claimed", (await front("arcade")).state === "claimed");
        t.check("shut: pushing at the door does NOT go in", await walkAt(f, null, 60) === null);
        await g(`(${D}.A.force.open = true, true)`);
        const id = await walkAt(f, "arcade");
        t.check(`open (after being seen shut): walking into the door goes in — no ✋ (${id})`, id === "arcade");
        // (it was missing from the rooms that keep the town outside: Midwood was packed away the moment she went in)
        t.check("inside the arcade: Midwood still stands outside", await g(`ctx.town.active && ctx.town.id === "midwood"`));
        await onFoot(); await t.frames(10);
        const o = await g(`(() => { const p = ctx.foot.pos, a = ${JSON.stringify(f)}; return { town: !!ctx.town.active, d: +Math.hypot(p.x - a.x, p.z - a.z).toFixed(1), fronts: ctx.storefronts.debug.F.list.length }; })()`);
        t.check(`…and she comes back out onto Avenue M, by its door (${JSON.stringify(o)})`, o.town && o.d < 8 && o.fronts > 0);
        await g(`(${D}.A.force.open = null, true)`);
      }
    }
    // ── 🎳 the lanes ──
    if (await g(`!!(ctx.lanes || ctx.interiors.lanes)`)) {
      await onFoot();
      const f = await front("lanes") || await g(`(() => { const r = ctx.storefronts.reservedFor("lanes") || []; const F = ctx.storefronts.debug.F; const x = r.length && F.list.find(q => q.id === r[0].id); return x ? { id: x.id, x: x.door.x, z: x.door.z, nx: x.nx, nz: x.nz } : null; })()`);
      t.check("the lanes' front", !!f, JSON.stringify(f));
      if (f) { const id = await walkAt(f, "lanes"); t.check(`the lanes: walking into the door goes in — no ✋ (${id})`, id === "lanes"); }
    } else t.check("the lanes are in this build", false);
    // ── 📱 the phone store · 🐾 the pet store: open → in; shut → not ──
    for (const [name, api] of [["the phone store", "ctx.phonestore"], ["the pet store", "ctx.petstore"]]) {
      if (!t.check(`${name} is in this build`, await g(`!!(${api} && ${api}.debug && ${api}.debug.frontHere)`))) continue;
      await onFoot();
      await g(`(${api}.debug.FS.force = true, ${api}.debug.claimTown(), true)`);
      await t.frames(10);
      const f = await g(`(() => { const x = ${api}.debug.frontHere(); return x && x.door ? { id: x.id, x: x.door.x, z: x.door.z, nx: x.nx, nz: x.nz, state: ctx.storefronts.stateOf(x.id) } : null; })()`);
      t.check(`${name}: its front is claimed`, !!f && f.state === "claimed", JSON.stringify(f));
      if (!f) continue;
      const room = await g(`${api}.debug.ROOM_ID`);
      await g(`(${api}.debug.FS.force = false, true)`);
      t.check(`${name}, shut: pushing at the door does NOT go in`, await walkAt(f, null, 60) === null);
      await g(`(${api}.debug.FS.force = true, true)`);
      const id = await walkAt(f, room);
      t.check(`${name}, open: walking into the door goes in — no ✋ (${id})`, id === room);
      await g(`(${api}.debug.FS.force = null, true)`);
    }
    await onFoot();
  },
};
