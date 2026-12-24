// 💤👯 THE BOSS FOR TWO (features/bossnap/duo.js): two real pages. One asks from the big chair, the other comes up: her arms, the friend's voice, nods and coughs; the same meeting on both screens; the envelope is
// split, the books are the asker's, the friend keeps her own turn. `bossnapleft`: the friend's gone in the middle and the arms finish alone.
const { pair, query, through } = require("../lib/drlulupair.js"), Q = query(), D = "ctx.bossnap.debug", N = `${D}.N`;
const IN = `ctx.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.data.co === "paving"`;
const open = async (t, A, B) => {
  for (const P of [A, B]) await P.game(`(ctx.corp.debug.CF.force.shut = false, ctx.corp.debug.ST.force.hour = 10.5, 1)`); await A.game(`(ctx.corp.enter("paving"), 1)`); await A.until(IN, "upstairs", 60000); await A.frames(10);
  await A.game(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "bossnap"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await through(A, `ctx.group.offerNow()`, /voice/); t.check("from the big chair she asks for a voice", await A.game(`!!ctx.group.offerNow()`));
  await B.until(`!!ctx.group.offerNow()`, "asked", 30000); await B.game(`ctx.group.joinOffer()`); await B.until(`!!${D}.DUO.D.ask && ${D}.DUO.D.ask.co === "paving"`, "yes, and she knows which office", 40000); await through(A, `!ctx.dialogOpen`);
  await B.game(`(${D}.S.co.paving = { day: 99999, n: 1, how: "love", good: 1 }, ctx.corp.enter("paving"), 1)`); await B.until(IN, "she comes up", 60000); await A.until(`!!${D}.DUO.near(${JSON.stringify(B.uid)}, "paving")`, "both in the room", 30000);
  await A.game(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "bossnap"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return 1; })()`); await through(A, `${N}.mode === "ride"`); await through(B, `${N}.mode === "ride"`);
  t.check("he rolls on both screens, a lamp behind him and a plant", await B.game(`${N}.on && ${D}.DUO.D.on.role === "voice"`) && await A.game(`${D}.DUO.D.on.role === "arms"`));
};
const AT = { shake: [[-0.5, 1.05]], coffee: [[0.42, 0.88], [0.05, 1.27], [0.42, 0.9]], sign: [[-0.34, 0.86], [-0.22, 0.95], [-0.12, 0.85], [0, 0.96], [0.12, 0.86], [0.24, 0.92]] };
/** One look at each page, one move on each. solo: B is gone. */
const go = async (t, A, B, until, o = {}) => {
  const seen = new Set(); let same = 0;
  for (let k = 0; k < 1600 && !await A.game(`!!(${until(seen)})`); k++) {
    const s = await A.game(`(() => { const n = ${N}, T = n.task; return { m: n.mode, k: T && T.kind, i: T && T.i, over: T && T.over, dlg: !!ctx.dialogOpen, snore: n.snore > 0, ap: T && T.apart, A: n.A && [n.A.u, n.A.v], B: n.B && [n.B.u, n.B.v], a: n.a.a, w: n.a.w }; })()`); if (s.k) seen.add(s.k);
    if (s.dlg) await through(A, `!ctx.dialogOpen`, /ALL|All/, 3); else if (s.m === "table" && s.k && !s.over && s.k !== "nod") { const L = AT[s.k], arm = s.k === "coffee" ? "B" : "A", to = L ? L[Math.min(s.i, L.length - 1)] : s.ap ? s.B : [-0.5, 1], fr = s[arm], d = Math.hypot(to[0] - fr[0], to[1] - fr[1]), q = s.k === "coffee" ? Math.min(1, 0.2 / Math.max(0.01, d)) : 1; await A.game(`(${N}.fingers.set(9, "${arm}"), ${N}.${arm}.u0 = ${fr[0] + (to[0] - fr[0]) * q}, ${N}.${arm}.v0 = ${fr[1] + (to[1] - fr[1]) * q}, 1)`); }
    else await A.game(`(${N}.fingers && ${N}.fingers.clear(), 1)`);
    if (s.m === "lift") await A.L(`(__held = ${JSON.stringify(s.a + s.w * 0.35 > 0 ? "ArrowLeft" : "ArrowRight")}, ["ArrowLeft", "ArrowRight"].forEach(c => dispatchEvent(new KeyboardEvent(c === __held ? "keydown" : "keyup", { key: c, code: c, bubbles: true }))), true)`);
    if (o.solo && (s.k === "nod" || s.snore)) await A.L(`(["keydown", "keyup"].forEach((n, i) => setTimeout(() => dispatchEvent(new KeyboardEvent(n, { key: "e", code: "KeyE", bubbles: true })), i * 90)), true)`);
    if (!o.solo) { const b = await B.game(`(() => { const n = ${N}, T = n.task; return { k: T && T.kind, over: T && T.over, dlg: !!ctx.dialogOpen, snore: n.snore > 0, A: n.A && [n.A.u, n.A.v] }; })()`); if (b.dlg) await through(B, `!ctx.dialogOpen`, /ALL|All/, 3); else if (b.snore || (b.k === "nod" && !b.over)) await B.L(`(["keydown", "keyup"].forEach((n, i) => setTimeout(() => dispatchEvent(new KeyboardEvent(n, { key: "e", code: "KeyE", bubbles: true })), i * 90)), true)`); if (s.k === "shake" && b.k === "shake" && b.A && b.A[0] < -0.38) same++; if (s.k === "coffee" && !seen.has("pic")) { seen.add("pic"); await A.page.screenshot({ path: "smoke-shots/3d-bossnaptwo-arms.png" }).catch(() => 0); await B.page.screenshot({ path: "smoke-shots/3d-bossnaptwo-voice.png" }).catch(() => 0); } if (s.m === "lift" && !seen.has("lpic")) { seen.add("lpic"); await B.frames(45); await B.page.screenshot({ path: "smoke-shots/3d-bossnaptwo-lift.png" }).catch(() => 0); } }
    await A.frames(2);
  }
  await A.L(`(["ArrowLeft", "ArrowRight"].forEach(c => dispatchEvent(new KeyboardEvent("keyup", { key: c, code: c, bubbles: true }))), true)`); return { seen, same };
};
const base = { viewport: { width: 640, height: 360 }, query: Q, save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Kugel Kid" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } } };
module.exports = Object.assign({}, base, { name: "bossnaptwo", open, go, base, async run(t) {
  await pair(t, Q, async (A, B) => {
    await open(t, A, B); const ca = await A.game(`L3.wallet.coins`), cb = await B.game(`L3.wallet.coins`), b0 = await A.game(`ctx.corp.books("paving").income`), bb = await B.game(`ctx.corp.books("paving").income`);
    const r = await go(t, A, B, () => `!${N}.on`); t.check(`five things done by two people (${[...r.seen].filter(k => !/pic/.test(k))})`, ["shake", "nod", "coffee", "sign", "clap"].every(k => r.seen.has(k))); t.check(`the friend saw his arms go where they went (${r.same})`, r.same > 0);
    const end = await A.game(`JSON.stringify({ on: ${N}.on, mode: ${N}.mode, task: ${N}.task && ${N}.task.kind, dlg: ctx.dialogOpen, d: ${D}.DUO.D.on, a: ${N}.a, st: ctx.state, rm: !!__interiors.room.mode })`); if (await A.game(`${N}.on`)) console.log("   A:", end, "\n   B:", await B.game(`JSON.stringify({ on: ${N}.on, mode: ${N}.mode, dlg: ctx.dialogOpen, d: ${D}.DUO.D.on, rm: !!__interiors.room.mode })`));
    if (await B.game(`${N}.on`)) await B.page.waitForTimeout(7000); await through(B, `!${N}.on && !ctx.dialogOpen`);          // (a friend who reads slowly: still half)
    const how = await A.game(`${D}.S.co.paving.how`), da = await A.game(`L3.wallet.coins`) - ca, db = await B.game(`L3.wallet.coins`) - cb; t.check(`one envelope between them (${how}: ${da} + ${db})`, how !== "caught" && da > 0 && Math.abs(da - db) <= 40 && da + db <= 130);
    t.check("the asker's books move; the friend's don't, and she keeps her own turn", await A.game(`ctx.corp.books("paving").income`) > b0 && await B.game(`ctx.corp.books("paving").income`) === bb && await B.game(`${D}.S.co.paving.day`) === 99999);
    t.check("both offices are themselves again", await A.game(`!ctx.corp.debug.ST.people.boss.busy && !__interiors.room.lock`) && await B.game(`!ctx.corp.debug.ST.people.boss.busy && !__interiors.room.lock`));
  }); } });
