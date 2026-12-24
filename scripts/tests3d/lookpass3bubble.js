// 🔎 lookpass3 — A ROOM'S SPEECH BUBBLE IS ALWAYS WHOLE ON SCREEN (ci/lookpass3-gumball). In the Lakewood pizza place
// (sweepplaces2) a long line in the line — "Is this the line for the line? I think this is the line for the line." —
// put its bubble's top off the screen (1.03) right after she stepped to the gumball machine: the bubble's aim is
// re-searched 5× a second and eased, and for a few frames after the lens jumped it still carried the old one.
// interiors/fx.js › layout() now ends with a hard rule (EDGE_Y / EDGE_X). Here: the long line said with the WORST stale
// aim there is (far above / beside the speaker, never re-searched) on a 1280×720 screen, a phone upright and sideways —
// the whole bubble stays on screen every frame; and from every ✋ spot in the room, the line said as she arrives there.
// + a speaker out of her picture (far away / behind the lens) says nothing on screen; her own lines always show.
const { make, W } = require("../lib/sweepplaces.js");
const LONG = "Is this the line for the line? I think this is the line for the line.";

module.exports = {
  name: "lookpass3bubble",
  viewport: { width: 1280, height: 720 },
  query: "&enable=all",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const S = make(t), g = t.game;
    await W.install(t);
    if (!await S.start()) return;
    if (!await S.town("lakewood")) return;
    await S.onFoot(); await t.frames(20);
    const d = (await S.findDoors()).find(d => d.name === "pizza");
    t.check("Lakewood has its pizza place's door", !!d);
    if (!d || await S.enter(d, "lakewood-pizza") !== true) return;
    await t.frames(40);
    // (the bubble's box on screen as it is drawn: the sprite's top / bottom / sides through the room's camera)
    const box = `(() => { const r = __interiors.room, b = r.bubbles.list.find(b => /line for the line/.test(b.text)); if (!b) return null;
      r.bubbles.late();      // (what the draw does right before it — the fast test clock skips most draws)
      if (b.gone || b.off) return null;      // (not drawn: its speaker is out of her picture)
      const cam = r.set.camera, P = b.sp.position, V = P.clone(), w = b.sp.scale.x * (b.fill || 1) / 2, h = b.sp.scale.y / 2;
      cam.updateMatrixWorld();
      // (a sprite faces the lens: its edges lie along the camera's own right / up — not world up, which over-reads the top
      //  of a bubble seen by a camera looking down)
      const S = V.clone().setFromMatrixColumn(cam.matrixWorld, 0), U = V.clone().setFromMatrixColumn(cam.matrixWorld, 1);
      if (V.copy(P).project(cam).z > 1) return null;      // (behind the lens: not drawn)
      { const F = V.clone().setFromMatrixColumn(cam.matrixWorld, 2).negate(); if ((P.x - cam.position.x) * F.x + (P.y - cam.position.y) * F.y + (P.z - cam.position.z) * F.z <= 0.3) return null; }      // (at the lens itself: interiors' lens rules, not this one)
      V.copy(P).addScaledVector(U, h).project(cam); const top = V.y;
      V.copy(P).addScaledVector(U, -h).project(cam); const bot = V.y;
      V.copy(P).addScaledVector(S, -w).project(cam); const left = V.x;
      V.copy(P).addScaledVector(S, w).project(cam); const right = V.x;
      return { top: +top.toFixed(3), bot: +bot.toFixed(3), left: +left.toFixed(3), right: +right.toFixed(3) }; })()`;
    const worstOf = async (frames, every = 2) => {
      let o = { top: -9, bot: 9, left: 9, right: -9, n: 0 };
      for (let k = 0; k < frames; k += every) {
        await t.frames(every);
        const q = await g(box);
        if (!q) continue;
        o = { top: Math.max(o.top, q.top), bot: Math.min(o.bot, q.bot), left: Math.min(o.left, q.left), right: Math.max(o.right, q.right), n: o.n + 1 };
      }
      return o;
    };
    const onScreen = o => o.n > 0 && o.top <= 1.0 && o.bot >= -1.0 && o.left >= -1.0 && o.right <= 1.0;

    // ── 1. the worst stale aim: the line said, then its aim pinned far off (up, down, left, right) and never re-searched ──
    for (const [w, h, shape] of [[1280, 720, "1280×720"], [390, 844, "a phone upright"], [844, 390, "a phone sideways"]]) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(12);
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => /gumball/i.test(h.id)); if (h) { r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z; } r.vel && r.vel.set(0, 0, 0); return true; })()`);
      await t.frames(20);
      for (const [dx, dy, dir] of [[0, 1.6, "above"], [0, -1.6, "below"], [-1.6, 0, "to the left"], [1.6, 0, "to the right"]]) {
        // (said by HER — her lines always show; a person's line from off her picture isn't drawn at all, part 3)
        await g(`(__interiors.room.bubble(${JSON.stringify(LONG)}, __interiors.room.lulu.obj, 4), true)`);
        await t.frames(2);
        await g(`(() => { const b = __interiors.room.bubbles.list.find(b => /line for the line/.test(b.text)); if (!b) return false;
          b.tx = b.nx = ${dx}; b.ty = b.ny = ${dy}; b.reT = 1e9; b.lateOn = true; b.pin = true; return true; })()`);
        // (never re-searched — late() resets reT when the lens moves, so layout() itself is told to keep the stale aim)
        await g(`(() => { const B = __interiors.room.bubbles; if (!B.__pinned) { B.__pinned = true; const lay = B.layout; B.layout = function (b, i, dt) { if (b.pin) { b.reT = 1e9; b.tx = b.nx; b.ty = b.ny; } return lay.call(this, b, i, dt); }; } return true; })()`);
        const o = await worstOf(30);
        t.check(`${shape}: the long line with its aim stuck ${dir} of the screen stays whole on screen (top ${o.top}, bottom ${o.bot}, left ${o.left}, right ${o.right})`, onScreen(o), JSON.stringify(o));
        await g(`(() => { for (const b of __interiors.room.bubbles.list) b.t = Math.min(b.t, 0.05); return true; })()`);
        await t.frames(8);
      }
    }
    await g(`(() => { const B = __interiors.room.bubbles; if (B.__pinned) { delete B.layout; delete B.__pinned; } return true; })()`);

    // ── 2. the real thing: from every ✋ spot she can reach, the long line said the moment she gets there (the lens jumps) ──
    await t.page.setViewportSize({ width: 1280, height: 720 });
    await t.frames(12);
    const reach = await S.flood();
    const hots = await g(`__interiors.room.hots.map((h, i) => ({ i, id: h.id }))`);
    let bad = [], n = 0, drawn = 0;
    for (const h of hots) {
      const at = reach[h.i];
      if (!at || h.id === "door") continue;
      await g(`(() => { const r = __interiors.room, o = r.lulu.obj, hh = r.hots[${h.i}]; o.position.x = ${at.x}; o.position.z = ${at.z}; o.rotation.y = Math.atan2(hh.x - o.position.x, hh.z - o.position.z); r.vel.set(0, 0, 0); r.outArmed = false;
        r.bubble(${JSON.stringify(LONG)}, r.byId.line0.p.obj, 3); return true; })()`);
      const o = await worstOf(24, 1);
      n++;
      if (o.n) drawn++;
      if (o.n && !onScreen(o)) bad.push(`${h.id}: ${JSON.stringify(o)}`);
      await g(`(() => { for (const b of __interiors.room.bubbles.list) b.t = Math.min(b.t, 0.05); return true; })()`);
      await t.frames(6);
    }
    t.check(`from all ${n} ✋ spots (drawn at ${drawn}; elsewhere he's out of her picture), the long line said as she arrives stays whole on screen every frame`, n > 5 && drawn >= 5 && !bad.length, bad.join(" ‖ "));

    // ── 3. a speaker out of her picture says nothing on screen (the lobby's chatter up in her hotel room, the bank guard's
    //       zzZ from off screen): far away → not drawn; behind the lens → not drawn; in the picture → drawn; her own → drawn ──
    const said = async (who, setup) => {
      await g(`(() => { const r = __interiors.room; for (const b of r.bubbles.list) b.t = Math.min(b.t, 0.02); return true; })()`);
      await t.frames(6);
      await g(`(() => { const r = __interiors.room, q = ${who === "her" ? "r.lulu" : "r.byId.line0.p"}; ${setup}; r.bubble(${JSON.stringify(LONG)}, q.obj, 3); return true; })()`);
      await t.frames(16);
      return g(`(() => { const r = __interiors.room, b = r.bubbles.list.find(b => /line for the line/.test(b.text)); return b ? +b.mat.opacity.toFixed(2) : -1; })()`);
    };
    const home0 = await g(`(() => { const o = __interiors.room.byId.line0.p.obj.position; return { x: o.x, z: o.z }; })()`);
    await g(`(() => { const r = __interiors.room, o = r.lulu.obj, h = r.hots.find(h => h.id === "line"); o.position.x = h.x; o.position.z = h.z + 0.4; r.vel.set(0, 0, 0); return true; })()`);
    await t.frames(20);
    const near = await said("line0", "");
    t.check(`a person in her picture: their line shows (opacity ${near})`, near > 0.5);
    const far = await said("line0", "q.obj.position.x += 40");
    t.check(`a person 40 m away (the lobby, seen from her hotel room): their line isn't drawn (opacity ${far})`, far === 0);
    await g(`(() => { const o = __interiors.room.byId.line0.p.obj.position; o.x = ${home0.x}; o.z = ${home0.z}; return true; })()`);
    // (with no ✋ of his in reach: standing at somebody's, the lens turns round to them, so put behind it he was back in the picture half a second on)
    await g(`(() => { for (const h of __interiors.room.hots) if (h.who === "line0") { h.__on = h.enabled; h.enabled = () => false; } return true; })()`); await t.frames(30);
    const behind = await said("line0", "{ const c = r.set.camera.position, L = r.lulu.obj.position; q.obj.position.x = c.x + (c.x - L.x) * 0.6; q.obj.position.z = c.z + (c.z - L.z) * 0.6; }");
    t.check(`a person behind the lens (off her screen): their line isn't drawn — not slid onto the edge (opacity ${behind})`, behind === 0);
    await g(`(() => { const o = __interiors.room.byId.line0.p.obj.position; o.x = ${home0.x}; o.z = ${home0.z}; return true; })()`);
    const hers = await said("her", "");
    t.check(`her own line always shows (opacity ${hers})`, hers > 0.5);
    // …and a NOISE (a stage direction → a drawn burst, the bank guard's "*snores*") from someone off her screen isn't drawn
    //    in the middle of the picture (over HER head, as if she snored); from someone in view it pops over them
    const snore = async setup => {
      await g(`(() => { const r = __interiors.room, q = r.byId.line0.p; ${setup}; r.bubble("*snores*", q.obj, 2); return true; })()`);
      let seen = [];
      for (let k = 0; k < 6; k++) { await t.frames(2); seen = seen.concat(await g(`ctx.showit.live()`)); }
      await g(`(() => { const o = __interiors.room.byId.line0.p.obj.position; o.x = ${home0.x}; o.z = ${home0.z}; return true; })()`);
      await t.frames(30);
      return seen;
    };
    const offS = await snore("{ const c = r.set.camera.position, L = r.lulu.obj.position; q.obj.position.x = c.x + (c.x - L.x) * 0.6; q.obj.position.z = c.z + (c.z - L.z) * 0.6; }");
    t.check(`a snore from someone behind the lens draws no burst on her picture (${JSON.stringify(offS.slice(0, 2))})`, offS.length === 0);
    await g(`(() => { for (const h of __interiors.room.hots) if (h.who === "line0") h.enabled = h.__on; return true; })()`); await t.frames(20);
    const onS = await snore("");
    t.check(`…from someone in view, the burst pops (${JSON.stringify(onS.slice(0, 1))})`, onS.length > 0);
  },
};
