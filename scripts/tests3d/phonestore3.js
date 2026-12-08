// 3D smoke: features/phonestore, part 3 — 📡 THE REMOTE (+ the ties with features/purpose: can("needs"), the card's line, glowNear) (roadmap 59 stage 2; the plan: 3d/docs/next/ci-phonestore.md › 14,
// its edge cases › 16 R1–R20). In Midwood at night, on foot, on a phone upright (390 × 844, fingers) AND sideways, + a pad:
//   R20 an old save: nothing new needed, both counts start at 0 (and a broken one is made sane)
//   R1  a Mini: no 📡 card, nothing drawn on the Map
//   R2  each phone × each lock (7: cameras · 7 Pro: + signal boxes · Max: + junction boxes); a 7 at a junction box: the row
//       says which phone can, Try it greyed · R4 the trace speed per tier (×0.75 a tier above the lock)
//   R3  reach: 59 m → a row; 61 m → nothing
//   R5  IN → tampering's own flag on that site (via phone), 1 of the 3 a day · R6 a cop "right there": no chase, no charge,
//       nothing goes wrong on her
//   R7  TRACED → tampering's repair bill on City Hall's ledger, that box on its cooldown, 1 of the 3, no flag, no chase
//   R10 that box: "already messed with" / "just fixed" — Try it greyed
//   R8  the 4th that day (✋ + 📡 together) → "on edge", refused · R9 a new real day: the count starts again, cooldowns stay
//   R11 Shabbos: no card; a game open at sundown ends with nothing done · R12 abroad: nothing · R13 Dina's mode: nothing
//   R14 mid-chase: refused ("they're LOOKING for you")
//   R17 a friend's Map gets the dark (tampering's relay note, no name in it) · R18 a friend's box first → "already messed with"
//   R16 the game card fits upright + sideways (on screen, ≥ 44 px taps, nothing outside / clipped)
//   R15 a controller only: D-pad to 📡 Try it → ✕ → ✕ in the green → in → ✕ back
//   R19 no coins, ever: 40 tries (in + traced) and the wallet is the same coin for coin
const Q = "&enable=town,life,law,atmos,storefronts,cityhall,cameras,phone,community,places,foot,pins,homes,seasons,abroad,together,phonestore,tamper&phonestore=1&tamper=1&remote=1";
const UP = { width: 390, height: 844 }, SIDE = { width: 844, height: 390 };
module.exports = {
  name: "phonestore3",
  viewport: UP,
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = c => t.game(c);
    const P = `ctx.phonestore.remote`, D = `ctx.phonestore.debug`, TD = `ctx.tamper.debug`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const model = id => g(`(() => { const S = ${D}.SV; if (!S.owned.includes(${JSON.stringify(id)})) S.owned.push(${JSON.stringify(id)}); S.model = ${JSON.stringify(id)}; return true; })()`);
    const { FIT, openP } = require("./qa26.js");
    const fresh = () => g(`(() => { ctx.tamper.endAll(); const S = ${TD}.SV; for (const k of Object.keys(S.cool)) delete S.cool[k]; S.n = 0; ${D}.RM.res = ""; ${P}.quit(); return true; })()`);
    /** Her (still, on foot) `d` m from site `id`, along +x. */
    const standOff = (id, d) => g(`(() => { const s = ctx.tamper.sites().find(x => x.id === ${JSON.stringify(id)}); if (!s) return false; const F = ctx.foot.debug.F;
      F.pos.set(s.x + ${d}, 0, s.z); F.lulu.obj.position.set(s.x + ${d}, 0, s.z); F.vel.set(0, 0, 0); return true; })()`);
    const rows = () => g(`${P}.targets().map(x => ({ id: x.id, kind: x.kind, why: x.why, d: Math.round(x.d) }))`);
    /** Win the game by hand (the clock is ours: the kumquat put in the green, then a tap — need times). → the press results */
    const win = () => g(`(() => { const RM = ${D}.RM, out = []; for (let i = 0; i < 9 && RM.g; i++) { const G = RM.g; G.lock = 0; G.a = (G.gap + G.slice / 2) % 1; out.push(${P}.press()); } return out; })()`);
    const lose = () => g(`(() => { const RM = ${D}.RM; for (let i = 0; i < 300 && RM.g; i++) ${P}.step(0.1); return !RM.g; })()`);
    const ledger = () => g(`(ctx.cityhall.tax.ledger.bills || []).filter(b => b.tamper).map(b => ({ kind: b.tamper, amount: b.amount }))`);

    // ▶ PLAY: her day starts at home, on foot, in Midwood
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY: at home")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      await g(`(ctx.town.load("midwood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models load", 90000)) return;
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000)) return;
    }
    if (await g(`L3.state`) !== "footRun") { await g(`(ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.law.hold(9999), true)`);
    await g(`(() => { if (ctx.G) ctx.G.tutorial = false; window.__tc = Date.now(); ${TD}.TM.clock = () => window.__tc; ${TD}.TM.force.holy = false; ${TD}.TM.force.cop = true; ${TD}.TM.force.wrong = true; ${TD}.TM.force.cam = true; ${D}.RM.force.manual = true; ${D}.RM.force.rnd = () => 0.5; return true; })()`);
    if (!await t.until(`__lulu3d.ctx.tamper.sites().length > 0`, "the sites stand", 8000)) return;
    await t.until(`__lulu3d.ctx.tamper.sites().some(s => s.kind === "lens")`, "the cameras' lenses join", 8000);
    await t.frames(10);
    const coins0 = await coins();
    const SITES = await g(`ctx.tamper.sites().map(s => ({ id: s.id, kind: s.kind }))`);
    const box = (SITES.find(s => s.kind === "box") || {}).id, cab = (SITES.find(s => s.kind === "cabinet") || {}).id, lens = (SITES.find(s => s.kind === "lens") || {}).id;
    t.check("Midwood has a junction box, a signal cabinet and a speed camera for the Remote", !!box && !!cab && !!lens, JSON.stringify(SITES.slice(0, 6)));

    // ════ R20 an old save ════
    await step("old save", async () => {
      const r = await g(`({ h: ${P}.hacks(), tr: ${P}.traced(), on: ${P}.on, s: ${D}.R.sane({ model: "k7", hacks: -4, traced: "lots" }) })`);
      t.check("R20 an old save: no Remote data needed — both counts at 0, the switch is on (?remote=1)", r.h === 0 && r.tr === 0 && r.on === true, JSON.stringify(r));
      t.check("R20 …a broken one is made sane (counts ≥ 0, whole numbers)", r.s && r.s.hacks === 0 && r.s.traced === 0, JSON.stringify(r.s));
    });

    // ════ with features/purpose (agreed 2026-12-07): can("needs") · the card's line · glowNear ════
    await step("needs", async () => {
      const ab = await g(`(() => { const R = ${D}.R; return ["mini", "k7", "k7pro", "k7max"].map(id => R.abilities({ model: id }).needs ? 1 : 0).join(""); })()`);
      t.check("purpose: errands on the Map from the 7 Pro up (Mini, 7: no)", ab === "0011", ab);
      const line = await g(`(() => { const P = ${D}.PHONES.find(p => p.id === "k7pro"), keep = ctx.purpose; const off = ${D}.effLine(P);
        ctx.purpose = { needsOn: true }; const on = ${D}.effLine(P); ctx.purpose = keep; return { off, on }; })()`);
      t.check("purpose: the 7 Pro's card says 'Your errands on the Map' only while purpose's errands layer is on",
        !/errands/.test(line.off) && /Cop cars/.test(line.off) && /Your errands on the Map/.test(line.on) && /Cop cars/.test(line.on), JSON.stringify(line));
      const gl = await g(`(() => { const G = ${D}.GLOW, n0 = G.length, a = ${D}.radarScan(), fn = () => true; ctx.phonestore.glowNear(fn); ctx.phonestore.glowNear(fn); ctx.phonestore.glowNear("junk");
        const b = ${D}.radarScan(), n1 = G.length; G.splice(G.indexOf(fn), 1); return { n0, n1, a: a.kind, b: b.kind, bOn: b.on }; })()`);
      t.check("purpose: glowNear(fn) → the radar glows near one of theirs (cops + cameras first); once per fn, junk ignored",
        gl.n1 === gl.n0 + 1 && gl.bOn && (gl.b === "near" || (gl.a && gl.a === gl.b)), JSON.stringify(gl));
    });

    // ════ R1 a Mini ════
    await step("mini", async () => {
      await model("mini"); await standOff(box, 10); await t.frames(4);
      const r = await g(`({ has: ${P}.has, n: ${P}.targets().length })`);
      await openP(t, "lapmap"); await t.frames(6);
      const card = await t.L(`!!document.querySelector(".pst-rm-head")`), drawn = await g(`${D}.RM.drawn | 0`);
      t.check("R1 a Mini: no Remote — no card on the Map, nothing drawn, no rows", !r.has && r.n === 0 && !card && drawn === 0, JSON.stringify({ r, card, drawn }));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ R2 + R4 each phone × each lock ════
    await step("tiers", async () => {
      const m = await g(`(() => { const R = ${D}.R, out = {}; for (const id of ["mini", "k7", "k7pro", "k7max"]) out[id] = ["lens", "cabinet", "box"].map(k => R.hackWhy({ model: id }, k) || "ok").join(); return out; })()`);
      t.check("R2 7: cameras · 7 Pro: + signal boxes · 7 Pro Max Ultra: + junction boxes (the rest: too old)",
        m.mini === "tier,tier,tier" && m.k7 === "ok,tier,tier" && m.k7pro === "ok,ok,tier" && m.k7max === "ok,ok,ok", JSON.stringify(m));
      const ts = await g(`(() => { const R = ${D}.R; return [R.traceSec("lens", 1), R.traceSec("lens", 2), R.traceSec("lens", 3), R.traceSec("box", 3), R.traceSec("cabinet", 1)].map(x => +x.toFixed(3)); })()`);
      t.check("R4 the trace: 7 s at the lock, ×0.75 speed a tier above it (→ 9.333 s, 12.444 s)", ts[0] === 7 && ts[1] === 9.333 && ts[2] === 12.444 && ts[3] === 7 && ts[4] === 7, JSON.stringify(ts));
      // a 7 at a junction box: the row says which phone can; Try it greyed
      await model("k7"); await standOff(box, 10); await t.frames(4);
      const rr = (await rows()).find(x => x.id === box);
      await openP(t, "lapmap"); await t.frames(6);
      const ui = await t.L(`(() => { const r = document.querySelector('[data-rm-row="${box}"]'); return r ? { txt: r.textContent.replace(/\\s+/g, " "), dis: r.querySelector("button").disabled } : null; })()`);
      t.check("R2 a 7 at a junction box: the row says a 7 Pro Max Ultra can — Try it greyed", rr && rr.why === "tier" && ui && ui.dis && /too old/.test(ui.txt) && /Pro Max Ultra/.test(ui.txt), JSON.stringify({ rr, ui }));
      t.check("R2 …and its begin is refused", await g(`${P}.begin(${JSON.stringify(box)})`) === "tier");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ R3 reach ════
    await step("reach", async () => {
      await model("k7max");
      await standOff(box, 59); await t.frames(2);
      const near = (await rows()).some(x => x.id === box);
      await standOff(box, 61); await t.frames(2);
      const far = (await rows()).some(x => x.id === box);
      t.check("R3 reach: 59 m → a row · 61 m → not there", near && !far, JSON.stringify({ near, far }));
      t.check("R3 …and out of reach can't be begun", await g(`${P}.begin(${JSON.stringify(box)})`) === "?");
    });

    // ════ R5 + R6 in ════
    let flagged = null;
    await step("in", async () => {
      await fresh(); await model("k7max"); await standOff(box, 12); await t.frames(4);
      await openP(t, "lapmap"); await t.frames(6);
      const b = await g(`${P}.begin(${JSON.stringify(box)})`);
      await t.frames(4);
      const card = await t.L(`!!document.querySelector("[data-rm-game] [data-rm-tap]") && !!document.querySelector("[data-rm-game] svg.pst-rm-ring")`);
      t.check("R5 📡 Try it → the game in the Map's card (the ring, the TAP button)", b === "" && card, JSON.stringify({ b, card }));
      await t.shot("remote-game-up");
      const n0 = await g(`${TD}.SV.n`);
      const pr = await win();
      await t.frames(4);
      const f = await g(`(ctx.tamper.flags().find(f => f.site === ${JSON.stringify(box)}) || null)`);
      flagged = f;
      const after = await g(`({ n: ${TD}.SV.n, chase: !!(ctx.law.chasing || ctx.foot.chasing), wrong: !!(${TD}.TM.flags.find(x => x.site === ${JSON.stringify(box)}) || {}).wrong, h: ${P}.hacks(), res: ${D}.RM.resKind, ledger: (ctx.cityhall.tax.ledger.bills || []).filter(b => b.tamper).length })`);
      t.check(`R5 in (${pr.join(" ")}): tampering's own flag on that box — DARK, from the phone`, !!f && f.id === "dark" && f.via === "phone" && f.b > f.a, JSON.stringify(f));
      t.check("R5 …1 of the 3 a day, the scrapbook count +1, the win line on the card", after.n === n0 + 1 && after.h === 1 && after.res === "win", JSON.stringify(after));
      t.check("R6 a cop right there (forced): nobody SAW her — no chase, no charge, no bill, nothing goes wrong on her", !after.chase && !f.seen && !after.wrong && after.ledger === 0, JSON.stringify(after));
      const txt = await t.L(`(document.querySelector(".pst-rm-res") || {}).textContent || ""`);
      t.check("R5 …the card says it (no pop-up)", /Lights out/.test(txt) && !(await t.L(`!!document.querySelector("#toast.show, .modal.show")`)), txt.slice(0, 80));
      await t.shot("remote-in");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ R10 that box now ════
    await step("busy box", async () => {
      const r = (await rows()).find(x => x.id === box);
      t.check(`R10 the box she just did: "already messed with" (${r && r.why}) — refused`, r && (r.why === "live" || r.why === "cool") && await g(`${P}.begin(${JSON.stringify(box)})`) === r.why, JSON.stringify(r));
    });

    // ════ R7 traced ════
    await step("traced", async () => {
      await fresh(); await model("k7max"); await standOff(cab, 12); await t.frames(4);
      await openP(t, "lapmap"); await t.frames(4);
      const L0 = (await ledger()).length, n0 = await g(`${TD}.SV.n`), c0 = await coins();
      const b = await g(`${P}.begin(${JSON.stringify(cab)})`);
      const done = await lose();
      await t.frames(4);
      const r = await g(`({ n: ${TD}.SV.n, cool: ${TD}.SV.cool[${JSON.stringify(cab)}] > window.__tc, flag: ctx.tamper.flags().some(f => f.site === ${JSON.stringify(cab)}), chase: !!(ctx.law.chasing || ctx.foot.chasing), tr: ${P}.traced(), res: ${D}.RM.resKind })`);
      const L1 = (await ledger()).slice(L0);
      t.check("R7 traced (the bar filled): Gary's line on the card", b === "" && done && r.res === "traced" && r.tr === 1, JSON.stringify(r));
      t.check("R7 …tampering's repair bill for that box on City Hall's ledger", L1.length === 1 && L1[0].kind === "cabinet" && L1[0].amount > 0, JSON.stringify(L1));
      t.check("R7 …that box on its cooldown, 1 of the 3 a day, NO flag, no chase", r.cool && r.n === n0 + 1 && !r.flag && !r.chase, JSON.stringify(r));
      t.check("R7 …and nothing taken from her pocket (the bill is a ledger line)", await coins() === c0);
      const why = (await rows()).find(x => x.id === cab);
      t.check(`R10 the traced box: "just fixed" (cooldown) — refused`, why && why.why === "cool", JSON.stringify(why));
      await t.shot("remote-traced");
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ R8 + R9 the 4th that day / a new day ════
    await step("edge", async () => {
      await fresh(); await model("k7max"); await standOff(lens, 10); await t.frames(4);
      // 2 by ✋ (tampering's own path) + 1 📡
      // (by ✋ nobody sees it and nothing goes wrong — this is about the count, not the chase)
      const hand = await g(`(() => { const F = ${TD}.TM.force; F.cop = false; F.cam = false; F.wrong = false;
        const S = ctx.tamper.sites().filter(s => s.kind === "hydrant").concat(ctx.tamper.sites().filter(s => s.kind === "box" && s.id !== ${JSON.stringify(box)})).slice(0, 2);
        const out = S.map(s => { const f = ctx.tamper.raise(s.id); return typeof f === "string" ? f : f.id; }); F.cop = true; F.cam = true; F.wrong = true; return out; })()`);
      await g(`(ctx.tamper.endAll(), true)`);
      const b = await g(`${P}.begin(${JSON.stringify(lens)})`); await win(); await t.frames(2);
      const n = await g(`${TD}.SV.n`);
      await g(`(ctx.tamper.endAll(), true)`);
      await standOff(cab, 10); await t.frames(2);
      const r = (await rows()).find(x => x.id === cab);
      t.check(`R8 2 ✋ (${hand.join(",")}) + 1 📡 = 3; the 4th is "on edge" — refused`, b === "" && n === 3 && !(await g(`!!(ctx.law.chasing || ctx.foot.chasing)`)) && r && r.why === "edge" && await g(`${P}.begin(${JSON.stringify(cab)})`) === "edge", JSON.stringify({ hand, b, n, r }));
      const ru = await g(`(() => { const R = ${TD}.R, s = R.roll({ day: "2026-12-7", n: 3, cool: { a: 9e15 }, streets: {}, calls: 0 }, "2026-12-8"); return { n: s.n, cool: s.cool.a }; })()`);
      t.check("R9 a new real day: the count starts again, the cooldowns stay", ru.n === 0 && ru.cool === 9e15, JSON.stringify(ru));
      await g(`(${TD}.TM.force.day = Date.now() + 86400000, true)`);
      const r2 = (await rows()).find(x => x.id === r.id);
      t.check("R9 …in the game: tomorrow that row is ready again", r2 && r2.why === "", JSON.stringify(r2));
      await g(`(${TD}.TM.force.day = null, true)`);
    });

    // ════ R11 Shabbos · R12 abroad · R13 Dina's mode · R14 mid-chase ════
    await step("gates", async () => {
      await fresh(); await model("k7max"); await standOff(box, 12); await t.frames(4);
      await g(`(${TD}.TM.force.holy = true, true)`);
      await openP(t, "lapmap"); await t.frames(4);
      const r11 = await g(`({ has: ${P}.has, n: ${P}.targets().length, drawn: ${D}.RM.drawn | 0 })`), card11 = await t.L(`!!document.querySelector(".pst-rm-head")`);
      t.check("R11 Shabbos: no Remote (no card, nothing drawn)", !r11.has && !r11.n && !card11 && !r11.drawn, JSON.stringify({ r11, card11 }));
      await g(`(${TD}.TM.force.holy = false, true)`);
      const n0 = await g(`${TD}.SV.n`);
      await g(`${P}.begin(${JSON.stringify(box)})`);
      await g(`(${P}.step(0.2), ${TD}.TM.force.holy = true, ${P}.step(0.2), true)`);
      const r = await g(`({ g: !!${D}.RM.g, n: ${TD}.SV.n, flag: ctx.tamper.flags().length, bills: (ctx.cityhall.tax.ledger.bills || []).length })`);
      t.check("R11 a game open at sundown ends with nothing done (no flag, no count)", !r.g && r.n === n0 && r.flag === 0, JSON.stringify(r));
      await g(`(${TD}.TM.force.holy = false, true)`);
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      // abroad
      await g(`(ctx.abroad.debug.setRegion("il"), true)`); await t.frames(4);
      const r12 = await g(`({ has: ${P}.has, n: ${P}.targets().length, b: ${P}.begin(${JSON.stringify(box)}) })`);
      t.check("R12 abroad: nothing (no Remote, no rows, refused)", !r12.has && !r12.n && r12.b === "?", JSON.stringify(r12));
      await g(`(ctx.abroad.debug.setRegion("us"), true)`); await t.frames(4);
      // Dina's mode
      const r13 = await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = { has: ${P}.has, n: ${P}.targets().length }; ctx.G.mode = m; return r; })()`);
      t.check("R13 Dina's mode: nothing at all", !r13.has && !r13.n, JSON.stringify(r13));
      // mid-chase
      await g(`(() => { window.__pstChase = Object.getOwnPropertyDescriptor(ctx.law, "chasing"); Object.defineProperty(ctx.law, "chasing", { get: () => true, configurable: true }); return true; })()`);
      const r14 = await g(`({ w: (${P}.targets().find(x => x.id === ${JSON.stringify(box)}) || {}).why, b: ${P}.begin(${JSON.stringify(box)}) })`);
      await openP(t, "lapmap"); await t.frames(4);
      const txt = await t.L(`(() => { const r = document.querySelector('[data-rm-row="${box}"]'); return r ? r.textContent.replace(/\\s+/g, " ") : ""; })()`);
      await g(`(() => { const d = window.__pstChase; if (d) Object.defineProperty(ctx.law, "chasing", d); else delete ctx.law.chasing; return true; })()`);
      t.check(`R14 mid-chase: refused, the row says why ("${txt.slice(-40)}")`, r14.w === "hunted" && r14.b === "hunted" && /LOOKING/i.test(txt), JSON.stringify(r14));
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
    });

    // ════ R17 + R18 friends (the relay note path) ════
    await step("friends", async () => {
      await fresh(); await model("k7max"); await standOff(box, 12); await t.frames(4);
      // R17: her flag goes out as tampering's room note — no name in it
      const sent = await g(`(() => { const M = ctx.mp, keep = { note: M.note, memoryOn: M.memoryOn, memKey: M.memKey }, out = []; M.memoryOn = () => true; M.memKey = (a, b) => a + ":" + b; M.note = (k, d, ttl) => out.push({ k, d }); window.__pstMp = keep; window.__pstNotes = out; return true; })()`);
      await g(`${P}.begin(${JSON.stringify(box)})`); await win(); await t.frames(2);
      const notes = await g(`(() => { const out = window.__pstNotes; Object.assign(ctx.mp, window.__pstMp); return out; })()`);
      const n = notes.find(x => x.d && x.d.s === box);
      const named = n && /lulu|name|who|by|player|uid/i.test(Object.keys(n.d).join(","));
      t.check("R17 the Remote's dark goes to friends as tampering's own room note (the site, no name)", sent && !!n && n.d.tp === 1 && !named, JSON.stringify(notes).slice(0, 200));
      await fresh();
      // R18: a friend's note on the cabinet first → hers says "already messed with"
      const r = await t.L(`import("./js/core/ctx.js").then(m => { const C = m.ctx, S = C.tamper.sites().find(s => s.id === ${JSON.stringify(cab)}), T = C.tamper.debug.TM, now = window.__tc;
        const keep = C.mp.memKey; C.mp.memKey = (a, b) => a + ":" + b;
        m.emit("mp:note", { k: "tp:" + S.id, d: { tp: 1, k: "cabinet", s: S.id, t: "midwood", x: 0, z: 0, a: now - 1000, b: now + 120000 }, mine: false });
        C.mp.memKey = keep; return T.flags.filter(f => f.site === S.id).length; })`);
      await standOff(cab, 12); await t.frames(2);
      const w = (await rows()).find(x => x.id === cab);
      t.check("R18 a friend did that box first: hers says \"already messed with\" — refused", r === 1 && w && w.why === "live" && await g(`${P}.begin(${JSON.stringify(cab)})`) === "live", JSON.stringify({ r, w }));
      await fresh();
    });

    // ════ R16 the game fits, upright + sideways ════
    await step("fit", async () => {
      await model("k7max"); await standOff(box, 12); await t.frames(4);
      for (const [vp, tag] of [[UP, "upright"], [SIDE, "sideways"]]) {
        await t.page.setViewportSize(vp); await t.frames(10);
        await fresh();
        await openP(t, "lapmap"); await t.frames(6);
        const f0 = await t.L(FIT);
        t.check(`R16 ${tag}: the rows fit (inside the screen, ≥ 40 px, nothing clipped)`, f0.open && !f0.bad.length, JSON.stringify(f0.bad && f0.bad.slice(0, 4)));
        const ink = await t.L(`(() => { const b = document.querySelector("[data-rm-try]:not(:disabled)"); if (!b) return null; const cs = getComputedStyle(b), a = cs.backgroundColor.match(/[\\d.]+/g).map(Number);
          return { color: cs.color, bg: cs.backgroundColor, solid: (a[3] == null ? 1 : a[3]) > 0.9 && cs.color !== cs.backgroundColor }; })()`);
        t.check(`R16 ${tag}: 📡 Try it is readable (a solid button, white on purple)`, ink && ink.solid, JSON.stringify(ink));
        await g(`${P}.begin(${JSON.stringify(box)})`); await t.frames(6);
        const f = await t.L(FIT);
        const geo = await t.L(`(() => { const s = document.querySelector("#screenCard .lp-scr").getBoundingClientRect(), tap = document.querySelector("[data-rm-tap]"), ring = document.querySelector(".pst-rm-ring");
          if (!tap || !ring) return null; const a = tap.getBoundingClientRect(), b = ring.getBoundingClientRect();
          return { tapH: Math.round(a.height), tapIn: a.top >= s.top - 1 && a.bottom <= s.bottom + 1 && a.left >= s.left - 1 && a.right <= s.right + 1, ringIn: b.left >= s.left - 1 && b.right <= s.right + 1 && b.width >= 60, foc: tap.classList.contains("focus") }; })()`);
        t.check(`R16 ${tag}: the game fits — TAP on screen (≥ 44 px, focused), the ring inside, nothing clipped`, f.open && !f.bad.length && geo && geo.tapIn && geo.tapH >= 44 && geo.ringIn && geo.foc, JSON.stringify({ bad: f.bad && f.bad.slice(0, 4), geo }));
        await t.shot(`remote-${tag}`);
        await g(`${P}.quit()`);
        await g(`(ctx.phone.closePhone(), true)`); await t.frames(4);
      }
      await t.page.setViewportSize(UP); await t.frames(10);
    });

    // ════ R15 a controller only ════
    await step("pad", async () => {
      await fresh(); await model("k7max"); await standOff(box, 12); await t.frames(4);
      await openP(t, "lapmap"); await t.frames(6);
      const foc = () => t.L(`(() => { const f = document.querySelector("#screenCard .focus"); return f ? (f.dataset.rmTry ? "TRY:" + f.dataset.rmTry : f.dataset.rmTap != null ? "TAP" : f.dataset.rmBack != null ? "BACK" : f.textContent.replace(/\\s+/g, " ").trim().slice(0, 20)) : ""; })()`);
      await t.frames(4);
      const first = await foc();
      t.check(`R15 opening the Map never lands on 📡 Try it (a pad's ✕ there would start a hack) — first: "${first}"`, !!first && !/^TRY:/.test(first));
      const walk = [first];
      for (let i = 0; i < 40; i++) { await t.tap(12); const f = await foc(); walk.push(f); if (f === "TRY:" + box) break; }
      t.check("R15 the D-pad goes up to 📡 Try it", walk[walk.length - 1] === "TRY:" + box, JSON.stringify(walk.slice(-6)));
      await t.tap(0); await t.frames(4);
      t.check("R15 ✕ → the game, the TAP button takes the focus", await foc() === "TAP" && await g(`!!${D}.RM.g`));
      const need = await g(`${D}.RM.g ? ${D}.RM.g.need : 0`);
      for (let i = 0; i < need; i++) { await g(`(() => { const G = ${D}.RM.g; if (G) { G.lock = 0; G.a = (G.gap + G.slice / 2) % 1; } return true; })()`); await t.tap(0); }
      await t.frames(4);
      const r = await g(`({ g: !!${D}.RM.g, res: ${D}.RM.resKind, f: ctx.tamper.flags().some(f => f.site === ${JSON.stringify(box)} && f.via === "phone") })`);
      t.check(`R15 ✕ in the green ×${need} → in (the flag), the card's "back" focused`, !r.g && r.res === "win" && r.f && await foc() === "BACK", JSON.stringify(r));
      await t.tap(0); await t.frames(4);
      t.check("R15 ✕ back → the rows again", !(await g(`${D}.RM.res`)) && await t.L(`!!document.querySelector("[data-rm-row]")`));
      let presses = 0;
      for (; presses < 3 && await g(`!!ctx.phone.isOpen`); presses++) { await t.tap(1); await t.frames(6); }
      t.check(`R15 ○ backs out of the Map and closes the phone (${presses} presses)`, !(await g(`!!ctx.phone.isOpen`)) && presses >= 1 && presses <= 2);
    });

    // ════ R19 no coins, ever ════
    await step("coins", async () => {
      const c0 = await coins();
      let ins = 0, traces = 0;
      for (let i = 0; i < 40; i++) {
        await g(`(() => { ctx.tamper.endAll(); const S = ${TD}.SV; for (const k of Object.keys(S.cool)) delete S.cool[k]; S.n = 0; ${D}.RM.res = ""; return true; })()`);
        const id = [box, cab, lens][i % 3];
        await standOff(id, 10);
        if (await g(`${P}.begin(${JSON.stringify(id)})`) !== "") continue;
        if (i % 2) { await lose(); traces++; } else { await win(); ins++; }
      }
      t.check(`R19 no coins, ever: ${ins} in + ${traces} traced and the wallet is the same, coin for coin`, ins >= 15 && traces >= 15 && await coins() === c0, JSON.stringify({ c0, now: await coins(), ins, traces }));
      t.check("R19 …from the start of the test too (a traced bill is a ledger line, never the pocket)", await coins() === coins0);
      await fresh();
    });
  },
};
