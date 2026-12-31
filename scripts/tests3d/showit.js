// 🎬 Show it, don't write it (core/showit.js, ci/showit): a speech line's *stage direction* ("*flops on the bed* …",
// "*click*", "*whispers* psst") is never put on the screen as words — it's played instead.
//   • every line in the game's source with a direction: the shown text never has a *…*, and ≥ 90 % of the directions
//     are known to a table (a gesture / a sound / a manner / a who-where label), not the neutral fallback
//   • a watcher over the whole page (DOM text + every canvas fillText) for the whole test: no *direction* ever drawn
//   • on foot: a known verb plays its gesture on the speaker (Lulu and a townsperson), a sound line pops its drawn
//     burst ("CLICK!") and a direction-only line shows a drawn "…" bubble, never an empty one; a whisper is a whisper
//     bubble; the raw line stays on the bubble (data-raw) for tests / screen readers
//   • the dialogue box, a room's canvas bubble (and the person in the room acts), a toast
//   • ?showit=0 is the kill switch
//   • SHOWIT_SHOTS=1: screenshots, phone sideways at 2× → 3d/docs/qa/showit-after-*-2026-12-05.png; with SHOWIT_BEFORE=1
//     too the same run with ?showit=0 (its checks fail by design) → showit-before-*
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const DATE = "2026-12-05";

