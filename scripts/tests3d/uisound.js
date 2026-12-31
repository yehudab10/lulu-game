// 🔔 THE INTERFACE'S SOUNDS (core/uisfx.js, ci/uisound):
//   • every named UI sound can be asked for before the first gesture (silent — no AudioContext is made by asking) and
//     after it (it sounds), and never throws
//   • the limiter holds: 100 calls in one frame → at most 6 voices
//   • the wiring fires: pause menu open / move / pick / close, a choice moved + picked, the phone opened + closed,
//     coins gained (a chime; ≥ 100 → a cha-ching), coins spent, can't afford (counted by name: no audio is analysed)
//   • Sound off = no voices at all; the master limiter is in the chain
//   • every sound rendered offline stays ≤ −6 dBFS, starts + ends at 0, no DC (the same check as scripts/uisfx-table.js)
const U = `import("./js/core/uisfx.js")`, AU = `import("./js/audio.js")`;
module.exports = {
  name: "uisound",
  query: "",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const stats = () => t.L(`${U}.then(m => JSON.parse(JSON.stringify(m.uiStats)))`);
    const count = async n => ((await stats()).byName[n] || 0);

    // ── before the first gesture ──
    const before = await t.L(`Promise.all([${U}, ${AU}]).then(([m, a]) => { const started = a.audio.started; let threw = null, played = 0;
      for (const n of m.UI_SOUNDS) { try { if (m.ui(n)) played++; } catch (e) { threw = String(e); } } return { started, threw, played, n: m.UI_SOUNDS.length }; })`);
    t.check("a named set of ≥ 20 UI sounds", before.n >= 20, JSON.stringify(before));
    t.check("before the first gesture: asking for every sound never throws", !before.threw, before.threw);
    if (!before.started) {
      t.check("…and plays nothing", before.played === 0, JSON.stringify(before));
      t.check("…and made no AudioContext", !(await t.L(`${AU}.then(a => a.audio.started)`)));
    }

    // ── the first gesture ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");
    await t.L(`${AU}.then(a => (a.unlockAudio(), a.setMuted(false), true))`);
    await t.frames(10);
    const ready = await t.L(`${AU}.then(a => a.audio.ready)`);
    if (!ready) { t.check("(this browser won't run audio: the rest needs it)", true); return; }
    t.check("the master limiter is in the chain", await t.L(`${AU}.then(a => a.limiterOn())`));
    const after = await t.L(`${U}.then(m => { m.uiReset(); let threw = null; const ok = [];
      for (const n of m.UI_SOUNDS) { m.uiReset(); try { if (m.ui(n, { k: 0.5 })) ok.push(n); } catch (e) { threw = String(e); } } m.uiReset(); return { threw, ok, all: m.UI_SOUNDS }; })`);
    t.check("after the gesture: no sound throws", !after.threw, after.threw);
    t.check("…and every one of them sounds", after.ok.length === after.all.length, after.all.filter(n => !after.ok.includes(n)).join(","));

    // ── the limiter ──
    const burst = await t.L(`${U}.then(m => { m.uiReset(); const p0 = m.uiStats.played;
      for (let i = 0; i < 100; i++) m.ui("move"); const moves = m.uiStats.played - p0;
      for (let i = 0; i < 100; i++) m.ui(m.UI_SOUNDS[i % m.UI_SOUNDS.length]);
      return { moves, voices: m.uiVoices(), played: m.uiStats.played - p0 }; })`);
    t.check("100 menu moves in one frame → one sound", burst.moves === 1, JSON.stringify(burst));
    t.check("100 mixed calls in one frame → ≤ 6 voices", burst.voices <= 6 && burst.played <= 6, JSON.stringify(burst));
    await t.L(`${U}.then(m => (m.uiReset(), true))`);

    // ── wiring: the pause menu ──
    let c0 = await stats();
    await t.L(`import("./js/core/screens.js").then(s => (s.pause(), true))`);
    await t.frames(4);
    t.check("pause → the 'open' sound", (await count("open")) > (c0.byName.open || 0));
    c0 = await stats();
    await t.key("ArrowDown"); await t.frames(3);
    t.check("a menu move → 'move'", (await count("move")) > (c0.byName.move || 0));
    await t.key("ArrowUp"); await t.frames(3);
    c0 = await stats();
    await t.key("Enter"); await t.frames(4);                 // (▶ Resume)
    t.check("a menu pick → 'pick'", (await count("pick")) > (c0.byName.pick || 0));
    t.check("resume → 'close'", (await count("close")) > (c0.byName.close || 0));

    // ── wiring: a choice ──
    await t.L(`import("./js/core/dialog.js").then(d => { window.__uiq = undefined; d.choose("Ima", "Tea or coffee?", ["Tea", "Coffee"]).then(i => { window.__uiq = i; }); return true; })`);
    await t.frames(4);
    await t.L(`(() => { const b = document.querySelector("#dialog"); b && b.click(); return true; })()`);     // (finish the typing)
    await t.frames(4);
    c0 = await stats();
    await t.key("ArrowDown"); await t.frames(3);
    t.check("a choice moved → 'move'", (await count("move")) > (c0.byName.move || 0));
    await t.key("Enter"); await t.frames(4);
    t.check("a choice picked → 'pick'", (await count("pick")) > (c0.byName.pick || 0) && (await t.L(`window.__uiq`)) === 1, String(await t.L(`window.__uiq`)));

    // ── wiring: the phone ──
    c0 = await stats();
    const opened = await t.L(`import("./js/features/phone/ui.js").then(p => p.openPhone())`);
    await t.frames(3);
    if (opened) {
      t.check("the phone opens → 'open'", (await count("open")) > (c0.byName.open || 0));
      await t.L(`import("./js/features/phone/ui.js").then(p => p.closePhone())`);
      await t.frames(3);
      t.check("…and closes → 'close'", (await count("close")) > (c0.byName.close || 0));
    } else t.check("(the phone wouldn't open here)", true);

    // ── wiring: coins (the real wallet → the HUD's count) ──
    await t.L(`${U}.then(m => (m.uiReset(), true))`);
    const wal = n => t.L(`import("./js/core/save.js").then(s => (${n > 0 ? `s.wallet.add(${n})` : `s.wallet.spend(${-n})`}, true))`);
    c0 = await stats(); await wal(40); await t.frames(30);
    t.check("+40 coins → a chime", (await count("coin")) > (c0.byName.coin || 0));
    t.check("…counting up in ticks", (await count("tick")) > (c0.byName.tick || 0));
    c0 = await stats(); await wal(250); await t.frames(30);
    t.check("+250 coins → a cha-ching", (await count("chaching")) > (c0.byName.chaching || 0));
    c0 = await stats(); await wal(-30); await t.frames(10);
    t.check("−30 coins → 'spend'", (await count("spend")) > (c0.byName.spend || 0));
    c0 = await stats();
    await t.L(`import("./js/features/garage/buy.js").then(b => b.buyExtra("item", "uisound-test", 1e9))`).catch(() => null);
    await t.frames(2);
    t.check("can't afford → 'nope'", (await count("nope")) > (c0.byName.nope || 0));

    // ── Sound off ──
    const mute = await t.L(`Promise.all([${U}, ${AU}]).then(([m, a]) => { a.setMuted(true); m.uiReset(); const p0 = m.uiStats.played;
      const r = m.UI_SOUNDS.map(n => m.ui(n)); const out = { any: r.some(Boolean), voices: m.uiVoices(), played: m.uiStats.played - p0 }; a.setMuted(false); return out; })`);
    t.check("Sound off: no voices created", !mute.any && mute.voices === 0 && mute.played === 0, JSON.stringify(mute));

    // ── round 2: the engine starts when she sits down, the casino keeps the wallet quiet, a text field ticks ──
    const CX = `import("./js/core/ctx.js")`;
    const st0 = await t.L(`${U}.then(m => ({ ...m.S2 }))`);
    await t.L(`${CX}.then(c => (c.emit("foot:seated", { door: true, hurry: false }), true))`);
    const st1 = await t.L(`${U}.then(m => ({ ...m.S2 }))`);
    t.check("sitting down in her car starts the engine (or a Tushla powers on)", st1.starts + st1.evStarts > st0.starts + st0.evStarts, JSON.stringify(st1));
    const casino = await t.L(`Promise.all([${U}, ${CX}]).then(([m, c]) => { const was = c.ctx.casino; m.uiReset();
      c.ctx.casino = { inside: true }; const r = ["coin", "chaching", "spend", "tick"].map(n => m.ui(n)); const pick = m.ui("pick");
      c.ctx.casino = was; m.uiReset(); return { wallet: r.some(Boolean), pick }; })`);
    t.check("in the casino the wallet's sounds stay quiet (its own win sounds speak)", !casino.wallet && casino.pick, JSON.stringify(casino));
    const typed = await t.L(`${U}.then(m => { m.uiReset(); const i = document.createElement("input"); document.body.appendChild(i);
      const n0 = m.uiStats.byName.type || 0; i.value = "a"; i.dispatchEvent(new Event("input", { bubbles: true })); i.remove(); return (m.uiStats.byName.type || 0) - n0; })`);
    t.check("typing in a text field → a key tick", typed === 1, String(typed));

    // ── the silent paths: Sound off (⚙️), an ad holding the sound, a suspended / interrupted context (iOS) ──
    const silent = await t.L(`Promise.all([${U}, ${AU}]).then(async ([m, a]) => { const out = {};
      const tryAll = () => { m.uiReset(); const p0 = m.uiStats.played; const any = m.UI_SOUNDS.some(n => m.ui(n)); return { any, played: m.uiStats.played - p0, voices: m.uiVoices() }; };
      a.setMuted(true); out.off = tryAll(); a.setMuted(false);
      a.holdAll(true); out.held = tryAll(); a.holdAll(false);
      return out; })`);
    // (the sound's own thread wakes up in 2–5 ms of REAL time; the page's timers run on the test's fast clock: so we look from out here)
    const nap = ms => new Promise(r => setTimeout(r, ms));
    const back = async () => { for (let i = 0; i < 40; i++) { if (await t.L(`${U}.then(m => (m.uiReset(), m.ui("pick")))`)) return true; await nap(50); } return false; };
    const acState = () => t.L(`${AU}.then(a => a.sharedAudio().state)`);
    silent.back = await back();
    t.check("⚙️ Sound off: nothing sounds", !silent.off.any && silent.off.voices === 0, JSON.stringify(silent.off));
    t.check("an ad holding the sound (the iOS app's interrupted path): nothing sounds", !silent.held.any && silent.held.voices === 0, JSON.stringify(silent.held));
    t.check("…and sound comes back after", silent.back === true, JSON.stringify(silent));
    // an iPad says "running" until the pause has gone through: a hold let go of before that
    await t.L(`${AU}.then(a => { const ac = a.sharedAudio(); Object.defineProperty(ac, "state", { configurable: true, get: () => "running" }); a.holdAll(true); a.holdAll(false); delete ac.state; return true; })`);
    await nap(300);
    t.check("a hold as short as a blink (the context still says 'running'): sound comes back by itself", (await acState()) === "running" && await back(), await acState());
    // …and an ad that comes while the sound is still waking up
    await t.L(`${AU}.then(a => (a.holdAll(true), true))`); await nap(300);
    await t.L(`${AU}.then(a => (a.holdAll(false), a.holdAll(true), true))`); await nap(300);
    t.check("a hold while the sound is still waking up holds", (await acState()) === "suspended", await acState());
    await t.L(`${AU}.then(a => (a.holdAll(false), true))`);
    t.check("…and lets go again", await back(), await acState());

    // ── offline: the sounds themselves, objectively (nobody can listen) ──
    const off = await t.L(`${U}.then(async m => { const bad = [], SR = 48000, LONG = new Set(["reward", "start"]), lvl = 1.8 * 0.8 * 0.9;
      const comp = ac => { const c = ac.createDynamicsCompressor(); c.threshold.value = -6; c.knee.value = 6; c.ratio.value = 4; c.attack.value = 0.003; c.release.value = 0.25; return c; };
      for (const n of m.UI_SOUNDS) {
        const ac = new OfflineAudioContext(1, SR, SR); const gn = ac.createGain(); gn.gain.value = lvl; gn.connect(ac.destination);
        m.renderUi(ac, gn, n, { k: 0.5 }); const d = (await ac.startRendering()).getChannelData(0);
        let pk = 0, s = 0, first = -1, last = -1; for (const v of d) { pk = Math.max(pk, Math.abs(v)); s += v; }
        for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk * 0.003) { if (first < 0) first = i; last = i; }
        const w = Math.round(SR * 0.002); let head = 0, tail = 0;
        for (let i = first; i < first + w; i++) head = Math.max(head, Math.abs(d[i]));
        for (let i = last - w; i <= last; i++) tail = Math.max(tail, Math.abs(d[i]));
        const db = 20 * Math.log10(pk), len = (last - first) / SR, why = [];
        if (db > -12) why.push("peak " + db.toFixed(1));
        if (Math.abs(s / d.length) > 1e-3) why.push("DC");
        if (head > pk * 0.6) why.push("starts with a click");
        if (tail > pk * 0.05 || Math.abs(d[d.length - 1]) > 1e-4) why.push("ends with a click");
        if (len > (LONG.has(n) ? 0.8 : 0.6) || len < 0.02) why.push("length " + len.toFixed(3));
        // three quick repeats (a mashed button) through the master limiter never pass −6 dBFS
        const rc = new OfflineAudioContext(1, SR, SR), c = comp(rc), g2 = rc.createGain(); g2.gain.value = lvl * 0.9; g2.connect(c); c.connect(rc.destination);
        for (const at of [0, 0.04, 0.08]) { const d2 = rc.createDelay(1); d2.delayTime.value = at; d2.connect(g2); m.renderUi(rc, d2, n, { k: 0.5 }); }
        const r = (await rc.startRendering()).getChannelData(0); let rp = 0; for (const v of r) rp = Math.max(rp, Math.abs(v));
        if (20 * Math.log10(rp) > -6) why.push("3 repeats " + (20 * Math.log10(rp)).toFixed(1));
        if (why.length) bad.push(n + ": " + why.join(", "));
      }
      return bad; })`);
    t.check("offline: all " + "sounds ≤ −12 dBFS, no DC, ramp in + out (no click), ≤ 0.6 s, 3 quick repeats ≤ −6 dBFS through the limiter", off.length === 0, off.join(" · "));
  },
};
