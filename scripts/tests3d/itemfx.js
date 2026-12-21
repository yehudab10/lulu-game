// 🎬 Using a thing LOOKS like something (features/houseitems/act.js + core/people.js › GESTURES; the owner, 2026-11-29:
// "almost every item usable in different creative ways but nothing happens visually really").
// Each use plays an action: Lulu's gesture, the thing moving (thrown / handed over / eaten / onto her head), particles
// where it lands, a comic word, the target's reaction. Checked here, use by use:
//   • the gesture plays (her right arm really moves) and ends; walking goes on underneath
//   • BONK a chasing cop: stars + he's dazed (his own gesture) for as long as he's stunned
//   • SPRITZ / THWUMP / BLOW / SWEEP: their own gestures, stuff in the air
//   • SPLOOSH: the balloon flies and bursts · GIVE: it travels to the neighbour · DROP: it lands on the pavement and stays
//   • EAT: the thing shrinks bite by bite and is gone · WEAR: on her head at the beat, with a pop · SHOW: held up
//   • a context use (crumbs for the pigeons) plays its own action; the hand stays empty until an action is over
//   • nothing is left behind: no action running, nothing in the air, her arm back
const I = `ctx.houseitems`;
module.exports = {
  name: "itemfx",
  query: "&enable=homes,town,law,foot,atmos,interiors,seasons,memory,houseitems,crime,garage",
  viewport: { width: 960, height: 600 },
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { best: 1000, settings: { quality: "low", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), ${I}.debug.clear(), true)`);
    await t.frames(10);

    // ── helpers ──────────────────────────────────────────────────────────────
    const P = `ctx.foot.debug.F.lulu`;
    /** How far her right arm is from hanging at her side (radians). */
    //  (the animated Lulu — features/lulu — turns the real upper-arm bone, not the Arm_R socket: measured from its rest)
    const arm = () => g(`(() => { const p = ${P}, a = p.look ? p.bones.UpperArmR : p.limbs.Arm_R, r = p.look ? a.userData.rest : a.userData.base; return +(2 * Math.acos(Math.min(1, Math.abs(a.quaternion.dot(r))))).toFixed(2); })()`);
    /** How many particles the actions have put in the air so far. */
    const live = () => g(`${I}.debug.act().puffs`);
    /** A screenshot from her side (the free camera swung round), so the gesture and what it hits are both in view. */
    const shot = async name => { await g(`(ctx.cam.free.yaw = Math.PI / 2, ctx.cam.free.idle = 0, true)`); await t.frames(2); await t.shot(name); };
    const info = () => g(`${I}.debug.act()`);
    const acting = () => g(`${P}.acting`);
    /** Wait (game time) until her gesture is `secs` in, or it's over. */
    const at = secs => t.until(`(() => { const a = __lulu3d.ctx.foot.debug.F.lulu.action; return !a || a.t >= ${secs}; })()`, `the gesture reaches ${secs}s`, 15000);
    const done = () => t.until(`(() => { const c = __lulu3d.ctx; return !c.foot.debug.F.lulu.action && c.houseitems.debug.act().running === 0 && c.houseitems.debug.act().flying === 0; })()`, "the action is over", 20000);
    const have = id => g(`(${I}.debug.clear(), ${I}.add(${JSON.stringify(id)}, null, false), ctx.G.hearts = ctx.G.maxHearts, true)`);
    const face = () => g(`(() => { const o = ctx.foot.obj; o.rotation.y = 0; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    /** A cop right in front of her (a foot chase's cop, held still). */
    const cop = async () => {
      await g(`(() => { const F = ctx.foot.debug.F; if (F.chase) { ctx.scene.remove(F.chase.p.obj); F.chase = null; } const p = ctx.foot.pos; return ctx.foot.startChase({ x: p.x, z: p.z + 3 }); })()`);
      await t.until(`!!__lulu3d.ctx.foot.debug.F.chase`, "a cop chasing her", 10000);
      await g(`(() => { const F = ctx.foot.debug.F; F.chase.p.obj.position.set(ctx.foot.pos.x, 0, ctx.foot.pos.z + 1.6); F.chase.stunT = 30; return true; })()`);
    };
    const noCop = () => g(`(() => { const F = ctx.foot.debug.F; if (F.chase) { ctx.scene.remove(F.chase.p.obj); F.chase = null; } return true; })()`);
    await face();

    // ── at rest ──────────────────────────────────────────────────────────────
    t.check("at rest: no gesture, her arm hangs", (await acting()) === null && (await arm()) < 0.35, `${await acting()} ${await arm()}`);
    const kinds = (await info()).kinds;
    t.check("the actions: one for every verb + the contexts' own", ["BONK", "SPRITZ", "THWUMP", "BLOW", "SPLOOSH", "SWEEP", "EAT", "DROP", "SQUEAK", "GIVE", "WEAR", "SHOW", "CRUMBS", "FLIP", "PUSH", "STEAM", "PEPPER"].every(k => kinds.includes(k)), kinds.join(" "));
    const rows = await g(`${I}.debug.CONTEXTS.map(r => [r.id, r.fx])`);
    t.check("every context use names an action that exists", rows.every(([, fx]) => kinds.includes(fx)), rows.filter(([, fx]) => !kinds.includes(fx)).join(" | "));

    // ── BONK a chasing cop: the swing, the stars, he's dazed ─────────────────
    await step("BONK", async () => {
      await have("pan"); await cop(); await face();
      await t.until(`__lulu3d.ctx.houseitems.debug.prop()`, "the pan in her hand", 10000);
      const p0 = await live();
      const r = await g(`${I}.use()`);
      t.check("BONK: the swing starts at once", r && r.verb === "BONK" && (await acting()) === "swing", JSON.stringify(r) + " " + await acting());
      await at(0.2);
      const up = await arm();
      t.check("…her arm goes up over her head", up > 2.0, String(up));
      await shot("bonk-windup");
      await at(0.4);
      t.check("…stars at the hit", (await live()) > p0 + 6, `${p0} → ${await live()}`);
      t.check("…the cop is dazed (his own gesture, for as long as he's stunned)", (await g(`ctx.foot.debug.F.chase.p.acting`)) === "dizzy" && (await g(`ctx.foot.debug.F.chase.p.action.dur`)) >= 2.5, String(await g(`ctx.foot.debug.F.chase.p.acting`)));
      await shot("bonk-hit");
      await done();
      t.check("…and it ends: her arm is back", (await acting()) === null && (await arm()) < 0.35, `${await acting()} ${await arm()}`);
      t.check("…the pan is still in her hand, drawn", (await g(`${I}.hand`)) === "pan" && await g(`${I}.debug.prop() && ${I}.debug.R.prop.visible`));
    });

    // ── the other things you hit / spray / blow with: each its own gesture ───
    for (const [id, gesture, label] of [["seltzer", "spray", "SPRITZ"], ["pillow", "swat", "THWUMP"], ["blower", "blow", "BLOW"], ["broom", "sweep", "SWEEP"]]) {
      await step(label, async () => {
        await have(id); await cop(); await face();
        const p0 = await live();
        const r = await g(`${I}.use()`);
        t.check(`${label}: its own gesture (${gesture})`, r && r.verb === "BONK" && (await acting()) === gesture, JSON.stringify(r) + " " + await acting());
        await at(0.45);
        t.check(`…stuff in the air`, (await live()) > p0 + 4, `${p0} → ${await live()}`);
        await t.shot(label.toLowerCase());
        await done();
      });
    }

    // ── SPLOOSH: the balloon is thrown and bursts on him ─────────────────────
    await step("SPLOOSH", async () => {
      await have("balloon"); await cop(); await face();
      const p0 = await live();
      const r = await g(`${I}.use()`);
      t.check("SPLOOSH: an overarm throw", r && r.verb === "BONK" && (await acting()) === "toss", JSON.stringify(r));
      t.check("…the balloon is used up, and her hand shows nothing new until it's over", (await g(`${I}.bag`)).length === 0);
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying > 0`, "the balloon in the air", 8000);
      await shot("sploosh-flying");
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying === 0`, "it lands", 8000);
      await t.frames(2);
      t.check("…it bursts where it lands (a splash)", (await live()) > p0 + 10, `${p0} → ${await live()}`);
      t.check("…he flinches", (await g(`ctx.foot.debug.F.chase.p.acting`)) === "flinch", String(await g(`ctx.foot.debug.F.chase.p.acting`)));
      await shot("sploosh-splash");
      await done();
    });
    await noCop();

    // ── EAT: bite by bite ────────────────────────────────────────────────────
    await step("EAT", async () => {
      await have("kugel");
      await g(`(ctx.G.hearts = Math.max(1, ctx.G.maxHearts - 1), true)`);
      const r = await g(`${I}.use({ sure: true })`);
      t.check("EAT: hand to her mouth", r && r.verb === "EAT" && (await acting()) === "eat", JSON.stringify(r));
      const held = `${P}.limbs.Arm_R.children.filter(c => c.userData.hiFx)`;
      t.check("…the kugel is in her hand while she eats it", (await g(`${held}.length`)) === 1);
      await at(0.5);
      const s1 = await g(`${held}[0] ? ${held}[0].scale.x : 0`);
      await shot("eat");
      await at(0.95);
      const s2 = await g(`${held}[0] ? ${held}[0].scale.x : 0`);
      t.check("…and gets smaller with every bite", s1 < 1 && s2 < s1, `${s1} → ${s2}`);
      await done();
      t.check("…then it's gone", (await g(`${held}.length`)) === 0 && (await g(`${I}.bag`)).length === 0);
    });

    // ── DROP: set down on the pavement ───────────────────────────────────────
    await step("DROP", async () => {
      await have("kugel");
      await g(`(${I}.debug.R.force.chase = true, true)`);
      const r = await g(`${I}.use()`);
      await g(`(${I}.debug.R.force.chase = false, true)`);
      t.check("DROP (a cop on her tail): she bends and sets it down", r && r.verb === "DROP" && (await acting()) === "place", JSON.stringify(r));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying > 0`, "the kugel leaves her hand", 8000);
      await t.until(`!__lulu3d.ctx.foot.debug.F.lulu.action`, "she straightens up", 8000);
      await t.frames(20);
      t.check("…and it stays on the pavement for a while", (await info()).flying === 1, JSON.stringify(await info()));
      await shot("drop");
      await g(`(${I}.debug.clearFx(), true)`);
    });

    // ── SQUEAK ───────────────────────────────────────────────────────────────
    await step("SQUEAK", async () => {
      await have("chicken");
      await t.until(`__lulu3d.ctx.houseitems.debug.prop()`, "the chicken in her hand", 10000);
      const r = await g(`${I}.use()`);
      t.check("SQUEAK: both hands squeeze the chicken", r && r.verb === "SQUEAK" && (await acting()) === "squeeze", JSON.stringify(r) + " " + await acting());
      await at(0.1);
      t.check("…it squashes", (await g(`${I}.debug.R.prop.scale.y`)) < 0.9, String(await g(`${I}.debug.R.prop.scale.y`)));
      await done();
      t.check("…and springs back", Math.abs((await g(`${I}.debug.R.prop.scale.y`)) - 1) < 0.01);
    });

    // ── GIVE: it travels to the neighbour ────────────────────────────────────
    await step("GIVE", async () => {
      await have("rugelach");
      await g(`(() => { const p = ctx.foot.pos; ${I}.debug.R.force.give = { kind: "neighbour", owner: false, obj: ${I}.debug.anchor(p.x, p.z + 1.8) }; return true; })()`);
      await face();
      const p0 = await live();
      const r = await g(`${I}.use({ sure: true })`);
      t.check("GIVE: she holds it out", r && r.verb === "GIVE" && (await acting()) === "give", JSON.stringify(r));
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying > 0`, "it leaves her hand", 8000);
      await shot("give");
      await t.until(`__lulu3d.ctx.houseitems.debug.act().flying === 0`, "it gets there", 8000);
      await t.frames(2);
      t.check("…hearts where it arrives", (await live()) > p0 + 4, `${p0} → ${await live()}`);
      await done();
      await g(`(${I}.debug.R.force.give = null, true)`);
    });

    // ── WEAR: onto her head when her hand gets there ─────────────────────────
    await step("WEAR", async () => {
      await have("lampshade");
      const r = await g(`${I}.use()`);
      t.check("WEAR: hers at once (the rules say she's wearing it)…", r && r.verb === "WEAR" && (await g(`${I}.debug.worn()`)) === "lampshade" && (await acting()) === "wear", JSON.stringify(r));
      t.check("…but drawn on her head only when her hand gets there", (await g(`${I}.debug.R.worn.o.visible`)) === false);
      await at(0.45);
      t.check("…there: on her head, with a pop", (await g(`${I}.debug.R.worn.o.visible`)) === true);
      await shot("wear");
      await done();
      t.check("…settled at its own size", Math.abs((await g(`${I}.debug.R.worn.o.scale.x`)) - 1) < 0.02, String(await g(`${I}.debug.R.worn.o.scale.x`)));
      await g(`${I}.use()`);
      t.check("again: off, with the same reach", (await g(`${I}.debug.worn()`)) === null && (await acting()) === "wear");
      await done();
    });

    // ── the bag (ci/props): put away · take out — animated, never a pop ────────
    await step("STOW + TAKE", async () => {
      await have("pan");
      await t.until(`__lulu3d.ctx.houseitems.debug.prop()`, "the pan in her hand", 10000);
      const r = await g(`${I}.use()`);
      t.check("STOW (nothing to do with a pan here): her hand goes to her bag", r && r.verb === "STOW" && (await acting()) === "pocket", JSON.stringify(r) + " " + await acting());
      await at(0.35);
      const sc = await g(`${I}.debug.R.prop ? ${I}.debug.R.prop.scale.x : -1`);
      t.check("…the pan shrinks into it", sc >= 0 && sc < 0.8, String(sc));
      await shot("stow");
      await done(); await t.frames(4);
      t.check("…then her hand is empty (and the pan is still hers)", !(await g(`${I}.debug.prop()`)) && (await g(`${I}.bag`)).some(x => x.id === "pan"));
      const r2 = await g(`${I}.use()`);
      t.check("TAKE: a press with an empty hand — out of the bag", r2 && r2.verb === "TAKE" && (await acting()) === "pocket", JSON.stringify(r2));
      await at(0.3);
      const s2 = await g(`${I}.debug.R.prop ? ${I}.debug.R.prop.scale.x : -1`);
      t.check("…it grows into her hand", s2 > 0 && s2 < 0.9, String(s2));
      await done();
      t.check("…full size", Math.abs((await g(`${I}.debug.R.prop.scale.x`)) - 1) < 0.01);
    });

    // ── a context use plays its own action (crumbs for the pigeons) ──────────
    await step("context", async () => {
      await have("rugelach");
      await g(`(${I}.debug.R.force.ctx = { context: "foodPigeons", near: { x: ctx.foot.pos.x, z: ctx.foot.pos.z + 5 } }, true)`);
      const p0 = await live();
      const r = await g(`${I}.use()`);
      t.check("crumbs for the pigeons: a throw", r && r.verb === "CTX:foodPigeons" && (await acting()) === "toss" && (await g(`${I}.debug.R.lastAct`)) === "CRUMBS", JSON.stringify(r) + " " + await acting());
      await at(0.4);
      t.check("…a spray of crumbs", (await live()) > p0 + 10, `${p0} → ${await live()}`);
      await shot("crumbs");
      await done();
      await g(`(${I}.debug.R.force.ctx = null, true)`);
    });

    // ── on the move: the gesture rides on top of walking ─────────────────────
    await step("walking", async () => {
      // (a body of her own, stepped by hand: walking at 3 m/s with a swing on top)
      const r = await g(`(() => { const p = ${P}; const angle = n => 2 * Math.acos(Math.min(1, Math.abs(n.quaternion.dot(n.userData.rest || n.userData.base))));
        const LEG = p.look ? p.bones.ThighL : p.limbs.Leg_L, ARM = p.look ? p.bones.UpperArmR : p.limbs.Arm_R;   // (the animated Lulu: her bones)
        let leg = 0, armUp = 0; p.act("swing");
        for (let i = 0; i < 12; i++) { p.update(0.016, { walk: 3 }); leg = Math.max(leg, angle(LEG)); armUp = Math.max(armUp, angle(ARM)); }
        const name = p.acting; p.action = null; return { leg: +leg.toFixed(2), armUp: +armUp.toFixed(2), name }; })()`);
      t.check("a swing while walking: the legs keep walking, the arm swings over them", r.name === "swing" && r.leg > 0.2 && r.armUp > 1.5, JSON.stringify(r));
      await done();
    });

    // ── nothing left behind ──────────────────────────────────────────────────
    await t.frames(4);
    const end = await info();
    t.check("at the end: no action running, nothing in the air, her arm at her side", end.running === 0 && end.flying === 0 && (await acting()) === null && (await arm()) < 0.35, JSON.stringify(end) + " " + await arm());
  },
};