/** (a shader is a string too, full of "a*b*c": nobody says it. Its own words, none of which is ever in a line) */
const SHADER = /\bvec[234]\b|\bgl_|#include\b|smoothstep\(|\buniform (?:float|vec|mat|sampler)/;
const BY = {};          // feature → its lines (filled by sourceLines)
/** Every string literal in 3d/js with a *direction* in it (the lines the game can say). */
function sourceLines() {
  const out = new Set();
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "vendor" && f.name !== "fivemin") walk(p); continue; }      // (fivemin: Story Mode has a page and a talk box of its own; its shaders are full of "a*b*c")
    if (!/\.js$/.test(f.name) || p.includes(path.join("core", "showit.js"))) continue;
    const s = fs.readFileSync(p, "utf8");
    for (const m of s.matchAll(/(["`'])((?:(?!\1)[^\\\n]|\\.)*?\*[A-Za-z][^*\n]{1,120}?\*(?:(?!\1)[^\\\n]|\\.)*)\1/g)) { if (SHADER.test(m[2])) continue; out.add(m[2]); const ft = path.relative(path.join(ROOT, "3d", "js", "features"), p).split(path.sep)[0]; (BY[ft] || (BY[ft] = [])).push(m[2]); }
  } };
  walk(path.join(ROOT, "3d", "js", "features"));
  return [...out];
}
const RXS = `/\\*(?=[\\p{L}.…'"’])[^*\\n]{1,120}?\\*/u`;

module.exports = {
  name: "showit",
  viewport: { width: 844, height: 390 },
  query: `&enable=usables,homes,town,law,foot,atmos,interiors,seasons,memory,banter` + (process.env.SHOWIT_BEFORE ? "&showit=0" : ""),
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, L = t.L;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const SHOTS = !!process.env.SHOWIT_SHOTS;
    const shot = async (name) => {
      if (!SHOTS) return;
      const cdp = await t.page.context().newCDPSession(t.page);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 2, mobile: false });
      await t.frames(3);
      const f = path.join(ROOT, "3d", "docs", "qa", `showit-${process.env.SHOWIT_BEFORE ? "before" : "after"}-${name}-${DATE}.png`);
      await t.page.screenshot({ path: f });
      await cdp.send("Emulation.clearDeviceMetricsOverride");
      console.log("    📸 " + path.relative(ROOT, f));
    };

    // the watcher: any *direction* that reaches the screen (DOM text, a canvas) is written down
    await L(`(() => {
      const RX = ${RXS}, seen = window.__starSeen = [];
      const look = (s, where) => { if (s && s.indexOf("*") >= 0 && RX.test(s) && seen.length < 40) seen.push(where + ": " + s.slice(0, 90)); };
      const scan = n => { if (n.nodeType === 3) { const p = n.parentElement; if (p && !p.closest("script,style,textarea,input")) look(n.data, p.className || p.tagName); } else if (n.childNodes) for (const c of n.childNodes) scan(c); };
      new MutationObserver(ms => { for (const m of ms) { if (m.type === "characterData") scan(m.target); for (const a of m.addedNodes || []) scan(a); } })
        .observe(document.body, { subtree: true, childList: true, characterData: true });
      const C = CanvasRenderingContext2D.prototype, f0 = C.fillText;
      C.fillText = function (s, ...a) { look(String(s), "canvas"); return f0.call(this, s, ...a); };
      return true; })()`);

    await step("every line in the source", async () => {
      const lines = sourceLines();
      const r = await L(`import("./js/core/showit.js").then(m => { const RX = ${RXS}; const L = ${JSON.stringify(lines)};
        const bad = L.map(l => m.parse(l).text).filter(s => RX.test(s));
        const dots = L.map(l => m.parse(l)).filter(p => /[a-z)]\\.\\.(?!\\.)/i.test(p.text) && !/[a-z)]\\.\\.(?!\\.)/i.test(p.raw)).map(p => p.text);
        const empty = L.filter(l => !m.parse(l).text.trim());
        const cov = m.coverage(L);
        return { n: L.length, bad: bad.slice(0, 5), dots: dots.slice(0, 5), nBad: bad.length, empty: empty.slice(0, 3), dirs: cov.dirs, known: cov.known, unk: cov.unknown.slice(0, 12) }; })`);
      t.check(`no line of the ${r.n} with a direction ever shows a *…* (${r.dirs} directions)`, r.n > 300 && r.nBad === 0, JSON.stringify(r.bad));
      t.check("…and none keeps the direction's own full stop (“stamping it.. That's”)", r.dots.length === 0, JSON.stringify(r.dots));
      t.check("…and none is shown empty (a direction-only line is a drawn \"…\")", r.empty.length === 0, JSON.stringify(r.empty));
      const pct = r.known / Math.max(1, r.dirs);
      t.check(`≥ 90 % of the directions are known by verb / sound / manner / label (${(pct * 100).toFixed(1)} %)`, pct >= 0.9, JSON.stringify(r.unk));
    });

    await step("the parser", async () => {
      const r = await L(`import("./js/core/showit.js").then(m => [
        "*flops on the bed* …I'm never leaving.", "*click*", "*whispers* psst, over here", "Hey, *waves*", "5 * 3 = 15",
        "*the door clicks shut*", "*SQUEEEAK*", "*sings* la la", "*yells* MY CAR!"].map(s => { const p = m.parse(s); return { t: p.text, m: p.manner, o: p.only, d: p.dirs.map(d => [d.gesture, d.sound, d.burst]) }; }))`);
      t.check("a body action → a gesture (flops → flop), the words kept", r[0].t === "…I'm never leaving." && r[0].d[0][0] === "flop", JSON.stringify(r[0]));
      t.check("a noise → a sound + its burst (*click* → CLICK!), a direction-only line → \"…\"", r[1].o && r[1].t === "…" && r[1].d[0][1] === "click" && r[1].d[0][2] === "CLICK!", JSON.stringify(r[1]));
      t.check("a manner → the bubble's style (whisper / sing / yell)", r[2].m === "whisper" && r[2].t === "psst, over here" && r[7].m === "sing" && r[8].m === "yell", JSON.stringify([r[2], r[7], r[8]]));
      t.check("arithmetic isn't a direction (5 * 3 stays)", r[4].t === "5 * 3 = 15" && !r[4].d.length);
      t.check("a verb of a noise in a sentence (the door clicks shut → CLICK!) and a stretched one (SQUEEEAK!)", r[5].d[0][1] === "click" && r[6].d[0][2] === "SQUEEEAK!", JSON.stringify([r[5], r[6]]));
    });

    // ── on foot in Lakewood ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`ctx.town.load("lakewood")`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood models", 90000);
    await g(`(ctx.town.enter({ town: "lakewood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in Lakewood", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(ctx.homes.debug.stopCrowd(), true)`);
    await t.frames(10);
    // (the shared pop-up budget — hud.js — is reset before each line: these are about what a line LOOKS like)
    const said = async (text, who = "ctx.foot.obj") => (await L(`import("./js/hud.js").then(m => (m.bubbleReset(), 1))`), g(`(() => { const b = ctx.foot.say(${who}, ${JSON.stringify(text)}, 4, {}); return !!b; })()`));
    const bub = () => L(`(() => { const e = [...document.querySelectorAll("#footBubbles .fbub")].pop(); return e ? { text: e.textContent, raw: e.dataset.raw || "", cls: e.className, shown: getComputedStyle(e).display !== "none" } : null; })()`);
    const acting = (who = "ctx.foot.person") => g(`(${who} && ${who}.acting) || null`);

    await step("a gesture", async () => {
      const f0 = await g(`(() => { const c = ctx.camera.position, p = ctx.foot.pos; return { y: ctx.foot.facing, toCam: Math.atan2(c.x - p.x, c.z - p.z) }; })()`);
      await said("*waves* Shalom, Lakewood!");
      await t.frames(3);
      const b = await bub(), a = await acting();
      t.check("Lulu's line: the words only, the raw line kept in data-raw", b && b.text === "Shalom, Lakewood!" && b.raw === "*waves* Shalom, Lakewood!", JSON.stringify(b));
      t.check("…and she WAVES (the gesture plays on the animated Lulu)", a === "wave", String(a));
      await t.frames(12); await shot("foot-wave");
      const f1 = await g(`ctx.foot.facing`);
      const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
      const behind = Math.abs(wrap(f0.toCam - f0.y)) >= 1.75;
      t.check("her own line with the camera behind her: a quarter turn toward the lens (the camera itself untouched)", !behind || (Math.abs(wrap(f1 - f0.y)) > 0.5 && Math.abs(wrap(f0.toCam - f1)) < Math.abs(wrap(f0.toCam - f0.y))), JSON.stringify({ f0, f1, behind }));
      await t.frames(40);
      await said("*digs in her bag* …ow. OW. Lego.");
      await t.frames(3);
      t.check("*digs* → the dig gesture", (await acting()) === "dig", String(await acting()));
      await t.frames(8); await shot("foot-dig");
    });

    await step("a sound + its burst", async () => {
      await t.frames(40);
      const s0 = await g(`ctx.showit.stats().bursts`);
      await said("*click*");
      await t.frames(4);
      const b = await bub();
      const live = await g(`ctx.showit.live()`);
      t.check("a noise-only line: NO bubble — the burst is the line (never an empty one)", !b || !b.shown || /si-gone/.test(b.cls), JSON.stringify(b));
      t.check("…and the sound's burst pops over her (CLICK!)", (await g(`ctx.showit.stats().bursts`)) > s0 && live.some(p => p.word === "CLICK!" && p.x > 0 && p.y > 0), JSON.stringify(live));
      const el = await L(`(() => { const e = document.querySelector(".si-burst.on"); if (!e) return null; const r = e.querySelector("b").getBoundingClientRect(); return { w: r.width, h: r.height, svg: !!e.querySelector("svg polygon") }; })()`);
      t.check("…a drawn starburst (SVG), big enough to read on a phone", el && el.svg && el.w >= 80 && el.h >= 50, JSON.stringify(el));
      await shot("foot-click");
      await t.frames(40);
      t.check("…gone in under a second (0 live: nothing to place while idle)", (await g(`ctx.showit.live().length`)) === 0);
      const s1 = await g(`ctx.showit.stats().bursts`); await L(`(document.getElementById("screen").classList.remove("hidden"), true)`); await said("*click*"); await t.frames(3);
      t.check("…never drawn over an open card (the bank's sleeper: SNORE! lay on the sum she signs for)", (await g(`ctx.showit.stats().bursts`)) === s1); await L(`(document.getElementById("screen").classList.add("hidden"), true)`); await t.frames(30);
    });

    await step("a silent action nobody sees", async () => {
      await t.frames(40);
      await said("*the eggs survive*", "ctx.foot.pos.clone()");
      await t.frames(3);
      const b = await bub();
      t.check("a direction-only line with no sound and no one to act it: a drawn \"…\" bubble", b && b.shown && b.text.trim() === "…" && /si-dots/.test(b.cls), JSON.stringify(b));
    });

    await step("seated", async () => {
      const r = await L(`import("./js/core/people.js").then(m => { const g = { armR: null, armL: null, armRz: null, armLz: null, lean: 0, sway: 0, turn: 0 }; m.GESTURES.bow.fn(0.45, 1, g); const before = g.lean; m.seatedGesture(g); const f = { armR: null, armL: null, lean: 0, sway: 0, turn: 0 }; m.GESTURES.flop.fn(0.5, 1, f); const fb = f.lean; m.seatedGesture(f); return { before, after: g.lean, fb, fa: f.lean }; })`);
      t.check("a seated person's bow / flop stays in the seat (a small lean: no head through the table or the chair back)", r.before > 0.5 && r.after <= 0.22 && r.fb < -0.3 && r.fa >= -0.12, JSON.stringify(r));
    });

    await step("a whisper", async () => {
      await t.frames(30);
      await said("*whispers* …the cholent is from TUESDAY.");
      await t.frames(3);
      const b = await bub();
      t.check("a whisper is a whisper bubble (si-whisper), not the word \"whispers\"", b && /si-whisper/.test(b.cls) && b.text === "…the cholent is from TUESDAY.", JSON.stringify(b));
      await shot("foot-whisper");
    });

    await step("a townsperson", async () => {
      await t.frames(40);
      // (the nearest person from people.js — a porch / a pavement — else none here: skipped)
      const tp = await g(`(() => { { const all = []; (ctx.scene || ctx.world.scene).traverse(o => { if (o.userData && o.userData.person && o.userData.person !== ctx.foot.person && o.visible) all.push(o.userData.person); }); window.__tp = all.sort((a, b) => a.obj.position.distanceTo(ctx.foot.pos) - b.obj.position.distanceTo(ctx.foot.pos))[0] || null; } return !!window.__tp; })()`);
      if (!tp) { t.check("a townsperson to talk (none found — skipped)", true); return; }
      await g(`(ctx.foot.say(window.__tp.obj, "*shrugs* Nu, what can you do.", 3), true)`);
      await t.frames(2);
      t.check("a townsperson's *shrugs* → the shrug gesture on HER (any person: people.js)", (await g(`window.__tp.acting`)) === "shrug", String(await g(`window.__tp.acting`)));
    });

    await step("the dialogue box + a toast", async () => {
      await t.frames(30);
      await g(`(import("./js/core/dialog.js").then(m => { window.__dlg = m; m.say("Lulu", "*flops on the bed* …I'm never leaving."); }), true)`);
      await t.frames(4);
      const flop = await acting();
      await t.frames(36);
      const d = await L(`(() => { const e = document.querySelector("#dialog .text"); return { text: e.textContent, raw: e.dataset.raw }; })()`);
      t.check("the dialogue box types the words only (raw kept)", d.text === "…I'm never leaving." && /flops/.test(d.raw), JSON.stringify(d));
      t.check("…and Lulu flops (the box's speaker, when it's her)", flop === "flop", String(flop));
      await shot("dialog-flop");
      // …and a drawn noise pops over the box, not over the name and the first words on it
      await g(`(window.__dlg.closeDialog && window.__dlg.closeDialog(), true)`); await t.frames(10); await g(`(window.__dlg.say("Lulu", "*BEEEEP* I walk through it. It knows me."), true)`); let on = 0, bad = null;
      for (let k = 0; k < 8; k++) { await t.frames(2); const q = await L(`(() => { const b = document.querySelector(".si-burst.on > b"), D = document.querySelector("#dialog.open"); if (!b || !D) return null; const r = b.getBoundingClientRect(), hit = s => { const e = D.querySelector(s); if (!e || !e.offsetWidth) return false; const q = e.getBoundingClientRect(); return Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom - r.height * 0.18, q.bottom) - Math.max(r.top, q.top) > 2; }; return { name: hit(".name"), text: hit(".text"), at: [r.left | 0, r.top | 0, r.right | 0, r.bottom | 0] }; })()`); if (q) { on++; if (q.name || q.text) bad = q; } }
      t.check("a drawn noise in the dialogue box stays off the name and the words", on >= 2 && !bad, JSON.stringify({ on, bad }));
      await g(`(window.__dlg.closeDialog(), true)`);
      await t.frames(4);
      await g(`(import("./js/hud.js").then(m => m.toast("Bruno: *snore* zzz… five more minutes", "", { prio: 3 })), true)`);
      await t.frames(6);
    });

    // ── the heaviest features by count: one real line each, said by Lulu on foot ──
    await step("the big features' own lines", async () => {
      const VIS = ["wave", "flop", "dig", "hop", "panic", "shrug", "point", "bow", "clap", "dance", "show", "yawn", "laugh", "look", "facepalm", "hug", "eat", "drink"];
      // (said by Lulu on foot: outside she turns toward the lens for her own line, so the picture shows the gesture whole)
      for (const ft of ["homes", "usables", "houseitems", "places", "family"]) {
        const lines = BY[ft] || [];
        const pick = await L(`import("./js/core/showit.js").then(m => { const V = ${JSON.stringify(VIS)}; return ${JSON.stringify(lines)}.find(l => { const p = m.parse(l); return !p.only && p.dirs.length && V.includes(p.dirs[0].gesture) && !p.dirs.some(d => d.sound) && p.text.length < 60; }) || null; })`);
        if (!pick) { t.check(`${ft}: a line with a visible gesture (none — skipped)`, true); continue; }
        await t.frames(50);
        await said(pick);
        await t.frames(3);
        const r = await g(`({ acting: ctx.foot.person.acting, want: ctx.showit.parse(${JSON.stringify(pick)}).dirs[0].gesture })`);
        t.check(`${ft}: "${pick.slice(0, 50)}" → ${r.want}`, r.acting === r.want, JSON.stringify(r));
        await t.frames(14); await shot("feat-" + ft);
      }
    });

    // ── a room (a house's canvas bubbles + the people in it) ──
    await step("a room", async () => {
      const key = await g(`(ctx.homes.homes().find(h => h.status === null && h.cast.includes("mom")) || ctx.homes.homes().find(h => h.status === null)).key`);
      const h = await g(`ctx.homes.household(${JSON.stringify(key)})`);
      await g(`(() => { const f = ctx.foot.pos; f.set(${h.ap.x}, 0.05, ${h.ap.z}); ctx.foot.obj.position.copy(f); return true; })()`);
      await t.frames(4);
      await g(`ctx.homes.enter(${JSON.stringify(key)}, "sneak", "window")`);
      if (!await t.until(`__lulu3d.state === "interior" && __lulu3d.ctx.homes.debug.VISIT.cur && __lulu3d.ctx.homes.debug.VISIT.cur.rt.ready`, "inside a house", 60000)) return;
      await t.frames(90);
      const C = `ctx.homes.debug.VISIT.cur.rt`;
      await g(`(${C}.bubble("*sniffs* …is that cholent? On a TUESDAY?", ${C}.lulu.obj, 3), true)`);
      await t.frames(3);
      const r = await g(`(() => { const b = ${C}.bubbles.list[${C}.bubbles.list.length - 1]; return { shown: b.shown, text: b.text, acting: ${C}.lulu.acting || (${C}.lulu.obj.userData.person && ${C}.lulu.obj.userData.person.acting) }; })()`);
      t.check("a room's bubble (a canvas) draws the words only; the raw line stays on it", r.shown.replace(/\s+/g, " ") === "…is that cholent? On a TUESDAY?" && /\*sniffs\*/.test(r.text), JSON.stringify(r));
      t.check("…and Lulu sniffs in the room", r.acting === "sniff", JSON.stringify(r));
      await t.frames(6); await shot("room-sniff");
      const who = await g(`(() => { const q = (${C}.people || []).find(q => q.p && q.p.act); if (!q) return null; ${C}.bubble("*taps the table* Sit. Eat. You're too thin.", q.p.obj, 3); return q.id || "?"; })()`);
      if (who) {
        await t.frames(30 * 3);
        await g(`(${C}.bubble("*taps the table* Sit. Eat. You're too thin.", (${C}.people || []).find(q => q.p && q.p.act).p.obj, 3), true)`);
        await t.frames(2);
        const a = await g(`(${C}.people || []).find(q => q.p && q.p.act).p.acting`);
        t.check(`a person in the room acts her line (${who}: *taps* → pat)`, a === "pat", String(a));
        await t.frames(8); await shot("room-pat");
      }
    });

    await t.frames(10);
    const seen = await L(`window.__starSeen`);
    t.check("the watcher: no *direction* reached the screen (DOM text or a canvas) the whole test", seen.length === 0, JSON.stringify(seen.slice(0, 6)));
  },
};
