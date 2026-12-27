// 🕹️ Dovid & Bubbe's ON A TOUCH SCREEN (the owner plays on an iPhone + a car's browser): every machine played with a finger
// only — no keys, no pad — on a phone on its side (844 × 390), upright (390 × 844) and a wide touch screen (1200 × 900):
//   • at a machine the walking stick + the on-foot buttons are GONE (the whole picture is the game's — the left half too),
//     Lulu is out of the way, a ✕ STEP AWAY button is there; they come back when she steps away
//   • every game played by touch to the end (or stepped away from) → its tickets land ON THE CARD by themselves (no hidden
//     press, never lost) and the count on screen goes up where she can see it
//   • the prize wall: tap a prize → its name, price, "you have N"; 🎁 TRADE → it's hers; ✕ → out
//   • nobody gets stuck: every ✋ spot in the room, used by touch, lets her out again (✕ / a dialog's own choice)
//   • a picture of every machine on each screen shape (smoke-shots/3d-arcadetouch-*.png)
module.exports = {
  name: "arcadetouch",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=town,law,atmos,world,foot,homes,openworld,interiors,decor,clothes,pets,perks",
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("arcadetouch threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, D = `ctx.arcade.debug`, R = `__interiors.room`;
    const inArcade = `__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.def.id === "arcade"`;
    const cdp = await t.page.context().newCDPSession(t.page);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const finger = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) });
    const W = async () => t.L(`[innerWidth, innerHeight]`);
    const swipe = async (x0, y0, x1, y1, steps = 7, ms = 14) => { await finger("touchStart", [[x0, y0]]); for (let i = 1; i <= steps; i++) { await finger("touchMove", [[x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps]]); await sleep(ms); } await finger("touchEnd", []); };
    const press = async (x, y) => finger("touchStart", [[x, y]]);
    const lift = async () => finger("touchEnd", []);
    const tap = async (x, y) => { await t.page.touchscreen.tap(Math.round(x), Math.round(y)); };
    const touchMode = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const mode = () => g(`!!${R}.mode`);
    const rectOf = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.width > 2 ? [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height] : null; })()`);
    const tapEl = async sel => { const r = await rectOf(sel); if (!r) return false; await tap(r[0], r[1]); return true; };
    /** the screen point of a world point (the room's camera) */
    const scr = (x, y, z) => g(`(() => { const rt = ${R}, v = rt.lulu.obj.position.clone().set(${x}, ${y}, ${z}).project(rt.set.camera), r = document.getElementById("scene").getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; })()`);
    const tapOpt = async re => { for (let i = 0; i < 60; i++) { const r = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent) && getComputedStyle(b).visibility === "visible" && b.offsetParent); if (!b) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })()`); if (r) { await t.frames(6); await t.page.waitForTimeout(350); await tap(r[0], r[1]);          /* (a person reads it first: a finger in the first 0.3 s was hurrying the words, core/dialog.js) */ await t.frames(6); return true; } await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(4); } return false; };
    /** the play surface is the game's: nothing of the walk's (stick, jump pad, pedals, the room's ✋ / 🚪) on it; ✕ there */
    const layout = () => t.L(`(() => { const vis = s => { const e = document.querySelector(s); if (!e) return false; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden") return false; } return true; };
      const extra = [...document.querySelectorAll("#touchExtra > button")].filter(b => getComputedStyle(b).display !== "none").map(b => b.id);
      return { stick: vis("#stickZone"), foot: vis("#footPad"), extra, away: vis("#tx_arcAway") }; })()`);
    const card = () => g(`${D}.S.tickets`);
    const shown = () => t.L(`["#slot-right", "#arcBoard", "#arcEnd"].map(q => { const e = document.querySelector(q); return e ? e.textContent : ""; }).join(" ").replace(/\\s+/g, " ")`);
    /** hold-and-let-go: a finger down at (x, y), slide dx, held `f` frames, lifted */
    // (a player watches the bar and lets go on the green: the finger lifts IN the page on the very frame the bar turns green
    //  — a round trip from here lands frames late — then the real touch ends; its pointerup finds nothing held)
    await t.L(`(window.addEventListener("pointerdown", e => { window.__pid = e.pointerId; }, { capture: true }), 0)`);
    const holdThrow = async (x, y, dx) => {
      await press(x, y); await finger("touchMove", [[x + dx, y]]);
      await t.until(`(() => { if (!document.querySelector("#arcPow.on")) return true; if (!document.querySelector("#arcPow.on .f.in")) return false; window.dispatchEvent(new PointerEvent("pointerup", { pointerId: window.__pid, pointerType: "touch", bubbles: true })); return true; })()`, "let go on the green", 8000);
      await lift(); await t.frames(2);
      if (process.env.AT_DBG) console.log("THROW", await g(`JSON.stringify(${D}.V.cabs.hoops0.flying.map(f => [f.r.made, +f.r.miss.toFixed(3)]))`));
    };

    await g(`(${D}.A.force.open = true, true)`);
    await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(inArcade, "inside Dovid & Bubbe's", 60000)) return;
    await touchMode(); await t.frames(10);
    await t.shot("room-side");

    // ── 💳 the card by touch ──
    await g(`(${D}.S.credits = 0, ${D}.use("card"), true)`);
    t.check("the card machine: a tap on a choice loads it", await tapOpt(/55 credits/) && await t.until(`__lulu3d.ctx.arcade.card === 55`, "loaded", 8000));
    await g(`(${D}.S.credits = 400, true)`);

    /** one machine: walk up (✋), play by finger with `play`, → { tickets on the card before / after, layout, result } */
    /** the hoop fills the middle (the backboard ≥ a quarter of the screen's width, centred), the machines next door out */
    const hoopCheck = (v, j) => { const o = JSON.parse(j); t.check(`${v}: hoops — the backboard big + centred, under the scoreboard, the neighbours out of the picture (${j})`, o && o.w >= 0.22 && Math.abs(o.cx) < 0.2 && o.cy + o.h < 0.55 && o.cy - o.h > -0.9 && o.neighbours.length === 0); };
    const ONLY = (process.env.AT_ONLY || "").split(",").filter(Boolean), QUICK = !!process.env.AT_QUICK;
    const machine = async (id, label, play, opts = {}) => {
      const out = { id };
      if (ONLY.length && !ONLY.includes(id)) return null;
      try {
        await t.until(`!__interiors.room.mode && !__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.arcade.debug.A.busy`, "free", 30000);
        await touchMode();
        const before = await card();
        await g(`(${D}.use(${JSON.stringify(id)}), true)`);
        if (await g(`ctx.dialogOpen`)) await tapOpt(opts.choice || /Play|alone|Just me|me alone/i);
        if (!await t.until(`!!__interiors.room.mode`, `at ${label}`, 20000)) { out.err = "no mode"; return out; }
        await t.frames(25);
        out.layout = await layout();
        out.her = await g(`${R}.lulu.obj.visible`);
        await t.shot(`${id}-side`);
        // (the lens is still gliding over from the last machine after 25 frames: 0.09 off the middle, and it stops at 0)
        if (id === "hoops0") { await t.frames(45); hoopCheck("sideways", await g(`JSON.stringify(${D}.hoopFrame("hoops0"))`)); }
        await play();
        if (await mode()) { const ok = await tapEl("#tx_arcAway"); out.tappedAway = ok; }
        await t.until(`!__interiors.room.mode`, `${label}: done`, 90000);
        if (id !== "claw0") await t.until(`!!document.querySelector("#arcEnd.on")`, `${label}: the end card`, 15000);
        await t.frames(8);
        out.endClash = await g(`(() => { const rt = ${R}; return rt.bubbles ? rt.bubbles.list.filter(b => b.sp.visible && b.mat.opacity > 0.05).map(b => b.shown) : []; })()`);
        out.endLine = await t.L(`(document.querySelector("#arcEnd .l") || {}).textContent || ""`);
        if (id === "roller0" || id === "hoops0") await t.shot(`${id}-end-side`);
        await t.until(`!__lulu3d.ctx.arcade.debug.A.busy`, `${label}: paid`, 30000);
        await t.frames(10);
        out.after = await card(); out.before = before; out.loose = await g(`${D}.S.loose`);
        out.shown = await shown();
        out.back = await layout(); out.herBack = await g(`${R}.lulu.obj.visible`);
      } catch (e) { out.err = String(e).slice(0, 200); }
      return out;
    };
    const report = r => {
      if (!r) return;
      const L = r.layout || {};
      t.check(`${r.id}: at the machine the walk's stick / pad / buttons are gone, ✕ STEP AWAY is there, Lulu out of the way (${JSON.stringify(L)} her ${r.her})`, L.stick === false && L.foot === false && L.away === true && L.extra && L.extra.every(x => x === "tx_arcAway" || x === "tx_arcTrade") && r.her === false);
      if (r.id === "claw0") t.check(`claw0: played by touch to the drop — it pays a plush or nothing, never tickets (${r.before} → ${r.after})${r.err ? " " + r.err : ""}`, !r.err && r.after === r.before && r.loose === 0);
      else t.check(`${r.id}: played by touch → the tickets are ON THE CARD (${r.before} → ${r.after}, loose ${r.loose})${r.err ? " " + r.err : ""}`, r.after > r.before && r.loose === 0);
      t.check(`${r.id}: the card's tickets are on screen (${(r.shown || "").slice(0, 80)})`, new RegExp(String(r.after).replace(/\B(?=(\d{3})+(?!\d))/g, ",?")).test(r.shown || ""));
      if (r.id !== "claw0") t.check(`${r.id}: the end card is up with NO speech bubble showing behind it (the game's line goes INTO the card${r.endLine ? ": " + r.endLine : ""})`, Array.isArray(r.endClash) && r.endClash.length === 0, JSON.stringify(r.endClash));
      t.check(`${r.id}: stepped away → the stick is back, she's back`, r.back && r.back.stick === true && r.herBack === true, JSON.stringify(r.back));
    };

    const [Wd, Hd] = await W();
    const HOOPS = {};
    // 🥔 Roll-a-Latke: hold anywhere (the LEFT half too), let go — nine balls
    report(await machine("roller0", "Roll-a-Latke", async () => {
      for (let i = 0; i < 16 && await mode(); i++) { const x = i % 2 ? Wd * 0.2 : Wd * 0.55; await holdThrow(x, Hd * 0.7, 0); await t.frames(70); if (i === 1) await t.shot("roller0-play-side"); }
    }));
    // 🏀 Nothing But Nosh: hold, let go — the left half and the right
    report(await machine("hoops0", "Nothing But Nosh", async () => {
      for (let i = 0; i < 70 && await mode(); i++) { const x = i % 2 ? Wd * 0.2 : Wd * 0.6; if (i === 3) { await press(x, Hd * 0.6); await t.frames(4); await t.shot("hoops0-aim-side"); await lift(); await t.frames(20); continue; } await holdThrow(x, Hd * 0.6, 0); await t.frames(20); }
    }));
    if (!ONLY.length || ONLY.includes("hoops0")) { const b = await g(`${D}.S.best.hoops | 0`); t.check(`hoops by touch: let go on the green of the power bar → baskets (${b} points)`, b >= 10);
      t.check("the power bar's green band is honest: a release anywhere in it, aimed at the hoop, is a basket", await t.L(`import("./js/features/arcade/rules.js").then(R => { for (let p = 0.44; p <= 0.57; p += 0.005) if (!R.hoopShot({ aim: 0, p }, 0).made) return false; return !R.hoopShot({ aim: 0, p: 0.3 }, 0).made && !R.hoopShot({ aim: 0, p: 0.7 }, 0).made; })`)); }
    // 🦾 the claw: drag on the LEFT half, tap to drop
    report(await machine("claw0", "Kvetch-a-Claw", async () => {
      await swipe(Wd * 0.2, Hd * 0.5, Wd * 0.26, Hd * 0.56, 8, 30); await t.frames(10);
      await tap(Wd * 0.2, Hd * 0.5); await t.frames(30);
    }));
    // 🍞 bop: tap the holes (wherever they are on the screen — the left ones too)
    report(await machine("bop0", "Bop-a-Bobka", async () => {
      for (let i = 0; i < 400 && await mode(); i++) {
        const p = await g(`(() => { const m = ${D}.V.cabs.bop0, G = m && m.game; if (!G) return null; for (let i = 0; i < G.pattern.length; i++) { const q = G.pattern[i]; if (q.kind !== "challah" && G.t >= q.at && G.t < q.at + q.up && !G.hit.has(i)) { const h = m.hole(q.hole), w = m.cab.w(h.x, 0.9, h.z); return [w.x, w.y, w.z]; } } return null; })()`);
        if (p) { const s = await scr(p[0], p[1], p[2]); await tap(s[0], s[1]); }
        await t.frames(6);
      }
    }));
    await t.shot("after-four-side");
    // stage 2 + 3: a while of each, by finger, then ✕
    report(await machine("hockey0", "Schmear Hockey", async () => { for (let i = 0; i < 12; i++) { await swipe(Wd * (0.2 + (i % 3) * 0.3), Hd * 0.8, Wd * 0.5, Hd * 0.6, 6, 20); await t.frames(20); } }));
    report(await machine("race0", "Carpool Karts", async () => { for (let i = 0; i < 6; i++) { await press(i % 2 ? Wd * 0.15 : Wd * 0.85, Hd * 0.6); await t.frames(30); await lift(); } }));
    report(await machine("dance0", "Simcha Steps", async () => { for (let i = 0; i < 24; i++) { const k = i % 4, p = [[0.1, 0.5], [0.5, 0.9], [0.5, 0.1], [0.9, 0.5]][k]; await tap(Wd * p[0], Hd * p[1]); await t.frames(12); } }));
    report(await machine("stacker0", "Tower of Babka", async () => { for (let i = 0; i < 20 && await mode(); i++) { await tap(Wd * 0.2, Hd * 0.5); await t.frames(25); } }));
    report(await machine("squirt0", "Seltzer Squirt", async () => { await press(Wd * 0.3, Hd * 0.5); for (let i = 0; i < 12; i++) { await finger("touchMove", [[Wd * 0.3 + (i % 2) * 6, Hd * 0.5]]); await t.frames(20); } await lift(); }));
    report(await machine("pinball0", "Pinbalabusta", async () => { await swipe(Wd * 0.8, Hd * 0.9, Wd * 0.8, Hd * 0.3); for (let i = 0; i < 10; i++) { await press(i % 2 ? Wd * 0.2 : Wd * 0.8, Hd * 0.7); await t.frames(10); await lift(); await t.frames(10); } }));

    // ── 🎁 the prize wall by touch: tap a prize, TRADE, ✕ ──
    await g(`(${D}.S.tickets = Math.max(${D}.S.tickets, 1200), ${D}.use("prizes"), true)`);
    const picked = await tapOpt(/Pick a prize/);
    t.check("Dovid: a tap on Pick a prize", picked && await t.until(`!!__interiors.room.mode`, "at the wall", 15000));
    await t.frames(60);
    const lw = await layout();
    t.check(`the wall: the walk's controls gone, ✕ there (${JSON.stringify(lw)})`, lw.stick === false && lw.away === true);
    const want = await g(`(() => { const p = ${D}.V.wall.list.find(p => p.shelf !== 4 && p.t <= ${D}.S.tickets && !${D}.owned(p)); const s = ${D}.prizeSpot(p); return p ? { id: p.id, name: p.name, s: [s.x, s.y + 0.1, s.z] } : null; })()`);
    if (want) {
      const s = await scr(...want.s); await tap(s[0], s[1]); await t.frames(10);
      const said = await shown();
      t.check(`a tap on a prize points at it: its name, its price, what she has (${said.slice(0, 120)})`, said.includes(want.name) && /tickets/.test(said) && /you have/i.test(said));
      await t.until(`(v => v && v.underBoard === v.prizes)(__lulu3d.ctx.arcade.debug.viewCheck())`, "the wall settles under the board", 15000);
      { const v = await g(`JSON.stringify(${D}.viewCheck())`); t.check(`sideways: the whole wall fits BELOW the scoreboard — every prize + its tag in sight (${v})`, /"underBoard":(\d+)/.exec(v) && /"prizes":(\d+)/.exec(v) && /"underBoard":(\d+)/.exec(v)[1] === /"prizes":(\d+)/.exec(v)[1] && /"onScreen":(\d+)/.exec(v)[1] === /"prizes":(\d+)/.exec(v)[1]); }
      await t.shot("prizes-side");
      const tb = await rectOf("#tx_arcTrade");
      t.check("a 🎁 TRADE button is there", !!tb);
      const tk = await card();
      if (tb) { await tap(tb[0], tb[1]); await t.frames(10); }
      t.check(`🎁 TRADE → it's hers (${tk} → ${await card()})`, await g(`${D}.owned(${D}.V.wall.list.find(p => p.id === ${JSON.stringify(want.id)}))`) && await card() < tk);
    } else t.check("a prize she can afford on the wall", false);
    await tapEl("#tx_arcAway");
    t.check("✕ → off the wall", await t.until(`!__interiors.room.mode`, "off the wall", 10000));

    // ── upright + wide: a look at each machine (pictures) ──
    if (!QUICK && !process.env.AT_WALK) for (const [v, w, h] of [["up", 390, 844], ["wide", 1200, 900]].filter(x => !process.env.AT_VIEWS || process.env.AT_VIEWS.split(",").includes(x[0]))) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
      for (const id of ["roller0", "hoops0", "claw0", "bop0", "hockey0", "race0", "dance0", "stacker0", "squirt0", "pinball0"]) {
        await t.until(`!__interiors.room.mode && !__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.arcade.debug.A.busy`, "free", 30000);
        await touchMode();
        await g(`(${D}.use(${JSON.stringify(id)}), true)`);
        if (await g(`ctx.dialogOpen`)) await tapOpt(/Play|alone|Just me|me alone/i);
        if (!await t.until(`!!__interiors.room.mode`, `${v}: ${id}`, 20000)) continue;
        await t.frames(40);
        const L = await layout();
        t.check(`${v}: ${id} — the stick gone, ✕ there`, L.stick === false && L.away === true, JSON.stringify(L));
        if (id === "dance0" && v === "up") { const q = await t.L(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(), a = r("#tx_arcAway"), l = r("#arcArrows .l"); return [Math.round(a.top), Math.round(l.bottom), innerHeight]; })()`); t.check("up: dance0 — ✕ in the bottom corner, far from where a thumb taps \"left\" (it stood right under the arrow: she walked out of the dance)", q[0] - q[1] > 150 && q[0] > q[2] * 0.8, JSON.stringify(q)); }
        if (id === "hoops0") hoopCheck(v, await g(`JSON.stringify(${D}.hoopFrame("hoops0"))`));
        await t.shot(`${id}-${v}`);
        await tapEl("#tx_arcAway");
        t.check(`${v}: ${id} — ✕ steps away`, await t.until(`!__interiors.room.mode`, "stepped away", 20000));
      }
      await t.until(`!__interiors.room.mode && !__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.arcade.debug.A.busy`, "free", 30000);
      await g(`(${D}.use("prizes"), true)`); await tapOpt(/Pick a prize/); await t.until(`!!__interiors.room.mode`, "wall", 15000); await t.frames(60);
      { const q = await g(`JSON.stringify(${D}.viewCheck())`); t.check(`${v}: the whole wall below the scoreboard (${q})`, (o => o && o.underBoard === o.prizes && o.onScreen === o.prizes)(JSON.parse(q))); }
      await t.shot(`prizes-${v}`); await tapEl("#tx_arcAway"); await t.until(`!__interiors.room.mode`, "off", 10000);
    }
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10);

    // ── nobody gets stuck: every ✋ spot, by touch ──
    if (QUICK && !process.env.AT_WALK) return;
    const hots = await g(`${R}.hots.filter(h => h.on !== false && !/door|exit|leave/i.test(h.id)).map(h => h.id)`);
    console.log("HOTS", JSON.stringify(hots));
    const stuck = [];
    for (const id of hots) {
      if (!await t.until(`!__interiors.room.mode && !__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.arcade.debug.A.busy`, "free", 30000)) console.log("BUSY before", id, await g(`JSON.stringify({ mode: !!${R}.mode, dlg: ctx.dialogOpen, busy: ${D}.A.busy, streams: ${D}.V.tickets.streams.map(s => [s.phase, s.n, s.out, s.t]), match: !!${D}.A.match })`));
      await touchMode();
      await g(`(${D}.use(${JSON.stringify(id)}), true)`);
      for (let i = 0; i < 60 && !await g(`!!${R}.mode || ctx.dialogOpen`); i++) await t.frames(5);     // (she walks up first)
      await t.frames(20);
      for (let i = 0; i < 30; i++) {
        if (await g(`ctx.dialogOpen`)) {
          const r = await t.L(`(() => { const o = [...document.querySelectorAll("#dialog .opt")]; const b = o.find(b => /not now|bye|that's all|nothing|no thanks|never ?mind|step away|cancel|leave/i.test(b.textContent)) || o[o.length - 1]; if (!b) return null; const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })()`);
          if (r) await tap(r[0], r[1]); else { const d = await rectOf("#dialog"); if (d) await tap(d[0], d[1]); }
        } else if (await mode()) await tapEl("#tx_arcAway");
        else break;
        await t.frames(8);
      }
      const free = await t.until(`!__interiors.room.mode && !__lulu3d.ctx.dialogOpen`, `out of ${id}`, 30000);
      if (!free) { const why = await g(`JSON.stringify({ mode: !!${R}.mode, dlg: ctx.dialogOpen, busy: ${D}.A.busy, txt: (document.querySelector("#dialog") || {}).textContent, opts: [...document.querySelectorAll("#dialog .opt")].map(b => b.textContent + ":" + getComputedStyle(b).visibility) })`); stuck.push(id + ":" + why); console.log("STUCK", id, why); }
    }
    t.check(`every ✋ spot in the room lets her out again by touch (${hots.length} spots${stuck.length ? "; stuck: " + stuck.join(", ") : ""})`, hots.length >= 12 && !stuck.length);
  },
};
