// 🫳 FIGHTING BACK AGAINST THIEVES (ci/thieves, roadmap 80 — the owner plays on a PHONE: "a pickpocketer could come out of
// nowhere and just take their coins, and then they have to chase them down"). Played with a FINGER first (real touch taps
// on the buttons, a phone on its side 844 × 390 and upright 390 × 844), then keys and the fake controller:
//   • the TELL: he tails her first (👀, a warning / Lulu notices) — never out of nowhere
//   • the WINDOW at arm's length (TUNE.pickpocket.window ≥ 2 s): the reaction row is there, big (≥ 64 px), on screen,
//     clear of the stick / the on-foot buttons / the top band, in both shapes
//   • 🤸 ROLL AWAY (touch) → a real roll, he grabs air, no coins lost · 👜 HOLD BAG (touch) → he bounces off · ✋ (keys E)
//     and □ (pad) do the same · 🍳 the pan in her hand → BONK (houseitems' own animation), stopped
//   • missed → the theft; the row stays: 📞 SHOMRIM by touch → they come after a moment, catch him, and Moishe walks EVERY
//     coin back (exactly what he took — no new coins) · 📣 STOP THIEF → a neighbour's foot → every coin back; nobody
//     near → only the pigeons
//   • slice 2 (props): the chicken (🐔 SQUEAK) and the lampshade (💡 BE A LAMP) in the window; a pan SEEN in her hand → he
//     picks someone else ("Not her. She's got a frying pan.")
//   • slice 3 (keeping them off her): a zipped bag (clothes' `guard` piece) — he fumbles and gives up; the street REMEMBERS
//     (stopped a few → the scheduler mostly skips her and a passer says why; a fat pocket tempts them); the foot gap ≥ 5 min
//   • slice 4 (the moped snatcher on foot): the same row while he creeps up (👜 HOLD BAG by touch → he wobbles off), and
//     after a grab 📞 SHOMRIM by touch → they stop him at a light: every coin back, no chase, no bonus
//   • pictures: smoke-shots/3d-thieves-*.png (the tell, the row on its side + upright, the pan bonk, Moishe bringing it back)
module.exports = {
  name: "thieves",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=moves,foot,law,underworld,houseitems,atmos,clothes,heist",
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  async run(t) {
    try { await this.body(t); } catch (e) { t.check("thieves threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, U = "ctx.underworld.debug";
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const E = k => g(`(${U}.E || {})${k}`);
    const logs = ev => g(`${U}.log.filter(e => e.ev === "${ev}")`);
    const touchMode = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const rect = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.closest(".hidden")) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.right, r.bottom] : null; })()`);
    const tapBtn = async id => { const r = await rect(`#uwReact button[data-uw="${id}"]`); if (!r) return false; await t.page.touchscreen.tap(Math.round((r[0] + r[2]) / 2), Math.round((r[1] + r[3]) / 2)); await t.frames(3); return true; };
    const row = () => t.L(`(() => { const d = document.querySelector("#uwReact"); return d && !d.classList.contains("hidden") ? [...d.querySelectorAll("button")].map(b => b.dataset.uw) : []; })()`);
    const still = () => g(`(() => { const F = ctx.foot.debug.F; F.vel.set(0, 0, 0); return true; })()`);
    const spawnAt = async (dist, label) => {
      await g(`(${U}.UW.enc = null, ctx.underworld.spawn("pickpocket"))`);
      if (!await t.until(`!!__lulu3d.ctx.underworld.debug.E && !!__lulu3d.ctx.underworld.debug.E.p`, label + ": a pickpocket", 20000)) return false;
      await g(`(() => { const E = ${U}.E, F = ctx.foot.pos; E.x = F.x + ${dist}; E.z = F.z + 0.3; return true; })()`);
      await still();
      return true;
    };
    const gone = () => t.until(`!__lulu3d.ctx.underworld.debug.E`, "he walks off", 30000);
    const reach = label => t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "reach"`, label + ": he reaches for her bag (the window opens)", 20000);
    // the row's layout: every button big + on screen, clear of the stick / on-foot buttons / top band
    const layout = async label => {
      const L = await t.L(`(() => {
        const vis = e => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; for (let n = e; n; n = n.parentElement) if (n.classList && n.classList.contains("hidden")) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
        const btns = [...document.querySelectorAll("#uwReact button")].filter(vis).map(R);
        const others = [...document.querySelectorAll("#stickBase, #touch .tbtn, #touchExtra > button, #hud .hud-tl .pill, #pauseBtn, #phoneBtn")].filter(vis).map(e => [e.id || e.className, R(e)]);
        const hit = (a, b) => a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1;
        const over = [];
        for (const b of btns) for (const [n, o] of others) if (hit(b, o)) over.push(n);
        return { n: btns.length, minH: Math.min(...btns.map(b => b[3] - b[1])), minW: Math.min(...btns.map(b => b[2] - b[0])),
          inside: btns.every(b => b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight), over, w: innerWidth, h: innerHeight };
      })()`);
      t.check(`${label}: the reaction row is big (≥ 64 px), on screen, clear of the stick / buttons / top band`, L.n >= 3 && L.minH >= 64 && L.minW >= 64 && L.inside && !L.over.length, JSON.stringify(L));
    };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 90000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${U}.UW.nextT = 1e9, true)`);
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return;
    await g(`(ctx.foot.debug.F.t = 99, true)`);
    await touchMode(); await t.frames(4);
    const W = await g(`ctx.underworld.TUNE.pickpocket.window`);
    t.check(`the reaction window is long enough for a thumb (${Math.round(W * 1000)} ms ≥ 2000)`, W >= 2);
    // (the taps below are a round trip from here: give them a long window; the default is measured on the missed one)
    await g(`(ctx.underworld.TUNE.pickpocket.window = 30, true)`);

    // ── 👀 the tell, then 🤸 ROLL AWAY by touch (on its side) ──
    const w0 = await coins();
    if (!await spawnAt(9, "roll")) return;
    await t.until(`${U.replace("ctx", "__lulu3d.ctx")}.log.some(e => e.ev === "tell")`, "the tell: he's seen tailing her before he's close (👀 / a warning / she notices)", 15000);
    await t.frames(40);
    await t.shot("tell");
    if (!await reach("roll")) return;
    await t.frames(4);
    t.check("the row offers ROLL AWAY · HOLD BAG · SHOMRIM", JSON.stringify(await row()) === JSON.stringify(["roll", "bag", "call"]), JSON.stringify(await row()));
    await layout("on its side");
    await t.shot("reach-side");
    t.check("the roll button says DODGE while he reaches", await g(`ctx.roll.use === "dodgeThief"`), await g(`ctx.roll.use`));
    const d0 = await g(`(() => { const E = ${U}.E, F = ctx.foot.pos; return Math.hypot(E.x - F.x, E.z - F.z); })()`);
    await tapBtn("roll");
    await t.frames(2);
    const mv = await g(`ctx.moves.footInfo()`);
    t.check("🤸 ROLL AWAY (a finger on the button): she really rolls", mv.on && mv.kind === "roll", JSON.stringify(mv));
    t.check("…he grabs air: stopped, nothing taken", (await E(".how")) === "roll" && (await coins()) === w0, `${await E(".how")} ${w0} → ${await coins()}`);
    await t.frames(16);
    const d1 = await g(`(() => { const E = ${U}.E, F = ctx.foot.pos; return E ? Math.hypot(E.x - F.x, E.z - F.z) : 99; })()`);
    t.check("…and she rolled AWAY from his hand", d1 > d0 + 0.4, `${d0.toFixed(2)} → ${d1.toFixed(2)}`);
    t.check("…the row is gone with the moment", (await row()).length === 0);
    await t.shot("rolled");
    await gone();

    // ── upright: 👜 HOLD BAG by touch ──
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); await touchMode();
    if (!await spawnAt(2, "bag")) return;
    if (!await reach("bag")) return;
    await t.frames(4);
    await layout("upright");
    await t.shot("reach-upright");
    await tapBtn("bag");
    t.check("👜 HOLD BAG (a finger): he bounces off, nothing taken", (await E(".how")) === "bag" && (await coins()) === w0, `${await E(".how")} · ${await coins()}`);
    t.check("…she hugs the bag (an animation on her)", await g(`ctx.foot.debug.F.lulu.acting === "hug"`), await g(`ctx.foot.debug.F.lulu.acting`));
    await gone();

    // ── keys: E (✋) holds the bag · pad: □ rolls ──
    await t.page.setViewportSize({ width: 1280, height: 720 }); await t.frames(6);
    await t.L(`(window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", code: "ShiftLeft" })), 0)`);
    if (!await spawnAt(2, "keys")) return;
    if (!await reach("keys")) return;
    await t.key("e");
    await t.frames(3);
    t.check("⌨️ E (✋ HOLD YOUR BAG) stops him", (await E(".how")) === "bag", String(await E(".how")));
    await gone();
    if (!await spawnAt(2, "pad")) return;
    if (!await reach("pad")) return;
    await t.tap(2);
    await t.frames(3);
    t.check("🎮 □ (the roll button) rolls away from him", (await E(".how")) === "roll", String(await E(".how")));
    await gone();

    // ── 🍳 the pan in her hand: BONK (touch, on its side) ──
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6); await touchMode();
    await g(`(ctx.houseitems.add("pan", null, false), true)`);
    await t.until(`__lulu3d.ctx.houseitems.hand === "pan"`, "the pan in her hand", 5000);
    if (!await spawnAt(2, "pan")) return;
    if (!await reach("pan")) return;
    await t.frames(3);
    t.check("the row offers the pan (🍳 BONK)", (await row()).includes("prop") && /BONK/.test(await t.L(`document.querySelector('#uwReact button[data-uw="prop"]').textContent`)));
    await tapBtn("prop");
    t.check("🍳 BONK (a finger): he sees stars, stopped, nothing taken", (await E(".how")) === "bonk" && (await coins()) === w0, String(await E(".how")));
    await t.frames(10);
    await t.shot("pan-bonk");
    await gone();
    await g(`ctx.houseitems.debug.clear()`);

    // ── ⏱ missed (the real window) → the theft; 📞 SHOMRIM by touch → every coin back (upright) ──
    await g(`(ctx.underworld.TUNE.pickpocket.window = ${W}, true)`);
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10); await touchMode();
    if (!await spawnAt(2, "missed")) return;
    if (!await reach("missed")) return;
    const g0 = await g(`ctx.time`);
    if (!await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "run"`, "missed the window → the bump-and-lift", 20000)) return;
    const win = (await logs("pick")).length ? (await g(`ctx.time`)) - g0 : 0;
    t.check(`…only after the whole window (${Math.round(W * 1000)} ms of game time)`, win >= W - 0.1, win.toFixed(2));
    const stolen = await E(".stolen"), w1 = await coins();
    t.check("he took a capped amount", stolen > 0 && stolen <= 30 && w1 === w0 - stolen, `${stolen}: ${w0} → ${w1}`);
    await t.frames(6);
    t.check("the row stays after the theft: 📞 SHOMRIM · 📣 STOP THIEF", JSON.stringify(await row()) === JSON.stringify(["call", "shout"]), JSON.stringify(await row()));
    await t.shot("ran-upright");
    await tapBtn("call");
    t.check("📞 one tap calls the Shomrim (they say it takes a moment)", (await logs("shomrim")).some(s => s.phase === "called"));
    await t.until(`!!(__lulu3d.ctx.underworld.debug.E || {}).shomer && !!__lulu3d.ctx.underworld.debug.E.shomer.p`, "Moishe comes jogging", 30000);
    await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "held"`, "Moishe catches him", 40000);
    await t.until(`(() => { const E = __lulu3d.ctx.underworld.debug.E; if (!E || !E.shomer || !E.shomer.p) return true; const o = E.shomer.p.obj.position, F = __lulu3d.ctx.foot.pos; return Math.hypot(o.x - F.x, o.z - F.z) < 4; })()`, "…and walks back to her", 40000);
    await t.until(`__lulu3d.ctx.underworld.debug.log.some(e => e.ev === "shomrim" && e.phase === "returned")`, "Moishe hands the coins over", 20000);
    await t.frames(6);
    await t.shot("shomrim-back");
    t.check("🔦 EVERY coin back, no more (no new coins)", (await coins()) === w0, `${w1} → ${await coins()} (was ${w0})`);
    await gone();

    // ── 📣 STOP THIEF: a neighbour's foot (a grown-up near him) · nobody near → only the pigeons ──
    if (!await spawnAt(2, "shout")) return;
    await g(`(ctx.underworld.TUNE.pickpocket.window = 0.2, true)`);
    if (!await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "run"`, "another theft", 20000)) return;
    const w2 = await coins();
    await g(`(${U}.force.ped = { face() {}, say(t) { window.__said = t; }, x: 0, z: 0 }, true)`);
    await t.frames(4);
    const tapped = await tapBtn("shout");
    if (!tapped || process.env.TH_DBG) console.log("SHOUT", tapped, JSON.stringify(await row()), JSON.stringify(await rect('#uwReact button[data-uw="shout"]')), JSON.stringify(await logs("shout")), await E(".phase"));
    await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "tackled"`, "📣 a neighbour sticks a foot out", 8000);
    t.check("📣 STOP THIEF → tripped by a neighbour, every coin back (no more)", (await coins()) === w0 && (await coins()) > w2, `${w2} → ${await coins()}`);
    await gone();
    if (!await spawnAt(2, "nobody")) return;
    if (!await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).phase === "run"`, "a theft with nobody about", 20000)) return;
    await g(`(${U}.force.ped = null, true)`);
    await t.frames(4);
    await tapBtn("shout");
    await t.frames(4);
    t.check("📣 nobody near him → nobody trips him (the row keeps 📞)", (await E(".phase")) === "run" && JSON.stringify(await row()) === JSON.stringify(["call"]), `${await E(".phase")} ${JSON.stringify(await row())}`);
    t.check("…and the neighbour SAID something", typeof (await t.L("window.__said")) === "string");
    await g(`(delete ${U}.force.ped, true)`);
    await g(`(() => { const E = ${U}.E; if (E) ${U}.tackle(E, "lulu"); return true; })()`);
    await gone();

    // ── slice 2: 🐔 the chicken + 💡 the lampshade in the window; a pan SEEN → he picks someone else ──
    await g(`(ctx.underworld.TUNE.pickpocket.window = 30, true)`);
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6); await touchMode();
    const w3 = await coins();
    for (const [id, how, word] of [["chicken", "squeak", "SQUEAK"], ["lampshade", "lamp", "LAMP"]]) {
      await g(`(() => { ctx.houseitems.debug.clear(); ctx.houseitems.add("${id}", null, false); return true; })()`);
      await t.until(`__lulu3d.ctx.houseitems.hand === "${id}"`, `the ${id} in her hand`, 5000);
      if (!await spawnAt(2, id)) return;
      if (!await reach(id)) return;
      await t.frames(3);
      const lbl = await t.L(`(document.querySelector('#uwReact button[data-uw="prop"]') || {}).textContent || ""`);
      t.check(`the row offers the ${id} (${word})`, new RegExp(word).test(lbl), lbl);
      await tapBtn("prop");
      await t.frames(4);
      t.check(`${id}: ${word} (a finger) stops him, nothing taken`, (await E(".how")) === how && (await coins()) === w3, String(await E(".how")));
      if (id === "lampshade") { t.check("…she's wearing it (a lamp)", await g(`ctx.houseitems.worn === "lampshade"`)); await t.shot("lamp"); }
      await gone();
    }
    await g(`(() => { ctx.houseitems.debug.clear(); ctx.houseitems.add("pan", null, false); return true; })()`);
    await g(`(${U}.force.deter = true, true)`);
    if (!await spawnAt(10, "deter")) return;
    await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).how === "deter"`, "a pan SEEN in her hand → he picks someone else", 20000);
    t.check("…before he ever reached (nothing taken)", (await coins()) === w3);
    await gone();
    await g(`(delete ${U}.force.deter, ctx.houseitems.debug.clear(), true)`);

    // ── slice 3: 👝 a zipped bag — he fumbles and gives up ──
    await g(`(ctx.underworld.TUNE.pickpocket.window = 0.3, true)`);
    const worn = await g(`(() => { ctx.clothes.give("mw_zipbag"); const o = Object.assign({}, ctx.clothes.current(), { acc: "mw_zipbag" }); ctx.clothes.wear(o); return ctx.clothes.current().acc; })()`);
    t.check("the clothes shop sells a zipped bag + a money belt (a `guard` piece in each town)", worn === "mw_zipbag" && await g(`ctx.clothes.pieces.filter(p => p.guard).map(p => p.shop).sort().join() === "lakewood,midwood"`), worn);
    if (!await spawnAt(2, "zip")) return;
    await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).how === "zip"`, "👝 zipped: he reaches, fumbles three zippers and gives up", 20000);
    t.check("…nothing taken", (await coins()) === w3);
    await gone();
    { const c = await coins(); if (c !== w3) await t.L(`import("./js/core/save.js").then(m => m.wallet.add(${w3 - c}))`); }
    await g(`(() => { const o = Object.assign({}, ctx.clothes.current()); delete o.acc; ctx.clothes.wear(o); return true; })()`);

    // ── 🧠 the street remembers: stopped a few → mostly left alone, a passer says so; a fat pocket tempts them ──
    const sp = await g(`ctx.underworld.SPAWN`);
    t.check(`on foot one comes every ${sp.footGap.join("–")} s at most often (was the shared 150–260 s)`, sp.footGap[0] >= 300);
    const m0 = await g(`(${U}.SAVE.name = 0, ${U}.waryMult())`);
    const m3 = await g(`(${U}.SAVE.name = 3.2, ${U}.SAVE.nameAt = Date.now(), ${U}.SAVE.nameHow = "bonk", ${U}.SAVE.toldWord = false, ${U}.waryMult())`);
    t.check(`after ~3 stops the chance drops to ×${m3.toFixed(2)} (from ×${m0.toFixed(2)} — her ~600-coin pocket already tempts them a little)`, m0 >= 1 && m3 < 0.2);
    const half = await g(`(() => { const S = ${U}.SAVE, a = S.nameAt; S.nameAt = Date.now() - ctx.underworld.SPAWN.wary.half * 60000; const n = ${U}.streetName(); S.nameAt = a; return n; })()`);
    t.check("…and it fades: half after " + sp.wary.half + " real minutes", Math.abs(half - 1.6) < 0.05, String(half));
    const pocket = await g(`(() => { const W = ctx.underworld.SPAWN.wary, f = W.flash; W.flash = 100; const r = ${U}.waryMult(); W.flash = f; return r; })()`);
    t.check(`a fat pocket (1200) tempts them back (× ${pocket.toFixed(2)})`, pocket > m3 * 2);
    await g(`(${U}.UW.runT = 999, ${U}.UW.nextT = 0, ${U}.UW.enc = null, ${U}.force.wary = true, window.__roll = ctx.underworld.SPAWN.roll, ctx.underworld.SPAWN.roll = 1, true)`);
    await t.until(`${U.replace("ctx", "__lulu3d.ctx")}.log.some(e => e.ev === "wary")`, "the scheduler skips her (the word's out)", 30000);
    await t.until(`(__lulu3d.ctx.underworld.debug.E || {}).how === "wary"`, "…and a passer says why", 30000);
    await t.frames(12);
    await t.shot("wary");
    t.check("…once (toldWord), nothing taken", await g(`${U}.SAVE.toldWord === true`) && (await coins()) === w3);
    // ── slice 4: 🛵 the moped snatcher on foot ──
    const HD = "ctx.heist.debug";
    const c4 = await coins();
    await t.L(`import("./js/models.js").then(m => m.ensureModels(["heistMoped", "heistRobber", "heistProps"]))`);
    await g(`${HD}.snatch("foot")`);
    if (await t.until(`__lulu3d.ctx.heist.snatcher && __lulu3d.ctx.heist.snatcher.phase === "warn"`, "🛵 a moped creeps up while she walks", 20000)) {
      await t.frames(2);
      t.check("…the reaction row is there (ROLL AWAY · HOLD BAG)", JSON.stringify(await row()) === JSON.stringify(["roll", "bag"]), JSON.stringify(await row()));
      await t.shot("snatch-warn");
      await tapBtn("bag");
      await t.frames(3);
      t.check("👜 HOLD BAG (a finger) → he wobbles off, nothing taken", (await coins()) === c4 && !(await g(`ctx.heist.snatcher && ctx.heist.snatcher.phase === "flee"`)));
    }
    await t.until(`!__lulu3d.ctx.heist.snatcher`, "the moped's gone", 20000);
    await g(`(ctx.heist.debug.TUNE ? (ctx.heist.debug.TUNE.snatch.warnFoot = 0.2) : 0, ${HD}.snatch("foot"))`);
    if (await t.until(`__lulu3d.ctx.heist.snatcher && __lulu3d.ctx.heist.snatcher.phase === "flee"`, "🛵 another one grabs and flees", 20000)) {
      const c5 = await coins();
      await t.frames(3);
      t.check("…the row offers 📞 SHOMRIM", JSON.stringify(await row()) === JSON.stringify(["call"]), JSON.stringify(await row()));
      await tapBtn("call");
      await t.until(`!__lulu3d.ctx.heist.snatcher || __lulu3d.ctx.heist.snatcher.phase === "out"`, "the Shomrim stop him at a light (no chase)", 40000);
      t.check("🔦 every coin back from the Shomrim, no bonus", (await coins()) === c4 && c5 < c4, `${c5} → ${await coins()} (was ${c4})`);
    }
    await g(`(ctx.heist.debug.TUNE ? (ctx.heist.debug.TUNE.snatch.warnFoot = 2.4) : 0, true)`);
    await g(`(${U}.SAVE.name = 0, ${U}.UW.nextT = 1e9, delete ${U}.force.wary, ctx.underworld.SPAWN.roll = window.__roll, ctx.underworld.TUNE.pickpocket.window = ${W}, true)`);
  },
};
